import { EXTERNAL_LINKS, FEATURE_FLAGS, ROUTES, getAppUrl } from '../config/links.js';
import { DISTRICTS } from '../config/districts.js';
import { bootPage } from '../shared/pageBoot.js';
import { createPageHero } from '../shared/PageHero.js';
import { createButton } from '../shared/Button.js';
import { ICONS } from '../shared/icons.js';
import { getLang, t } from '../shared/i18n.js';
import {
  createBreadcrumb,
  createSection,
  createRichCard,
  createCallout,
  createSegmentedTabs,
  createChoiceRow,
  createField,
  createBadge,
} from '../shared/ui.js';

function buildR02DonorFormUI(lang) {
  const bn = lang === 'bn';
  const sec = createSection(
    bn ? 'রক্তদাতা নিবন্ধন ফর্ম (প্রিভিউ)' : 'Donor registration form (preview)',
    bn ? 'শুধুমাত্র UI প্রিভিউ — কোনো তথ্য ব্যাকএন্ডে পাঠানো হয় না।' : 'UI preview only — no data is submitted to the backend.'
  );
  const card = document.createElement('form');
  card.className = 'bp-card';
  card.style.display = 'grid';
  card.style.gap = '1rem';
  card.addEventListener('submit', (ev) => ev.preventDefault());

  const grid = document.createElement('div');
  grid.className = 'bp-grid-2';
  const nameF = createField({ id: 'r02-name', label: bn ? 'পূর্ণ নাম' : 'Full name', placeholder: bn ? 'আপনার নাম' : 'Your name' });
  const bloodF = createField({
    id: 'r02-blood',
    label: bn ? 'রক্তের গ্রুপ' : 'Blood group',
    type: 'select',
    options: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((g) => ({ value: g, label: g })),
  });
  const distF = createField({
    id: 'r02-district',
    label: bn ? 'জেলা' : 'District',
    type: 'select',
    options: DISTRICTS.map((d) => ({ value: d.id, label: bn && d.nameBn ? d.nameBn : d.nameEn })),
  });
  const dateF = createField({ id: 'r02-last-date', label: bn ? 'সর্বশেষ রক্তদানের তারিখ' : 'Last donation date', type: 'date' });
  grid.append(nameF.el, bloodF.el, distF.el, dateF.el);

  const consent = createBadge(bn ? 'স্বেচ্ছায় ও বিনামূল্যে · ৯০ দিনের বিরতি · বয়স ১৮–৬৫' : 'Voluntary & free · 90-day interval · Age 18–65', 'info');
  const submit = createButton({
    label: bn ? 'সাবমিট বন্ধ (ফ্ল্যাগ প্রিভিউ)' : 'Submit disabled (preview flag)',
    variant: 'primary',
    disabled: true,
  });
  card.append(grid, consent, submit);
  sec.appendChild(card);
  return sec;
}

function renderGive(main) {
  const heroBand = document.createElement('div');
  heroBand.className = 'bp-hero-band';
  heroBand.append(
    createBreadcrumb(t('giveTitle'), { label: t('commonHome'), href: ROUTES.home }),
    createPageHero({
      title: t('giveTitle'),
      lead: t('giveLead'),
      actions: [
        createButton({ label: t('commonOpenWebApp'), variant: 'primary', href: EXTERNAL_LINKS.webApp, external: true }),
        createButton({
          label: t('commonGetApp'),
          variant: 'secondary',
          href: getAppUrl(),
          external: true,
        }),
      ],
    }).el
  );
  main.appendChild(heroBand);

  const pathways = createSection(t('giveChooseHead'));
  const stack = document.createElement('div');
  stack.style.display = 'grid';
  stack.style.gap = '0.75rem';

  stack.append(
    createChoiceRow({
      icon: ICONS.heart,
      title: t('giveNormalTitle'),
      desc: t('giveNormalDesc'),
      href: EXTERNAL_LINKS.webApp,
      external: true,
    }),
    createChoiceRow({
      icon: ICONS.nearYou,
      title: t('giveThalTitle'),
      desc: t('giveThalDesc'),
      href: './thalassemia.html',
    }),
    createChoiceRow({
      icon: ICONS.blood,
      title: t('giveDengueTitle'),
      badge: t('commonPlateletsOnly'),
      desc: t('giveDengueDesc'),
      href: './dengue.html',
    })
  );
  pathways.appendChild(stack);
  main.appendChild(pathways);

  const stepsSec = createSection(t('giveStepsHead'));
  const details = document.createElement('details');
  details.className = 'bp-card';

  const summary = document.createElement('summary');
  summary.style.fontWeight = '700';
  summary.style.fontSize = '1.0625rem';
  summary.style.color = 'var(--heading)';
  summary.style.cursor = 'pointer';
  summary.textContent = t('giveStepsSummary');

  const inner = document.createElement('div');
  inner.style.display = 'grid';
  inner.style.gap = '1rem';
  inner.style.marginTop = '1rem';

  let locationMode = 'student';
  const modeBody = document.createElement('div');
  modeBody.className = 'bp-card';

  function renderLocationMode() {
    modeBody.innerHTML = '';
    const title = document.createElement('h3');
    title.className = 'bp-card__title';
    title.textContent = locationMode === 'student' ? t('giveStep3StudentTitle') : t('giveStep3CivilianTitle');

    const list = document.createElement('ul');
    list.className = 'bp-list';
    const items =
      locationMode === 'student'
        ? [t('giveStep3Student1'), t('giveStep3Student2'), t('giveStep3Student3'), t('giveStep3Student4')]
        : [t('giveStep3Civilian1'), t('giveStep3Civilian2'), t('giveStep3Civilian3')];
    items.forEach((text) => {
      const li = document.createElement('li');
      li.textContent = text;
      list.appendChild(li);
    });
    modeBody.append(title, list);
  }

  const tabs = createSegmentedTabs({
    tabs: [
      { id: 'student', label: t('giveTabStudent') },
      { id: 'civilian', label: t('giveTabCivilian') },
    ],
    activeId: locationMode,
    onChange: (id) => {
      locationMode = id;
      renderLocationMode();
    },
  });
  renderLocationMode();

  const stepsGrid = document.createElement('div');
  stepsGrid.className = 'bp-grid-2';
  stepsGrid.append(
    createRichCard({
      title: t('giveStep1Title'),
      body: t('giveStep1Body'),
      badges: [{ text: t('giveStep1Badge') }],
    }),
    createRichCard({
      title: t('giveStep2Title'),
      body: t('giveStep2Body'),
      badges: [{ text: t('giveStep2Badge') }],
    }),
    modeBody,
    createRichCard({
      title: t('giveStep4Title'),
      body: t('giveStep4Body'),
      badges: [{ text: t('giveStep4Badge') }],
    })
  );

  inner.append(tabs, stepsGrid);
  details.append(summary, inner);
  stepsSec.appendChild(details);
  main.appendChild(stepsSec);

  // R02 normal donor registration form UI — behind FEATURE_FLAGS.donorForm (OFF by default, no backend submit)
  if (FEATURE_FLAGS.donorForm) {
    main.appendChild(buildR02DonorFormUI(getLang()));
  }

  const noteSection = createSection('');
  noteSection.appendChild(
    createCallout({
      title: t('giveCalloutTitle'),
      text: t('commonNoAdvanceMoney'),
      variant: 'info',
    })
  );
  main.appendChild(noteSection);
}

bootPage({ activeTab: 'blood', render: renderGive });
