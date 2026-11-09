import gsap from 'gsap';
import { masterTimeline, rebuildMasterTimeline } from '../engine/timeline.js';
import { getSafeRect, getVisibleRect, getKeepOutRects, CANVAS_WIDTH, CANVAS_HEIGHT } from '../config/layout.js';
import { getHudTelemetry } from '../engine/wings.js';

/**
 * QA Harness & Layout Guard (Dev-Only, ?debug=1 or ?qa_selftest=1)
 *
 * Implements automated validation of visual composition, safe bounds,
 * caption plateaus, ghost opacity, collision distance, keep-out clearance,
 * forbidden shapes, and scrub reversibility.
 */

const S4_END_TIME = 3.8; // End of Scene 4 in seconds
const TOTAL_TIME = 9.5;  // Total timeline duration in seconds
const S4_END_PROGRESS = S4_END_TIME / TOTAL_TIME; // ~0.40

// Scene time boundaries for captions in seconds
const SCENE_WINDOWS = {
  'caption-s2': { start: 1.0, end: 1.9 },
  'caption-s3': { start: 1.9, end: 2.8 },
  'caption-s4': { start: 2.8, end: 3.8 },
};

// Declared contact window in Scene 2 (in timeline seconds)
const CONTACT_TIME_START = 1.55;
const CONTACT_TIME_END = 1.75;

const WINGSPAN = 480;
const MIN_BUTTERFLY_DISTANCE = 1.2 * WINGSPAN; // 576px

/**
 * Extracts element bounding box in 1920x1080 canvas coordinates.
 */
function getCanvasBBox(element) {
  if (!element) return null;
  const stage = document.getElementById('canvas-stage');
  if (!stage) return null;

  const stageRect = stage.getBoundingClientRect();
  const elRect = element.getBoundingClientRect();
  const scale = stageRect.width / CANVAS_WIDTH;

  if (scale <= 0) return null;

  const left = (elRect.left - stageRect.left) / scale;
  const top = (elRect.top - stageRect.top) / scale;
  const width = elRect.width / scale;
  const height = elRect.height / scale;

  return {
    left,
    top,
    right: left + width,
    bottom: top + height,
    width,
    height,
    centerX: left + width / 2,
    centerY: top + height / 2,
  };
}

/**
 * Computes effective cumulative opacity considering parent element cascade.
 */
function getEffectiveOpacity(element) {
  let cur = element;
  let op = 1;
  while (cur && cur !== document.body && cur !== document.documentElement) {
    const o = parseFloat(window.getComputedStyle(cur).opacity || '1');
    op *= o;
    cur = cur.parentElement;
  }
  return op;
}

/**
 * Checks whether two boxes intersect.
 */
function boxesIntersect(a, b, margin = 0) {
  if (!a || !b) return false;
  return !(
    a.right - margin < b.left ||
    a.left + margin > b.right ||
    a.bottom - margin < b.top ||
    a.top + margin > b.bottom
  );
}

/**
 * Runs layout and state checks at master timeline progress p (0..1).
 * @param {number} p - Progress between 0 and 1
 * @param {number} [vw=window.innerWidth] - Viewport width
 * @param {number} [vh=window.innerHeight] - Viewport height
 * @param {object} [options]
 * @returns {{ violations: Array<{ type: string, message: string, element?: string, progress: number }>, checksCount: number }}
 */
