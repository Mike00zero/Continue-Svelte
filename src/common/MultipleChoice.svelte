<script>
  /**
   * Renders a row of answer buttons.
   * A choice with `runaway: true` dodges the mouse a few times before it lets you click it.
   */
  let { choices = [], onPick = (/** @type {any} */ _choice) => {} } = $props();

  /** @type {Record<string, { x: number; y: number; dodges: number }>} */
  let offsets = $state({});

  function dodge(choice) {
    if (!choice.runaway) return;
    const current = offsets[choice.label] || { x: 0, y: 0, dodges: 0 };
    const limit = typeof choice.runaway === 'number' ? choice.runaway : 4;
    if (current.dodges >= limit) return;

    offsets[choice.label] = {
      x: Math.round((Math.random() - 0.5) * 260),
      y: Math.round((Math.random() - 0.5) * 140),
      dodges: current.dodges + 1,
    };
  }
</script>

<div class="choices">
  {#each choices as choice (choice.label)}
    <button
      type="button"
      class={choice.variant || ''}
      style="transform: translate({offsets[choice.label]?.x || 0}px, {offsets[choice.label]?.y || 0}px);"
      onmouseenter={() => dodge(choice)}
      onclick={() => onPick(choice)}
    >
      {choice.label}
    </button>
  {/each}
</div>
