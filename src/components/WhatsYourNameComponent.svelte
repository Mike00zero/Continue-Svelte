<script>
  // @ts-nocheck
  import TextboxComponent from '@/common/TextboxComponent.svelte';
  import ResponseTerminal from '@/common/ResponseTerminal.svelte';
  import { commonNames, uncommonNames, SET_PLAYER_NAME } from '@/constants';
  import { gameStore } from '@/stores/gameStore';
  import { goTo, setNodeState, setFlags } from '@/game/engine';

  let {
    questionTitle = '',
    textboxPlaceholderText = '',
    questions = []
  } = $props();

  // Restore progress if they refresh after picking a name.
  const saved = $gameStore.nodeState || {};

  let showBtn = $state(false);
  let name = $state('');
  let response = $state(saved.response || '');
  let keepTrackOfName = 1;
  let disableTextbox = $state(!!saved.answered);
  let showContinueBtn = $state(!!saved.answered);
  let inputTimer;

  function getRandomName() {
    const allNames = [...commonNames, ...uncommonNames];
    const randomIndex = Math.floor(Math.random() * allNames.length);
    return allNames[randomIndex];
  }

  function lockInName(playerName, message, renamed) {
    response = message;
    disableTextbox = true;
    showContinueBtn = true;
    showBtn = false;
    gameStore.dispatch({ type: SET_PLAYER_NAME, payload: playerName });
    setFlags({ typedName: name.trim(), renamedByGame: renamed, nameAttempts: keepTrackOfName });
    setNodeState({ answered: true, response: message });
  }

  function handleInput() {
    window.clearTimeout(inputTimer);

    inputTimer = window.setTimeout(() => {
      if (name.length > 0) {
        showBtn = true;

        if (keepTrackOfName === 1) {
          response = 'is that really your name?';
        } else if (keepTrackOfName === 3) {
          response = 'why do you keep changing your name? Did you forget it?';
        } else if (keepTrackOfName === 5) {
          response = "I'm starting to think you don't have a real name.";
        } else if (keepTrackOfName >= 6) {
          const randomName = getRandomName();
          keepTrackOfName = 7;
          lockInName(
            randomName,
            `Ok you know what...this was supposed to be an easy question. I'm just gonna call you ${randomName} and move on.`,
            true,
          );
        }
      }
    }, 500);
  }

  function handleYesBtn() {
    const shouldUseRealName = Math.random() < 0.5;
    const playerName = shouldUseRealName ? name.trim() : getRandomName();

    keepTrackOfName = 999;
    lockInName(playerName, `Great! I'll call you ${playerName} from now on.`, !shouldUseRealName);
  }

  function handleContinue() {
    goTo(questions?.[0]?.nextQuestionKey);
  }

  function handleNoBtn() {
    name = '';
    document.getElementById('playerAnswer')?.focus();
    keepTrackOfName += 1;
  }
</script>

<TextboxComponent
  {questionTitle}
  {textboxPlaceholderText}
  {disableTextbox}
  bind:value={name}
  oninput={handleInput}
/>

<ResponseTerminal {response} />

<div class="responseLayout">
  {#if showBtn && !showContinueBtn}
    <div class="choices" id="choices">
      <button type="button" onclick={handleYesBtn}>Yes</button>
      <button type="button" class="secondary" onclick={handleNoBtn}>No</button>
    </div>
  {/if}

  {#if showContinueBtn}
    <div class="choices">
      <button type="button" onclick={handleContinue}>Continue</button>
    </div>
  {/if}
</div>
