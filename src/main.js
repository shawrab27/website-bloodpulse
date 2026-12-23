import gsap from 'gsap';
import './styles/tokens.css';
import './styles/base.css';
import './styles/stage.css';

import { initScroll } from './engine/scroll.js';
import { initMasterTimeline, masterTimeline, registerSceneInitializers } from './engine/timeline.js';
import { initDeviceBreakpoints } from './engine/device.js';
import {
  createButterfly,
  bindButterflyToTimeline,
  registerNamedButterfly,
} from './engine/wings.js';

import { initScene01 } from './scenes/scene01.js';
import { initScene02 } from './scenes/scene02.js';
import { initScene03 } from './scenes/scene03.js';
import { initScene04 } from './scenes/scene04.js';
import { initScene05 } from './scenes/scene05.js';
import { initScene06 } from './scenes/scene06.js';
import { initScene07 } from './scenes/scene07.js';
import { initScene08 } from './scenes/scene08.js';
import { initScene09 } from './scenes/scene09.js';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

// Initialize core engine and modular scenes
function bootstrap() {
  if (typeof window !== 'undefined') window.gsap = gsap;
  initScroll();
  initMasterTimeline();
  initDeviceBreakpoints();
  if (import.meta.env.DEV) {
    import('./engine/hud.js').then(({ initDebugHud }) => initDebugHud());
    import('./dev/qa.js').then(({ initQAHarness }) => initQAHarness());
  }

  // 1. Initialize Butterfly 1 (Victim) and Butterfly 2 (Witness)
  const butterfly1 = createButterfly('#butterfly-1');
  const butterfly2 = createButterfly('#butterfly-2');

  registerNamedButterfly('butterfly1', butterfly1);
  registerNamedButterfly('butterfly2', butterfly2);

  // 2. Attach modular scene animations to the master timeline
  const sceneInits = [
    initScene01,
    initScene02,
    initScene03,
    initScene04,
    initScene05,
    initScene06,
    initScene07,
    initScene08,
    initScene09,
  ];
  registerSceneInitializers(sceneInits);
  sceneInits.forEach((init) => init(masterTimeline));

  // 3. Bind butterfly 1 injured/normal state transitions to timeline scrubbing
  if (butterfly1) {
    bindButterflyToTimeline(butterfly1, masterTimeline, 1.60, 2.15);
    ScrollTrigger.refresh();
  }

  console.log('BloodPulse website engine initialized [Phase 4: Scenes 6-9]. Press "D" to toggle Debug HUD.');
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootstrap);
} else {
  bootstrap();
}
