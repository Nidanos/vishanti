# ADR-0027: A YouTube video becomes a guided course

- **Status:** Accepted, built 23 Dec 2026. Run on the live site with a real Gemini key on 25 Dec: the AI got times wrong when asked for seconds, so it now gives the video's clock time (m:ss) and the server converts it
- **Date:** 23 Dec 2026
- **Decided by:** Ashwani Kumar Puri (turn a YouTube learning video into a course, as a screen a learner uses)
- **Links:** ADR-0004 (evidence), ADR-0018 (data rights), ADR-0025 (the learner's own AI key), ADR-0028 (the tutor)

## Context
The skill courses (C++ Basics, DSA) are graded by running code. A lecture on YouTube doesn't fit that: it is "watch a part, check yourself".

## Decision
1. **A guided course is modules of Markdown, each with a quiz**, stored as JSON on one row (`guided_courses`), with the finished modules in `guided_progress`. It is module `m14_guided`, under Courses in the app.
2. **It never touches mastery.** A quiz isn't code we graded (ADR-0004), so skill scores, recommendations and the pilot export stay as they were.
3. **The learner's own AI drafts it** (ADR-0025). It is private to them and labelled "not reviewed". The teaching rules in the prompt are adapted from [tstfully/youtube-to-course](https://github.com/tstfully/youtube-to-course) (MIT).
   - With a Gemini key the learner pastes only a link: Gemini watches public YouTube videos itself. OpenAI, OpenRouter and Groq need the transcript pasted.
   - We never download a video or fetch captions. We store the link and the drafted course, never the transcript.
   - The link is rebuilt from the video's id, so a learner can't make anything fetch another address.
4. **Drafting runs in the queue**, since a long video takes minutes. Two tries, each checked against a schema; then the learner sees why it failed. Ten courses a day per learner.

## Consequences
- No AI bill for us. A long video uses much of a free key's quota for the minute or day.
- A private or removed video makes Gemini answer 403, like a refused key. With a video in the call, a 403 no longer marks the key as refused.
- Google calls YouTube links in the Gemini API a preview: the price and limits can change. The transcript box is the way round it.
- Drafted courses can be wrong, and quizzes don't count towards anything. Since ADR-0029 the same link in the same language gives the next learner the same course, unless it was made from a pasted transcript.