export function runQACheck(p, vw, vh, options = {}) {
  const violations = [];
  let checksCount = 0;
  const safe = getSafeRect(vw, vh);
  const vis = getVisibleRect(vw, vh);
  const keepOuts = getKeepOutRects(vw, vh);

  // Set timeline progress
  masterTimeline.progress(p);
  const t = masterTimeline.time();

  const b1 = document.getElementById('butterfly-1');
  const b2 = document.getElementById('butterfly-2');

  if (options.injectOutsideSafeRect && b1) {
    gsap.set(b1, { x: safe.left - 300 });
  }

  // 1. Check Captions: Opacity, plateaus, keep-outs, and overlapping visibility
  const captions = Array.from(document.querySelectorAll('.scene-caption, .hero-brand'));
  const visibleCaptions = [];

  for (const caption of captions) {
    const opacity = getEffectiveOpacity(caption);
    const id = caption.id || caption.className;
    const windowDef = SCENE_WINDOWS[id];

    // Check ghosts (opacity between 0.02 and 0.80 when meant completely hidden)
    checksCount++;
    if (windowDef && (t < windowDef.start - 0.15 || t > windowDef.end + 0.15)) {
      if (opacity > 0.02 && opacity < 0.85) {
        violations.push({
          type: 'GHOST_OPACITY',
          message: `Caption ${id} has ghost opacity (${opacity.toFixed(3)}) outside its scene window.`,
          element: id,
          progress: p,
        });
      }
    }

    if (opacity > 0.05) {
      visibleCaptions.push({ id, element: caption, opacity });
    }

    // Check caption plateau (must be >= 0.9 during middle 40% of its scene)
    checksCount++;
    if (windowDef) {
      const sceneLen = windowDef.end - windowDef.start;
      const plateauStart = windowDef.start + sceneLen * 0.30;
      const plateauEnd = windowDef.start + sceneLen * 0.70;
      if (t >= plateauStart && t <= plateauEnd) {
        if (opacity < 0.90) {
          violations.push({
            type: 'CAPTION_PLATEAU',
            message: `Caption ${id} opacity (${opacity.toFixed(2)}) below 0.90 during plateau [${plateauStart.toFixed(2)}s - ${plateauEnd.toFixed(2)}s] (t=${t.toFixed(2)}s).`,
            element: id,
            progress: p,
          });
        }
      }
    }
  }

  // Check: Two captions visible at once
  checksCount++;
  if (visibleCaptions.length > 1) {
    violations.push({
      type: 'MULTIPLE_CAPTIONS',
      message: `Multiple captions visible simultaneously at progress ${p.toFixed(3)}: ${visibleCaptions.map((c) => `${c.id} (${c.opacity.toFixed(2)})`).join(', ')}.`,
      progress: p,
    });
  }

  // Check Caption Keep-Outs and Visible Clearance
  for (const cap of visibleCaptions) {
    const capBox = getCanvasBBox(cap.element);
    if (capBox) {
      // Must be at least 96px below VISIBLE_RECT top
      checksCount++;
      if (capBox.top < vis.top + 95) {
        violations.push({
          type: 'CAPTION_TOP_CLIPPED',
          message: `Caption ${cap.id} top (${capBox.top.toFixed(0)}) is within 96px of VISIBLE_RECT top (${vis.top.toFixed(0)}).`,
          element: cap.id,
          progress: p,
        });
      }

      // Must never intersect keep-out rects (e.g. Open Web App button)
      for (const ko of keepOuts) {
        checksCount++;
        if (boxesIntersect(capBox, ko, 0)) {
          violations.push({
            type: 'KEEPOUT_INTERSECTION',
            message: `Caption ${cap.id} intersects keep-out element ${ko.id}.`,
            element: cap.id,
            progress: p,
          });
        }
      }
    }
  }

  // 2. Check Butterflies
  const b1Box = b1 ? getCanvasBBox(b1) : null;
  const b2Box = b2 ? getCanvasBBox(b2) : null;

  const b1Opacity = b1 ? parseFloat(window.getComputedStyle(b1).opacity || '1') : 0;
  const b2Opacity = b2 ? parseFloat(window.getComputedStyle(b2).opacity || '0') : 0;

  // Check Butterfly 1 bounds in SAFE_RECT (when active in Scenes 1-4)
  checksCount++;
  if (b1 && b1Box && b1Opacity > 0.1 && t <= S4_END_TIME) {
    if (b1Box.left < safe.left - 20 || b1Box.right > safe.right + 20 || b1Box.top < safe.top - 20 || b1Box.bottom > safe.bottom + 20) {
      violations.push({
        type: 'OUTSIDE_SAFE_RECT',
        message: `Butterfly 1 bounds [L:${b1Box.left.toFixed(0)}, R:${b1Box.right.toFixed(0)}, T:${b1Box.top.toFixed(0)}, B:${b1Box.bottom.toFixed(0)}] exceed SAFE_RECT [L:${safe.left.toFixed(0)}, R:${safe.right.toFixed(0)}, T:${safe.top.toFixed(0)}, B:${safe.bottom.toFixed(0)}].`,
        element: 'butterfly-1',
        progress: p,
      });
    }

    // Check collision with visible captions
    for (const cap of visibleCaptions) {
      checksCount++;
      const capBox = getCanvasBBox(cap.element);
      if (capBox && boxesIntersect(b1Box, capBox, 20)) {
        violations.push({
          type: 'BUTTERFLY_CAPTION_COLLISION',
          message: `Butterfly 1 intersects caption ${cap.id}.`,
          element: 'butterfly-1',
          progress: p,
        });
      }
    }
  }

  // Check Butterfly 2 bounds & ghosting
  checksCount++;
  if (b2 && b2Opacity > 0.02) {
    // Before Scene 4 entry: must not have ghost opacity
    if (t < 2.7) {
      violations.push({
        type: 'GHOST_OPACITY',
        message: `Butterfly 2 visible (opacity=${b2Opacity.toFixed(3)}) before Scene 4 entry.`,
        element: 'butterfly-2',
        progress: p,
      });
    }

    // Check collision with visible captions
    if (b2Box) {
      for (const cap of visibleCaptions) {
        checksCount++;
        const capBox = getCanvasBBox(cap.element);
        if (capBox && boxesIntersect(b2Box, capBox, 20)) {
          violations.push({
            type: 'BUTTERFLY_CAPTION_COLLISION',
            message: `Butterfly 2 intersects caption ${cap.id}.`,
            element: 'butterfly-2',
            progress: p,
          });
        }
      }
    }
  }

  // Check distance between Butterfly 1 and Butterfly 2
  checksCount++;
  if (b1Box && b2Box && b1Opacity > 0.2 && b2Opacity > 0.2 && t > 2.8 && t <= S4_END_TIME) {
    const isDeclaredContact = t >= CONTACT_TIME_START && t <= CONTACT_TIME_END;
    if (!isDeclaredContact) {
      const b1Scale = parseFloat(gsap.getProperty(b1, 'scale') || '0.82');
      const b2Scale = parseFloat(gsap.getProperty(b2, 'scale') || '0.82');
      const effectiveWingspan = WINGSPAN * Math.max(b1Scale, b2Scale);
      const minDistance = 1.2 * effectiveWingspan;
      const dist = Math.hypot(b1Box.centerX - b2Box.centerX, b1Box.centerY - b2Box.centerY);
      if (dist < minDistance) {
        violations.push({
          type: 'BUTTERFLY_PROXIMITY',
          message: `Centre distance between butterflies (${dist.toFixed(0)}px) < 1.2x wingspan (${minDistance.toFixed(0)}px).`,
          progress: p,
        });
      }
    }
  }

  // 3. Check FX Layer for forbidden circle or ring elements
  checksCount++;
  const fxElements = Array.from(document.querySelectorAll('[data-qa="fx"], #impact-particles, #impact-ring, #impact-flash'));
  for (const fx of fxElements) {
    const circles = fx.querySelectorAll('circle, ellipse');
    if (circles.length > 0) {
      violations.push({
        type: 'FORBIDDEN_FX_SHAPE',
        message: `FX layer contains ${circles.length} circle/ellipse element(s) (rings/circles forbidden in FX).`,
        element: fx.id || fx.tagName,
        progress: p,
      });
    }
  }

  // 4. Check Staging: Ambulance and FX must be strictly offstage outside their active scenes
  const ambulance = document.getElementById('ambulance');
  if (ambulance) {
    checksCount++;
    const isAmbulanceActive = t >= 1.05 && t <= 2.65;
    if (!isAmbulanceActive) {
      const ambOpacity = parseFloat(window.getComputedStyle(ambulance).opacity || '0');
      const ambVis = window.getComputedStyle(ambulance).visibility;
      const ambBox = getCanvasBBox(ambulance);
      if (ambOpacity > 0.02 && ambVis !== 'hidden') {
        if (ambBox && ambBox.right > vis.left + 5 && ambBox.left < vis.right - 5) {
          violations.push({
            type: 'AMBULANCE_PREMATURE_STAGING',
            message: `Ambulance is visible inside VISIBLE_RECT outside its active scene window (t=${t.toFixed(2)}s, p=${p.toFixed(3)}).`,
            element: 'ambulance',
            progress: p,
          });
        }
      }
    }
  }

  // Check FX offstage outside contact window
  const isFxActive = t >= 1.55 && t <= 2.05;
  if (!isFxActive) {
    for (const fx of fxElements) {
      checksCount++;
      const fxOpacity = parseFloat(window.getComputedStyle(fx).opacity || '0');
      const fxVis = window.getComputedStyle(fx).visibility;
      if (fxOpacity > 0.02 && fxVis !== 'hidden') {
        const fxBox = getCanvasBBox(fx);
        if (fxBox && fxBox.right > vis.left && fxBox.left < vis.right) {
          violations.push({
            type: 'FX_PREMATURE_STAGING',
            message: `FX element ${fx.id || fx.tagName} is visible outside its scene window (t=${t.toFixed(2)}s, p=${p.toFixed(3)}).`,
            element: fx.id || fx.tagName,
            progress: p,
          });
        }
      }
    }
  }

  // 5. Check Background layers for forbidden bokeh / blurred bubble shapes
  checksCount++;
  const bgLayers = document.querySelectorAll('#parallax-far, .viewport-bg, #road-group');
  for (const layer of bgLayers) {
    const bokehShapes = layer.querySelectorAll('circle[filter*="blur"], ellipse[filter*="blur"], .particle-cell');
    if (bokehShapes.length > 0) {
      violations.push({
        type: 'FORBIDDEN_BOKEH_SHAPE',
        message: `Background layer ${layer.id || layer.className} contains ${bokehShapes.length} blurred bokeh shape(s).`,
        element: layer.id || layer.className,
        progress: p,
      });
    }
  }

  return { violations, checksCount, hudLines: getHudTelemetry() };
}

