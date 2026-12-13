import { tickets } from '../visuals.mjs';
import { openJourneys } from './routing.mjs';
import { railway } from './railway-route.mjs';

openJourneys({
  ferry: [
    () => import('../voyages/ferry.mjs'),
    () => import('../voyages/ferry.en.mjs'),
    () => import('../voyages/ferry.ja.mjs'),
  ],
  railway,
  'red-eye': [
    () => import('../voyages/night.mjs'),
    () => import('../voyages/night.en.mjs'),
    () => import('../voyages/night.ja.mjs'),
  ],
}, tickets);
