import { get } from 'svelte/store';
import { gameStore } from '@/stores/gameStore';
import { questions } from '@/stores/gameQuestionsStore';
import * as C from '@/constants';

/**
 * The context object every question function receives:
 *   title: (ctx) => `Hi ${ctx.name}`
 *   next:  (ctx) => ctx.flags.rebel ? 'redRoom' : 'nextThing'
 */
export function makeCtx(state = get(gameStore)) {
  const lastAnswer = (/** @type {string} */ key) => {
    for (let i = state.answers.length - 1; i >= 0; i -= 1) {
      if (state.answers[i].key === key) return state.answers[i].value;
    }
    return undefined;
  };

  return {
    state,
    name: state.playerName || 'friend',
    flags: state.flags || {},
    answer: lastAnswer,
    visits: (/** @type {string} */ key) => state.visits?.[key] || 0,
    refreshCount: state.refreshCount || 0,
    tries: state.nodeState?.tries || 0,
    nodeState: state.nodeState || {},
    playAttempts: state.playAttempts || 1,
    questionNumber: (state.history?.length || 0) + 1,
    minutesPlayed: state.startedAt ? Math.max(1, Math.round((Date.now() - state.startedAt) / 60000)) : 1,
  };
}

/** Fill in `{name}` style placeholders. */
export function template(text, ctx) {
  return text.replace(/\{name\}/g, ctx.name);
}

/** Values in the question data can be plain values, template strings or functions of ctx. */
export function resolve(value, ctx, ...args) {
  if (typeof value === 'function') return resolve(value(ctx, ...args), ctx);
  if (typeof value === 'string') return template(value, ctx);
  return value;
}

export const dispatch = gameStore.dispatch;

export function setNodeState(patch) {
  dispatch({ type: C.SET_NODE_STATE, payload: patch });
}

export function setFlags(flags) {
  if (flags && Object.keys(flags).length) dispatch({ type: C.SET_FLAGS, payload: flags });
}

export function recordAnswer(key, value) {
  dispatch({ type: C.ANSWER_QUESTION, payload: { key, value, at: Date.now() } });
}

/** Things a question's `effect` / `onEnter` is allowed to do to the world. */
export const api = {
  setBg: (color) => dispatch({ type: C.SET_BG_COLOR, payload: color }),
  setName: (name) => dispatch({ type: C.SET_PLAYER_NAME, payload: name }),
  setFlags,
  colorButton: (on) => dispatch({ type: C.SET_COLOR_CHANGE_OPTION, payload: on ? true : null }),
};

/** Move to another question. Runs that question's `onEnter` exactly once per visit (not on refresh). */
export function goTo(key) {
  if (!key) return;
  if (!questions[key]) {
    console.error(`Unknown question key "${key}"`);
    return;
  }

  dispatch({ type: C.SET_QUESTION_KEY, payload: key });

  const node = questions[key];
  if (typeof node.onEnter === 'function') {
    node.onEnter(makeCtx(), api);
  }
}

/** Called once when the app loads. Detects refreshes / returning players and reacts. */
export function registerPageLoad() {
  const state = get(gameStore);
  const inProgress = state.history.length > 0;
  if (!inProgress) return;

  const navigation = /** @type {PerformanceNavigationTiming | undefined} */ (
    performance.getEntriesByType('navigation')[0]
  );
  const ctx = makeCtx(state);
  const node = questions[state.nextQuestionKey];

  if (navigation?.type === 'reload') {
    const refreshCount = state.refreshCount + 1;
    dispatch({ type: C.SET_REFRESH_COUNT, payload: refreshCount });

    const custom = node?.onRefresh ? resolve(node.onRefresh, makeCtx(get(gameStore))) : null;
    const line = C.refreshLines[Math.min(refreshCount - 1, C.refreshLines.length - 1)];
    const fallback = refreshCount > C.refreshLines.length
      ? `Refresh number ${refreshCount}. At this point it's a hobby.`
      : line;

    dispatch({ type: C.SET_NOTICE, payload: template(custom || fallback, ctx) });
  } else {
    const line = C.returnLines[Math.floor(Math.random() * C.returnLines.length)];
    dispatch({ type: C.SET_NOTICE, payload: template(line, ctx) });
  }
}
