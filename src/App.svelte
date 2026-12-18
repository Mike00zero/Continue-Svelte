<script>
  // @ts-nocheck
  import randomColor from 'randomcolor';
  import { TinyColor } from '@ctrl/tinycolor';
  import * as C from '@/constants';
  import { gameStore } from '@/stores/gameStore';
  import { questions } from '@/stores/gameQuestionsStore';
  import { makeCtx, resolve } from '@/game/engine';
  import WhatsYourNameComponent from '@/components/WhatsYourNameComponent.svelte';
  import BackgroundColor from '@/components/BackgroundColor.svelte';
  import Question from '@/components/Question.svelte';
  import WaitingRoom from '@/components/WaitingRoom.svelte';
  import TheEnd from '@/components/TheEnd.svelte';

  let clickColorCounter = $state(0);

  const state = $derived($gameStore);
  const nodeKey = $derived(state.nextQuestionKey);
  const node = $derived(questions[nodeKey]);
  const questionTypeKey = $derived(node?.questionType);

  // Custom components get their props resolved (so titles can be functions too).
  const customProps = $derived.by(() => {
    const ctx = makeCtx(state);
    return {
      ...node,
      questionTitle: resolve(node?.questionTitle, ctx),
      response: resolve(node?.response, ctx),
      textboxPlaceholderText: resolve(node?.textboxPlaceholderText, ctx),
    };
  });

  const backgroundColor = $derived(state?.bgColor || '#000');
  const textColor = $derived(new TinyColor(backgroundColor).isLight() ? '#000' : '#fff');

  const defaultFooters = [
    'There is definitely an ending. Probably. Maybe.',
    (ctx) => `Question ${ctx.questionNumber} of ${ctx.questionNumber + 3}. Almost done!`,
    'Your progress has been saved. Your dignity has not.',
    (ctx) => `Question ${ctx.questionNumber} of ${ctx.questionNumber + 2}.`,
    'Tip: there are no tips.',
  ];

  const footer = $derived.by(() => {
    const ctx = makeCtx(state);
    if (node?.footer) return resolve(node.footer, ctx);
    if (state.history.length < 3) return defaultFooters[0];
    return resolve(defaultFooters[state.history.length % defaultFooters.length], ctx);
  });

  $effect(() => {
    document.body.style.setProperty('background', backgroundColor);
    document.body.style.setProperty('color', textColor);
  });

  const handleChangeColor = () => {
    clickColorCounter++;
    gameStore.dispatch({ type: C.SET_BG_COLOR, payload: randomColor() });
  };
</script>

<main class="game">
  <div id="screen" class="screen">
    {#key `${state.playAttempts}-${state.history.length}-${nodeKey}`}
      {#if questionTypeKey === C.WHATS_YOUR_NAME}
        <WhatsYourNameComponent {...customProps} />
      {:else if questionTypeKey === C.BACKGROUND_COLOR}
        <BackgroundColor {...customProps} {clickColorCounter} />
      {:else if questionTypeKey === C.WAITING_ROOM}
        <WaitingRoom {nodeKey} {node} />
      {:else if questionTypeKey === C.THE_END}
        <TheEnd {nodeKey} {node} />
      {:else if node}
        <Question {nodeKey} {node} />
      {:else}
        <p>Question type not found.</p>
      {/if}
    {/key}
  </div>

  <div class="footerNote" style="color: {textColor};">{footer}</div>
</main>

{#if state.colorChangeOption}
  <button class="colorButton" onclick={handleChangeColor}>
    <span class="colorButton__swatch"></span>
    <span>Change color</span>
  </button>
{/if}

<style>
  .colorButton {
    position: fixed;
    top: 20px;
    right: 20px;
    z-index: 10;

    display: flex;
    align-items: center;
    gap: 8px;

    padding: 10px 14px;
    border: 1px solid rgba(255, 255, 255, 0.25);
    border-radius: 999px;

    background: rgba(255, 255, 255, 0.14);
    color: inherit;

    font-size: 14px;
    font-weight: 600;
    cursor: pointer;

    backdrop-filter: blur(10px);
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.18);

    transition:
        transform 0.2s ease,
        background 0.2s ease,
        box-shadow 0.2s ease;
  }

  .colorButton:hover {
    transform: translateY(-2px);
    background: rgba(255, 255, 255, 0.22);
    box-shadow: 0 12px 32px rgba(0, 0, 0, 0.25);
  }

  .colorButton:active {
    transform: translateY(0);
  }

  .colorButton__swatch {
    width: 16px;
    height: 16px;
    border-radius: 50%;
    background: linear-gradient(135deg, #ff4ecd, #4facfe, #43e97b);
    box-shadow: inset 0 0 0 2px rgba(255, 255, 255, 0.65);
  }
</style>
