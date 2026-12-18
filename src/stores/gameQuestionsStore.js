// Every question in the game, keyed by name. Each chapter file documents its own questions.
//
// Question shape (all text fields may be a string, a '{name}' template, or a function of ctx):
//   questionType   one of the types in constants (MULTIPLE_CHOICE, TEXT_ANSWER, CLICK_THE_BUTTON, MESSAGE, ...)
//   title / intro  the question text and the first line typed into the terminal
//   choices        MULTIPLE_CHOICE: [{ label, response, next, set, stay, removeOnPick, runaway, hidden, effect, variant }]
//   respond        TEXT_ANSWER: (input, ctx) => ({ response, next, set, retry, value })
//   onClick        CLICK_THE_BUTTON: (ctx, clicks) => ({ response, label, done, clicks, runaway })
//   next           key of the next question (or a function of ctx)
//   onEnter        (ctx, api) => runs once when the question is reached (not on refresh)
//   onRefresh      special terminal line if the player refreshes on this question
//   continueResponses  lines shown when clicking Continue before it actually continues
//   footer         overrides the footer note
import { chapter1 } from '@/questions/chapter1-intro';
import { chapter2 } from '@/questions/chapter2-trust';
import { chapter3 } from '@/questions/chapter3-gaslight';
import { chapter4 } from '@/questions/chapter4-doors';
import { chapter5 } from '@/questions/chapter5-quiz';
import { chapter6 } from '@/questions/chapter6-finale';

export const questions = {
  ...chapter1,
  ...chapter2,
  ...chapter3,
  ...chapter4,
  ...chapter5,
  ...chapter6,
};
