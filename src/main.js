import { mount } from 'svelte';
import App from './App.svelte';
import { registerPageLoad } from '@/game/engine';
import '@/styles/main.scss';

const target = document.getElementById('app');

if (!target) {
  throw new Error('Could not find #app element');
}

// Notice refreshes / returning players before the first screen renders.
registerPageLoad();

mount(App, {
  target
});
