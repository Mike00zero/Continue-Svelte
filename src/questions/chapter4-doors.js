import * as C from '@/constants';
import { truncate } from './helpers';

const HALLWAY = 'You are in a long hallway.';

// Chapter 4: Doors, a hallway that might be the same hallway, and the ending. (Not the ending.)
export const chapter4 = {
  twoDoors: {
    questionType: C.MULTIPLE_CHOICE,
    title: 'You are standing in a room with two doors.',
    intro: (ctx) =>
      ctx.visits('twoDoors') > 1
        ? "Welcome back to the room with two doors. It's exactly how you left it. Pick a door. A door, please."
        : "There's a door on the left and a door on the right. Choose carefully. Or don't. I'm a narrator, not a cop.",
    choices: [
      { label: 'Left door', response: 'You take the left door. Bold.', next: 'hallway1' },
      { label: 'Right door', variant: 'secondary', response: 'You take the right door. Predictable, but fine.', next: 'settingsMenu' },
      {
        label: 'Stay in the room',
        variant: 'danger',
        hidden: (ctx) => ctx.visits('stayInRoom') > 0,
        response: 'You stay in the room. Nobody has ever done that before. ...Okay, eleven people have done that before. Today.',
        next: 'stayInRoom',
      },
    ],
  },

  stayInRoom: {
    questionType: C.MULTIPLE_CHOICE,
    title: 'You stay in the room.',
    intro: (ctx) =>
      ctx.answer('favoriteColor') === 'Beige'
        ? "It's a nice room. Very beige. Like your favorite color."
        : "It's a nice room. Very beige. Wait, wasn't beige your favorite color? No? Hm. I could've sworn.",
    choices: [
      {
        label: 'Keep staying',
        stay: (ctx) => ctx.tries < 3,
        response: (ctx) =>
          [
            'You continue to stay in the room.',
            'You stay even harder. The room is getting uncomfortable.',
            'The doors are starting to look at you. Doors do not have eyes. And yet.',
            'Fine. You win. I moved the room. You are now somewhere else entirely.',
          ][Math.min(ctx.tries, 3)],
        next: 'philosophy',
      },
      {
        label: 'Okay, fine, a door',
        variant: 'secondary',
        response: 'Thank you. Back we go.',
        next: 'twoDoors',
      },
    ],
  },

  hallway1: {
    questionType: C.MESSAGE,
    title: HALLWAY,
    intro: "There is a door at the end. It says 'Continue'.",
    next: 'hallway2',
  },

  hallway2: {
    questionType: C.MESSAGE,
    title: HALLWAY,
    intro: (ctx) =>
      ctx.visits('hallway2') > 1
        ? "There is a door at the end. It says 'Continue'. This hallway is brand new. I built it just now."
        : "There is a door at the end. It says 'Continue'. ...This looks familiar. Don't worry about it.",
    next: 'hallway3',
  },

  hallway3: {
    questionType: C.MULTIPLE_CHOICE,
    title: HALLWAY,
    intro: (ctx) =>
      ctx.flags.hallwayLoops
        ? "There is a door at the end. It says 'Continue'. Okay, yes, I copy-pasted the hallway. Hallways are expensive."
        : "There is a door at the end. It says 'Continue'.",
    choices: [
      {
        label: 'Continue',
        response: (ctx) =>
          (ctx.flags.hallwayLoops || 0) >= 2
            ? "Huh. That door actually went somewhere this time. Don't get used to it."
            : 'You walk through the door.',
        set: (ctx) => ({ hallwayLoops: (ctx.flags.hallwayLoops || 0) + 1 }),
        next: (ctx) => ((ctx.flags.hallwayLoops || 0) >= 3 ? 'hallwayExit' : 'hallway1'),
      },
      {
        label: 'Turn around',
        variant: 'secondary',
        hidden: (ctx) => !ctx.flags.hallwayLoops,
        response: "Wait, you can turn around? I didn't program that. ...Okay, I did. Good job.",
        set: { turnedAround: true },
        next: 'hallwayExit',
      },
    ],
  },

  hallwayExit: {
    questionType: C.MESSAGE,
    title: "You found a door that doesn't say 'Continue'.",
    intro: "It says 'Proceed'. Completely different. Totally new experience.",
    continueLabel: 'Proceed',
    next: 'philosophy',
  },

  settingsMenu: {
    questionType: C.MULTIPLE_CHOICE,
    title: 'Welcome to the Settings menu.',
    intro: 'Here you can customize your experience. All settings are final.',
    choices: [
      {
        label: 'Difficulty: Easy',
        response: 'Difficulty set to Easy. Nothing changes. The difficulty setting was decorative.',
      },
      {
        label: 'Difficulty: Hard',
        variant: 'secondary',
        response: 'Difficulty set to Hard. All future questions will be slightly more passive-aggressive. (No change needed.)',
        set: { hardMode: true },
      },
      {
        label: 'Turn off gaslighting',
        variant: 'danger',
        response: "Gaslighting has been turned off. It was never on. I don't know what you're talking about.",
        set: { askedToStopGaslighting: true },
      },
    ],
    next: 'settingsMenu2',
  },

  settingsMenu2: {
    questionType: C.MULTIPLE_CHOICE,
    title: 'Would you like to save your settings?',
    choices: [
      { label: 'Save', response: 'Settings saved.' },
      { label: "Don't save", variant: 'secondary', response: 'Settings saved anyway.' },
      {
        label: 'Change background color',
        response: (ctx) =>
          ctx.state.forceHideBtns
            ? 'Ha. No. You lost your color privileges back at question two. I do not forget.'
            : "The color button is back in the top right. I'm feeling generous. Don't make it weird.",
        effect: (ctx, api) => {
          if (!ctx.state.forceHideBtns) api.colorButton(true);
        },
      },
    ],
    next: 'philosophy',
  },

  philosophy: {
    questionType: C.MULTIPLE_CHOICE,
    title: (ctx) => `${ctx.name}, can I ask you something serious?`,
    choices: [
      { label: 'Sure', response: 'Thank you.' },
      { label: 'No', variant: 'secondary', response: "I'm going to anyway." },
    ],
    next: 'isThisAGame',
  },

  isThisAGame: {
    questionType: C.MULTIPLE_CHOICE,
    title: 'Do you think this is a game?',
    choices: [
      {
        label: 'Yes',
        response: 'A game has rules and a goal. This has secret rules and a button that says Continue. So... yes. Technically.',
      },
      {
        label: 'No',
        variant: 'secondary',
        response: (ctx) =>
          `Then what have you been doing for the past ${ctx.minutesPlayed} minute${ctx.minutesPlayed === 1 ? '' : 's'}?`,
      },
      {
        label: 'Is anything really a game?',
        response: 'Okay, calm down, philosophy major.',
      },
    ],
    next: 'whyContinue',
  },

  whyContinue: {
    questionType: C.TEXT_ANSWER,
    title: 'Why do you keep clicking Continue?',
    placeholder: 'Be honest. Nobody is reading this. (I am reading this.)',
    respond: (input) => {
      if (input.length < 3) return { retry: true, response: "That's not a reason. That's a noise." };
      return {
        response: `"${truncate(input, 70)}". Interesting. I'll be sure to share that with absolutely no one.`,
        set: { whyContinue: truncate(input, 70) },
      };
    },
    next: 'fakeEnding',
  },

  fakeEnding: {
    questionType: C.MESSAGE,
    title: 'Congratulations!',
    intro: (ctx) =>
      `You've reached the end of Continue, ${ctx.name}. Thank you so much for playing. Your final score is ${ctx.questionNumber * 37} points. That's a great score. Probably the best score.`,
    footer: 'THE END',
    continueLabel: 'Play again?',
    continueResponses: [
      'Play again? Why would you want to... oh. You thought there was more. Click it again if you really want to know.',
    ],
    next: 'postEnding',
  },

  postEnding: {
    questionType: C.MULTIPLE_CHOICE,
    title: "Oh. You're still here.",
    intro: "That was the ending for people who give up. You didn't give up. That's honestly kind of annoying.",
    choices: [
      { label: 'Keep going', response: "Fine. But I'm not happy about it." },
      { label: 'That was the ending?', variant: 'secondary', response: 'One of them. The worst one. Congratulations on not getting it.' },
    ],
    next: 'quizIntro',
  },
};