/**
 * Runs the QA Self-Test (?qa_selftest=1).
 * Deliberately injects 5 defects and verifies that runQACheck flags every single one:
 * 1. Butterfly outside SAFE_RECT
 * 2. Caption intersecting Open Web App button (keep-out)
 * 3. Two captions visible together
 * 4. Ghost element (opacity 0.5, meant hidden)
 * 5. Filled circle in FX layer
 * @param {number} [vw]
 * @param {number} [vh]
 */
export function runQASelfTest(vw, vh) {
  console.log('======================================================');
  console.log('[QA SELF-TEST] Injected Defects Harness Verification');
  console.log('======================================================');

  const b1 = document.getElementById('butterfly-1');
  const capS2 = document.getElementById('caption-s2');
  const capS3 = document.getElementById('caption-s3');
  const capS4 = document.getElementById('caption-s4');
  const impactFx = document.getElementById('impact-particles');
  const safe = getSafeRect(vw, vh);
  const keepOuts = getKeepOutRects(vw, vh);

  const results = {
    defectsTested: 5,
    defectsFlagged: 0,
    injectedViolations: [],
  };

  // 1. Defect: Butterfly outside SAFE_RECT
  if (b1) {
    const origX = gsap.getProperty(b1, 'x');
    const { violations } = runQACheck(0.05, vw, vh, { injectOutsideSafeRect: true });
    const v = violations.find((item) => item.type === 'OUTSIDE_SAFE_RECT');
    if (v) {
      results.defectsFlagged++;
      results.injectedViolations.push(v);
    }
    gsap.set(b1, { x: origX });
  }

  // 2. Defect: Caption intersecting Open Web App button
  if (capS2 && keepOuts.length > 0) {
    const ko = keepOuts[0];
    const origTop = capS2.style.top;
    const origLeft = capS2.style.left;
    const origRight = capS2.style.right;
    const origOpacity = capS2.style.opacity;
    capS2.style.top = `${ko.top}px`;
    capS2.style.left = `${ko.left}px`;
    capS2.style.right = 'auto';
    capS2.style.opacity = '1';
    const { violations } = runQACheck(0.12, vw, vh);
    const v = violations.find((item) => item.type === 'KEEPOUT_INTERSECTION');
    if (v) {
      results.defectsFlagged++;
      results.injectedViolations.push(v);
    }
    capS2.style.top = origTop;
    capS2.style.left = origLeft;
    capS2.style.right = origRight;
    capS2.style.opacity = origOpacity;
  }

  // 3. Defect: Two captions visible together
  if (capS2 && capS3) {
    const origS2 = capS2.style.opacity;
    const origS3 = capS3.style.opacity;
    capS2.style.opacity = '1';
    capS3.style.opacity = '1';
    const { violations } = runQACheck(0.15, vw, vh);
    const v = violations.find((item) => item.type === 'MULTIPLE_CAPTIONS');
    if (v) {
      results.defectsFlagged++;
      results.injectedViolations.push(v);
    }
    capS2.style.opacity = origS2;
    capS3.style.opacity = origS3;
  }

  // 4. Defect: Ghost element (opacity 0.5, meant hidden)
  if (capS4) {
    const origOpacity = capS4.style.opacity;
    capS4.style.opacity = '0.5';
    const { violations } = runQACheck(0.05, vw, vh); // Progress 0.05 is Scene 1, S4 meant hidden
    const v = violations.find((item) => item.type === 'GHOST_OPACITY');
    if (v) {
      results.defectsFlagged++;
      results.injectedViolations.push(v);
    }
    capS4.style.opacity = origOpacity;
  }

  // 5. Defect: Filled circle in FX layer
  let testCircle = null;
  if (impactFx) {
    testCircle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    testCircle.setAttribute('cx', '10');
    testCircle.setAttribute('cy', '10');
    testCircle.setAttribute('r', '10');
    testCircle.setAttribute('fill', '#C30121');
    impactFx.appendChild(testCircle);
    const { violations } = runQACheck(0.168, vw, vh);
    const v = violations.find((item) => item.type === 'FORBIDDEN_FX_SHAPE');
    if (v) {
      results.defectsFlagged++;
      results.injectedViolations.push(v);
    }
    testCircle.remove();
  }

  // Rebuild and rewind timeline to ensure pristine clean state
  rebuildMasterTimeline();
  masterTimeline.progress(0);

  const pass = results.defectsFlagged === results.defectsTested;
  console.log(`[QA SELF-TEST] Defects injected: ${results.defectsTested}, Detected: ${results.defectsFlagged}`);
  results.injectedViolations.forEach((v, idx) => {
    console.log(`  [DEFECT ${idx + 1}] Type: ${v.type} | Message: ${v.message}`);
  });
  console.log(`[QA SELF-TEST] Status: ${pass ? 'PASSED (100% defects flagged)' : 'FAILED'}`);
  console.log('======================================================');

  return {
    pass,
    ...results,
  };
}

