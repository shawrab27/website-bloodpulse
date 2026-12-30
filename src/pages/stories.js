import { ROUTES } from '../config/links.js';
import { DEMO_MODE, DEMO_STORIES } from '../demo/demoData.js';
import { bootPage } from '../shared/pageBoot.js';
import { createPageHero } from '../shared/PageHero.js';
import { createButton } from '../shared/Button.js';
import { getLang, t } from '../shared/i18n.js';
import {
  createBreadcrumb,
  createSection,
  createRichCard,
  createEmptyState,
  createField,
  createBadge,
  createSegmentedTabs,
} from '../shared/ui.js';

function renderStories(main) {
  const heroBand = document.createElement('div');
  heroBand.className = 'bp-hero-band';
  heroBand.append(
    createBreadcrumb(t('stTitle'), { label: t('commonHome'), href: ROUTES.home }),
    createPageHero({
      title: t('stTitle'),
      lead: t('stLead'),
      actions: [
        createButton({ label: `${t('stShareCta')} — ${t('p6ComingSoon')}`, variant: 'primary', disabled: true }),
      ],
    }).el
  );
  main.appendChild(heroBand);

  // Calm empty state in release; Sample stories in DEMO_MODE
  const latestSec = createSection(t('stWallTitle'));
  if (DEMO_MODE) {
    const bn = getLang() === 'bn';
    const wallGrid = document.createElement('div');
    wallGrid.className = 'bp-grid-3';
    DEMO_STORIES.forEach((st) => {
      wallGrid.appendChild(
        createRichCard({
          title: st.title,
          body: `${st.excerpt} — ${st.author}`,
          badges: [
            { text: bn ? 'নমুনা' : 'Sample', variant: 'info' },
            { text: st.category, variant: 'primary' },
          ],
        })
      );
    });
    latestSec.appendChild(wallGrid);
  } else {
    latestSec.appendChild(
      createEmptyState({
        title: t('stEmptyTitle'),
        body: t('stEmptyBody'),
      })
    );
  }
  main.appendChild(latestSec);

  // Disabled search/filter controls clearly marked "Coming soon"
  const filterSec = createSection(t('stSearchTitle'), t('p6ComingSoon'));
  const filterCard = document.createElement('div');
  filterCard.className = 'bp-card';
  filterCard.style.display = 'grid';
  filterCard.style.gap = '0.75rem';
  const badgeRow = document.createElement('div');
  badgeRow.appendChild(createBadge(t('p6ComingSoon'), 'default'));
  const searchField = createField({
    id: 'bp-stories-search',
    label: t('stSearchLabel'),
    placeholder: t('stSearchPh'),
  });
  searchField.input.disabled = true;
  const tabs = createSegmentedTabs({
    tabs: [
      { id: 'all', label: t('stFilterAll') },
      { id: 'donor', label: t('stFilterDonor') },
      { id: 'thanks', label: t('stFilterThanks') },
      { id: 'articles', label: t('stFilterArticles') },
    ],
    activeId: 'all',
  });
  tabs.style.marginBottom = '0';
  tabs.querySelectorAll('button').forEach((b) => {
    b.disabled = true;
    b.setAttribute('aria-disabled', 'true');
  });
  filterCard.append(badgeRow, searchField.el, tabs);
  filterSec.appendChild(filterCard);
  main.appendChild(filterSec);

  // Upcoming collection topics (4-card folder layout)
  const colSec = createSection(t('stColTitle'), t('stColSub'));
  const colGrid = document.createElement('div');
  colGrid.className = 'bp-grid-4';
  colGrid.append(
    createRichCard({ title: t('stCol1Title'), body: t('stCol1Body'), badges: [{ text: t('stCol1Badge'), variant: 'info' }] }),
    createRichCard({ title: t('stCol2Title'), body: t('stCol2Body'), badges: [{ text: t('stCol2Badge'), variant: 'primary' }] }),
    createRichCard({ title: t('stCol3Title'), body: t('stCol3Body'), badges: [{ text: t('stCol3Badge'), variant: 'primary' }] }),
    createRichCard({ title: t('stCol4Title'), body: t('stCol4Body'), badges: [{ text: t('stCol4Badge') }] })
  );
  colSec.appendChild(colGrid);
  main.appendChild(colSec);

  // How stories are reviewed
  const verSec = createSection(t('stHowTitle'));
  const verGrid = document.createElement('div');
  verGrid.className = 'bp-grid-3';
  verGrid.append(
    createRichCard({ title: t('stStep1Title'), body: t('stStep1Body') }),
    createRichCard({ title: t('stStep2Title'), body: t('stStep2Body') }),
    createRichCard({ title: t('stStep3Title'), body: t('stStep3Body') })
  );
  verSec.appendChild(verGrid);
  main.appendChild(verSec);
}

bootPage({ activeTab: 'stories', render: renderStories });
