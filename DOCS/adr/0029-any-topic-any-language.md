# ADR-0029: Any topic, any language, the same teaching each time

- **Status:** Accepted, built 25 Dec 2026. The tutor has run with a real Groq key, and video courses from a link with a real Gemini key; courses from a pasted transcript haven't yet
- **Date:** 25 Dec 2026
- **Decided by:** Ashwani Kumar Puri (any topic, any language, similar answers to the same topic; Groq for the trial)
- **Links:** ADR-0025 (the learner's own AI key), ADR-0027 (video courses), ADR-0028 (the tutor)

## Context
Learners should be able to study anything, in their own language, and two people who ask for the same topic should be taught the same thing. A system prompt alone can't promise that. A model picks its words by chance, and the setting that used to limit this, `temperature`, is [ignored by Gemini 3.5 and later](https://aistudio.google.com/docs/whats-new-gemini-3.6). Its replacement, `seed`, is best effort, and it only helps when the whole prompt is identical.

The trial runs on free Groq keys, which allow [8,000 tokens a minute](https://console.groq.com/docs/rate-limits) on the main models. The room asked for the reply counts too, whether or not it is used.

## Decision
1. **The server fixes what is taught; the AI chooses only the words.** Four things hold a topic steady, strongest first:
   - **One outline per topic and language.** The AI first turns the goal into a plain topic name ("recursion kaise kaam karta hai" becomes "Recursion"). The first learner's AI writes that topic's outline: 4 to 7 steps, the opening question, and 3 goals to learn next. Everyone after gets the same one.
   - **The order of a session** (`tutor-flow.ts`), as before. The AI may only skip outline steps the learner has shown they know.
   - **The shape of every turn.** Each has named parts in a set order: what happens, why, one example, what to remember.
   - **A fixed seed and a low temperature**, where the provider accepts them.
2. **What is shared never holds a learner's words.** An outline is written from the topic's name alone, and the AI is told to leave names and anything personal out of it. A learner can't put text into someone else's lesson either. A course made from a YouTube link is reused for the same link and language; one made from a pasted transcript never is. Asking again for a course you already have makes a new one.
3. **Any language, by name.** The learner types it (Hindi, Hinglish, Tamil, Spanish). Code, formulas and names stay as they are, and a technical term comes with its English word. Learners may answer in any mix, and spelling is never judged. The app's buttons stay in English.
4. **Ideas come back before they are forgotten.** A weak idea is due after 1 day. An understood one is due after 3, 7, 21, then 60 days, moving on each time it is understood again. A review is one session of 3 practice problems, on up to 3 due ideas, with no new teaching. No new table: it is worked out from past sessions.
5. **Groq is a fourth provider**, with `openai/gpt-oss-120b` by default. The reply's allowance is capped at 3,000 tokens and long sessions are sent in short form, so each call fits in one minute's limit. A short wait is sat out; a long one is shown to the learner.
6. **A transcript becomes a course one part at a time**, one module per part, each saved. That fits Groq's limit, small models write better modules, and a restarted server carries on where it stopped.

## The system prompt
It lives in `tutor-prompt.ts` (`tutorSystem`, `task`) and `guided-draft.ts`. To change how the tutor teaches, edit it there and raise the version constant: outlines written with the old version are then no longer used.

## Consequences
- The same topic has the same steps and opening question for everyone. The wording still differs, and it should: it answers what that learner wrote.
- Two goals only share an outline when the AI gives them the same name. Near misses get their own.
- One poor outline reaches everyone who asks for that topic. Raising the version replaces them all.
- A free Groq key allows [200,000 tokens a day](https://console.groq.com/docs/rate-limits). Measured on 25 Dec, a turn used 1,300 to 2,600, so a full session is roughly 30,000: about six a day.
- Groq can't watch videos. Learners with a Groq key paste the transcript.
- Quality in smaller languages depends on the model. Try a language before promising it.
