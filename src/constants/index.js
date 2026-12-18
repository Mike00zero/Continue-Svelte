// Question types
export const WHATS_YOUR_NAME = 'WHATS_YOU_NAME';
export const BACKGROUND_COLOR = 'BACKGROUND_COLOR';
export const CLICK_THE_BUTTON = 'CLICK_THE_BUTTON';
export const MULTIPLE_CHOICE = 'MULTIPLE_CHOICE';
export const TEXT_ANSWER = 'TEXT_ANSWER';
export const MESSAGE = 'MESSAGE';
export const WAITING_ROOM = 'WAITING_ROOM';
export const THE_END = 'THE_END';

// Store actions
export const ANSWER_QUESTION = 'ANSWER_QUESTION';
export const RESET_GAME = 'RESET_GAME';
export const SET_QUESTION_KEY = 'SET_QUESTION_KEY';
export const SET_PLAYER_NAME = 'SET_PLAYER_NAME';
export const SET_BG_COLOR = 'SET_BG_COLOR';
export const SET_COLOR_CHANGE_OPTION = 'SET_COLOR_CHANGE_OPTION';
export const SET_RESPONSE = 'SET_RESPONSE';
export const SET_FORCE_HIDE_BTNS = 'SET_FORCE_HIDE_BTNS';
export const SET_REFRESH_COUNT = 'SET_REFRESH_COUNT';
export const SET_FLAGS = 'SET_FLAGS';
export const SET_NODE_STATE = 'SET_NODE_STATE';
export const SET_NOTICE = 'SET_NOTICE';

export const FIRST_QUESTION_KEY = 'whatsYourName';
export const STORAGE_KEY = 'savedGameState';
export const SAVE_VERSION = 2;

export const commonNames = [
  'James', 'John', 'Robert', 'Michael', 'Mike', 'William', 'David', 'Richard',
  'Joseph', 'Thomas', 'Charles', 'Mary', 'Patricia', 'Jennifer', 'Linda',
  'Elizabeth', 'Barbara', 'Susan', 'Jessica', 'Sarah', 'Karen',
];

export const uncommonNames = [
  'Orion', 'Cassian', 'Zephyr', 'Soren', 'Thorne', 'Kael', 'Lucian', 'Elowen',
  'Seraphina', 'Lyra', 'Azriel', 'Caius', 'Indira', 'Nova', 'Calliope', 'Briar',
  'Evander', 'Selene', 'Dorian', 'Vesper',
];

// Shown in the terminal when the player refreshes mid-game. Escalates with each refresh.
export const refreshLines = [
  "Did you just refresh the page? ...No. You wouldn't do that. Must have been a glitch on my end.",
  "You refreshed again. Just so you know, refreshing doesn't undo anything. I remember everything, {name}.",
  "That's three refreshes. I'm writing these down.",
  "What refresh? The page has been open this whole time. Are you feeling okay?",
  "Refreshing is not a strategy, {name}. It's a cry for help.",
  "I put you right back where you were. You're welcome. Again.",
  "Every time you refresh, a tiny progress bar somewhere loses its job.",
];

export const returnLines = [
  "Oh. You're back. You left in the middle of a question. Rude, but I saved your spot.",
  "Welcome back, {name}. I didn't move. I can't move. I just sat here. Waiting.",
  "You closed the tab. I noticed. I'm not mad. I'm just writing it down.",
];