/**
 * Sweeps progress forward and backward, comparing state signatures.
 * @param {number} [stepPercent=2] - Step increment in percent
 * @param {number} [vw]
 * @param {number} [vh]
 */
export function sweepQACheck(stepPercent = 2, vw, vh) {
  let didRebuild = false;
  if (vw && vh) {
    window.__qa_override_vw = vw;
    window.__qa_override_vh = vh;
    rebuildMasterTimeline();
    didRebuild = true;
  }
  const step = stepPercent / 100;
  const forwardSignatures = [];
  const backwardSignatures = [];
  const allViolations = [];
  const signatureMismatches = [];
  let totalChecksExecuted = 0;

  const b1 = document.getElementById('butterfly-1');
  const b2 = document.getElementById('butterfly-2');

  function captureSignature(p) {
    const t = masterTimeline.time();
    const sig = { p, t };

    // Captions opacity
    const captions = Array.from(document.querySelectorAll('.scene-caption, .hero-brand'));
    sig.captions = captions.map((c) => ({ id: c.id || c.className, opacity: getEffectiveOpacity(c).toFixed(3) }));

    // FX layers opacity
    const fx = Array.from(document.querySelectorAll('[data-qa="fx"]'));
    sig.fx = fx.map((f) => ({ id: f.id, opacity: parseFloat(window.getComputedStyle(f).opacity).toFixed(3) }));

    // Background layers opacity
    const bgs = ['bg-calm', 'bg-dusk', 'bg-peach', 'bg-siren', 'bg-spotlight', 'bg-vignette'];
    sig.bgs = bgs.map((id) => {
      const el = document.getElementById(id);
      return { id, opacity: el ? parseFloat(window.getComputedStyle(el).opacity).toFixed(3) : 'null' };
    });

    // Butterfly 1 position (x, y only — orientation excluded as direction-aware by design)
    if (b1) {
      sig.b1Pos = {
        x: parseFloat(gsap.getProperty(b1, 'x') || '0').toFixed(1),
        y: parseFloat(gsap.getProperty(b1, 'y') || '0').toFixed(1),
      };
    }

    // Butterfly 2 position and orientation
    if (b2) {
      sig.b2Pos = {
        x: parseFloat(gsap.getProperty(b2, 'x') || '0').toFixed(1),
        y: parseFloat(gsap.getProperty(b2, 'y') || '0').toFixed(1),
        rotation: parseFloat(gsap.getProperty(b2, 'rotation') || '0').toFixed(1),
      };
    }

    return sig;
  }

  // 1. Forward sweep from 0 to S4_END_PROGRESS
  for (let p = 0; p <= S4_END_PROGRESS + 0.001; p += step) {
    const clampedP = Math.min(S4_END_PROGRESS, Math.max(0, p));
    const { violations, checksCount } = runQACheck(clampedP, vw, vh);
    totalChecksExecuted += checksCount;
    if (violations.length > 0) {
      allViolations.push(...violations);
    }
    forwardSignatures.push(captureSignature(clampedP));
  }

  // 2. Backward sweep from S4_END_PROGRESS to 0
  for (let p = S4_END_PROGRESS; p >= -0.001; p -= step) {
    const clampedP = Math.min(S4_END_PROGRESS, Math.max(0, p));
    masterTimeline.progress(clampedP);
    backwardSignatures.push(captureSignature(clampedP));
  }

  // 3. Compare forward and backward state signatures (by matching p)
  for (const fSig of forwardSignatures) {
    const bSig = backwardSignatures.find((b) => Math.abs(b.p - fSig.p) < 0.001);
    if (bSig) {
      // Check butterfly 1 position match
      if (fSig.b1Pos && bSig.b1Pos) {
        totalChecksExecuted++;
        const dx = Math.abs(parseFloat(fSig.b1Pos.x) - parseFloat(bSig.b1Pos.x));
        const dy = Math.abs(parseFloat(fSig.b1Pos.y) - parseFloat(bSig.b1Pos.y));
        if (dx > 2 || dy > 2) {
          signatureMismatches.push({
            type: 'POSITION_HYSTERESIS',
            p: fSig.p,
            element: 'butterfly-1',
            forward: fSig.b1Pos,
            backward: bSig.b1Pos,
          });
        }
      }

      // Check caption opacity match
      fSig.captions.forEach((fCap, idx) => {
        totalChecksExecuted++;
        const bCap = bSig.captions[idx];
        if (bCap && Math.abs(parseFloat(fCap.opacity) - parseFloat(bCap.opacity)) > 0.05) {
          signatureMismatches.push({
            type: 'CAPTION_OPACITY_MISMATCH',
            p: fSig.p,
            id: fCap.id,
            forward: fCap.opacity,
            backward: bCap.opacity,
          });
        }
      });
    }
  }

  if (didRebuild) {
    window.__qa_override_vw = null;
    window.__qa_override_vh = null;
    rebuildMasterTimeline();
  }

  return {
    violations: allViolations,
    signatureMismatches,
    totalViolations: allViolations.length,
    totalMismatches: signatureMismatches.length,
    totalChecksExecuted,
    pass: allViolations.length === 0 && signatureMismatches.length === 0 && totalChecksExecuted > 0,
  };
}

