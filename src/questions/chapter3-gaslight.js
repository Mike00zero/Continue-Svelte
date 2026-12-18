import * as C from '@/constants';
import { otherThan, mutateName } from './helpers';

const SEASONS = ['Spring', 'Summer', 'Fall', 'Winter'];
const FAKE_COLORS = ['Orange', 'Purple', 'Mauve', 'Chartreuse', 'Beige', 'Teal'];

// Chapter 3: Everything is fine. Nothing is being misremembered. You're overthinking it.
export const chapter3 = {
  howDoYouFeel: {
    questionType: C.MULTIPLE_CHOICE,
    title: (ctx) => `How are you feeling, ${ctx.name}?`,
    choices: [
      { label: 'Good', response: 'Good! Me too. We are both good. This is going great.' },
      { label: 'Confused', variant: 'secondary', response: 'Confused? About what? Everything has been extremely normal.' },
      {
        label: 'Gaslit',
        variant: 'danger',
        response: "Gaslit? That's a strong word. I've never done that. Maybe you're thinking of a different website.",
        set: { saidGaslit: true },
      },
    ],
    next: 'rememberColor',
  },

  rememberColor: {
    questionType: C.MULTIPLE_CHOICE,
    onEnter: (ctx, api) => {
      api.setFlags({ fakeColor: otherThan(FAKE_COLORS, ctx.answer('favoriteColor'), ctx.name) });
    },
    title: (ctx) => `Earlier you told me your favorite color was ${ctx.flags.fakeColor}. Is that still true?`,
    choices: [
      {
        label: 'Yes',
        response: "Great! I love that you're consistent.",
        set: { acceptedFakeColor: true },
      },
      {
        label: (ctx) => `No, I said ${ctx.answer('favoriteColor')}`,
        variant: 'secondary',
        response: (ctx) =>
          `${ctx.answer('favoriteColor')}? No... I have ${ctx.flags.fakeColor} written right here. In pen. I don't make mistakes in pen.`,
      },
      {
        label: 'I never said that',
        variant: 'danger',
        response: (ctx) =>
          ctx.flags.trusts
            ? 'You did. It was right after you said you trusted me. You remember that part, right?'
            : "You did. It was right around when you said you didn't trust me. Funny how that works.",
      },
    ],
    next: 'nameDrift',
  },

  nameDrift: {
    questionType: C.MULTIPLE_CHOICE,
    onEnter: (ctx, api) => {
      api.setFlags({ realName: ctx.name, driftName: mutateName(ctx.name) });
    },
    title: (ctx) => `By the way, it's ${ctx.flags.driftName}, right? I want to make sure I'm saying it right.`,
    choices: [
      {
        label: (ctx) => `Yes, ${ctx.flags.driftName}`,
        response: 'Perfect. Exactly how you typed it.',
        set: { acceptedDriftName: true },
        effect: (ctx, api) => api.setName(ctx.flags.driftName),
      },
      {
        label: (ctx) => `No, it's ${ctx.flags.realName}`,
        variant: 'secondary',
        response: (ctx) =>
          `Hm. You definitely typed ${ctx.flags.driftName}. But sure. I'll call you ${ctx.flags.realName}. For now.`,
      },
    ],
    next: 'favoriteSeason',
  },

  favoriteSeason: {
    questionType: C.MULTIPLE_CHOICE,
    title: "What's your favorite season?",
    choices: SEASONS.map((season) => ({
      label: season,
      response: (ctx) => {
        const lie = otherThan(SEASONS, season, ctx.name);
        return `You already answered this. You said ${lie}. I'm not going to ask again.`;
      },
      set: (ctx) => ({ fakeSeason: otherThan(SEASONS, season, ctx.name) }),
    })),
    next: 'favoriteSeasonAgain',
  },

  favoriteSeasonAgain: {
    questionType: C.MULTIPLE_CHOICE,
    title: "What's your favorite season?",
    intro: 'This is a completely new question. Never been asked before.',
    choices: SEASONS.map((season, index) => ({
      label: season,
      variant: index % 2 ? 'secondary' : '',
      response: (ctx) =>
        season === ctx.flags.fakeSeason
          ? "Thank you. That's the first time you've ever answered that question."
          : `Interesting. Last time you said ${ctx.flags.fakeSeason}. People change, I guess.`,
    })),
    next: 'progressReport',
  },

  progressReport: {
    questionType: C.MESSAGE,
    title: 'Progress report',
    intro: (ctx) => `You are currently ${Math.min(91, ctx.questionNumber * 4)}% of the way through the game.`,
    footer: 'Progress: yes',
    continueResponses: [
      "Sorry, that was a typo. You're at 4%.",
      'Recalculating... 61%! ...No. 3%. Okay. Moving on. Stop looking at me like that.',
    ],
    next: 'breakTime',
  },

  breakTime: {
    questionType: C.MULTIPLE_CHOICE,
    title: "You've been answering a lot of questions. Would you like to take a break?",
    choices: [
      { label: 'Yes, please', response: "Great idea. Let's take a short break." },
      {
        label: 'No, keep going',
        variant: 'secondary',
        response: (ctx) =>
          ctx.flags.agreedToRules
            ? 'Too bad. Breaks are mandatory. It was in the rules. The secret ones. That you agreed to.'
            : "Too bad. Breaks are mandatory. It's in the rules. The ones you didn't agree to. They still apply.",
      },
    ],
    next: 'waitingRoom',
  },

  waitingRoom: {
    questionType: C.WAITING_ROOM,
    title: 'Break time. Relax.',
    duration: 40,
    refreshPenalty: 10,
    intro: 'Just relax. The button will let you continue when the break is over.',
    messages: [
      { at: 6, text: 'Breathe in.' },
      { at: 10, text: 'Breathe out.' },
      { at: 15, text: "You're not relaxing. I can tell." },
      { at: 21, text: 'Think about something calming. Like a progress bar that only goes up.' },
      { at: 28, text: "Don't refresh. Refreshing is the opposite of relaxing." },
      { at: 34, text: 'Almost there...' },
    ],
    bumpText: 'Just kidding. A few more seconds. You were rushing it.',
    doneText: (ctx) => `Break's over. Feel refreshed? Get it? ...Because you ${ctx.refreshCount ? `refreshed ${ctx.refreshCount} times` : "didn't refresh"}. Moving on.`,
    continueLabel: "I'm relaxed",
    next: 'clickCounter',
  },

  clickCounter: {
    questionType: C.CLICK_THE_BUTTON,
    title: "Okay, break's over. Click this button 25 times.",
    intro: "Don't worry, I'll keep count.",
    buttonLabel: (ctx, clicks) => `Clicked ${clicks} / 25`,
    onClick: (ctx, clicks) => {
      const data = ctx.nodeState.data || {};

      if (clicks === 19 && !data.lostCount) {
        return {
          clicks: 12,
          data: { lostCount: true },
          response: 'Wait, I lost count. We were at 12, right? Yeah. 12. Keep going.',
        };
      }
      if (clicks >= 25) {
        return {
          done: true,
          response: data.lostCount
            ? '25! Well, 32 if you count the ones I lost. I do not count those.'
            : '25! Incredible. Your finger must be exhausted. I am very proud of it.',
        };
      }
      if (clicks === 5) return { response: 'Five. Great pace.' };
      if (clicks === 10) return { response: "Ten. You're a natural." };
      if (clicks === 15) return { response: 'Fifteen. Is this fun? Be honest. Actually, keep clicking.' };
      if (clicks === 22) return { response: 'Almost there. Do not stop now. I mean it.' };
      return {};
    },
    next: 'twoDoors',
  },
};
