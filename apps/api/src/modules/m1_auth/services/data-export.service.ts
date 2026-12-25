import providers from "@ai-tutor/types/providers.json" with { type: "json" };
import { learnerPlacements } from "../../m3_diagnostic/services/diagnostic.service.js";
import { learnerEnrollments } from "../../m3_diagnostic/services/enrollments.service.js";
import { learnerMastery } from "../../m4_mastery/services/mastery-read.service.js";
import { learnerRecommendations } from "../../m5_recommender/services/recommender.service.js";
import { learnerPractice } from "../../m7_execution/services/submissions.service.js";
import { learnerHints } from "../../m8_socratic/services/hints.service.js";
import { learnerNotes } from "../../m8_socratic/services/lesson-note.service.js";
import { learnerSessions } from "../../m9_sessions/services/sessions.service.js";
import { learnerScaffolding } from "../../m12_scaffolding/services/scaffolding.service.js";
import { learnerCalibration } from "../../m13_analytics/services/calibration.service.js";
import { learnerGuided } from "../../m14_guided/services/guided.service.js";
import { learnerTutoring } from "../../m15_tutor/services/tutor.service.js";
import { accountData } from "../repositories/account.repository.js";
import { keyView } from "./ai-key.service.js";
import { me } from "./auth.service.js";

// The access right (DPDP s.11) asks for a summary, the purposes and who the data was shared with,
// not only the data. These match the privacy policy, sections 2 and 5; the provider list is also the
// public /privacy/providers page.
const ABOUT = {
  summary: "Everything Vishanti holds about you, as of exportedAt. Times are in UTC.",
  purposes: {
    account: "Create your account, sign you in, check whether you need parental consent, and show times correctly",
    signInSecurity: "Keep your account safe and detect stolen sessions",
    learning: "Grade your work, measure what you know, and choose your next lesson",
  },
  sharedWith: providers.providers,
};

// GET /me/data: each module hands over its own rows; M5 finds its rows by enrollment.
export async function exportData(userId: string) {
  await me(userId);
  const courses = await learnerEnrollments(userId);
  const [account, aiKey, placementTests, mastery, recommendations, practice, hints, lessonNotes, sessions, scaffolding, calibration, guidedCourses, tutorSessions] = await Promise.all([
    accountData(userId),
    keyView(userId), // what the key is, never the key
    learnerPlacements(userId),
    learnerMastery(userId),
    learnerRecommendations(courses.map((c) => c.id)),
    learnerPractice(userId),
    learnerHints(userId),
    learnerNotes(userId),
    learnerSessions(userId),
    learnerScaffolding(userId),
    learnerCalibration(userId),
    learnerGuided(userId),
    learnerTutoring(userId),
  ]);
  return { exportedAt: new Date(), about: ABOUT, account, aiKey, courses, placementTests, mastery, recommendations, practice, hints, lessonNotes, sessions, scaffolding, calibration, guidedCourses, tutorSessions };
}
