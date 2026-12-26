import { EXTERNAL_LINKS, ROUTES } from '../config/links.js';
import { bootPage } from '../shared/pageBoot.js';
import { createPageHero } from '../shared/PageHero.js';
import { createButton } from '../shared/Button.js';
import { t } from '../shared/i18n.js';
import {
  createBreadcrumb,
  createSection,
  createRichCard,
  createEmptyState,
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
        createButton({ label: t('stShareCta'), variant: 'primary', href: EXTERNAL_LINKS.webApp, external: true }),
      ],
    }).el
  );
  main.appendChild(heroBand);

  // Calm single empty state while stories API is not connected (no fake 0 KPIs or dead filters)
  const latestSec = createSection(t('stWallTitle'));
  latestSec.appendChild(
    createEmptyState({
      title: t('stEmptyTitle'),
      body: t('stEmptyBody'),
      action: { label: t('p6OpenWebApp'), variant: 'primary', href: EXTERNAL_LINKS.webApp, external: true },
    })
  );
  main.appendChild(latestSec);

  // Upcoming collection topics (honest descriptions, no repeated "0 stories loaded")
  const colSec = createSection(t('stColTitle'), t('stColSub'));
  const colGrid = document.createElement('div');
  colGrid.className = 'bp-grid-auto';
  colGrid.append(
    createRichCard({ title: t('stCol1Title'), body: t('stCol1Body'), badges: [{ text: t('stCol1Badge'), variant: 'info' }] }),
    createRichCard({ title: t('stCol2Title'), body: t('stCol2Body'), badges: [{ text: t('stCol2Badge'), variant: 'primary' }] }),
    createRichCard({ title: t('stCol3Title'), body: t('stCol3Body'), badges: [{ text: t('stCol3Badge'), variant: 'primary' }] }),
    createRichCard({ title: t('stCol4Title'), body: t('stCol4Body'), badges: [{ text: t('stCol4Badge') }] })
  );
  colSec.appendChild(colGrid);
  main.appendChild(colSec);

  // How stories are reviewed (neutral wording without unproven "Verified tick" claim)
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
