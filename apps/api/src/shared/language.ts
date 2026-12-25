import { z } from "zod";

// Any language, by name ("Hindi", "Hinglish", "español"): the learner's AI writes in it (ADR-0029). Letters only,
// since it goes into the prompt.
export const languageField = z.string().trim().regex(/^[\p{L}\p{M}][\p{L}\p{M} ()'-]{1,39}$/u, "Give the language's name").default("English");

// Shared by everything the learner's AI writes for them to read.
export const writeIn = (language: string) =>
  `Write everything the learner reads in ${language}, in simple words and short sentences, the way a good teacher there speaks. If it is a mix such as Hinglish, write it in Latin letters as people type it. Keep code, commands, formulas and names in their original form. Call a technical term what people in that field call it when speaking ${language}, which is often the English word in English letters (recursion, base case); say what it means the first time, and use that same word from then on. JSON keys stay in English; every value the learner reads, titles included, is in ${language}.`;

// The same words, typed another way, are the same thing to reuse.
export const reuseKeyFor = (version: string, language: string, about: string) =>
  [version, language, about].map((part) => part.normalize("NFKC").trim().replace(/\s+/g, " ")).map((part, i) => (i < 2 ? part.toLowerCase() : part)).join("|");
