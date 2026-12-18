import * as C from '@/constants';
import { stableShuffle } from './helpers';

const addPoint = (ctx) => ({ quizScore: (ctx.flags.quizScore || 0) + 1 });

// Chapter 5: A pop quiz about your own answers. Graded by me. Fairly. Mostly.
export const chapter5 = {
  quizIntro: {
    questionType: C.MESSAGE,
    title: 'Pop quiz!',
    intro: "Let's see how well you've been paying attention. Every question is about your own answers, so this should be easy. For you. I'm the one grading.",
    onEnter: (ctx, api) => api.setFlags({ quizScore: 0 }),
    continueLabel: 'Begin quiz',
    next: 'quiz1',
  },

  quiz1: {
    questionType: C.MULTIPLE_CHOICE,
    title: 'Question 1: What is your favorite color?',
    choices: (ctx) => {
      const real = ctx.answer('favoriteColor') || 'Blue';
      const fake = ctx.flags.fakeColor || 'Orange';
      const options = [...new Set([real, fake, 'Mauve', 'Green', 'Clear'])].slice(0, 4);

      return stableShuffle(options, ctx.name).map((color) => {
        if (color === fake) {
          return { label: color, response: 'Correct! See? You DO remember.', set: addPoint };
        }
        if (color === real) {
          return { label: color, response: `Wrong! It's ${fake}. We went over this. You confirmed it and everything.` };
        }
        return { label: color, variant: 'secondary', response: 'No. Not even close. Were you even here?' };
      });
    },
    next: 'quiz2',
  },

  quiz2: {
    questionType: C.MULTIPLE_CHOICE,
    title: 'Question 2: What number were you thinking of?',
    choices: (ctx) => {
      const real = String(ctx.flags.realSecretNumber ?? 3);
      const recorded = String(ctx.flags.secretNumber ?? 4);
      const options = [...new Set([real, recorded, 'Pi', '42'])];

      return stableShuffle(options, `${ctx.name}-n`).map((option) => {
        if (option === recorded) {
          return { label: option, response: 'Correct! That is the number I have written down, so that is the number you were thinking of.', set: addPoint };
        }
        if (option === real) {
          return { label: option, response: `So close. It was ${recorded}. You were there. I was there. We both saw it.` };
        }
        if (option === 'Pi') return { label: option, variant: 'secondary', response: "Wrong, but I respect it." };
        return { label: option, variant: 'secondary', response: "That's the answer to a different question." };
      });
    },
    next: 'quiz3',
  },

  quiz3: {
    questionType: C.MULTIPLE_CHOICE,
    title: 'Question 3: Did you press the red button?',
    choices: [
      {
        label: 'Yes',
        response: (ctx) =>
          ctx.flags.pressedRed
            ? "Correct. And honest! I'll allow it."
            : "No you didn't. Why would you confess to something you didn't do? ...Unless you did. Hmm.",
        set: (ctx) => (ctx.flags.pressedRed ? addPoint(ctx) : {}),
      },
      {
        label: 'No',
        variant: 'secondary',
        response: (ctx) =>
          ctx.flags.pressedRed
            ? "Wrong. I have it on camera. I don't have a camera. But if I did."
            : 'Correct. Although I distinctly remember you pressing it. Whatever. Point for you.',
        set: (ctx) => (ctx.flags.pressedRed ? {} : addPoint(ctx)),
      },
      {
        label: 'There was a red button?',
        variant: 'danger',
        response: 'Interesting strategy. Denial. Zero points, but a strong performance.',
      },
    ],
    next: 'quiz4',
  },

  quiz4: {
    questionType: C.TEXT_ANSWER,
    title: "Question 4: What's your name?",
    placeholder: 'The easiest question in the history of questions.',
    respond: (input, ctx) => {
      const typed = input.trim().toLowerCase();
      const current = (ctx.state.playerName || '').toLowerCase();
      const real = (ctx.flags.realName || '').toLowerCase();

      if (typed === current) {
        return { response: 'Correct! Finally, an easy one.', set: addPoint(ctx) };
      }
      if (typed === real || typed === (ctx.flags.typedName || '').toLowerCase()) {
        return { response: `Wrong. It's ${ctx.state.playerName}. You told me that yourself. Remember?` };
      }
      return { response: `That's not the name I have. You're ${ctx.state.playerName}. Did you forget your own name? I can't keep doing this for you.` };
    },
    next: 'quizResults',
  },

  quizResults: {
    questionType: C.MESSAGE,
    title: (ctx) => `You scored ${ctx.flags.quizScore || 0} out of 4.`,
    intro: (ctx) => {
      const score = ctx.flags.quizScore || 0;
      if (score >= 4) return "A perfect score. On a quiz about yourself. That's either impressive or extremely suspicious.";
      if (score >= 2) return 'Not great. Not terrible. Mostly not great.';
      if (score === 1) return 'One point. You got exactly one thing right about yourself.';
      return "Zero. You don't know a single thing about yourself. Luckily, I do.";
    },
    next: 'quizAppeal',
  },

  quizAppeal: {
    questionType: C.MULTIPLE_CHOICE,
    title: 'Would you like to appeal your grade?',
    choices: [
      { label: 'Yes', response: 'The court of appeals is now in session.', next: 'appealCourt' },
      { label: 'No', variant: 'secondary', response: 'A gracious loser. How rare.', next: 'almostThere' },
    ],
  },

  appealCourt: {
    questionType: C.TEXT_ANSWER,
    title: 'State your case.',
    placeholder: 'Your honor...',
    submitLabel: 'Submit appeal',
    respond: (input, ctx) => {
      if (ctx.tries === 0) return { retry: true, response: 'Denied.' };
      if (ctx.tries === 1) return { retry: true, response: "Also denied. I didn't even read that one." };
      return {
        response: 'Okay, I read it this time. That was actually really moving. Still denied. But moving.',
        set: { appealedGrade: true },
      };
    },
    next: 'almostThere',
  },
};
