import { createImpactSection } from './impact.js';
import { createHowItWorksSection } from './howItWorks.js';
import { createRolesSection } from './roles.js';
import { createFeaturesSection } from './features.js';
import { createCompatibilitySection } from './compatibility.js';
import { createSafetySection } from './safety.js';
import { createStoriesSection } from './stories.js';
import { createFaqSection } from './faq.js';
import { createDownloadSection } from './download.js';
import { createFooterSection } from './footer.js';

export {
  createImpactSection,
  createHowItWorksSection,
  createRolesSection,
  createFeaturesSection,
  createCompatibilitySection,
  createSafetySection,
  createStoriesSection,
  createFaqSection,
  createDownloadSection,
  createFooterSection,
};

/**
 * Public Integration API for Track B Marketing & Information Sections.
 *
 * Mounts all 10 marketing & informational sections into the provided root element.
 * Uses standard page scroll with IntersectionObserver reveal effects.
 *
 * @param {HTMLElement} root - Target DOM element to mount the sections into.
 * @param {{ locale?: 'en' | 'bn' }} [options={}] - Optional configuration.
 * @returns {() => void} Cleanup function that unobserves and dismounts all sections.
 */
export function mountInfoSections(root, options = {}) {
  if (!root || !(root instanceof HTMLElement)) {
    throw new Error('[BloodPulse Track B] Invalid root element provided to mountInfoSections');
  }

  // Ensure root or wrapper has .info scope class
  let wrapper = root;
  if (!root.classList.contains('info')) {
    wrapper = document.createElement('div');
    wrapper.className = 'info';
    root.appendChild(wrapper);
  }

  // 10 Sections in strict architectural order
  const sectionCreators = [
    createImpactSection,
    createHowItWorksSection,
    createRolesSection,
    createFeaturesSection,
    createCompatibilitySection,
    createSafetySection,
    createStoriesSection,
    createFaqSection,
    createDownloadSection,
    createFooterSection,
  ];

  const mountedElements = [];

  for (const createSection of sectionCreators) {
    const el = createSection(options);
    if (el) {
      wrapper.appendChild(el);
      mountedElements.push(el);
    }
  }

  // Setup IntersectionObserver for scroll-driven GPU-composited reveal
  let observer = null;
  const revealElements = wrapper.querySelectorAll('.info-reveal');

  if (typeof IntersectionObserver !== 'undefined') {
    observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
            obs.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.1,
        rootMargin: '0px 0px -40px 0px',
      }
    );

    revealElements.forEach((el) => observer.observe(el));
  } else {
    // Fallback: immediately reveal if IntersectionObserver not available
    revealElements.forEach((el) => el.classList.add('is-revealed'));
  }

  // Return cleanup function
  return function cleanup() {
    if (observer) {
      observer.disconnect();
      observer = null;
    }
    for (const el of mountedElements) {
      if (el.parentNode) {
        el.parentNode.removeChild(el);
      }
    }
    if (wrapper !== root && wrapper.parentNode === root) {
      root.removeChild(wrapper);
    }
  };
}
