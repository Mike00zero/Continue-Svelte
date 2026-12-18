<script>
  // @ts-nocheck
  // Generic renderer for every data-driven question in gameQuestionsStore.
  // Supports: MULTIPLE_CHOICE, TEXT_ANSWER, CLICK_THE_BUTTON and MESSAGE.
  // All progress inside a question lives in `$gameStore.nodeState`, so refreshing
  // mid-question puts the player back exactly where they were.
  import TitleComponent from '@/common/TitleComponent.svelte';
  import TextboxComponent from '@/common/TextboxComponent.svelte';
  import ResponseTerminal from '@/common/ResponseTerminal.svelte';
  import MultipleChoice from '@/common/MultipleChoice.svelte';
  import * as C from '@/constants';
  import { gameStore } from '@/stores/gameStore';
  import { makeCtx, resolve, goTo, setNodeState, setFlags, recordAnswer, api } from '@/game/engine';

  let { nodeKey, node } = $props();

  // Resolved once per mount so random bits don't flicker while you play.
  // (They DO change if you refresh. That's a feature.)
  const mountCtx = makeCtx();
  const baseTitle = resolve(node.title, mountCtx) ?? '';
  const intro = resolve(node.intro, mountCtx) ?? '';
  const allChoices = (resolve(node.choices, mountCtx) || [])
    .filter((choice) => !resolve(choice.hidden, mountCtx))
    .map((choice) => ({ ...choice, label: resolve(choice.label, mountCtx) }));

  let textValue = $state($gameStore.nodeState?.input || '');
  let buttonOffset = $state({ x: 0, y: 0, dodges: 0 });

  let ns = $derived($gameStore.nodeState || {});
  let isMessage = $derived(node.questionType === C.MESSAGE);
  let answered = $derived(isMessage || !!ns.answered);
  let next = $derived(ns.next ?? (isMessage ? resolve(node.next, makeCtx($gameStore)) : null));
  let questionTitle = $derived(ns.title || baseTitle);
  let response = $derived($gameStore.notice || ns.response || intro);
  let choices = $derived(allChoices.filter((choice) => !(ns.removed || []).includes(choice.label)));
  let continueLabel = $derived(resolve(ns.continueLabel ?? node.continueLabel, makeCtx($gameStore)) || 'Continue');

  // ---- multiple choice ----------------------------------------------------
  function pickChoice(choice) {
    const ctx = makeCtx();
    const stay = !!resolve(choice.stay, ctx);
    const reply = resolve(choice.response, ctx) ?? '';
    const removed = resolve(choice.removeOnPick, ctx)
      ? [...(ns.removed || []), choice.label]
      : ns.removed || [];

    setFlags(resolve(choice.set, ctx));
    choice.effect?.(ctx, api);

    if (stay) {
      setNodeState({ response: reply, tries: (ns.tries || 0) + 1, removed });
      return;
    }

    recordAnswer(nodeKey, choice.value ?? choice.label);
    const after = makeCtx();
    const target = resolve(choice.next ?? node.next, after);

    if (choice.immediate) {
      goTo(target);
      return;
    }

    setNodeState({
      answered: true,
      response: reply,
      next: target,
      picked: choice.label,
      title: resolve(node.titleAfter, after) || undefined,
      continueLabel: resolve(choice.continueLabel, after) || undefined,
    });
  }

  // ---- text ---------------------------------------------------------------
  function submitText() {
    const input = textValue.trim();
    if (!input || answered) return;

    const ctx = makeCtx();
    const result = node.respond?.(input, ctx) || {};

    setFlags(result.set);
    result.effect?.(ctx, api);

    if (result.retry) {
      textValue = '';
      setNodeState({ response: result.response ?? '', tries: (ns.tries || 0) + 1 });
      document.getElementById('playerAnswer')?.focus();
      return;
    }

    recordAnswer(nodeKey, result.value ?? input);
    const after = makeCtx();

    setNodeState({
      answered: true,
      input,
      response: result.response ?? '',
      next: resolve(result.next ?? node.next, after),
      title: resolve(node.titleAfter, after) || undefined,
    });
  }

  // ---- button -------------------------------------------------------------
  let clicks = $derived(ns.clicks || 0);
  let buttonLabel = $derived(ns.label || resolve(node.buttonLabel, makeCtx($gameStore), clicks) || 'Click Me!');

  function clickButton() {
    const count = clicks + 1;
    const ctx = makeCtx();
    const result = node.onClick?.(ctx, count) || {};
    const finalCount = result.clicks ?? count;

    setFlags(result.set);
    buttonOffset = { x: 0, y: 0, dodges: 0 };

    if (result.done) {
      recordAnswer(nodeKey, finalCount);
      setNodeState({
        clicks: finalCount,
        answered: true,
        response: result.response ?? '',
        next: resolve(result.next ?? node.next, makeCtx()),
      });
      return;
    }

    setNodeState({
      clicks: finalCount,
      response: result.response ?? ns.response ?? '',
      label: result.label ?? null,
      runaway: !!result.runaway,
      data: { ...(ns.data || {}), ...(result.data || {}) },
    });
  }

  function dodgeButton() {
    if (!ns.runaway || buttonOffset.dodges >= 5) return;
    buttonOffset = {
      x: Math.round((Math.random() - 0.5) * 300),
      y: Math.round((Math.random() - 0.5) * 120),
      dodges: buttonOffset.dodges + 1,
    };
  }

  // ---- continue -----------------------------------------------------------
  function handleContinue() {
    const ctx = makeCtx();
    const stalls = resolve(node.continueResponses, ctx) || [];
    const stalled = ns.continueTries || 0;

    // Some questions make you click Continue more than once. Because of course they do.
    if (stalled < stalls.length) {
      setNodeState({ response: resolve(stalls[stalled], ctx), continueTries: stalled + 1 });
      return;
    }

    goTo(next);
  }
</script>

{#if node.questionType === C.TEXT_ANSWER}
  <TextboxComponent
    {questionTitle}
    textboxPlaceholderText={resolve(node.placeholder, mountCtx) || ''}
    disableTextbox={answered}
    bind:value={textValue}
    onsubmit={submitText}
  />
{:else}
  <TitleComponent {questionTitle} />
{/if}

<ResponseTerminal {response} />

<div class="responseLayout">
  {#if !answered}
    {#if node.questionType === C.MULTIPLE_CHOICE}
      <MultipleChoice {choices} onPick={pickChoice} />
    {:else if node.questionType === C.TEXT_ANSWER}
      {#if textValue.trim().length > 0}
        <div class="choices">
          <button type="button" onclick={submitText}>{resolve(node.submitLabel, mountCtx) || 'Submit'}</button>
        </div>
      {/if}
    {:else if node.questionType === C.CLICK_THE_BUTTON}
      <div class="choices">
        <button
          type="button"
          class={node.buttonVariant || ''}
          style="transform: translate({buttonOffset.x}px, {buttonOffset.y}px);"
          onmouseenter={dodgeButton}
          onclick={clickButton}
        >
          {buttonLabel}
        </button>
      </div>
    {/if}
  {/if}

  {#if answered && next}
    <div class="choices choices--small-gap">
      <button type="button" onclick={handleContinue}>{continueLabel}</button>
    </div>
  {/if}
</div>
