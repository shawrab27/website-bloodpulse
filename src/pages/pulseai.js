import { EXTERNAL_LINKS } from '../config/links.js';
import { bootPage } from '../shared/pageBoot.js';
import { createPageHero } from '../shared/PageHero.js';
import { createButton } from '../shared/Button.js';
import {
  createBreadcrumb,
  createSection,
  createBadge,
  createRichCard,
  createCallout,
} from '../shared/ui.js';

const GUIDANCE_ANSWERS = {
  ready: 'To donate whole blood, you must be 18–65 years old, wait at least 90 days since your last whole blood donation, and pass hospital screening on the day.',
  match: 'Use our Blood Compatibility calculator on the Health page to check red blood cell compatibility. Hospitals always run a direct cross-match test before every transfusion.',
  report: 'Lab report AI reading requires a signed-in BloodPulse account with server-side rate limiting. Open the BloodPulse Web App to analyze your report.',
};

function renderPulseAI(main) {
  main.appendChild(createBreadcrumb('PulseAI', { label: 'Health', href: './health.html' }));

  const hero = createPageHero({
    title: 'PulseAI',
    lead: 'Clear answers on eligibility, 90-day rest windows, and blood reports.',
  });
  main.appendChild(hero.el);

  const layout = document.createElement('div');
  layout.className = 'bp-grid-2';

  // Left: PulseAI red-glow box
  const chatBox = document.createElement('div');
  chatBox.className = 'bp-pulseai-box';
  chatBox.style.display = 'grid';
  chatBox.style.gap = '1rem';
  chatBox.style.alignContent = 'start';

  const head = document.createElement('div');
  head.style.display = 'flex';
  head.style.justifyContent = 'space-between';
  head.style.alignItems = 'center';
  head.style.flexWrap = 'wrap';
  head.style.gap = '0.5rem';

  const title = document.createElement('h2');
  title.className = 'bp-card__title';
  title.style.margin = '0';
  title.textContent = 'PulseAI';
  head.append(title, createBadge('Guidance preview', 'primary'));

  const sub = document.createElement('p');
  sub.className = 'bp-card__body';
  sub.textContent = 'Sign in inside the app to chat and save your history. Live AI responses require server-side authentication and rate limiting.';

  const replyBox = document.createElement('div');
  replyBox.className = 'bp-card';
  replyBox.style.background = 'var(--surface-container-low)';
  replyBox.textContent = 'Tap a question below to preview standard BloodPulse guidance:';

  const promptRow = document.createElement('div');
  promptRow.style.display = 'grid';
  promptRow.style.gap = '0.5rem';

  [
    { id: 'ready', label: 'Can I donate today?' },
    { id: 'match', label: 'Which blood groups match mine?' },
    { id: 'report', label: 'Explain my blood report' },
  ].forEach((p) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'bp-seg-tab';
    btn.style.justifyContent = 'flex-start';
    btn.style.borderRadius = 'var(--radius-md)';
    btn.textContent = p.label;
    btn.addEventListener('click', () => {
      replyBox.textContent = GUIDANCE_ANSWERS[p.id];
    });
    promptRow.appendChild(btn);
  });

  const signInBar = document.createElement('div');
  signInBar.className = 'bp-card';
  signInBar.style.display = 'flex';
  signInBar.style.flexWrap = 'wrap';
  signInBar.style.justifyContent = 'space-between';
  signInBar.style.alignItems = 'center';
  signInBar.style.gap = '0.75rem';
  const signInText = document.createElement('div');
  signInText.innerHTML = '<strong>Sign in to chat</strong><br><small>Server-side API &amp; daily limit apply in the app.</small>';
  signInBar.append(
    signInText,
    createButton({ label: 'Open web app', variant: 'primary', href: EXTERNAL_LINKS.webApp, external: true })
  );

  chatBox.append(head, sub, promptRow, replyBox, signInBar);

  // Right: Capabilities
  const sideCol = document.createElement('div');
  sideCol.style.display = 'grid';
  sideCol.style.gap = '1rem';
  sideCol.style.alignContent = 'start';

  sideCol.append(
    createRichCard({
      title: 'Check if you are ready to donate today',
      body: 'Reviews age (18–65) and the 90-day whole blood interval.',
    }),
    createRichCard({
      title: 'Explain your CBC blood report',
      body: 'Available in the signed-in BloodPulse Web App and Mobile App.',
    }),
    createRichCard({
      title: 'Match blood groups safely',
      body: 'Quick red blood cell compatibility guidance.',
      actions: [{ label: 'Open calculator', variant: 'secondary', href: './health.html#compatibility' }],
    }),
    createRichCard({
      title: '90-day rest windows & recovery',
      body: 'Clear guidance on whole blood (90 days) and platelet apheresis (14 days) rest periods.',
    })
  );

  layout.append(chatBox, sideCol);
  main.appendChild(layout);

  const noteSec = createSection('');
  noteSec.appendChild(
    createCallout({
      title: 'AI-assisted guidance — not a medical diagnosis',
      text: 'Always consult a qualified doctor. No API keys are stored in the website.',
    })
  );
  main.appendChild(noteSec);
}

bootPage({ activeTab: 'health', render: renderPulseAI });
