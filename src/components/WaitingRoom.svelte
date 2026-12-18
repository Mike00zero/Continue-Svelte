<script>
  // @ts-nocheck
  // A forced break. The countdown is saved, so refreshing doesn't skip it.
  // Refreshing actually ADDS time. That's how breaks work.
  import { onMount, onDestroy } from 'svelte';
  import TitleComponent from '@/common/TitleComponent.svelte';
  import ResponseTerminal from '@/common/ResponseTerminal.svelte';
  import { gameStore } from '@/stores/gameStore';
  import { makeCtx, resolve, goTo, setNodeState, recordAnswer } from '@/game/engine';

  let { nodeKey, node } = $props();

  const ctx = makeCtx();
  const questionTitle = resolve(node.title, ctx);
  const duration = node.duration || 45;
  const penalty = node.refreshPenalty || 10;

  let now = $state(Date.now());
  let timer;

  const ns = $derived($gameStore.nodeState || {});
  const remaining = $derived(ns.waitUntil ? Math.max(0, Math.ceil((ns.waitUntil - now) / 1000)) : duration);
  const done = $derived(!!ns.waitUntil && remaining === 0 && ns.bumped);

  const message = $derived.by(() => {
    if ($gameStore.notice) return $gameStore.notice;
    if (ns.penaltyMessage && now < (ns.penaltyShownUntil || 0)) return ns.penaltyMessage;
    if (done) return resolve(node.doneText, ctx);
    const lines = node.messages || [];
    const elapsed = duration - remaining;
    let line = resolve(node.intro, ctx);
    for (const entry of lines) {
      if (elapsed >= entry.at) line = resolve(entry.text, ctx);
    }
    return line;
  });

  onMount(() => {
    const state = $gameStore;
    const saved = state.nodeState || {};

    if (!saved.waitUntil) {
      setNodeState({ waitUntil: Date.now() + duration * 1000, seenRefresh: state.refreshCount });
    } else if (saved.seenRefresh !== state.refreshCount && !saved.bumped) {
      // They refreshed during the break.
      setNodeState({
        waitUntil: Math.max(saved.waitUntil, Date.now()) + penalty * 1000,
        seenRefresh: state.refreshCount,
        penaltyShownUntil: Date.now() + 7000,
        penaltyMessage: `You refreshed during your break. That added ${penalty} seconds. Relaxing is a privilege, ${state.playerName || 'friend'}.`,
      });
    }

    timer = setInterval(() => {
      now = Date.now();
      const current = $gameStore.nodeState || {};
      // The countdown "finishes"... and then doesn't. Once.
      if (current.waitUntil && current.waitUntil <= now && !current.bumped) {
        setNodeState({
          bumped: true,
          waitUntil: now + 6000,
          penaltyShownUntil: now + 6000,
          penaltyMessage: resolve(node.bumpText, ctx) || 'Just kidding. Six more seconds.',
        });
      }
    }, 250);
  });

  onDestroy(() => clearInterval(timer));

  function handleContinue() {
    recordAnswer(nodeKey, 'waited');
    goTo(resolve(node.next, makeCtx()));
  }
</script>

<TitleComponent {questionTitle} />

<ResponseTerminal response={message} />

<div class="responseLayout">
  <div class="choices">
    {#if done}
      <button type="button" onclick={handleContinue}>{node.continueLabel || 'Continue'}</button>
    {:else}
      <button type="button" class="secondary waiting" disabled>Wait ({remaining})</button>
    {/if}
  </div>
</div>

<style>
  .waiting {
    cursor: wait;
    opacity: 0.7;
  }
</style>
