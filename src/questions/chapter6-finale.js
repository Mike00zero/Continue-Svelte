import * as C from '@/constants';

const SENTENCE = 'i will not refresh the page';

// Chapter 6: Almost there. (Not almost there.) The real ending.
export const chapter6 = {
  almostThere: {
    questionType: C.MESSAGE,
    title: "We're almost at the end.",
    intro: 'No, really this time. I can feel it.',
    next: 'notAlmostThere',
  },

  notAlmostThere: {
    questionType: C.MESSAGE,
    title: "We're not almost at the end.",
    intro: 'I felt it wrong. My bad.',
    footer: (ctx) => `Question ${ctx.questionNumber} of ${ctx.questionNumber + 40}.`,
    next: 'typeTheSentence',
  },

  typeTheSentence: {
    questionType: C.TEXT_ANSWER,
    title: 'Type this sentence exactly: "I will not refresh the page."',
    placeholder: 'Exactly. Every letter.',
    respond: (input, ctx) => {
      const cleaned = input.toLowerCase().replace(/[.!\s]+$/g, '').replace(/\s+/g, ' ').trim();
      if (cleaned !== SENTENCE) {
        return { retry: true, response: "That's not what I asked you to type. Try again. Slowly. Like you mean it." };
      }
      const promise = ctx.refreshCount
        ? ` ...though we both know that's a lie. You've refreshed ${ctx.refreshCount} time${ctx.refreshCount === 1 ? '' : 's'} already.`
        : '';
      return { response: `You typed "I will not refresh the paeg." Close enough. I'll allow it.${promise}` };
    },
    onRefresh: 'You literally JUST promised. Okay. Type it again, and this time mean it.',
    next: 'mirror',
  },

  mirror: {
    questionType: C.MULTIPLE_CHOICE,
    title: 'What do you see when you look at this screen?',
    choices: [
      { label: 'Questions', response: 'And yet, no answers. Deep.' },
      { label: 'Myself', variant: 'secondary', response: 'Gross. I mean, great.' },
      { label: 'A cry for help', variant: 'danger', response: 'Rude. Accurate, but rude.' },
    ],
    next: 'whoAmI',
  },

  whoAmI: {
    questionType: C.MULTIPLE_CHOICE,
    title: 'Do you know who I am?',
    choices: [
      { label: 'The narrator', response: "I prefer 'Question Enthusiast'." },
      { label: 'A website', variant: 'secondary', response: "I'm much more than a website. I'm a website with a terminal." },
      {
        label: 'Someone who lies a lot',
        variant: 'danger',
        response: 'I have never lied to you. Not once. Ask anyone. Ask the red button.',
        set: { calledNarratorALiar: true },
      },
    ],
    next: 'lastFavor',
  },

  lastFavor: {
    questionType: C.CLICK_THE_BUTTON,
    title: 'Can you do me one last favor?',
    intro: "Don't click the button below. That's the favor. Just... don't.",
    buttonVariant: 'danger',
    buttonLabel: (ctx, clicks) => ['Do not click', 'Seriously, do not click', 'PLEASE'][Math.min(clicks, 2)],
    onClick: (ctx, clicks) => {
      if (clicks === 1) return { response: 'You clicked it.' };
      if (clicks === 2) return { response: 'You clicked it AGAIN.', runaway: true };
      return {
        done: true,
        response: "I knew you would. Honestly? That's why I like you. Also it was the only way forward. Don't tell anyone.",
      };
    },
    next: 'memoryLane',
  },

  memoryLane: {
    questionType: C.MESSAGE,
    title: "Let's look back on everything we've been through.",
    intro: (ctx) => {
      const color = ctx.flags.fakeColor || ctx.answer('favoriteColor') || 'beige';
      const animal = ctx.answer('favoriteAnimal') || 'platypus';
      const red = ctx.flags.pressedRed ? 'pressed the red button' : "didn't press the red button (allegedly)";
      const refreshes = ctx.refreshCount
        ? `refreshed the page ${ctx.refreshCount} time${ctx.refreshCount === 1 ? '' : 's'}. I counted.`
        : 'refreshed the page zero times. Or so you think.';
      return `Your name is ${ctx.state.playerName}. Your favorite color is ${color}. Your favorite animal is the ${animal}. You ${red}. And you ${refreshes}`;
    },
    continueLabel: 'Good times',
    next: 'finalQuestion',
  },

  finalQuestion: {
    questionType: C.MULTIPLE_CHOICE,
    title: 'This is the final question.',
    intro: "For real. I promise. Pinky promise. I don't have pinkies, so it's a cursor promise.",
    choices: [
      { label: 'Okay', response: 'Okay.' },
      {
        label: "You've said that before",
        variant: 'secondary',
        response: "Have I? I don't remember that. You must be thinking of a different narrator.",
      },
    ],
    next: 'finalQuestion2',
  },

  finalQuestion2: {
    questionType: C.MULTIPLE_CHOICE,
    title: 'Do you want to continue?',
    intro: 'Take your time. This one matters.',
    choices: [
      { label: 'Yes', immediate: true, next: 'theEnd' },
      {
        label: 'No',
        variant: 'secondary',
        stay: true,
        removeOnPick: (ctx) => ctx.tries >= 2,
        response: (ctx) =>
          [
            'Then why are you still here?',
            "You can close the tab, you know. I'm not stopping you. (Please don't close the tab.)",
            "Okay. 'No' is no longer an option. It's for your own good.",
          ][Math.min(ctx.tries, 2)],
      },
    ],
  },

  theEnd: {
    questionType: C.THE_END,
    title: 'The End.',
    intro: (ctx) =>
      `Thanks for playing, ${ctx.state.playerName}. You actually made it. I lied to you a lot along the way. Probably. I don't remember. Anyway, here's how you did.`,
    stayText: "Good choice. Stay as long as you like. There's nothing else here. I checked.",
    onEnter: (ctx, api) => api.setFlags({ finishedAt: Date.now() }),
    footer: 'There was definitely an ending. You found it. Probably.',
    stats: (ctx) => {
      const { state, flags } = ctx;
      return [
        { label: 'Name', value: flags.realName && flags.realName !== state.playerName ? `${state.playerName} (formerly ${flags.realName})` : state.playerName },
        { label: 'Questions answered', value: state.answers.length },
        { label: 'Times you refreshed', value: state.refreshCount },
        { label: 'Minutes spent here', value: ctx.minutesPlayed },
        { label: 'Red button', value: flags.pressedRed ? 'Pressed' : 'Not pressed (allegedly)' },
        { label: 'Quiz score', value: `${flags.quizScore || 0} / 4` },
        { label: 'Times I lied to you', value: 'None' },
        { label: 'Playthrough', value: `#${ctx.playAttempts}` },
      ];
    },
  },
};
