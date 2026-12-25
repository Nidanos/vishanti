# ADR-0028: Our own tutor for any goal

- **Status:** Accepted, built 23 Dec 2026. Closed to learners until the pilot is over; run with a real Groq key on 25 Dec. Its place in the app is now ADR-0030
- **Date:** 23 Dec 2026
- **Decided by:** Ashwani Kumar Puri (build our own tutor in Vishanti rather than bring in LearnHarness)
- **Links:** ADR-0004 (evidence), ADR-0018 (data rights), ADR-0025 (the learner's own AI key), ADR-0027 (video courses)

## Context
We wanted what [LearnHarness](https://github.com/amosblomqvist/learnharness) does: find out what someone understands, plan from there, teach one reasoning step at a time, practise, and remember. Bringing its code in doesn't work:
- **License.** It is AGPL-3.0. Offering a modified version over a network means offering that version's source under the AGPL, which our PolyForm Noncommercial license and the commercial rights kept by Nidanos don't allow.
- **One user.** It is a desktop app with no login, keeping chats and keys in local files.

A teaching method isn't covered by a code license. So this is our own implementation: no LearnHarness code or prompt was copied, or read, to write it.

## Decision
1. **A session has a fixed order, and the server keeps it** (`tutor-flow.ts`): 3 opening questions; a plan of 3 to 6 steps; for each step a prediction, then the explanation with a check; 3 practice problems; a recap. The AI judges each answer and writes the words, but can't skip ahead or end the session.
2. **A step is repaired, not repeated.** When a check isn't understood, the tutor explains it another way, at most twice. Then the step is marked shaky, the session moves on, and practice starts with it.
3. **Reasoning counts.** Every answer comes with how sure the learner is and, if they like, how they got there. A lucky guess isn't understanding.
4. **It remembers ideas.** The finished steps of earlier sessions, solid or shaky, are given to the next one. Deleting a session makes the tutor forget it.
5. **One AI call per answer**, on the learner's own key (ADR-0025), at most 20 a minute. An answer is saved only together with the next turn, so a failed call loses nothing.
6. **It never touches mastery** (ADR-0004): the AI's judgement isn't graded code.
7. **`TUTOR_OPEN` on the API opens it to learners.** Until it is `true`, only admins see it, so it can't change what the pilot measures.

## Consequences
- Quality depends on the learner's model. The default small models may judge answers less well: try them before opening it.
- The AI can be wrong, and nobody reviews it. The page says so.
- Changed by ADR-0029: plans are chosen from one outline per topic, sessions can be in any language, and ideas come back for review.
- Not in this version: attached files, web research, dictation, and a map linking ideas to each other.
