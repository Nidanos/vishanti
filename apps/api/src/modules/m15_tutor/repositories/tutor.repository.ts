import { and, desc, eq, isNotNull, isNull } from "drizzle-orm";
import { db } from "../../../infrastructure/database/index.js";
import { tutorSessions, tutorTurns } from "../../../infrastructure/database/schema/index.js";

type Turn = Omit<typeof tutorTurns.$inferInsert, "sessionId" | "seq">;
type Place = Pick<typeof tutorSessions.$inferSelect, "phase" | "position" | "tries" | "plan">;
type Answer = { answer: string; confidence: NonNullable<typeof tutorTurns.$inferSelect.confidence>; thinking: string | null };

const owned = (userId: string, id: string) => and(eq(tutorSessions.id, id), eq(tutorSessions.userId, userId));

export const listSessions = (userId: string) =>
  db.select().from(tutorSessions).where(eq(tutorSessions.userId, userId)).orderBy(desc(tutorSessions.createdAt));

// The session a skill's lesson and practice carry on with.
export const latestOnSkill = async (userId: string, skillId: string) =>
  (await db.select({ id: tutorSessions.id, phase: tutorSessions.phase }).from(tutorSessions).where(and(eq(tutorSessions.userId, userId), eq(tutorSessions.skillId, skillId))).orderBy(desc(tutorSessions.createdAt)).limit(1))[0];

export async function findSession(userId: string, id: string) {
  const [session] = await db.select().from(tutorSessions).where(owned(userId, id));
  return session && { ...session, turns: await turnsOf(id) };
}
const turnsOf = (sessionId: string) => db.select().from(tutorTurns).where(eq(tutorTurns.sessionId, sessionId)).orderBy(tutorTurns.seq);

// Any learner's: an outline holds only what an AI wrote about the topic's name (ADR-0029). The oldest, so it doesn't change.
export const findOutline = async (reuseKey: string) =>
  (await db.select({ outline: tutorSessions.outline }).from(tutorSessions).where(and(eq(tutorSessions.reuseKey, reuseKey), isNotNull(tutorSessions.outline))).orderBy(tutorSessions.createdAt).limit(1))[0]?.outline;

export const createSession = (session: typeof tutorSessions.$inferInsert, first: Turn) =>
  db.transaction(async (tx) => {
    const [{ id }] = await tx.insert(tutorSessions).values(session).returning({ id: tutorSessions.id });
    await tx.insert(tutorTurns).values({ sessionId: id, seq: 0, ...first });
    return id;
  });

// The answer, where it leads and the next turn are saved together. False: this turn was answered meanwhile
// (a double click, a second tab), or the session is gone.
export const saveAnswer = (sessionId: string, seq: number, answer: Answer, place: Place, next: Turn) =>
  db.transaction(async (tx) => {
    const answered = await tx
      .update(tutorTurns)
      .set(answer)
      .where(and(eq(tutorTurns.sessionId, sessionId), eq(tutorTurns.seq, seq), isNull(tutorTurns.answer)))
      .returning({ id: tutorTurns.id });
    if (!answered.length) return false;
    await tx.update(tutorSessions).set(place).where(eq(tutorSessions.id, sessionId));
    await tx.insert(tutorTurns).values({ sessionId, seq: seq + 1, ...next });
    return true;
  });

export const deleteSession = async (userId: string, id: string) =>
  (await db.delete(tutorSessions).where(owned(userId, id)).returning({ id: tutorSessions.id })).length > 0;

// For M1 (DPDP access and erasure): the turns go with their session.
export const learnerSessions = async (userId: string) =>
  Promise.all((await listSessions(userId)).map(async (s) => ({ ...s, turns: await turnsOf(s.id) })));
export const eraseLearner = (userId: string) => db.delete(tutorSessions).where(eq(tutorSessions.userId, userId));
