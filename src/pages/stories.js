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

function openShareStoryModal(bn) {
  const existing = document.querySelector('.bp-modal-backdrop');
  if (existing) existing.remove();
  const backdrop = document.createElement('div');
  backdrop.className = 'bp-modal-backdrop';
  const dialog = document.createElement('div');
  dialog.className = 'bp-modal';
  dialog.setAttribute('role', 'dialog');
  dialog.setAttribute('aria-modal', 'true');
  const head = document.createElement('div');
  head.className = 'bp-modal__head';
  const h = document.createElement('h3');
  h.className = 'bp-card__title';
  h.style.margin = '0';
  h.textContent = bn ? 'আপনার গল্প শেয়ার করুন' : 'Share your story';
  const closeX = document.createElement('button');
  closeX.type = 'button';
  closeX.className = 'bp-modal__close';
  closeX.setAttribute('aria-label', 'Close');
  closeX.textContent = '×';
  head.append(h, closeX);
  const body = document.createElement('div');
  body.className = 'bp-modal__body';
  const titleF = createField({ id: 'bp-st-title', label: bn ? 'শিরোনাম' : 'Story title', placeholder: bn ? 'আমার প্রথম রক্তদান' : 'My first donation' });
  const textF = createField({ id: 'bp-st-body', label: bn ? 'গল্প' : 'Your story', placeholder: bn ? 'ফোন নম্বর ছাড়া লিখুন…' : 'Write without phone numbers…' });
  const status = document.createElement('p');
  status.className = 'bp-card__body';
  status.style.margin = '0';
  body.append(titleF.el, textF.el, status);
  const actions = document.createElement('div');
  actions.className = 'bp-modal__actions';
  const close = () => backdrop.remove();
  closeX.addEventListener('click', close);
  backdrop.addEventListener('click', (e) => { if (e.target === backdrop) close(); });
  actions.append(
    createButton({
      label: bn ? 'জমা দিন (প্রিভিউ)' : 'Submit preview',
      variant: 'primary',
      onClick: () => {
        if (!titleF.input.value.trim()) {
          status.textContent = bn ? 'একটি শিরোনাম লিখুন।' : 'Please add a title.';
          return;
        }
        status.style.color = 'var(--bp-soft-blue, #6FA8FF)';
        status.textContent = bn
          ? '✓ গল্পটি প্রিভিউতে সংরক্ষিত হয়েছে। প্রকাশের আগে গোপনীয়তা যাচাই করা হবে।'
          : '✓ Story saved for preview. All submissions are privacy-checked before publishing.';
      },
    }),
    createButton({ label: bn ? 'বন্ধ করুন' : 'Close', variant: 'secondary', onClick: close })
  );
  dialog.append(head, body, actions);
  backdrop.appendChild(dialog);
  document.body.appendChild(backdrop);
  titleF.input.focus();
}

