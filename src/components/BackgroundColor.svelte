<script>
  // @ts-nocheck
  import randomColor from 'randomcolor';
  import { onMount } from 'svelte';
  import ResponseTerminal from '@/common/ResponseTerminal.svelte';
  import * as C from '@/constants';
  import { gameStore } from '@/stores/gameStore';
  import { goTo, setNodeState } from '@/game/engine';
  import TitleComponent from '@/common/TitleComponent.svelte';

  let { clickColorCounter = 0, questionTitle: rawTitle = '', response: initialResponse = '', questions = [] } = $props();

  const state = $derived($gameStore);
  const ns = $derived($gameStore.nodeState || {});

  // All of this lives in nodeState so a refresh can't wiggle out of it.
  const lightDarkColorCount = $derived(ns.lightDarkColorCount || 0);
  const continueCount = $derived(ns.continueCount || 1);
  const showContinueBtn = $derived(!!ns.showContinueBtn);
  const showBtns = $derived(ns.showBtns !== false);

  const questionTitle = `So ${$gameStore.playerName}, ${rawTitle}`;
  let response = $state(initialResponse);

  onMount(() => {
    const navigationEntry = performance.getEntriesByType('navigation')[0];

    if (navigationEntry?.type === 'reload' && ns.started) {
      response = state.forceHideBtns
        ? "Don't try refreshing. You had your chance. Lets move on."
        : 'No...';
    }
    setNodeState({ started: true });
  });

  function pickMode(color) {
    const count = lightDarkColorCount + 1;
    gameStore.dispatch({ type: C.SET_BG_COLOR, payload: color });
    setNodeState({ showContinueBtn: true, lightDarkColorCount: count });

    if (count === 5) {
      setNodeState({ showBtns: false });
      gameStore.dispatch({ type: C.SET_BG_COLOR, payload: randomColor() });
      gameStore.dispatch({ type: C.SET_COLOR_CHANGE_OPTION, payload: null });
      gameStore.dispatch({ type: C.SET_FORCE_HIDE_BTNS, payload: true });
      gameStore.dispatch({ type: C.SET_FLAGS, payload: { lostColorPrivileges: true } });
      response = "Alright, I see you like changing colors. I was trying to be nice but since you are being too difficult, I took away the option of allowing you to change it. Hope you enjoy being stuck with this random color. Let's just move on to the next question.";
    }
  }

  const handleLightBtn = () => pickMode('#fff');
  const handleDarkBtn = () => pickMode('#000');

  const handleContinue = () => {
    setNodeState({ showBtns: false });

    if (!state.forceHideBtns && continueCount === 1 && lightDarkColorCount < 5) {
      gameStore.dispatch({ type: C.SET_COLOR_CHANGE_OPTION, payload: state.bgColor });
      setNodeState({ continueCount: 2 });
      response = 'If you would like to change the background color, just click the button in the top right corner. Go on, give it a try.';
      return;
    }

    goTo(questions?.[0]?.nextQuestionKey);
  };

  $effect(() => {
    if (clickColorCounter === 2 && lightDarkColorCount < 5) {
      response = "Listen, I said you can change the color; I never said what color you could change it to. Just pick one and let's move on.";
    }
  });
</script>

<TitleComponent {questionTitle} />

<ResponseTerminal {response} />

<div class="responseLayout">
  {#if !state.forceHideBtns && showBtns}
    <div class="choices" id="choices">
      <button type="button" onclick={handleLightBtn}>Light?</button>
      <button type="button" class="secondary" onclick={handleDarkBtn}>Dark?</button>
    </div>
  {/if}

  {#if state.forceHideBtns || showContinueBtn}
    <div class="choices choices--small-gap">
      <button type="button" onclick={handleContinue}>Continue</button>
    </div>
  {/if}
</div>
