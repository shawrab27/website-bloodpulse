import { createButton } from '../shared/Button.js';
import { ICONS } from '../shared/icons.js';
import { getLang, t } from '../shared/i18n.js';
import { DEMO_MODE, DEMO_LABS, DEMO_APHERESIS_CENTERS } from '../demo/demoData.js';
import { openRequestPopup } from '../shared/requestPopup.js';
import { buildCalculatorsView } from './healthCalculators.js';
import { buildAiAnalysisFlow } from './healthAiFlow.js';
import {
  createSection,
  createBadge,
  createRichCard,
  createCallout,
  createEmptyState,
  createSegmentedTabs,
  createField,
} from '../shared/ui.js';

export const COMPATIBILITY = {
  'O-': { give: ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'], receive: ['O-'] },
  'O+': { give: ['O+', 'A+', 'B+', 'AB+'], receive: ['O+', 'O-'] },
  'A-': { give: ['A-', 'A+', 'AB-', 'AB+'], receive: ['A-', 'O-'] },
  'A+': { give: ['A+', 'AB+'], receive: ['A+', 'A-', 'O+', 'O-'] },
  'B-': { give: ['B-', 'B+', 'AB-', 'AB+'], receive: ['B-', 'O-'] },
  'B+': { give: ['B+', 'AB+'], receive: ['B+', 'B-', 'O+', 'O-'] },
  'AB-': { give: ['AB-', 'AB+'], receive: ['AB-', 'A-', 'B-', 'O-'] },
  'AB+': { give: ['AB+'], receive: ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'] },
};

function createCheckListCard({ badge = '', title, items = [] }) {
  const card = document.createElement('article');
  card.className = 'bp-card bp-card--stack';
  if (badge) {
    const meta = document.createElement('div');
    meta.className = 'bp-card__meta';
    meta.appendChild(createBadge(badge, 'primary'));
    card.appendChild(meta);
  }
  const h = document.createElement('h3');
  h.className = 'bp-card__title';
  h.textContent = title;
  const ul = document.createElement('ul');
  ul.className = 'bp-check-list';
  items.forEach((text) => {
    const li = document.createElement('li');
    const ic = document.createElement('span');
    ic.className = 'bp-check-list__icon';
    ic.innerHTML = ICONS.check;
    const span = document.createElement('span');
    span.textContent = text;
    li.append(ic, span);
    ul.appendChild(li);
  });
  card.append(h, ul);
  return card;
}

export function buildCompatibilityBlock() {
  let selectedGroup = 'O+';
  const wrap = document.createElement('div');
  wrap.style.display = 'grid';
  wrap.style.gap = '1rem';

  const resultGrid = document.createElement('div');
  resultGrid.className = 'bp-grid-2';

  function renderCompat() {
    resultGrid.innerHTML = '';
    const info = COMPATIBILITY[selectedGroup];

    const giveCard = document.createElement('article');
    giveCard.className = 'bp-card bp-card--stack';
    const gHead = document.createElement('div');
    gHead.className = 'bp-card__meta';
    gHead.style.justifyContent = 'space-between';
    const gTitle = document.createElement('h3');
    gTitle.className = 'bp-card__title';
    gTitle.style.margin = '0';
    gTitle.textContent = t('compatGiveTitle');
    gHead.append(gTitle, createBadge(`${selectedGroup} ${t('compatGiveBadge')}`, 'primary'));
    const gSub = document.createElement('p');
    gSub.className = 'bp-card__body';
    gSub.textContent = t('compatGiveSub');
    const gPills = document.createElement('div');
    gPills.className = 'bp-card__meta';
    info.give.forEach((g) => gPills.appendChild(createBadge(g, 'primary')));
    giveCard.append(gHead, gSub, gPills);

    const recCard = document.createElement('article');
    recCard.className = 'bp-card bp-card--stack';
    const rHead = document.createElement('div');
    rHead.className = 'bp-card__meta';
    rHead.style.justifyContent = 'space-between';
    const rTitle = document.createElement('h3');
    rTitle.className = 'bp-card__title';
    rTitle.style.margin = '0';
    rTitle.textContent = t('compatRecTitle');
    rHead.append(rTitle, createBadge(`${selectedGroup} ${t('compatRecBadge')}`, 'info'));
    const rSub = document.createElement('p');
    rSub.className = 'bp-card__body';
    rSub.textContent = t('compatRecSub');
    const rPills = document.createElement('div');
    rPills.className = 'bp-card__meta';
    info.receive.forEach((g) => rPills.appendChild(createBadge(g, 'info')));
    recCard.append(rHead, rSub, rPills);

    resultGrid.append(giveCard, recCard);
  }

  const tabsCard = document.createElement('div');
  tabsCard.className = 'bp-card';
  const tabsTitle = document.createElement('h2');
  tabsTitle.className = 'bp-card__title';
  tabsTitle.textContent = t('compatHead');
  const tabsSub = document.createElement('p');
  tabsSub.className = 'bp-card__body';
  tabsSub.style.marginBottom = '0.75rem';
  tabsSub.textContent = t('compatSub');
  const groupTabs = createSegmentedTabs({
    tabs: Object.keys(COMPATIBILITY).map((g) => ({ id: g, label: g })),
    activeId: selectedGroup,
    onChange: (g) => {
      selectedGroup = g;
      renderCompat();
    },
  });
  groupTabs.style.marginBottom = '0';
  tabsCard.append(tabsTitle, tabsSub, groupTabs);

  renderCompat();
  wrap.append(
    tabsCard,
    resultGrid,
    createCallout({
      title: t('commonCrossMatchTitle'),
      text: t('healthCompatNote'),
    })
  );
  return wrap;
}

export function evaluateReadiness(ageRaw, daysRaw, neverDonated = false) {
  const aStr = String(ageRaw ?? '').trim();
  const dStr = String(daysRaw ?? '').trim();

  if (aStr === '' || (!neverDonated && dStr === '')) {
    return {
      state: 'empty',
      title: t('readyEmptyTitle'),
      text: t('readyEmptyTextNew'),
      variant: 'info',
    };
  }

  if (!/^-?\d+(\.\d+)?$/.test(aStr) || (!neverDonated && !/^-?\d+(\.\d+)?$/.test(dStr))) {
    return {
      state: 'invalid',
      title: t('readyInvalidNumTitle'),
      text: t('readyInvalidNumText'),
      variant: 'warn',
    };
  }

  const age = Number(aStr);
  const days = neverDonated ? 999 : Number(dStr);

  if (!Number.isInteger(age) || age < 1 || age > 120) {
    return {
      state: 'invalid',
      title: t('readyInvalidAgeTitle'),
      text: t('readyInvalidAgeText'),
      variant: 'warn',
    };
  }

  if (!neverDonated && (!Number.isInteger(days) || days < 0)) {
    return {
      state: 'invalid',
      title: t('readyInvalidDaysTitle'),
      text: t('readyInvalidDaysTextNew'),
      variant: 'warn',
    };
  }

  if (age < 18 || age > 65) {
    return {
      state: 'not_eligible',
      title: t('readyAgeOutTitle'),
      text: t('readyAgeOutText'),
      variant: 'warn',
    };
  }

  if (!neverDonated && days < 90) {
    const remaining = 90 - days;
    const unit = remaining === 1 ? t('readyWaitDay') : t('readyWaitDays');
    return {
      state: 'not_eligible',
      title: `${t('readyWaitPrefix')} ${remaining} ${unit}`,
      text: t('readyWaitText'),
      variant: 'warn',
    };
  }

  return {
    state: 'eligible',
    title: t('readyOkTitle'),
    text: t('readyOkText'),
    variant: 'info',
  };
}

export function buildReadinessBlock() {
  const card = document.createElement('div');
  card.className = 'bp-card';

  const title = document.createElement('h2');
  title.className = 'bp-card__title';
  title.textContent = t('readyTitle');
  const sub = document.createElement('p');
  sub.className = 'bp-card__body';
  sub.style.marginBottom = '1rem';
  sub.textContent = t('readySub');

  const formGrid = document.createElement('div');
  formGrid.className = 'bp-grid-2';

  // Empty initial values with text/numeric input so invalid/decimal values can be validated cleanly
  const ageField = createField({
    id: 'bp-ready-age',
    label: t('readyAgeLabel'),
    type: 'text',
    placeholder: t('readyAgePh'),
  });
  ageField.input.setAttribute('inputmode', 'numeric');

  const daysField = createField({
    id: 'bp-ready-days',
    label: t('readyDaysLabel'),
    type: 'text',
    placeholder: t('readyDaysPhNew'),
  });
  daysField.input.setAttribute('inputmode', 'numeric');
  formGrid.append(ageField.el, daysField.el);

  const neverWrap = document.createElement('label');
  neverWrap.className = 'bp-check-inline';
  neverWrap.htmlFor = 'bp-ready-never';
  const neverInput = document.createElement('input');
  neverInput.type = 'checkbox';
  neverInput.id = 'bp-ready-never';
  const neverText = document.createElement('span');
  neverText.textContent = t('readyNeverLabel');
  neverWrap.append(neverInput, neverText);

  const out = document.createElement('div');
  out.style.marginTop = '1rem';
  out.setAttribute('aria-live', 'polite');

  function update() {
    daysField.input.disabled = neverInput.checked;
    const res = evaluateReadiness(ageField.input.value, daysField.input.value, neverInput.checked);
    out.innerHTML = '';
    out.appendChild(createCallout({ title: res.title, text: res.text, variant: res.variant }));
  }

  ageField.input.addEventListener('input', update);
  daysField.input.addEventListener('input', update);
  neverInput.addEventListener('change', update);
  update();

  card.append(title, sub, formGrid, neverWrap, out);
  return card;
}

export function renderHealthSubView(container, viewId, navigateTo) {
  const bn = getLang() === 'bn';
  const reviewedEl = () => {
    const p = document.createElement('p');
    p.className = 'bp-r12-reviewed';
    p.textContent = bn ? 'সর্বশেষ পর্যালোচিত: ১৫ ডিসেম্বর ২০২৬' : 'Last reviewed: 15 Dec 2026';
    return p;
  };

  if (viewId === 'ai-analysis') {
    container.append(buildAiAnalysisFlow(navigateTo), reviewedEl());
    return;
  }

  if (viewId === 'calculators') {
    container.append(buildCalculatorsView(buildReadinessBlock(), navigateTo), reviewedEl());
    return;
  }

  if (viewId === 'compatibility') {
    container.append(buildCompatibilityBlock(), reviewedEl());
    return;
  }

  if (viewId === 'accessories') {
    const banner = document.createElement('div');
    banner.className = 'bp-soft-banner';
    const bText = document.createElement('div');
    const bH = document.createElement('h2');
    bH.className = 'bp-card__title';
    bH.textContent = bn ? 'BloodPulse ডোনার কিট' : 'BloodPulse Donor Kit';
    const bP = document.createElement('p');
    bP.className = 'bp-card__body';
    bP.textContent = bn ? 'নিয়মিত রক্তদাতা ও ব্লাড ক্লাবের জন্য প্রয়োজনীয় কিট ও সামগ্রী' : 'Gear & kits for regular donors and blood clubs';
    bText.append(bH, bP);
    banner.append(bText, createBadge(bn ? 'ওয়েব অ্যাপ' : 'Web App', 'info'));

    const kits = [
      {
        title: bn ? 'ডোনার আইডি কার্ড ও ল্যানিয়ার্ড' : 'Donor ID Card & Lanyard',
        body: bn ? 'QR যাচাইসহ অফিসিয়াল BloodPulse ডোনার কার্ড।' : 'Official verified BloodPulse donor card with QR check.',
        cta: bn ? 'প্রোফাইলে দেখুন →' : 'Open Profile kit →',
        href: './profile.html?view=share-kit',
      },
      {
        title: bn ? 'হাইড্রেশন ও রিকভারি প্যাক' : 'Hydration & Recovery Pack',
        body: bn ? '৫০০ মি.লি. ডোনার বোতল, ওরস্যালাইন ও আয়রনসমৃদ্ধ খাবারের গাইড।' : '500 ml donor bottle + ORS + iron-rich snack guide.',
        cta: bn ? 'রিকভারি গাইড →' : 'View recovery guide →',
        onClick: () => navigateTo('recovery-aftercare'),
      },
      {
        title: bn ? 'ক্যাম্পাস ক্লাব ড্রাইভ কিট' : 'Campus Club Drive Kit',
        body: bn ? 'শিক্ষার্থী ক্লাবের জন্য ব্যানার, ডোনার ব্যাজ ও স্ক্রিনিং ফর্ম।' : 'Banners, donor badges, and screening forms for student clubs.',
        cta: bn ? 'ক্যাম্পাস ক্লাব →' : 'Browse clubs →',
        href: './near-you.html?view=clubs',
      },
    ];

    const grid = document.createElement('div');
    grid.className = 'bp-grid-3';
    grid.style.marginTop = '1.5rem';
    kits.forEach((k) => {
      grid.appendChild(createRichCard({
        title: k.title,
        body: k.body,
        badges: [{ text: bn ? 'ওয়েব অ্যাপ প্রিভিউ' : 'Kit preview', variant: 'info' }],
        actions: [{ label: k.cta, variant: 'secondary', href: k.href, onClick: k.onClick }],
      }));
    });
    container.append(banner, grid, reviewedEl());
    return;
  }

  if (viewId === 'blood-science') {
    const grid = document.createElement('div');
    grid.className = 'bp-grid-4';
    grid.append(
      createRichCard({
        title: t('sciPlasmaTitle'),
        body: t('sciPlasmaBody'),
        badges: [{ text: '~55%', variant: 'primary' }],
      }),
      createRichCard({
        title: t('sciRbcTitle'),
        body: t('sciRbcBody'),
        badges: [{ text: '~44%', variant: 'primary' }],
      }),
      createRichCard({
        title: t('sciWbcTitle'),
        body: t('sciWbcBody'),
        badges: [{ text: t('sciCombinedBadge'), variant: 'default' }],
      }),
      createRichCard({
        title: t('sciPlateletTitle'),
        body: t('sciPlateletBody'),
        badges: [{ text: t('sciCombinedBadge'), variant: 'default' }],
      })
    );

    const infoGrid = document.createElement('div');
    infoGrid.className = 'bp-grid-2';
    infoGrid.style.marginTop = '1.5rem';
    infoGrid.append(
      createCheckListCard({
        title: t('sciHbTitle'),
        items: [t('sciHbWhat'), t('sciHbAnemia'), t('sciHbHelp')],
      }),
      createRichCard({
        title: t('sciClotTitle'),
        body: t('sciClotBody'),
      })
    );

    const loopCard = document.createElement('div');
    loopCard.className = 'bp-card';
    loopCard.style.marginTop = '1.5rem';
    const split = document.createElement('div');
    split.className = 'bp-grid-2';
    split.style.alignItems = 'center';

    const left = document.createElement('div');
    left.append(createBadge(t('sciLoopBadge'), 'primary'));
    const lh = document.createElement('h2');
    lh.className = 'bp-section__title';
    lh.style.marginTop = '0.75rem';
    lh.textContent = t('sciLoopTitle');
    const lp = document.createElement('p');
    lp.className = 'bp-section__sub';
    lp.textContent = t('sciLoopBody');
    left.append(lh, lp);

    const right = document.createElement('div');
    right.innerHTML = `
      <svg class="bp-circ-diagram" viewBox="0 0 420 260" role="img" aria-label="">
        <defs>
          <marker id="bp-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--primary)"/>
          </marker>
        </defs>
        <path d="M250 38 H332 Q348 38 348 54 V78" fill="none" stroke="var(--primary)" stroke-width="2.5" marker-end="url(#bp-arrow)"/>
        <path d="M348 122 V168" fill="none" stroke="var(--primary)" stroke-width="2.5" marker-end="url(#bp-arrow)"/>
        <path d="M294 202 H262" fill="none" stroke="var(--primary)" stroke-width="2.5" marker-end="url(#bp-arrow)"/>
        <path d="M168 202 H138" fill="none" stroke="var(--primary)" stroke-width="2.5" marker-end="url(#bp-arrow)"/>
        <path d="M84 176 V54 Q84 38 100 38 H162" fill="none" stroke="var(--maroon)" stroke-width="2.5" marker-end="url(#bp-arrow)"/>
        <rect x="166" y="16" width="84" height="44" rx="12" fill="var(--primary)"/>
        <text data-circ="heart" x="208" y="43" text-anchor="middle" fill="var(--on-primary)" font-size="14" font-weight="700"></text>
        <rect x="296" y="80" width="104" height="42" rx="12" fill="var(--surface-container)" stroke="var(--outline)" stroke-width="1.5"/>
        <text data-circ="lungs" x="348" y="106" text-anchor="middle" fill="var(--heading)" font-size="14" font-weight="700"></text>
        <rect x="296" y="180" width="104" height="44" rx="12" fill="var(--surface-container)" stroke="var(--outline)" stroke-width="1.5"/>
        <text data-circ="arteries" x="348" y="207" text-anchor="middle" fill="var(--heading)" font-size="14" font-weight="700"></text>
        <rect x="170" y="180" width="90" height="44" rx="12" fill="var(--surface-container)" stroke="var(--outline)" stroke-width="1.5"/>
        <text data-circ="organs" x="215" y="207" text-anchor="middle" fill="var(--heading)" font-size="14" font-weight="700"></text>
        <rect x="34" y="180" width="100" height="44" rx="12" fill="var(--maroon)"/>
        <text data-circ="veins" x="84" y="207" text-anchor="middle" fill="var(--on-maroon)" font-size="14" font-weight="700"></text>
        <rect x="40" y="102" width="86" height="24" rx="12" fill="var(--surface-container)" stroke="var(--outline-variant)" stroke-width="1.5"/>
        <text data-circ="low" x="83" y="118" text-anchor="middle" fill="var(--heading)" font-size="11" font-weight="700"></text>
        <rect x="304" y="138" width="88" height="24" rx="12" fill="var(--primary-container)" stroke="var(--primary)" stroke-width="1.2"/>
        <text data-circ="rich" x="348" y="154" text-anchor="middle" fill="var(--on-primary-container)" font-size="11" font-weight="700"></text>
      </svg>
    `;
    const svg = right.querySelector('svg');
    if (svg) svg.setAttribute('aria-label', t('sciDiagramAria'));
    const labelMap = {
      heart: t('sciHeart'),
      lungs: t('sciLungs'),
      arteries: t('sciArteries'),
      organs: t('sciOrgans'),
      veins: t('sciVeins'),
      low: t('sciLowO2'),
      rich: t('sciO2Rich'),
    };
    Object.entries(labelMap).forEach(([k, v]) => {
      const node = right.querySelector(`[data-circ="${k}"]`);
      if (node) node.textContent = v;
    });
    split.append(left, right);
    loopCard.appendChild(split);
    container.append(grid, infoGrid, loopCard, reviewedEl());
    return;
  }

  if (viewId === 'donation-guide') {
    const grid = document.createElement('div');
    grid.className = 'bp-grid-3';
    grid.append(
      createCheckListCard({
        badge: t('guideS1Badge'),
        title: t('guideS1Title'),
        items: [t('guideS1I1'), t('guideS1I2'), t('guideS1I3')],
      }),
      createCheckListCard({
        badge: t('guideS2Badge'),
        title: t('guideS2Title'),
        items: [t('guideS2I1'), t('guideS2I2'), t('guideS2I3')],
      }),
      createCheckListCard({
        badge: t('guideS3Badge'),
        title: t('guideS3Title'),
        items: [t('guideS3I1'), t('guideS3I2'), t('guideS3I3')],
      })
    );

    const banner = document.createElement('div');
    banner.className = 'bp-soft-banner';
    banner.style.marginTop = '1.5rem';
    const bText = document.createElement('div');
    const bH = document.createElement('h2');
    bH.className = 'bp-card__title';
    bH.textContent = t('guideEligTitle');
    const bP = document.createElement('p');
    bP.className = 'bp-card__body';
    bP.textContent = t('guideEligBody');
    bText.append(bH, bP);
    banner.append(
      bText,
      createButton({ label: t('guideCheckBtn'), variant: 'primary', onClick: () => navigateTo('calculators') })
    );

    container.append(grid, banner, reviewedEl());
    return;
  }

  if (viewId === 'resources') {
    const topGrid = document.createElement('div');
    topGrid.className = 'bp-grid-2';

    // Emergency card with tap-to-call 999 and 16263
    const emergCard = document.createElement('article');
    emergCard.className = 'bp-card bp-card--stack';
    const eTitle = document.createElement('h2');
    eTitle.className = 'bp-card__title';
    eTitle.style.margin = '0';
    eTitle.textContent = t('resEmergTitle');
    const eRow = document.createElement('div');
    eRow.className = 'bp-emerg-grid';

    [
      { num: '999', label: t('resEmerg999Label'), cta: t('resEmerg999Call') },
      { num: '16263', label: t('resEmerg16263Label'), cta: t('resEmerg16263Call') },
    ].forEach((item) => {
      const a = document.createElement('a');
      a.className = 'bp-emerg-tile';
      a.href = `tel:${item.num}`;
      const numEl = document.createElement('strong');
      numEl.className = 'bp-emerg-tile__num';
      numEl.textContent = item.num;
      const lblEl = document.createElement('span');
      lblEl.className = 'bp-emerg-tile__label';
      lblEl.textContent = item.label;
      const ctaEl = document.createElement('span');
      ctaEl.className = 'bp-emerg-tile__cta';
      ctaEl.textContent = `${item.cta} →`;
      a.append(numEl, lblEl, ctaEl);
      eRow.appendChild(a);
    });
    emergCard.append(eTitle, eRow);

    topGrid.append(
      emergCard,
      createRichCard({
        title: t('resGuideTitle'),
        body: t('resGuideBody'),
        actions: [{ label: t('resGuideBtn'), variant: 'primary', onClick: () => navigateTo('donation-guide') }],
      })
    );

    // Single merged directory card listing all categories
    const mergedCard = createCheckListCard({
      badge: 'Directory',
      title: t('resMergedTitle'),
      items: [
        t('resCatNearby'),
        t('resCatTests'),
        t('resCatAph'),
        t('resCatSearch'),
      ],
    });
    mergedCard.style.marginTop = '1.5rem';
    const mergedNote = document.createElement('p');
    mergedNote.className = 'bp-card__body';
    mergedNote.style.margin = '0';
    mergedNote.textContent = t('resMergedBody');
    mergedCard.insertBefore(mergedNote, mergedCard.querySelector('.bp-check-list'));

    // One district map link and one hospital link only
    const linksGrid = document.createElement('div');
    linksGrid.className = 'bp-grid-2';
    linksGrid.style.marginTop = '1.5rem';
    linksGrid.append(
      createRichCard({
        title: t('resMapCardTitle'),
        body: t('resMapCardBody'),
        actions: [{ label: t('resMapBtn'), variant: 'secondary', href: './district-map.html' }],
      }),
      createRichCard({
        title: t('resHospCardTitle'),
        body: t('resHospCardBody'),
        actions: [{ label: t('resHospBtn'), variant: 'secondary', href: './hospital.html' }],
      })
    );

    // Searchable Sample Blood Test Labs directory (DEMO_MODE only)
    const labSec = createSection(bn ? 'রক্ত পরীক্ষার ল্যাব' : 'Blood test labs');
    labSec.style.marginTop = '1.5rem';
    const labSearch = createField({
      id: 'bp-r12-lab-q',
      label: bn ? 'জেলা দিয়ে খুঁজুন' : 'Filter by district',
      type: 'search',
      placeholder: bn ? 'যেমন: Dhaka, Chattogram, Rangpur' : 'Try Dhaka, Chattogram, or Rangpur',
    });
    const labGrid = document.createElement('div');
    labGrid.className = 'bp-grid-3';
    labGrid.style.marginTop = '1rem';

    function paintLabs() {
      labGrid.innerHTML = '';
      const q = labSearch.input.value.trim().toLowerCase();
      const rows = DEMO_LABS.filter((l) => !q || `${l.name} ${l.district} ${l.area} ${l.services}`.toLowerCase().includes(q));
      if (rows.length === 0) {
        const empty = createEmptyState({
          title: bn ? 'কোনো ল্যাব পাওয়া যায়নি' : 'No labs match that district',
          body: bn ? 'Dhaka, Chattogram বা Rangpur লিখে চেষ্টা করুন।' : 'Try Dhaka, Chattogram, or Rangpur.',
        });
        empty.style.gridColumn = '1 / -1';
        labGrid.appendChild(empty);
        return;
      }
      rows.forEach((lab) => {
        const c = createRichCard({
          title: lab.name,
          body: `${lab.area} · ${lab.services}`,
          badges: [{ text: bn ? 'নমুনা' : 'Sample', variant: 'info' }],
          actions: [{ label: bn ? 'অ্যাপে দেখুন' : 'Request info', variant: 'secondary', onClick: () => openRequestPopup(c) }],
        });
        labGrid.appendChild(c);
      });
    }
    labSearch.input.addEventListener('input', paintLabs);
    paintLabs();
    if (DEMO_MODE) {
      labSec.append(labSearch.el, labGrid);
    } else {
      labSec.appendChild(createEmptyState({
        title: bn ? 'কোনো যাচাইকৃত ল্যাব যুক্ত হয়নি' : 'No verified labs listed yet',
        body: bn ? 'শীঘ্রই জেলাভিত্তিক তালিকা যোগ করা হবে।' : 'District lab directory entries will appear here once verified.',
      }));
    }

    // Apheresis directory (DEMO_MODE only)
    const aphSec = createSection(
      bn ? 'অ্যাফেরেসিস ডিরেক্টরি' : 'Apheresis directory',
      bn ? 'প্লেটলেট ও প্লাজমা দানের কেন্দ্রসমূহ' : 'Centers for platelet and plasma donation'
    );
    aphSec.style.marginTop = '1.5rem';
    const aphGrid = document.createElement('div');
    aphGrid.className = 'bp-grid-3';
    if (DEMO_MODE && DEMO_APHERESIS_CENTERS.length > 0) {
      DEMO_APHERESIS_CENTERS.forEach((aph) => {
        const c = createRichCard({
          title: aph.name,
          body: `${aph.area} · ${aph.hours}`,
          badges: [{ text: bn ? 'নমুনা' : 'Sample', variant: 'info' }],
          actions: [{ label: bn ? 'অ্যাপে এগিয়ে যান' : 'Request info', variant: 'secondary', onClick: () => openRequestPopup(c) }],
        });
        aphGrid.appendChild(c);
      });
    } else {
      const empty = createEmptyState({
        title: bn ? 'কোনো অ্যাফেরেসিস কেন্দ্র যুক্ত হয়নি' : 'No apheresis centers listed yet',
        body: bn ? 'হাসপাতাল ও ব্লাড ব্যাংক পৃষ্ঠা থেকে খুঁজুন।' : 'Browse verified centers from the Hospital & ambulance directory.',
      });
      empty.style.gridColumn = '1 / -1';
      aphGrid.appendChild(empty);
    }
    aphSec.appendChild(aphGrid);

    container.append(topGrid, labSec, aphSec, mergedCard, linksGrid, reviewedEl());
    return;
  }

  if (viewId === 'recovery-aftercare') {
    const grid = document.createElement('div');
    grid.className = 'bp-grid-3';
    grid.append(
      createRichCard({
        title: t('rec1Title'),
        body: t('rec1Body'),
        badges: [{ text: t('rec1Badge'), variant: 'primary' }],
      }),
      createRichCard({
        title: t('rec2Title'),
        body: t('rec2Body'),
        badges: [{ text: t('rec2Badge'), variant: 'primary' }],
      }),
      createRichCard({
        title: t('rec3Title'),
        body: t('rec3Body'),
        badges: [{ text: t('rec3Badge'), variant: 'primary' }],
      })
    );

    // 48h Recovery Tracker (interactive example milestones)
    const trackerCard = document.createElement('div');
    trackerCard.className = 'bp-card';
    trackerCard.style.marginTop = '1.5rem';
    const trHead = document.createElement('div');
    trHead.style.display = 'flex';
    trHead.style.justifyContent = 'space-between';
    trHead.style.alignItems = 'center';
    trHead.style.flexWrap = 'wrap';
    trHead.style.gap = '0.5rem';
    const trTitle = document.createElement('h2');
    trTitle.className = 'bp-card__title';
    trTitle.style.margin = '0';
    trTitle.textContent = t('recTrackerTitle');
    trHead.append(trTitle, createBadge(t('commonExample')));
    const trSub = document.createElement('p');
    trSub.className = 'bp-card__body';
    trSub.style.margin = '0.375rem 0 1rem';
    trSub.textContent = t('recTrackerSub');

    const milestones = [
      { id: '0', time: t('recM0Time'), short: t('recM0Short'), detail: t('recM0Detail') },
      { id: '2', time: t('recM2Time'), short: t('recM2Short'), detail: t('recM2Detail') },
      { id: '6', time: t('recM6Time'), short: t('recM6Short'), detail: t('recM6Detail') },
      { id: '24', time: t('recM24Time'), short: t('recM24Short'), detail: t('recM24Detail') },
      { id: '48', time: t('recM48Time'), short: t('recM48Short'), detail: t('recM48Detail') },
    ];
    let activeIdx = 0;
    const trRow = document.createElement('div');
    trRow.className = 'bp-tracker-row';
    const trOut = document.createElement('div');
    trOut.id = 'bp-rec-tracker-out';
    trOut.style.marginTop = '1rem';
    trOut.setAttribute('aria-live', 'polite');

    function paintTracker() {
      trRow.innerHTML = '';
      milestones.forEach((m, i) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = `bp-tracker-step${i === activeIdx ? ' is-active' : i < activeIdx ? ' is-done' : ''}`;
        b.setAttribute('aria-pressed', i === activeIdx ? 'true' : 'false');
        b.innerHTML = '';
        const tm = document.createElement('strong');
        tm.textContent = m.time;
        const sh = document.createElement('span');
        sh.textContent = m.short;
        b.append(tm, sh);
        b.addEventListener('click', () => {
          activeIdx = i;
          paintTracker();
        });
        trRow.appendChild(b);
      });
      trOut.innerHTML = '';
      trOut.appendChild(createCallout({ title: `${milestones[activeIdx].time} — ${milestones[activeIdx].short}`, text: milestones[activeIdx].detail, variant: 'info' }));
    }
    paintTracker();
    trackerCard.append(trHead, trSub, trRow, trOut);

    // Activity Guidelines
    const actSec = createSection(t('recActTitle'));
    const actGrid = document.createElement('div');
    actGrid.className = 'bp-grid-3';
    actGrid.append(
      createRichCard({ title: t('recActSafeTitle'), body: t('recActSafeBody'), badges: [{ text: t('recM0Time'), variant: 'info' }] }),
      createRichCard({ title: t('recAct24Title'), body: t('recAct24Body'), badges: [{ text: t('recM24Time'), variant: 'default' }] }),
      createRichCard({ title: t('recAct48Title'), body: t('recAct48Body'), badges: [{ text: t('recM48Time'), variant: 'primary' }] })
    );
    actSec.appendChild(actGrid);

    // When to see a doctor
    const docWrap = document.createElement('div');
    docWrap.style.marginTop = '1.5rem';
    docWrap.appendChild(createCallout({ title: t('recDocTitle'), text: t('recDocText'), variant: 'warn' }));

    // Aftercare + Track next date
    const row = document.createElement('div');
    row.className = 'bp-grid-2';
    row.style.marginTop = '1.5rem';
    row.append(
      createCheckListCard({
        title: t('recListTitle'),
        items: [t('recList1'), t('recList2'), t('recList3'), t('recList4')],
      }),
      createRichCard({
        title: t('recTrackTitle'),
        body: t('recTrackBody'),
        actions: [
          { label: t('recBackBtn'), variant: 'primary', onClick: () => navigateTo('calculators') },
        ],
      })
    );

    // Hb food guide for deferred donors
    const hbRow = document.createElement('div');
    hbRow.className = 'bp-grid-2';
    hbRow.style.marginTop = '1.5rem';
    hbRow.append(
      createCheckListCard({
        title: t('recHbTitle'),
        items: [t('recHb1'), t('recHb2'), t('recHb3'), t('recHb4')],
      }),
      createRichCard({
        title: t('recHbTipTitle'),
        body: t('recHbTipBody'),
      })
    );

    container.append(grid, trackerCard, actSec, docWrap, row, hbRow, reviewedEl());
  }
}
