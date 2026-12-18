<script>
  // @ts-nocheck
  // The real ending. A recap of the player's run, then the option to start over
  // (which "forgets" everything. It does not forget everything.)
  import TitleComponent from '@/common/TitleComponent.svelte';
  import ResponseTerminal from '@/common/ResponseTerminal.svelte';
  import { gameStore } from '@/stores/gameStore';
  import { makeCtx, resolve, setNodeState } from '@/game/engine';

  let { node } = $props();

  const ctx = makeCtx();
  const questionTitle = resolve(node.title, ctx);
  const stats = resolve(node.stats, ctx) || [];
  const ns = $derived($gameStore.nodeState || {});
  const response = $derived($gameStore.notice || ns.response || resolve(node.intro, ctx));

  function handleStartOver() {
    if (!ns.confirming) {
      setNodeState({
        confirming: true,
        response: "Are you sure? If you start over I'll forget everything. Your name, your answers, the red button. All of it. (I won't.)",
      });
      return;
    }
    gameStore.reset();
  }

  function handleStay() {
    setNodeState({ confirming: false, response: resolve(node.stayText, ctx) || 'Good choice. Stay as long as you like.' });
  }
</script>

<TitleComponent {questionTitle} />

<ResponseTerminal {response} />

<ul class="stats">
  {#each stats as stat}
    <li><span>{stat.label}</span><strong>{stat.value}</strong></li>
  {/each}
</ul>

<div class="choices choices--small-gap">
  <button type="button" onclick={handleStartOver}>{ns.confirming ? 'Yes, start over' : 'Start over'}</button>
  <button type="button" class="secondary" onclick={handleStay}>Stay here</button>
</div>

<style>
  .stats {
    list-style: none;
    margin: 0 0 24px;
    padding: 0;
    display: grid;
    gap: 8px;
  }

  .stats li {
    display: flex;
    justify-content: space-between;
    gap: 16px;
    padding: 10px 16px;
    border-radius: 14px;
    background: rgba(127, 127, 127, 0.12);
    font-size: 0.95rem;
  }

  .stats strong {
    text-align: right;
  }
</style>
