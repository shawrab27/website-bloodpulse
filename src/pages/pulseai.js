import { EXTERNAL_LINKS } from '../config/links.js';
import { bootPage } from '../shared/pageBoot.js';
import { createPageHero } from '../shared/PageHero.js';
import { createButton } from '../shared/Button.js';
import { t } from '../shared/i18n.js';
import {
  createBreadcrumb,
  createSection,
  createBadge,
  createRichCard,
  createCallout,
} from '../shared/ui.js';

function renderPulseAI(main) {
  const answers = {
    ready: t('paiA1'),
    match: t('paiA2'),
    report: t('paiA3'),
  };

  const heroBand = document.createElement('div');
  heroBand.className = 'bp-hero-band';
  heroBand.append(
    createBreadcrumb('PulseAI', { label: t('healthTitle'), href: './health.html' }),
    createPageHero({
      title: 'PulseAI',
      lead: t('paiLead'),
    }).el
  );
  main.appendChild(heroBand);

  const layout = document.createElement('div');
  layout.className = 'bp-grid-2';

  // Left: PulseAI red-glow box
  const chatBox = document.createElement('div');
  chatBox.className = 'bp-pulseai-box bp-pulseai-glow bp-card';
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
  head.append(title, createBadge(t('paiC3Btn') ? 'AI' : 'AI', 'primary'));

  const sub = document.createElement('p');
  sub.className = 'bp-card__body';
  sub.textContent = t('paiSub');

  const replyBox = document.createElement('div');
  replyBox.className = 'bp-card';
  replyBox.style.background = 'var(--surface-container-low)';
  replyBox.setAttribute('aria-live', 'polite');
  replyBox.textContent = t('paiPromptHint');

  const promptRow = document.createElement('div');
  promptRow.style.display = 'grid';
  promptRow.style.gap = '0.5rem';

  [
    { id: 'ready', label: t('paiQ1') },
    { id: 'match', label: t('paiQ2') },
    { id: 'report', label: t('paiQ3') },
  ].forEach((p) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'bp-seg-tab';
    btn.style.justifyContent = 'flex-start';
    btn.style.borderRadius = 'var(--radius-md)';
    btn.textContent = p.label;
    btn.addEventListener('click', () => {
      replyBox.textContent = answers[p.id];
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
  const siStrong = document.createElement('strong');
  siStrong.textContent = t('paiSignInTitle');
  const siSmall = document.createElement('small');
  siSmall.style.display = 'block';
  siSmall.textContent = t('paiSignInSub');
  signInText.append(siStrong, siSmall);
  signInBar.append(
    signInText,
    createButton({ label: t('commonOpenWebApp'), variant: 'primary', href: EXTERNAL_LINKS.webApp, external: true })
  );

  const customRow = document.createElement('form');
  customRow.style.display = 'flex';
  customRow.style.gap = '0.5rem';
  const customInput = document.createElement('input');
  customInput.type = 'text';
  customInput.className = 'bp-field__input';
  customInput.placeholder = 'Ask a blood donation question…';
  customInput.setAttribute('aria-label', 'Ask a blood donation question');
  const sendBtn = createButton({ label: 'Send →', variant: 'primary' });
  sendBtn.type = 'submit';
  customRow.append(customInput, sendBtn);
  customRow.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const q = customInput.value.trim().toLowerCase();
    if (!q) return;
    if (/platelet|dengue|ডেঙ্গু/.test(q)) {
      replyBox.textContent = 'Platelet donation helps Dengue patients during severe drops. Final eligibility and CBC review are confirmed by the hospital doctor. Open the Web App for live AI guidance.';
    } else if (/interval|90|day|again|দিন/.test(q)) {
      replyBox.textContent = 'Standard whole-blood donation requires a 90-day recovery interval (ages 18–65). Always rest, hydrate, and follow hospital screening advice.';
    } else if (/report|cbc|hb|hemoglobin/.test(q)) {
      replyBox.textContent = answers.report;
    } else {
      replyBox.textContent = answers.ready;
    }
    customInput.value = '';
  });

  chatBox.append(head, sub, promptRow, customRow, replyBox, signInBar);

  // Right: Capabilities
  const sideCol = document.createElement('div');
  sideCol.style.display = 'grid';
  sideCol.style.gap = '1rem';
  sideCol.style.alignContent = 'start';

  sideCol.append(
    createRichCard({
      title: t('paiC1Title'),
      body: t('paiC1Body'),
    }),
    createRichCard({
      title: t('paiC2Title'),
      body: t('paiC2Body'),
      actions: [{ label: t('commonOpenWebApp'), variant: 'secondary', href: EXTERNAL_LINKS.webApp, external: true }],
    }),
    createRichCard({
      title: t('paiC3Title'),
      body: t('paiC3Body'),
      actions: [{ label: t('paiC3Btn'), variant: 'secondary', href: './health.html?view=compatibility' }],
    }),
    createRichCard({
      title: t('paiC4Title'),
      body: t('paiC4Body'),
    })
  );

  layout.append(chatBox, sideCol);
  main.appendChild(layout);

  const noteSec = createSection('');
  noteSec.appendChild(
    createCallout({
      title: t('paiDiscTitle'),
      text: t('paiDiscText'),
    })
  );
  main.appendChild(noteSec);
}

bootPage({ activeTab: 'health', render: renderPulseAI });
