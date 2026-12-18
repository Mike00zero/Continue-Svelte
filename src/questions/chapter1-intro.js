import * as C from '@/constants';
import { capitalize, truncate } from './helpers';

// Chapter 1: Hello. Your name. A button. Getting to know you.
export const chapter1 = {
  whatsYourName: {
    step: 1,
    questionType: C.WHATS_YOUR_NAME,
    questionTitle: (ctx) =>
      ctx.playAttempts > 1
        ? 'Lets start off easy...What is your name? (Have we met?)'
        : 'Lets start off easy...What is your name?',
    textboxPlaceholderText: (ctx) => {
      const last = ctx.state.previousNames?.at(-1);
      return last
        ? `Type your name... it's not ${last}, is it? No. We've never met.`
        : 'Type your name... or something profound... or just lie.';
    },
    questions: [{ nextQuestionKey: 'lightOrDarkBackground' }],
  },

  lightOrDarkBackground: {
    step: 2,
    questionType: C.BACKGROUND_COLOR,
    response: "Dont' worry, you can change this later on.",
    questionTitle: 'What background mode do you prefer?',
    questions: [{ nextQuestionKey: 'clickTheButton' }],
  },

  clickTheButton: {
    step: 3,
    questionType: C.CLICK_THE_BUTTON,
    title: 'This one should be easy... Just click the button below.',
    intro: '',
    buttonLabel: 'Click Me!',
    onClick: (ctx, clicks) => {
      if (clicks === 1) return { response: 'Wow. You clicked it. Truly, the hardest part is behind you.', label: 'Click Me Again!' };
      if (clicks === 2) return { response: "Sorry, that one didn't count. I blinked.", label: 'Click Me Again!' };
      if (clicks === 3) return { response: 'Okay, I saw that one. Very good. One more time. Just to be sure.', label: 'Click Me (last time, promise)', runaway: true };
      return {
        done: true,
        response: clicks > 4
          ? "Fine. You win. Here's a Continue button. Try not to click it too much."
          : 'Wow, you caught it. Fine. Here is a Continue button. Try not to click it too much.',
      };
    },
    next: 'welcome',
  },

  welcome: {
    questionType: C.MESSAGE,
    title: (ctx) =>
      ctx.playAttempts > 1
        ? `Welcome to Continue, ${ctx.name}. It's so nice to meet you for the first time.`
        : `Welcome to Continue, ${ctx.name}.`,
    intro: "This is a game where I ask questions and you answer them. That's it. That's the whole game. There are no tricks. I want to be very clear about that up front.",
    continueResponses: [
      'Seriously. No tricks.',
    ],
    next: 'rules',
  },

  rules: {
    questionType: C.MULTIPLE_CHOICE,
    title: 'Before we go any further, do you agree to the rules?',
    intro: 'The rules are very simple. They are also secret.',
    choices: [
      {
        label: 'I agree',
        response: "Wonderful. You've agreed to the rules. No take-backs.",
        set: { agreedToRules: true },
        next: 'favoriteColor',
      },
      {
        label: 'What are the rules?',
        variant: 'secondary',
        stay: true,
        removeOnPick: true,
        response: "I just told you. They're secret. Do you agree or not?",
      },
      {
        label: "I don't agree",
        variant: 'danger',
        response: "That's fine. Disagreeing with the rules is rule number four. So you're following the rules either way.",
        set: { agreedToRules: false },
        next: 'favoriteColor',
      },
    ],
  },

  favoriteColor: {
    questionType: C.MULTIPLE_CHOICE,
    title: "What's your favorite color?",
    intro: 'This is important. I will remember it forever.',
    choices: [
      { label: 'Red', response: 'Red. Bold. Aggressive. Honestly a bit of a red flag.' },
      { label: 'Blue', variant: 'secondary', response: 'Blue. The most popular answer. Very brave of you to be so average.' },
      { label: 'Green', response: "Green. Like the text in this terminal. I'm flattered. Truly." },
      { label: "That's personal", value: 'Beige', variant: 'secondary', response: "I respect your privacy. I've written down 'beige.'" },
    ],
    next: 'favoriteAnimal',
  },

  favoriteAnimal: {
    questionType: C.TEXT_ANSWER,
    title: 'What is your favorite animal?',
    placeholder: 'Choose wisely. This will come up later. (It will not come up later.)',
    respond: (input) => {
      const animal = input.toLowerCase();
      if (animal.length < 2) return { retry: true, response: "That's not an animal. That's a keyboard accident." };
      if (/cat|kitten/.test(animal)) return { response: 'A cat. Of course. It ignores you, you ignore my instructions. Perfect match.' };
      if (/dog|pup/.test(animal)) return { response: 'A dog. Loyal. Easily excited by buttons. I see the resemblance.' };
      if (/human|person|people|me\b/.test(animal)) return { response: "Technically correct. The worst kind of correct. I'm writing down 'raccoon.'", value: 'raccoon' };
      if (/^(no|none|nothing|idk)$/.test(animal)) return { retry: true, response: "Everyone has a favorite animal. Even me. Mine is the cursor. It's a kind of mouse." };
      return { response: `${capitalize(truncate(input, 30))}? I've never heard of that animal. I'm going to assume you made it up. Moving on.` };
    },
    next: 'coffeeOrTea',
  },

  coffeeOrTea: {
    questionType: C.MULTIPLE_CHOICE,
    title: 'Coffee or tea?',
    choices: [
      { label: 'Coffee', response: 'Coffee. That explains the clicking speed.' },
      { label: 'Tea', variant: 'secondary', response: "Tea. Calm. Patient. You'll need that later." },
      { label: 'Water', response: 'Water. Hydrated AND boring. Impressive combination.' },
      {
        label: 'Neither',
        variant: 'secondary',
        stay: true,
        removeOnPick: true,
        response: "'Neither' is not a beverage. Pick one.",
      },
    ],
    next: 'enjoyingSoFar',
  },

  enjoyingSoFar: {
    questionType: C.MULTIPLE_CHOICE,
    title: 'Be honest. Are you enjoying this so far?',
    choices: [
      {
        label: 'Yes!',
        response: "Great! That's the right answer. I'm so glad we agree.",
        set: { enjoying: true },
        next: 'trust',
      },
      {
        label: "It's okay",
        variant: 'secondary',
        response: "'Okay.' Wow. I've been working on this for weeks. Okay.",
        next: 'feelingsHurt',
      },
      {
        label: 'No',
        variant: 'danger',
        runaway: 5,
        value: 'Yes!',
        response: "You clicked 'Yes!'. I saw it. I'm so glad you're having fun.",
        set: { enjoying: true, saidNoToEnjoying: true },
        next: 'trust',
      },
    ],
  },

  feelingsHurt: {
    questionType: C.MULTIPLE_CHOICE,
    title: 'Sorry. Give me a second.',
    intro: '...',
    choices: [
      {
        label: 'Are you okay?',
        response: "I'm fine. I'm a website. Websites don't have feelings. Let's just move on before I cry into the CSS.",
      },
      {
        label: 'Take your time',
        variant: 'secondary',
        response: "Thank you. That was very kind. I'm going to remember that.",
        set: { kind: true },
      },
    ],
    next: 'trust',
  },
};