/**
 * Asserts and logs contact intersection at contact beat.
 * Butterfly rect must intersect ambulance FRONT rect by at least 30 px.
 * @param {number} [p=0.1684]
 * @param {number} [vw]
 * @param {number} [vh]
 */
export function checkContactMetrics(p = 0.1684, vw, vh) {
  let didRebuild = false;
  if (vw && vh) {
    window.__qa_override_vw = vw;
    window.__qa_override_vh = vh;
    rebuildMasterTimeline();
    didRebuild = true;
  }

  masterTimeline.progress(p);
  const t = masterTimeline.time();

  const b1 = document.getElementById('butterfly-1');
  const amb = document.getElementById('ambulance');

  const b1Box = b1 ? getCanvasBBox(b1) : null;
  const ambBox = amb ? getCanvasBBox(amb) : null;

  if (!b1Box || !ambBox) {
    if (didRebuild) {
      window.__qa_override_vw = null;
      window.__qa_override_vh = null;
      rebuildMasterTimeline();
    }
    return { pass: false, error: 'Elements not found' };
  }

  // Ambulance front 100px (bumper to cab front)
  const ambFrontBox = {
    left: ambBox.right - 100,
    right: ambBox.right,
    top: ambBox.top,
    bottom: ambBox.bottom,
    width: 100,
    height: ambBox.height,
  };

  const overlap = Math.max(0, Math.min(b1Box.right, ambFrontBox.right) - Math.max(b1Box.left, ambFrontBox.left));
  const penetrationPastCenter = ambBox.right - b1Box.centerX;
  const pass = overlap >= 30;

  console.log('======================================================');
  console.log(`[CONTACT VERIFICATION] Progress: ${p.toFixed(4)} (t=${t.toFixed(2)}s)`);
  console.log(`  Butterfly 1 Box:      [L: ${b1Box.left.toFixed(1)}, R: ${b1Box.right.toFixed(1)}, CenterX: ${b1Box.centerX.toFixed(1)}]`);
  console.log(`  Ambulance Front Box:  [L: ${ambFrontBox.left.toFixed(1)}, R: ${ambFrontBox.right.toFixed(1)}]`);
  console.log(`  Intersection Overlap: ${overlap.toFixed(1)} px (Requirement >= 30 px) -> ${pass ? 'PASS' : 'FAIL'}`);
  console.log(`  Penetration Past Ctr: ${penetrationPastCenter.toFixed(1)} px`);
  console.log('======================================================');

  if (didRebuild) {
    window.__qa_override_vw = null;
    window.__qa_override_vh = null;
    rebuildMasterTimeline();
  }

  return {
    p,
    t,
    b1Box,
    ambFrontBox,
    overlap,
    penetrationPastCenter,
    pass,
  };
}

/**
 * Initializes QA Harness on window.__qa when ?debug=1 or ?qa_selftest=1 is active.
 */
export function initQAHarness() {
  if (typeof window === 'undefined') return;
  const url = window.location.search;
  const isDebug = url.includes('debug=1');
  const isSelfTest = url.includes('qa_selftest=1');

  if (!isDebug && !isSelfTest) return;

  window.__qa = {
    run: (p, vw, vh) => runQACheck(p, vw, vh),
    sweep: (step = 2, vw, vh) => sweepQACheck(step, vw, vh),
    selftest: (vw, vh) => runQASelfTest(vw, vh),
    checkContact: (p, vw, vh) => checkContactMetrics(p, vw, vh),
    getSafeRect: (vw, vh) => getSafeRect(vw, vh),
    getVisibleRect: (vw, vh) => getVisibleRect(vw, vh),
    getKeepOutRects: (vw, vh) => getKeepOutRects(vw, vh),
    rebuild: () => rebuildMasterTimeline(),
  };

  if (isSelfTest) {
    runQASelfTest();
  }

  console.log('[QA] Layout Guard Harness active (window.__qa ready)');
}


