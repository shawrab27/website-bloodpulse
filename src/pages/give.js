import { EXTERNAL_LINKS, ROUTES } from '../config/links.js';
import { bootPage } from '../shared/pageBoot.js';
import { createPageHero } from '../shared/PageHero.js';
import { createButton } from '../shared/Button.js';
import { ICONS } from '../shared/icons.js';
import { t } from '../shared/i18n.js';
import {
  createBreadcrumb,
  createSection,
  createRichCard,
  createCallout,
  createSegmentedTabs,
  createChoiceRow,
} from '../shared/ui.js';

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
          label: t(EXTERNAL_LINKS.playStoreLive ? 'commonGetApp' : 'getAppSoon'),
          variant: 'secondary',
          href: EXTERNAL_LINKS.playStoreLive ? EXTERNAL_LINKS.playStore : null,
          external: EXTERNAL_LINKS.playStoreLive,
          disabled: !EXTERNAL_LINKS.playStoreLive,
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