function renderStories(main) {
  const bn = getLang() === 'bn';
  const heroBand = document.createElement('div');
  heroBand.className = 'bp-hero-band';
  heroBand.append(
    createBreadcrumb(t('stTitle'), { label: t('commonHome'), href: ROUTES.home }),
    createPageHero({
      title: t('stTitle'),
      lead: t('stLead'),
      actions: [
        createButton({ label: t('stShareCta'), variant: 'primary', onClick: () => openShareStoryModal(bn) }),
      ],
    }).el
  );
  main.appendChild(heroBand);

  const wallGrid = document.createElement('div');
  wallGrid.className = 'bp-grid-3';
  const latestSec = createSection(t('stWallTitle'));
  latestSec.appendChild(wallGrid);

  let activeCat = 'all';
  let query = '';

  function renderWall() {
    wallGrid.innerHTML = '';
    const source = DEMO_MODE ? DEMO_STORIES : [];
    const filtered = source.filter((st) => {
      const catOk = activeCat === 'all'
        || (activeCat === 'donor' && (st.category === 'Starter' || st.category === 'Care'))
        || (activeCat === 'starter' && st.category === 'Starter')
        || (activeCat === 'care' && st.category === 'Care')
        || (activeCat === 'thanks' && st.category === 'Platelets')
        || (activeCat === 'articles' && st.category === 'Youth');
      const q = query.trim().toLowerCase();
      const qOk = !q || st.title.toLowerCase().includes(q) || st.district.toLowerCase().includes(q) || st.excerpt.toLowerCase().includes(q);
      return catOk && qOk;
    });
    if (filtered.length === 0) {
      wallGrid.appendChild(
        createEmptyState({
          title: t('stEmptyTitle'),
          body: t('stEmptyBody'),
        })
      );
      return;
    }
    filtered.forEach((st) => {
      wallGrid.appendChild(
        createRichCard({
          title: st.title,
          body: `${st.excerpt} — ${st.author}`,
          badges: [
            { text: bn ? 'নমুনা' : 'Sample', variant: 'info' },
            { text: st.category, variant: 'primary' },
          ],
          actions: [{
            label: bn ? 'পুরো গল্প পড়ুন' : 'Read story',
            variant: 'secondary',
            onClick: () => {
              const existing = document.querySelector('.bp-modal-backdrop');
              if (existing) existing.remove();
              const backdrop = document.createElement('div');
              backdrop.className = 'bp-modal-backdrop';
              const dialog = document.createElement('div');
              dialog.className = 'bp-modal';
              dialog.setAttribute('role', 'dialog');
              dialog.setAttribute('aria-modal', 'true');
              const head = document.createElement('div');
              head.className = 'bp-modal__head';
              const h = document.createElement('h3');
              h.className = 'bp-card__title';
              h.style.margin = '0';
              h.textContent = st.title;
              const closeX = document.createElement('button');
              closeX.type = 'button';
              closeX.className = 'bp-modal__close';
              closeX.setAttribute('aria-label', 'Close');
              closeX.textContent = '×';
              head.append(h, closeX);
              const body = document.createElement('div');
              body.className = 'bp-modal__body';
              const meta = document.createElement('p');
              meta.className = 'bp-card__body';
              meta.style.fontWeight = '600';
              meta.textContent = `${st.author} · ${st.district} · ${bn ? 'নমুনা' : 'Sample'}`;
              const fullP = document.createElement('p');
              fullP.className = 'bp-card__body';
              fullP.textContent = `${st.excerpt} ${bn ? 'গোপনীয়তা সুরক্ষার জন্য ফোন নম্বর কখনোই প্রকাশ করা হয় না।' : 'Phone numbers and private details are always removed before publishing.'}`;
              body.append(meta, fullP);
              const actions = document.createElement('div');
              actions.className = 'bp-modal__actions';
              const close = () => backdrop.remove();
              closeX.addEventListener('click', close);
              backdrop.addEventListener('click', (e) => { if (e.target === backdrop) close(); });
              actions.append(createButton({ label: bn ? 'বন্ধ করুন' : 'Close', variant: 'primary', onClick: close }));
              dialog.append(head, body, actions);
              backdrop.appendChild(dialog);
              document.body.appendChild(backdrop);
              closeX.focus();
            },
          }],
        })
      );
    });
  }

  main.appendChild(latestSec);

  // Working search/filter controls (no Coming soon badges)
  const filterSec = createSection(t('stSearchTitle'), bn ? 'বিষয় বা জেলা অনুযায়ী গল্প খুঁজুন' : 'Filter stories by topic or district');
  const filterCard = document.createElement('div');
  filterCard.className = 'bp-card';
  filterCard.style.display = 'grid';
  filterCard.style.gap = '0.75rem';
  const searchField = createField({
    id: 'bp-stories-search',
    label: t('stSearchLabel'),
    placeholder: bn ? 'যেমন: ঢাকা, থ্যালাসেমিয়া, ডেঙ্গু' : 'e.g. Dhaka, Thalassemia, Dengue',
  });
  searchField.input.addEventListener('input', () => {
    query = searchField.input.value;
    renderWall();
  });
  const tabs = createSegmentedTabs({
    tabs: [
      { id: 'all', label: t('stFilterAll') },
      { id: 'donor', label: t('stFilterDonor') },
      { id: 'thanks', label: t('stFilterThanks') },
      { id: 'articles', label: t('stFilterArticles') },
    ],
    activeId: activeCat,
    onChange: (id) => {
      activeCat = id;
      renderWall();
    },
  });
  tabs.style.marginBottom = '0';
  filterCard.append(searchField.el, tabs);
  filterSec.appendChild(filterCard);
  main.appendChild(filterSec);
  renderWall();

  // Upcoming collection topics (4-card folder layout — click opens filtered collection)
  const colSec = createSection(t('stColTitle'), t('stColSub'));
  const colGrid = document.createElement('div');
  colGrid.className = 'bp-grid-4';
  [
    { title: t('stCol1Title'), body: t('stCol1Body'), badge: t('stCol1Badge'), variant: 'info', cat: 'starter' },
    { title: t('stCol2Title'), body: t('stCol2Body'), badge: t('stCol2Badge'), variant: 'primary', cat: 'care' },
    { title: t('stCol3Title'), body: t('stCol3Body'), badge: t('stCol3Badge'), variant: 'primary', cat: 'thanks' },
    { title: t('stCol4Title'), body: t('stCol4Body'), badge: t('stCol4Badge'), variant: 'default', cat: 'all' },
  ].forEach((col) => {
    colGrid.appendChild(
      createRichCard({
        title: col.title,
        body: col.body,
        badges: [{ text: col.badge, variant: col.variant }],
        actions: [{
          label: bn ? 'খুলুন' : 'Open collection',
          variant: 'secondary',
          onClick: () => {
            activeCat = col.cat;
            renderWall();
            latestSec.scrollIntoView({ behavior: 'smooth', block: 'start' });
          },
        }],
      })
    );
  });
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
