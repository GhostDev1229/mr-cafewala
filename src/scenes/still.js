import { createStage } from './Stage.js';

export const STILLS = {
  chai: { index: 0, explode: 1, dist: 9.6, pitch: 0.34, yaw: 0 },
  burger: { index: 1, explode: 0.06, dist: 8, pitch: 0.2 },
  hargow: { index: 2, explode: 0, dist: 8.2, pitch: 0.66 },
  samosa: { index: 3, explode: 0, dist: 8, pitch: 0.46 },
  pancakes: { index: 4, explode: 0.08, dist: 9.4, pitch: 0.3 },
  noodles: { index: 5, explode: 0.34, dist: 8.8, pitch: 0.58 },
  butterchicken: { index: 6, explode: 0.04, dist: 7.6, pitch: 0.78 },
  kaapi: { index: 0, variant: 'coffee', explode: 0.8, dist: 9.2, pitch: 0.4 },
  paneerburger: { index: 1, variant: 'paneer', explode: 0.3, dist: 9, pitch: 0.24 },
  momo: { index: 2, variant: 'momo', explode: 0, dist: 7.8, pitch: 0.8, yaw: 0.5 },
  chocpancakes: { index: 4, variant: 'choc', explode: 0.04, dist: 9, pitch: 0.42, yaw: 0.4 },
  schezwan: { index: 5, variant: 'schezwan', explode: 0.1, dist: 8.4, pitch: 0.7, yaw: 0.3 },
  paneermakhani: { index: 6, variant: 'paneer', explode: 0.02, dist: 7.6, pitch: 0.82, yaw: 0.35 },
};

export function renderStill(name) {
  document.body.innerHTML = '<canvas id="still" style="position:fixed;inset:0;width:100vw;height:100vh"></canvas>';
  const shot = STILLS[name];
  // frame menu photography a little tighter than the listed distance
  const stage = createStage(document.getElementById('still'), { still: { ...shot, dist: shot.dist * 0.86 } });
  document.title = stage ? 'still-ready' : 'still-failed';
}
