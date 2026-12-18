<script>
  import TitleComponent from './TitleComponent.svelte';

  let {
    questionTitle = '',
    textboxPlaceholderText = '',
    disableTextbox = false,
    value = $bindable(''),
    oninput = (/** @type {Event} */ _event) => {},
    onsubmit = () => {},
  } = $props();

  /** @param {KeyboardEvent} event */
  function handleKeydown(event) {
    if (event.key === 'Enter') onsubmit();
  }
</script>

<div class="textbox-wrap">
  <TitleComponent {questionTitle} />

  <div class="textboxGroup">
    <input
      type="text"
      id="playerAnswer"
      class="textbox"
      autocomplete="off"
      placeholder={textboxPlaceholderText}
      bind:value
      {oninput}
      onkeydown={handleKeydown}
      disabled={disableTextbox}
    />
  </div>
</div>

<style lang="scss">
  .textboxGroup {
    width: 100%;
  }

  .textbox {
    width: 100%;
    min-height: 55px;
    resize: vertical;
    border: 1px solid rgba(255, 255, 255, 0.16);
    border-radius: 18px;
    padding: 16px 18px;
    background: rgba(127, 127, 127, 0.1);
    color: inherit;
    font-size: 1rem;
    line-height: 1.5;
    outline: none;
    box-shadow: 0 18px 40px rgba(0, 0, 0, 0.25);
    transition: border-color 180ms ease, box-shadow 180ms ease, background 180ms ease;

    &:disabled {
      cursor: not-allowed;
      opacity: 0.5;
    }

    &::placeholder {
      color: inherit;
      opacity: 0.45;
    }

    &:focus {
      border-color: #e8dfa5;
      background: rgba(255, 255, 255, 0.11);
      box-shadow:
        0 0 0 4px rgba(232, 223, 165, 0.12),
        0 18px 40px rgba(0, 0, 0, 0.3);
    }
  }
</style>
