# ADR-0030: The tutor lives in the lessons and practice

- **Status:** Accepted, built 25 Dec 2026, and run with a real Groq key (`openai/gpt-oss-120b`)
- **Date:** 25 Dec 2026
- **Decided by:** Ashwani Kumar Puri (the tutor is part of the path, it teaches and never hands over code, and learners type things out)
- **Links:** ADR-0004 (evidence), ADR-0015 (hints), ADR-0019 (lessons), ADR-0028 (the tutor), ADR-0029 (any topic, any language)

## Decision
1. **One session per skill, shown where the skill is.** It is at the top of the skill's lesson, and opens under the exercise from a failed result ("Go over the idea") or the hint drawer. Both carry on the same session. When it ends, the next button is the skill's practice.
2. **It teaches the course, not its own version.** The outline is written from the course's reviewed lesson, may use only skills taught before, and is shared by every learner at that level in that language.
3. **It teaches and never does the work.** It isn't told which exercise is open. The prompt forbids writing, finishing, correcting or translating a learner's code. The server also rejects any reply with a whole program or more than 8 lines of code, whatever the model was talked into.
4. **It still never touches mastery** (ADR-0004), like reading the lesson again.
5. **No separate Tutor in the menu.** The Courses page has the reminder when ideas are due for review, and a link for topics outside the courses. (On the Learn page until 25 Dec: Learn now holds only the current course, and Courses is where a learner chooses what to learn.)
6. **Copying and pasting are off while learning** (`HandsOn.tsx`), so learners type code and answers. Moving one's own text inside an editor works. Marked places still accept a paste: search, the account page, video links and transcripts.
7. **`TUTOR_OPEN` still decides who sees it** (ADR-0028).

## What the real model taught us
The first real session led to: "I don't know" is never marked wrong; opening questions come from the outline, so they stay on the topic; section names are in the learner's language; exact values such as a hash are never made up; and "Hash function" and "Hash functions" count as one topic.

## Consequences
- The paste block is a nudge. The browser's own tools get round it, so it is no proof that code is a learner's own.
- Some people need paste, for example with dictation or other assistive software. If one asks, we need a switch for them.
- The 8-line limit also blocks a longer example that would have been fine. The AI then tries once more with less code.
