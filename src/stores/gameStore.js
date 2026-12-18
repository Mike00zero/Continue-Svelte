import { writable } from 'svelte/store';
import { questions } from './gameQuestionsStore';
import * as C from '@/constants';

// Everything in here is saved to localStorage after every change, so a refresh
// (or closing the tab) drops the player right back where they were.
// Note: `questions` is intentionally NOT part of the saved state. They contain
// functions, which don't survive JSON, and we always want the latest copy.
const initialState = {
  version: C.SAVE_VERSION,
  nextQuestionKey: C.FIRST_QUESTION_KEY,
  playAttempts: 1,
  playerName: '',
  bgColor: '#000',
  answers: [],          // [{ key, value, at }]
  flags: {},            // anything the questions want to remember
  visits: {},           // { questionKey: timesVisited }
  history: [],          // question keys in the order they were reached
  nodeState: {},        // progress inside the current question (survives refresh)
  notice: null,         // one-off terminal message (refresh / welcome back)
  colorChangeOption: null,
  forceHideBtns: false,
  overrideResponse: '',
  refreshCount: 0,
  startedAt: null,
  previousNames: [],
};

const saveState = (state = {}) => {
  try {
    localStorage.setItem(C.STORAGE_KEY, JSON.stringify(state));
  } catch (error) {
    console.error('Error saving game state:', error);
  }
};

const loadState = () => {
  const savedState = localStorage.getItem(C.STORAGE_KEY);
  if (!savedState) return null;

  try {
    const parsedState = JSON.parse(savedState);
    // Old saves (v1) stored the questions object too; drop it.
    delete parsedState.questions;
    const merged = { ...initialState, ...parsedState, version: C.SAVE_VERSION };

    if (!questions[merged.nextQuestionKey]) {
      merged.nextQuestionKey = C.FIRST_QUESTION_KEY;
      merged.nodeState = {};
    }

    return merged;
  } catch (error) {
    console.error('Error parsing saved game state:', error);
    return null;
  }
};

/**
 * @param {any} state
 * @param {{ type: string; payload?: any; }} action
 */
function reducer(state, action) {
  switch (action.type) {
    case C.ANSWER_QUESTION:
      return { ...state, answers: [...state.answers, action.payload] };

    case C.RESET_GAME:
      // "Starting over" doesn't make the game forget you. Obviously.
      return {
        ...initialState,
        playAttempts: (state.playAttempts || 1) + 1,
        previousNames: [...(state.previousNames || []), state.playerName].filter(Boolean),
      };

    case C.SET_QUESTION_KEY:
      return {
        ...state,
        nextQuestionKey: action.payload,
        nodeState: {},
        notice: null,
        overrideResponse: '',
        history: [...state.history, action.payload],
        visits: { ...state.visits, [action.payload]: (state.visits[action.payload] || 0) + 1 },
        startedAt: state.startedAt || Date.now(),
      };

    case C.SET_PLAYER_NAME:
      return { ...state, playerName: action.payload };

    case C.SET_BG_COLOR:
      return { ...state, bgColor: action.payload };

    case C.SET_COLOR_CHANGE_OPTION:
      return { ...state, colorChangeOption: action.payload };

    case C.SET_RESPONSE:
      return { ...state, overrideResponse: action.payload };

    case C.SET_FORCE_HIDE_BTNS:
      return { ...state, forceHideBtns: action.payload };

    case C.SET_REFRESH_COUNT:
      return { ...state, refreshCount: action.payload };

    case C.SET_FLAGS:
      return { ...state, flags: { ...state.flags, ...action.payload } };

    case C.SET_NODE_STATE:
      // Any interaction clears the refresh / welcome-back notice.
      return { ...state, notice: null, nodeState: { ...state.nodeState, ...action.payload } };

    case C.SET_NOTICE:
      return { ...state, notice: action.payload };

    default:
      return state;
  }
}

function createGameStore() {
  const params = new URLSearchParams(window.location.search);

  // Dev helper: visit /?reset to wipe your save.
  if (params.has('reset')) {
    localStorage.removeItem(C.STORAGE_KEY);
    window.history.replaceState(null, '', window.location.pathname);
  }

  const loadedState = loadState() || initialState;
  const store = writable({ ...loadedState });

  store.subscribe(saveState);

  return {
    subscribe: store.subscribe,
    dispatch: (/** @type {{ type: string; payload?: any }} */ action) =>
      store.update((state) => reducer(state, action)),
    reset: () => store.update((state) => reducer(state, { type: C.RESET_GAME })),
  };
}

export const gameStore = createGameStore();
