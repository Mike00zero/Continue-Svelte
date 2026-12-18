import * as C from '@/constants';

// Chapter 2: Trust, a secret number that changes, and a red button you shouldn't press.
export const chapter2 = {
  trust: {
    questionType: C.MULTIPLE_CHOICE,
    title: 'Do you trust me?',
    choices: [
      {
        label: 'Yes',
        response: (ctx) =>
          ctx.tries > 0
            ? "See? That wasn't so hard. Trust is just what happens when you run out of other options."
            : "Good. You probably shouldn't. But good.",
        set: (ctx) => ({ trusts: true, trustTries: ctx.tries }),
      },
      {
        label: 'No',
        variant: 'secondary',
        stay: true,
        removeOnPick: true,
        response: 'Hm. That must have been a misclick. Let me ask again.',
      },
      {
        label: "I don't know",
        variant: 'danger',
        stay: true,
        removeOnPick: true,
        response: "'I don't know' is just 'no' wearing a hat. Try again.",
      },
    ],
    next: 'secretNumber',
  },

  secretNumber: {
    questionType: C.TEXT_ANSWER,
    title: 'Since you trust me, think of a number between 1 and 10 and type it in.',
    placeholder: "I won't peek.",
    respond: (input) => {
      const number = Number.parseInt(input, 10);
      if (Number.isNaN(number)) return { retry: true, response: "That's not a number between 1 and 10. That's not even a number." };
      if (number < 1 || number > 10) return { retry: true, response: 'Between 1 and 10. I gave you ten options and you chose chaos.' };

      const fake = (number % 10) + 1;
      return {
        value: fake,
        set: { secretNumber: fake, realSecretNumber: number },
        response: `${fake}. Great number. Solid choice.`,
      };
    },
    next: 'numberConfirm',
  },

  numberConfirm: {
    questionType: C.MULTIPLE_CHOICE,
    title: (ctx) => `Just to confirm, your number was ${ctx.flags.secretNumber}?`,
    choices: [
      {
        label: 'Yes',
        response: "Thank you. I knew I wasn't crazy.",
        set: { acceptedWrongNumber: true },
        next: 'redButton',
      },
      {
        label: (ctx) => `No, it was ${ctx.flags.realSecretNumber}`,
        variant: 'secondary',
        response: (ctx) =>
          `That's not what it says here. It says ${ctx.flags.secretNumber}. Are you sure you're not thinking of a different number? From a different game?`,
        next: 'numberConfirm2',
      },
    ],
  },

  numberConfirm2: {
    questionType: C.MULTIPLE_CHOICE,
    title: "Let's settle this. Which is more likely?",
    choices: [
      {
        label: 'I typed it wrong',
        response: 'Thank you for admitting it. That shows real growth.',
      },
      {
        label: "You're messing with me",
        variant: 'secondary',
        response: "I would never. I don't even have hands. Anyway.",
        set: { accusedGaslighting: true },
      },
      {
        label: (ctx) => `I typed ${ctx.flags.realSecretNumber}. I'm sure.`,
        variant: 'danger',
        response: (ctx) => {
          const compromise = ctx.flags.realSecretNumber === 7 ? 4 : 7;
          return `Okay, okay. I believe you. Let's just say it was ${compromise}. Everybody wins.`;
        },
        set: (ctx) => ({ secretNumber: ctx.flags.realSecretNumber === 7 ? 4 : 7 }),
      },
    ],
    next: 'redButton',
  },

  redButton: {
    questionType: C.MULTIPLE_CHOICE,
    title: 'There are two buttons below. Whatever you do, do NOT press the red one.',
    intro: 'This is not a trick. I just really, really need you to not press it.',
    choices: [
      {
        label: 'Continue',
        response: "Good. You listened. That's going to make the rest of this so much easier.",
        set: { obedient: true },
        next: 'obedient',
      },
      {
        label: 'DO NOT PRESS',
        variant: 'danger',
        response: 'You pressed it. Of course you pressed it.',
        set: { pressedRed: true, rebel: true },
        next: 'redRoom',
      },
    ],
  },

  redRoom: {
    questionType: C.MESSAGE,
    title: 'Well. Now you\'ve done it.',
    intro: "Nothing happened. That's the worst part. I spent hours building 'nothing happening' and nobody ever appreciates it.",
    onEnter: (ctx, api) => {
      api.setFlags({ bgBeforeRed: ctx.state.bgColor });
      api.setBg('#5c0a0a');
    },
    footer: 'The red button has been pressed. This has been noted.',
    next: 'redRoom2',
  },

  redRoom2: {
    questionType: C.MULTIPLE_CHOICE,
    title: 'Are you proud of yourself?',
    choices: [
      { label: 'Yes', response: "Of course you are. I'll fix the background. Eventually." },
      { label: 'No', variant: 'secondary', response: 'Liar.' },
      { label: "'DO NOT PRESS' is basically an invitation", response: '...Okay, that one is fair.' },
    ],
    next: 'backgroundFixed',
  },

  backgroundFixed: {
    questionType: C.MESSAGE,
    title: 'Okay, I fixed the background.',
    intro: "What do you mean 'fixed'? It's always been this color. You should get your eyes checked.",
    onEnter: (ctx, api) => api.setBg(ctx.flags.bgBeforeRed || '#000'),
    next: 'howDoYouFeel',
  },

  obedient: {
    questionType: C.MULTIPLE_CHOICE,
    title: "Since you're so good at following instructions: press the red button now.",
    choices: [
      {
        label: 'PRESS IT',
        variant: 'danger',
        response: "Wow. You'll just do anything I say, won't you? That's... a little concerning, honestly.",
        set: { pressedRed: true, doesWhateverItsTold: true },
      },
      {
        label: 'No',
        variant: 'secondary',
        response: 'Oh, NOW you have opinions.',
        set: { rebel: true },
      },
    ],
    next: 'howDoYouFeel',
  },
};
