/**
 * R15 Stories (stories.html) — all 7 Stitch desktop/mobile screens:
 *  - stories.html                    Main (Hero + 3 Sample stats, search/filters, 4 collection folders, 3-col latest stories, 2x2 Thank-you wall, 3 verification steps)
 *  - ?view=collection&col=<id>       Collection Opened (sort Newest / Most courage)
 *  - ?view=detail&id=<id>            Story Detail (banner, In short, full essay, pull-quote, interactive courage toggle, related stories)
 *  - ?view=share[&type=thanks]       Share Your Story (type cards, live sticky preview card, 4-step strip)
 *  - ?view=thanks                    Thank-You Wall (all family quotes + Write a thank-you CTA)
 *  - ?view=verified                  How stories are verified (3 steps + Sample policy note)
 *  - ?view=success                   Submit Success (soft-blue Draft ready + submitted preview card)
 * Sample content is strictly behind DEMO_MODE. No user text ever enters innerHTML.
 */
import { EXTERNAL_LINKS, ROUTES } from '../config/links.js';
import {
  DEMO_MODE,
  DEMO_STORIES,
  DEMO_STORY_COLLECTIONS,
  DEMO_THANK_YOUS,
  DEMO_STORY_STATS,
} from '../demo/demoData.js';
import { bootPage } from '../shared/pageBoot.js';
import { getLang } from '../shared/i18n.js';

const ICONS = {
  back: '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>',
  edit: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/></svg>',
  search: '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>',
  folder: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>',
  heart: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s-6.7-4.5-6.7-9.6A3.9 3.9 0 0 1 12 8.6a3.9 3.9 0 0 1 6.7 2.8C18.7 16.5 12 21 12 21z"/></svg>',
  heartFill: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="currentColor"><path d="M12 21s-6.7-4.5-6.7-9.6A3.9 3.9 0 0 1 12 8.6a3.9 3.9 0 0 1 6.7 2.8C18.7 16.5 12 21 12 21z"/></svg>',
  drop: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 2.8C12 2.8 5.5 10.6 5.5 15a6.5 6.5 0 0 0 13 0C18.5 10.6 12 2.8 12 2.8z"/></svg>',
  groups: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="9" cy="8" r="3"/><path d="M3 19a6 6 0 0 1 12 0"/><circle cx="17" cy="9" r="2.5"/><path d="M17 14a5 5 0 0 1 4 5"/></svg>',
  quote: '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="currentColor"><path d="M7 17h3l2-4V7H6v6h3zm8 0h3l2-4V7h-6v6h3z"/></svg>',
  checkCircle: '<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M8.5 12.2l2.4 2.4 4.8-5.1"/></svg>',
  verified: '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="currentColor"><path d="M12 2l2.4 2.1 3.1-.3 1.1 2.9 2.7 1.5-.8 3 .8 3-2.7 1.5-1.1 2.9-3.1-.3L12 22l-2.4-2.1-3.1.3-1.1-2.9-2.7-1.5.8-3-.8-3 2.7-1.5 1.1-2.9 3.1.3L12 2zm-1.1 13.4l5.2-5.2-1.4-1.4-3.8 3.8-1.9-1.9-1.4 1.4 3.3 3.3z"/></svg>',
  arrowRight: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  share: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/></svg>',
  shield: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l7 3v5c0 4.5-3 8.1-7 9.8C8 19.1 5 15.5 5 11V6l7-3z"/><path d="M9 12l2 2 4-4"/></svg>',
};

function makeDropHeading(bn, plain, pre, post) {
  const h1 = document.createElement('h1');
  h1.className = 'bp-r15-hero__title bp-r15-drop-title';
  if (bn || !pre) {
    h1.textContent = plain;
    return h1;
  }
  h1.setAttribute('aria-label', `${pre}i${post}`);
  const s1 = document.createElement('span');
  s1.className = 'bp-r03-title-seg1';
  s1.textContent = pre;
  const di = document.createElement('span');
  di.className = 'bp-r03-drop-i';
  di.innerHTML =
    '<span class="bp-r03-drop-i__stem">i</span><svg viewBox="0 0 14 18" class="bp-r03-drop-i__drop" aria-hidden="true"><path d="M7 1 C7 1, 1.5 7.8, 1.5 11.5 C1.5 14.5, 3.9 16.8, 7 16.8 C10.1 16.8, 12.5 14.5, 12.5 11.5 C12.5 7.8, 7 1, 7 1 Z" fill="#C4001D"></path><path d="M4.2 11.6 C4.2 9.9, 5.1 8.1, 6.1 6.3" fill="none" stroke="rgba(255,255,255,0.42)" stroke-width="1.2" stroke-linecap="round"></path></svg>';
  const s2 = document.createElement('span');
  s2.className = 'bp-r03-title-seg2';
  s2.textContent = post;
  h1.append(s1, di, s2);
  return h1;
}

function renderStories(main) {
  const bn = getLang() === 'bn';
  document.body.classList.add('bp-page-r15');

  const params = new URLSearchParams(window.location.search);
  let view = params.get('view') || 'main';
  let colId = params.get('col') || 'starter';
  let storyId = params.get('id') || 'st1';
  let draftType = params.get('type') === 'thanks' ? 'thanks' : 'donor';
  let draftTitle = '';
  let draftDistrict = 'Dhaka';
  let draftBlood = 'O+';
  let draftBody = '';
  let activeCat = 'all';
  let searchQuery = '';
  let sortBy = 'newest';
  const likedIds = new Set();

  function go(nextView, extra = {}) {
    view = nextView;
    if (extra.col) colId = extra.col;
    if (extra.id) storyId = extra.id;
    if (extra.type) draftType = extra.type;
    const url = new URL(window.location.href);
    if (nextView === 'main') {
      url.search = '';
    } else {
      url.searchParams.set('view', nextView);
      if (nextView === 'collection') url.searchParams.set('col', colId);
      else url.searchParams.delete('col');
      if (nextView === 'detail') url.searchParams.set('id', storyId);
      else url.searchParams.delete('id');
      if (nextView === 'share' && draftType === 'thanks') url.searchParams.set('type', 'thanks');
      else url.searchParams.delete('type');
    }
    window.history.replaceState({}, '', url);
    paint();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function makeHero({ plain, pre, post, lead, crumb, action }) {
    const hero = document.createElement('section');
    hero.className = 'bp-r15-hero';
    const inner = document.createElement('div');
    inner.className = 'bp-r15-hero__inner';

    const crumbRow = document.createElement('div');
    crumbRow.className = 'bp-r03-crumb-row';
    const back = document.createElement(view === 'main' ? 'a' : 'button');
    back.className = 'bp-breadcrumb__back bp-r03-back';
    back.setAttribute('aria-label', bn ? 'ফিরে যান' : 'Back');
    back.innerHTML = ICONS.back;
    if (view === 'main') {
      back.href = ROUTES.home;
    } else {
      back.type = 'button';
      back.addEventListener('click', () => go('main'));
    }

    const nav = document.createElement('nav');
    nav.className = 'bp-r03-crumb';
    nav.setAttribute('aria-label', 'Breadcrumb');
    const a1 = document.createElement('a');
    a1.className = 'bp-breadcrumb__link';
    a1.href = ROUTES.home;
    a1.textContent = bn ? 'রক্ত' : 'Blood';
    const s1 = document.createElement('span');
    s1.className = 'bp-breadcrumb__sep';
    s1.textContent = '/';
    nav.append(a1, s1);

    if (view === 'main') {
      const c = document.createElement('span');
      c.className = 'bp-breadcrumb__curr';
      c.setAttribute('aria-current', 'page');
      c.textContent = bn ? 'গল্পসমূহ' : 'Stories';
      nav.appendChild(c);
    } else {
      const a2 = document.createElement('button');
      a2.type = 'button';
      a2.className = 'bp-breadcrumb__link bp-r08-crumb-btn';
      a2.textContent = bn ? 'গল্পসমূহ' : 'Stories';
      a2.addEventListener('click', () => go('main'));
      const s2 = document.createElement('span');
      s2.className = 'bp-breadcrumb__sep';
      s2.textContent = '/';
      const c = document.createElement('span');
      c.className = 'bp-breadcrumb__curr';
      c.setAttribute('aria-current', 'page');
      c.textContent = crumb;
      nav.append(a2, s2, c);
    }
    crumbRow.append(back, nav);

    const row = document.createElement('div');
    row.className = 'bp-r11-hero__row';
    const copy = document.createElement('div');
    copy.className = 'bp-r15-hero__copy';
    const h1 = makeDropHeading(bn, plain, pre, post);
    const p = document.createElement('p');
    p.className = 'bp-r15-hero__lead';
    p.textContent = lead;
    copy.append(h1, p);
    row.appendChild(copy);
    if (action) row.appendChild(action);

    inner.append(crumbRow, row);
    hero.appendChild(inner);
    return hero;
  }

  function buildStoryCard(st, compact = false) {
    const card = document.createElement('article');
    card.className = 'bp-st-card';
    card.setAttribute('role', 'button');
    card.tabIndex = 0;
    const open = () => go('detail', { id: st.id });
    card.addEventListener('click', open);
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        open();
      }
    });

    const top = document.createElement('div');
    top.className = 'bp-st-card__top';
    const ic = document.createElement('span');
    ic.className = 'bp-st-card__ic';
    ic.innerHTML = st.category === 'Care' ? ICONS.groups : ICONS.drop;
    const badges = document.createElement('div');
    badges.className = 'bp-st-badges';
    const samp = document.createElement('span');
    samp.className = 'bp-st-pill is-sample';
    samp.textContent = bn ? 'নমুনা' : 'Sample';
    const bg = document.createElement('span');
    bg.className = 'bp-st-pill is-blood';
    bg.textContent = st.blood || 'O+';
    badges.append(samp, bg);
    top.append(ic, badges);

    const h3 = document.createElement('h3');
    h3.className = 'bp-st-card__title';
    h3.textContent = st.title;

    const ex = document.createElement('p');
    ex.className = 'bp-st-card__excerpt';
    ex.textContent = st.excerpt;

    const foot = document.createElement('div');
    foot.className = 'bp-st-card__foot';
    const meta = document.createElement('span');
    meta.className = 'bp-st-card__meta';
    meta.textContent = `${st.author} · ${st.district} · ${st.readMin || 3} ${bn ? 'মিনিট' : 'min'}`;
    const likes = document.createElement('span');
    likes.className = `bp-st-card__likes${likedIds.has(st.id) ? ' is-liked' : ''}`;
    likes.innerHTML = likedIds.has(st.id) ? ICONS.heartFill : ICONS.heart;
    const lc = document.createElement('span');
    lc.textContent = String((st.courage || 0) + (likedIds.has(st.id) ? 1 : 0));
    likes.appendChild(lc);
    foot.append(meta, likes);

    if (compact) {
      card.append(top, h3, foot);
    } else {
      card.append(top, h3, ex, foot);
    }
    return card;
  }

  function buildQuoteCard(q) {
    const card = document.createElement('article');
    card.className = 'bp-st-quote';
    const top = document.createElement('div');
    top.className = 'bp-st-quote__top';
    const ic = document.createElement('span');
    ic.className = 'bp-st-quote__ic';
    ic.innerHTML = ICONS.quote;
    const samp = document.createElement('span');
    samp.className = 'bp-st-pill is-sample';
    samp.textContent = bn ? 'নমুনা' : 'Sample';
    top.append(ic, samp);
    const txt = document.createElement('p');
    txt.className = 'bp-st-quote__text';
    txt.textContent = `“${q.quote}”`;
    const from = document.createElement('p');
    from.className = 'bp-st-quote__from';
    from.textContent = `${bn ? 'থেকে:' : 'From'} ${q.from} · ${q.district}`;
    card.append(top, txt, from);
    return card;
  }

  function paint() {
    main.innerHTML = '';

    // ===== VIEW: COLLECTION OPENED =====
    if (view === 'collection') {
      const col = DEMO_STORY_COLLECTIONS.find((c) => c.id === colId) || DEMO_STORY_COLLECTIONS[0] || {
        id: colId, badge: 'Sample', title: 'Collection', count: 0, desc: 'Curated voluntary blood donation stories.',
      };
      main.appendChild(
        makeHero({
          plain: col.title,
          pre: '',
          post: '',
          lead: col.desc,
          crumb: col.title,
        })
      );
      const wrap = document.createElement('div');
      wrap.className = 'bp-r15-body';

      const bar = document.createElement('div');
      bar.className = 'bp-st-sort-bar';
      const title = document.createElement('strong');
      title.textContent = bn ? 'এই ফোল্ডারের গল্পসমূহ' : 'Stories in this folder';
      const sortBtn = document.createElement('button');
      sortBtn.type = 'button';
      sortBtn.className = 'bp-r11-jump-chip';
      sortBtn.textContent = sortBy === 'newest' ? (bn ? 'সাজানো: নতুন আগে' : 'Sort: Newest') : (bn ? 'সাজানো: বেশি সাহস' : 'Sort: Most courage');
      sortBtn.addEventListener('click', () => {
        sortBy = sortBy === 'newest' ? 'courage' : 'newest';
        paint();
      });
      bar.append(title, sortBtn);
      wrap.appendChild(bar);

      const list = (DEMO_MODE ? DEMO_STORIES : []).filter((s) => s.collection === col.id || col.id === 'all');
      if (sortBy === 'courage') list.sort((a, b) => (b.courage || 0) - (a.courage || 0));

      if (list.length === 0) {
        const empty = document.createElement('div');
        empty.className = 'bp-st-empty';
        empty.textContent = bn ? 'এই ফোল্ডারে এখনো কোনো গল্প প্রকাশিত হয়নি।' : 'No stories published in this folder yet.';
        wrap.appendChild(empty);
      } else {
        const grid = document.createElement('div');
        grid.className = 'bp-st-grid-3';
        list.forEach((s) => grid.appendChild(buildStoryCard(s)));
        wrap.appendChild(grid);
      }
      main.appendChild(wrap);
      return;
    }

    // ===== VIEW: STORY DETAIL =====
    if (view === 'detail') {
      const st = (DEMO_MODE ? DEMO_STORIES : []).find((s) => s.id === storyId) || DEMO_STORIES[0];
      if (!st) {
        go('main');
        return;
      }
      main.appendChild(
        makeHero({
          plain: st.title,
          pre: '',
          post: '',
          lead: `${st.author} · ${st.district} · ${st.date || ''} · ${bn ? 'নমুনা গল্প' : 'Sample story'}`,
          crumb: bn ? 'গল্পের বিস্তারিত' : 'Donor story',
        })
      );
      const wrap = document.createElement('div');
      wrap.className = 'bp-r15-body';

      const art = document.createElement('article');
      art.className = 'bp-st-detail';

      const banner = document.createElement('div');
      banner.className = 'bp-st-detail__banner';
      banner.innerHTML = st.category === 'Care' ? ICONS.groups : ICONS.drop;
      const bLbl = document.createElement('span');
      bLbl.textContent = `${st.category} · ${st.blood} · ${bn ? 'নমুনা' : 'Sample'}`;
      banner.appendChild(bLbl);
      art.appendChild(banner);

      const summary = document.createElement('div');
      summary.className = 'bp-st-inshort';
      const sh = document.createElement('strong');
      sh.textContent = bn ? 'সংক্ষেপে' : 'In short';
      const sp = document.createElement('p');
      sp.textContent = st.summary || st.excerpt;
      summary.append(sh, sp);
      art.appendChild(summary);

      (st.paragraphs || [st.excerpt]).forEach((para, idx) => {
        const p = document.createElement('p');
        p.className = 'bp-st-detail__p';
        p.textContent = para;
        art.appendChild(p);
        if (idx === 1 && st.quote) {
          const bq = document.createElement('blockquote');
          bq.className = 'bp-st-detail__quote';
          bq.textContent = `“${st.quote}”`;
          art.appendChild(bq);
        }
      });

      const authorBar = document.createElement('div');
      authorBar.className = 'bp-st-author-bar';
      const aInfo = document.createElement('div');
      const aName = document.createElement('strong');
      aName.textContent = `${st.author} · ${st.district}`;
      const aSub = document.createElement('span');
      aSub.className = 'bp-st-ver-tag';
      aSub.innerHTML = ICONS.verified;
      const ast = document.createElement('span');
      ast.textContent = bn ? 'নমুনা যাচাইকৃত উদাহরণ' : 'Sample verified example';
      aSub.appendChild(ast);
      aInfo.append(aName, aSub);

      const acts = document.createElement('div');
      acts.className = 'bp-st-detail__actions';
      const courageBtn = document.createElement('button');
      courageBtn.type = 'button';
      const isLiked = likedIds.has(st.id);
      courageBtn.className = `bp-st-btn ${isLiked ? 'is-primary' : 'is-secondary'}`;
      courageBtn.innerHTML = isLiked ? ICONS.heartFill : ICONS.heart;
      const cTxt = document.createElement('span');
      cTxt.textContent = `${bn ? 'সাহস দিয়েছে' : 'This gave me courage'} (${(st.courage || 0) + (isLiked ? 1 : 0)})`;
      courageBtn.appendChild(cTxt);
      courageBtn.addEventListener('click', () => {
        if (likedIds.has(st.id)) likedIds.delete(st.id);
        else likedIds.add(st.id);
        paint();
      });

      const donorCta = document.createElement('a');
      donorCta.className = 'bp-st-btn is-primary';
      donorCta.href = './give.html';
      donorCta.textContent = bn ? 'আমিও রক্তদাতা হব' : "I'll be a donor too";

      const shareBtn = document.createElement('button');
      shareBtn.type = 'button';
      shareBtn.className = 'bp-st-btn is-secondary';
      shareBtn.innerHTML = ICONS.share;
      const shTxt = document.createElement('span');
      shTxt.textContent = bn ? 'শেয়ার' : 'Share';
      shareBtn.appendChild(shTxt);
      shareBtn.addEventListener('click', () => {
        navigator.clipboard?.writeText(window.location.href).catch(() => {});
        shTxt.textContent = bn ? 'কপি হয়েছে' : 'Copied';
      });
      acts.append(courageBtn, donorCta, shareBtn);
      authorBar.append(aInfo, acts);
      art.appendChild(authorBar);
      wrap.appendChild(art);

      const related = (DEMO_MODE ? DEMO_STORIES : []).filter((s) => s.id !== st.id).slice(0, 3);
      if (related.length > 0) {
        const rh = document.createElement('h2');
        rh.className = 'bp-st-sec-title';
        rh.textContent = bn ? 'আরও গল্প' : 'Related stories';
        const rGrid = document.createElement('div');
        rGrid.className = 'bp-st-grid-3';
        related.forEach((r) => rGrid.appendChild(buildStoryCard(r, true)));
        wrap.append(rh, rGrid);
      }
      main.appendChild(wrap);
      return;
    }

    // ===== VIEW: SHARE YOUR STORY (LIVE PREVIEW) =====
    if (view === 'share') {
      main.appendChild(
        makeHero({
          plain: bn ? 'আপনার গল্প শেয়ার করুন' : 'Share your story',
          pre: '',
          post: '',
          lead: bn
            ? 'রক্তদানের অভিজ্ঞতা শেয়ার করুন। প্রকাশের আগে সব গল্প যাচাই করা হয়।'
            : 'Share what giving meant to you. Stories are reviewed for privacy before publishing.',
          crumb: bn ? 'গল্প শেয়ার' : 'Share your story',
        })
      );
      const wrap = document.createElement('div');
      wrap.className = 'bp-r15-body';

      const split = document.createElement('div');
      split.className = 'bp-st-share-grid';

      const form = document.createElement('form');
      form.className = 'bp-st-form-card';
      const fh = document.createElement('h2');
      fh.className = 'bp-st-sec-title';
      fh.textContent = bn ? 'ধরন বেছে নিন ও লিখুন' : 'Choose story type & write';

      const typeRow = document.createElement('div');
      typeRow.className = 'bp-st-type-grid';
      [
        ['donor', bn ? 'রক্তদাতার গল্প' : 'Donor story', bn ? 'রক্তদানের অনুভূতি' : 'What donating felt like'],
        ['thanks', bn ? 'ধন্যবাদ নোট' : 'Thank-you note', bn ? 'রক্তদাতাকে ধন্যবাদ' : 'Thank a donor'],
        ['article', bn ? 'ছোট গাইড' : 'Article', bn ? 'সচেতনতা নোট' : 'Short guide or note'],
      ].forEach(([id, tName, tSub]) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = `bp-st-type-card${draftType === id ? ' is-active' : ''}`;
        const st1 = document.createElement('strong');
        st1.textContent = tName;
        const st2 = document.createElement('small');
        st2.textContent = tSub;
        b.append(st1, st2);
        b.addEventListener('click', () => {
          draftType = id;
          updatePreview();
          typeRow.querySelectorAll('.bp-st-type-card').forEach((el, idx) => {
            el.classList.toggle('is-active', ['donor', 'thanks', 'article'][idx] === id);
          });
        });
        typeRow.appendChild(b);
      });

      const titleIn = document.createElement('input');
      titleIn.className = 'bp-st-input';
      titleIn.placeholder = bn ? 'শিরোনাম লিখুন' : 'Story title';
      titleIn.value = draftTitle;

      const row2 = document.createElement('div');
      row2.className = 'bp-st-row-2';
      const distIn = document.createElement('input');
      distIn.className = 'bp-st-input';
      distIn.placeholder = bn ? 'জেলা' : 'District';
      distIn.value = draftDistrict;

      const bgWrap = document.createElement('div');
      bgWrap.className = 'bp-st-bg-chips';
      ['AB+', 'O+', 'A+', 'B+'].forEach((bg) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = `bp-st-bg-chip${draftBlood === bg ? ' is-active' : ''}`;
        b.textContent = bg;
        b.addEventListener('click', () => {
          draftBlood = bg;
          bgWrap.querySelectorAll('.bp-st-bg-chip').forEach((el) => el.classList.toggle('is-active', el.textContent === bg));
          updatePreview();
        });
        bgWrap.appendChild(b);
      });
      row2.append(distIn, bgWrap);

      const bodyIn = document.createElement('textarea');
      bodyIn.className = 'bp-st-textarea';
      bodyIn.rows = 4;
      bodyIn.placeholder = bn ? 'ফোন নম্বর ছাড়া আপনার গল্প লিখুন…' : 'Write your story without phone numbers…';
      bodyIn.value = draftBody;

      const submitBtn = document.createElement('button');
      submitBtn.type = 'submit';
      submitBtn.className = 'bp-st-btn is-primary is-lg';
      const sbt = document.createElement('span');
      sbt.textContent = bn ? 'জমা দিন ও প্রিভিউ দেখুন' : 'Submit & Continue in the app';
      submitBtn.appendChild(sbt);
      submitBtn.insertAdjacentHTML('beforeend', ICONS.arrowRight);

      form.addEventListener('submit', (e) => {
        e.preventDefault();
        draftTitle = titleIn.value.trim() || (bn ? 'আমার প্রথম রক্তদানের অভিজ্ঞতা' : 'My first donation experience');
        draftDistrict = distIn.value.trim() || 'Dhaka';
        draftBody = bodyIn.value.trim() || (bn ? 'প্রথমে একটু ভয় লাগছিল, কিন্তু নার্স সব বুঝিয়ে দিলেন।' : 'I was nervous at first, but the nurse explained every step calmly.');
        go('success');
      });

      form.append(fh, typeRow, titleIn, row2, bodyIn, submitBtn);

      // Right sticky live preview card + 4-step indicator
      const previewCol = document.createElement('aside');
      previewCol.className = 'bp-st-preview-col';
      const pLbl = document.createElement('strong');
      pLbl.className = 'bp-st-preview-lbl';
      pLbl.textContent = bn ? 'প্রিভিউ কার্ড' : 'Preview card';
      const pCard = document.createElement('div');
      pCard.className = 'bp-st-card';
      const pMeta = document.createElement('div');
      pMeta.className = 'bp-st-badges';
      const pBadge = document.createElement('span');
      pBadge.className = 'bp-st-pill is-sample';
      const pTitle = document.createElement('h3');
      pTitle.className = 'bp-st-card__title';
      const pExcerpt = document.createElement('p');
      pExcerpt.className = 'bp-st-card__excerpt';
      const pAuthor = document.createElement('span');
      pAuthor.className = 'bp-st-card__meta';
      pMeta.appendChild(pBadge);
      pCard.append(pMeta, pTitle, pExcerpt, pAuthor);

      const steps = document.createElement('div');
      steps.className = 'bp-st-steps';
      ['1 Type', '2 Write', '3 Review', '4 Publish'].forEach((s, i) => {
        const sp = document.createElement('span');
        sp.className = `bp-st-step-pill${i <= 1 ? ' is-active' : ''}`;
        sp.textContent = s;
        steps.appendChild(sp);
      });

      function updatePreview() {
        const typeTxt = draftType === 'thanks' ? 'Thank-you' : draftType === 'article' ? 'Article' : 'Donor story';
        pBadge.textContent = `Sample · ${typeTxt} · ${draftBlood}`;
        pTitle.textContent = titleIn.value.trim() || (bn ? 'আমার প্রথম রক্তদান' : 'My first donation story');
        pExcerpt.textContent = bodyIn.value.trim() || (bn ? 'এখানে আপনার লেখা দেখা যাবে…' : 'Your story text will appear live here as you type…');
        pAuthor.textContent = `${bn ? 'আপনি' : 'You'} · ${distIn.value.trim() || 'Dhaka'}`;
      }
      titleIn.addEventListener('input', updatePreview);
      distIn.addEventListener('input', updatePreview);
      bodyIn.addEventListener('input', updatePreview);
      updatePreview();

      previewCol.append(pLbl, pCard, steps);
      split.append(form, previewCol);
      wrap.appendChild(split);
      main.appendChild(wrap);
      return;
    }

    // ===== VIEW: SUBMIT SUCCESS =====
    if (view === 'success') {
      main.appendChild(
        makeHero({
          plain: bn ? 'গল্প জমা হয়েছে' : 'Story submitted',
          pre: '',
          post: '',
          lead: bn
            ? 'শেয়ার করার জন্য ধন্যবাদ। প্রকাশের আগে যাচাই করা হবে।'
            : 'Thank you for sharing. Your story is ready for review before publishing.',
          crumb: bn ? 'সফল' : 'Story submitted',
        })
      );
      const wrap = document.createElement('div');
      wrap.className = 'bp-r15-body';
      const box = document.createElement('section');
      box.className = 'bp-st-success-card';
      const ic = document.createElement('div');
      ic.className = 'bp-st-success-ic';
      ic.innerHTML = ICONS.checkCircle;
      const h2 = document.createElement('h2');
      h2.className = 'bp-st-sec-title';
      h2.textContent = bn ? 'খসড়া প্রস্তুত' : 'Draft ready';
      const p = document.createElement('p');
      p.className = 'bp-r15-hero__lead';
      p.textContent = bn
        ? 'BloodPulse অ্যাপ খুলে গল্পটি চূড়ান্তভাবে যাচাইয়ের জন্য পাঠান।'
        : 'Open the app to finish your story and send it for review.';
      const preview = document.createElement('div');
      preview.className = 'bp-st-card bp-st-success-preview';
      const pt = document.createElement('strong');
      pt.textContent = draftTitle || 'My first donation story';
      const pm = document.createElement('span');
      pm.className = 'bp-st-card__meta';
      pm.textContent = `Sample · ${draftDistrict} · ${draftBlood}`;
      preview.append(pt, pm);
      const acts = document.createElement('div');
      acts.className = 'bp-st-detail__actions';
      const appBtn = document.createElement('a');
      appBtn.className = 'bp-st-btn is-primary';
      appBtn.href = EXTERNAL_LINKS.webApp;
      appBtn.target = '_blank';
      appBtn.rel = 'noopener noreferrer';
      appBtn.textContent = bn ? 'অ্যাপে চালিয়ে যান' : 'Continue in the app';
      const backBtn = document.createElement('button');
      backBtn.type = 'button';
      backBtn.className = 'bp-st-btn is-secondary';
      backBtn.textContent = bn ? 'গল্পসমূহে ফিরুন' : 'Back to Stories';
      backBtn.addEventListener('click', () => go('main'));
      acts.append(appBtn, backBtn);
      box.append(ic, h2, p, preview, acts);
      wrap.appendChild(box);
      main.appendChild(wrap);
      return;
    }

    // ===== VIEW: THANK-YOU WALL =====
    if (view === 'thanks') {
      const writeBtn = document.createElement('button');
      writeBtn.type = 'button';
      writeBtn.className = 'bp-st-btn is-primary';
      writeBtn.textContent = bn ? 'ধন্যবাদ নোট লিখুন' : 'Write a thank-you';
      writeBtn.addEventListener('click', () => go('share', { type: 'thanks' }));
      main.appendChild(
        makeHero({
          plain: bn ? 'ধন্যবাদ দেয়াল' : 'Thank-you wall',
          pre: '',
          post: '',
          lead: bn
            ? 'সারা বাংলাদেশের পরিবারগুলোর পক্ষ থেকে নমুনা ধন্যবাদ নোট।'
            : 'Sample thank-you notes from families across Bangladesh.',
          crumb: bn ? 'ধন্যবাদ দেয়াল' : 'Thank-you wall',
          action: writeBtn,
        })
      );
      const wrap = document.createElement('div');
      wrap.className = 'bp-r15-body';
      const list = DEMO_MODE ? DEMO_THANK_YOUS : [];
      if (list.length === 0) {
        const empty = document.createElement('div');
        empty.className = 'bp-st-empty';
        empty.textContent = bn ? 'এখনো কোনো ধন্যবাদ নোট প্রকাশিত হয়নি।' : 'No thank-you notes published yet.';
        wrap.appendChild(empty);
      } else {
        const qGrid = document.createElement('div');
        qGrid.className = 'bp-st-grid-2';
        list.forEach((q) => qGrid.appendChild(buildQuoteCard(q)));
        wrap.appendChild(qGrid);
      }
      main.appendChild(wrap);
      return;
    }

    // ===== VIEW: VERIFIED EXPLAINER =====
    if (view === 'verified') {
      main.appendChild(
        makeHero({
          plain: bn ? 'গল্প যেভাবে যাচাই করা হয়' : 'How stories are verified',
          pre: '',
          post: '',
          lead: bn
            ? 'প্রতিটি প্রকাশিত গল্প একটি বাস্তব BloodPulse অ্যাকাউন্টের সাথে যুক্ত এবং প্রকাশের আগে যাচাই করা হয়।'
            : 'Every published story is tied to a real BloodPulse account and reviewed before going live.',
          crumb: bn ? 'যাচাই নিয়ম' : 'How stories are verified',
        })
      );
      const wrap = document.createElement('div');
      wrap.className = 'bp-r15-body';
      const g3 = document.createElement('div');
      g3.className = 'bp-st-grid-3';
      [
        ['1', bn ? 'অ্যাপে লেখা হয়' : 'Written in the app', bn ? 'রক্তদাতা ও পরিবার সরাসরি BloodPulse-এর ভেতর গল্প বা ধন্যবাদ নোট জমা দেন।' : 'Donors and families submit their story or thank-you note directly inside BloodPulse.'],
        ['2', bn ? 'BloodPulse যাচাই করে' : 'Reviewed by BloodPulse', bn ? 'ফোন নম্বর ও ব্যক্তিগত চিকিৎসা তথ্য প্রকাশের আগে মুছে ফেলা হয়।' : 'Our team checks that phone numbers and private medical details are removed before publishing.'],
        ['3', bn ? 'যাচাইকৃত টিকসহ প্রকাশ' : 'Published with a Verified tick', bn ? 'নিশ্চিত হওয়া হাসপাতাল বা ব্লাড ব্যাংক রক্তদানের গল্পে যাচাইকৃত টিক থাকে।' : 'Stories linked to a confirmed hospital or blood bank donation receive the Verified tick.'],
      ].forEach(([n, t, d]) => {
        const c = document.createElement('article');
        c.className = 'bp-r11-step-card';
        const nm = document.createElement('span');
        nm.className = 'bp-r11-step-num';
        nm.textContent = n;
        const h = document.createElement('h3');
        h.className = 'bp-r11-step-title';
        h.textContent = t;
        const p = document.createElement('p');
        p.className = 'bp-r11-step-body';
        p.textContent = d;
        c.append(nm, h, p);
        g3.appendChild(c);
      });
      const note = document.createElement('p');
      note.className = 'bp-st-policy-note';
      note.textContent = bn
        ? 'প্রকৃত কমিউনিটি গল্প প্রকাশিত না হওয়া পর্যন্ত প্রতিটি উদাহরণে নমুনা লেবেল থাকে।'
        : 'Until real community stories are published, every example on this page carries a Sample label.';
      const cta = document.createElement('button');
      cta.type = 'button';
      cta.className = 'bp-st-btn is-primary';
      cta.textContent = bn ? 'আপনার গল্প শেয়ার করুন' : 'Share your story';
      cta.addEventListener('click', () => go('share'));
      wrap.append(g3, note, cta);
      main.appendChild(wrap);
      return;
    }

    // ===== VIEW: MAIN (R15 Stories - Main Desktop) =====
    const shareTopBtn = document.createElement('button');
    shareTopBtn.type = 'button';
    shareTopBtn.className = 'bp-st-btn is-primary';
    shareTopBtn.innerHTML = ICONS.edit;
    const shLabel = document.createElement('span');
    shLabel.textContent = bn ? 'আপনার গল্প শেয়ার করুন' : 'Share your story';
    shareTopBtn.appendChild(shLabel);
    shareTopBtn.addEventListener('click', () => go('share'));

    main.appendChild(
      makeHero({
        plain: bn ? 'গল্পসমূহ' : 'Stories',
        pre: 'Stor',
        post: 'es',
        lead: bn
          ? 'রক্তদাতারা তাঁদের অভিজ্ঞতা শেয়ার করেন এবং পরিবারগুলো জানায় কৃতজ্ঞতা।'
          : 'Real donors share what giving blood felt like, and families say thank you.',
        crumb: bn ? 'গল্পসমূহ' : 'Stories',
        action: shareTopBtn,
      })
    );

    const wrap = document.createElement('div');
    wrap.className = 'bp-r15-body';

    // 3 Sample stats strip (DEMO_MODE only)
    if (DEMO_MODE && DEMO_STORY_STATS) {
      const kpis = document.createElement('div');
      kpis.className = 'bp-st-kpis';
      [
        [DEMO_STORY_STATS.shared, bn ? 'শেয়ার করা গল্প' : 'Stories shared'],
        [DEMO_STORY_STATS.thankYous, bn ? 'ধন্যবাদ নোট' : 'Thank-you notes'],
        [DEMO_STORY_STATS.districts, bn ? 'জেলা' : 'Districts'],
      ].forEach(([num, lbl]) => {
        const box = document.createElement('div');
        box.className = 'bp-st-kpi';
        const top = document.createElement('div');
        top.className = 'bp-st-kpi__top';
        const n = document.createElement('span');
        n.className = 'bp-st-kpi__num';
        n.textContent = String(num);
        const s = document.createElement('span');
        s.className = 'bp-st-pill is-sample';
        s.textContent = bn ? 'নমুনা' : 'Sample';
        top.append(n, s);
        const l = document.createElement('span');
        l.className = 'bp-st-kpi__lbl';
        l.textContent = lbl;
        box.append(top, l);
        kpis.appendChild(box);
      });
      wrap.appendChild(kpis);
    }

    // Search + Filter chip toolbar
    const filterBar = document.createElement('div');
    filterBar.className = 'bp-st-filter-bar';
    const sBox = document.createElement('div');
    sBox.className = 'bp-st-search';
    sBox.innerHTML = ICONS.search;
    const sInput = document.createElement('input');
    sInput.type = 'search';
    sInput.className = 'bp-st-search__input';
    sInput.placeholder = bn ? 'গল্প বা জেলা খুঁজুন' : 'Search stories or districts';
    sInput.value = searchQuery;
    sInput.addEventListener('input', () => {
      searchQuery = sInput.value;
      renderStoryGrid();
    });
    sBox.appendChild(sInput);

    const catRow = document.createElement('div');
    catRow.className = 'bp-st-cats';
    [
      ['all', bn ? 'সব' : 'All'],
      ['donor', bn ? 'রক্তদাতার গল্প' : 'Donor stories'],
      ['thanks', bn ? 'ধন্যবাদ' : 'Thank-yous'],
      ['articles', bn ? 'নিবন্ধ' : 'Articles'],
    ].forEach(([id, lbl]) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `bp-r11-jump-chip${activeCat === id ? ' is-active-red' : ''}`;
      b.textContent = lbl;
      b.addEventListener('click', () => {
        activeCat = id;
        catRow.querySelectorAll('.bp-r11-jump-chip').forEach((el, i) => {
          el.classList.toggle('is-active-red', ['all', 'donor', 'thanks', 'articles'][i] === id);
        });
        renderStoryGrid();
      });
      catRow.appendChild(b);
    });
    filterBar.append(sBox, catRow);
    wrap.appendChild(filterBar);

    // Collections (4 folders)
    if (DEMO_MODE && DEMO_STORY_COLLECTIONS.length > 0) {
      const colHead = document.createElement('div');
      colHead.className = 'bp-st-sec-head';
      const ch = document.createElement('h2');
      ch.className = 'bp-st-sec-title';
      ch.textContent = bn ? 'সংগ্রহ (৪টি ফোল্ডার)' : 'Collections';
      const cSub = document.createElement('span');
      cSub.className = 'bp-st-muted';
      cSub.textContent = bn ? '৪টি ফোল্ডার' : '4 folders';
      colHead.append(ch, cSub);
      wrap.appendChild(colHead);

      const colGrid = document.createElement('div');
      colGrid.className = 'bp-st-grid-4';
      DEMO_STORY_COLLECTIONS.forEach((col) => {
        const fc = document.createElement('button');
        fc.type = 'button';
        fc.className = 'bp-st-folder';
        const top = document.createElement('div');
        top.className = 'bp-st-folder__top';
        const ic = document.createElement('span');
        ic.className = 'bp-st-folder__ic';
        ic.innerHTML = ICONS.folder;
        const b = document.createElement('span');
        b.className = 'bp-st-pill is-sample';
        b.textContent = col.badge;
        top.append(ic, b);
        const h3 = document.createElement('strong');
        h3.className = 'bp-st-folder__title';
        h3.textContent = col.title;
        const cnt = document.createElement('span');
        cnt.className = 'bp-st-muted';
        cnt.textContent = `${col.count} ${bn ? 'টি গল্প · নমুনা' : 'stories · Sample'}`;
        fc.append(top, h3, cnt);
        fc.addEventListener('click', () => go('collection', { col: col.id }));
        colGrid.appendChild(fc);
      });
      wrap.appendChild(colGrid);
    }

    // Latest stories (3-column cards)
    const latHead = document.createElement('div');
    latHead.className = 'bp-st-sec-head';
    const lh = document.createElement('h2');
    lh.className = 'bp-st-sec-title';
    lh.textContent = bn ? 'সাম্প্রতিক গল্প' : 'Latest stories';
    latHead.appendChild(lh);
    wrap.appendChild(latHead);

    const storyGrid = document.createElement('div');
    storyGrid.className = 'bp-st-grid-3';
    wrap.appendChild(storyGrid);

    function renderStoryGrid() {
      storyGrid.innerHTML = '';
      const q = searchQuery.trim().toLowerCase();
      const filtered = (DEMO_MODE ? DEMO_STORIES : []).filter((s) => {
        const cOk =
          activeCat === 'all' ||
          (activeCat === 'donor' && (s.category === 'Starter' || s.category === 'Care')) ||
          (activeCat === 'thanks' && s.category === 'Platelets') ||
          (activeCat === 'articles' && s.category === 'Youth');
        const qOk = !q || s.title.toLowerCase().includes(q) || s.district.toLowerCase().includes(q) || s.excerpt.toLowerCase().includes(q);
        return cOk && qOk;
      });
      if (filtered.length === 0) {
        const empty = document.createElement('div');
        empty.className = 'bp-st-empty';
        empty.textContent = bn ? 'এখনো কোনো গল্প পাওয়া যায়নি।' : 'No stories match this filter yet.';
        storyGrid.appendChild(empty);
        return;
      }
      filtered.slice(0, 3).forEach((s) => storyGrid.appendChild(buildStoryCard(s)));
    }
    renderStoryGrid();

    // Thank-you wall (2x2 preview)
    if (DEMO_MODE && DEMO_THANK_YOUS.length > 0) {
      const tyHead = document.createElement('div');
      tyHead.className = 'bp-st-sec-head';
      const th = document.createElement('h2');
      th.className = 'bp-st-sec-title';
      th.textContent = bn ? 'ধন্যবাদ দেয়াল' : 'Thank-you wall';
      const allBtn = document.createElement('button');
      allBtn.type = 'button';
      allBtn.className = 'bp-st-link-btn';
      allBtn.textContent = bn ? 'সব নোট দেখুন →' : 'View all notes →';
      allBtn.addEventListener('click', () => go('thanks'));
      tyHead.append(th, allBtn);
      wrap.appendChild(tyHead);

      const qGrid = document.createElement('div');
      qGrid.className = 'bp-st-grid-2';
      DEMO_THANK_YOUS.slice(0, 4).forEach((q) => qGrid.appendChild(buildQuoteCard(q)));
      wrap.appendChild(qGrid);
    }

    // How stories are verified (3 steps)
    const vHead = document.createElement('div');
    vHead.className = 'bp-st-sec-head';
    const vh = document.createElement('h2');
    vh.className = 'bp-st-sec-title';
    vh.textContent = bn ? 'গল্প যেভাবে যাচাই করা হয়' : 'How stories are verified';
    const vLink = document.createElement('button');
    vLink.type = 'button';
    vLink.className = 'bp-st-link-btn';
    vLink.textContent = bn ? 'সব নিয়ম পড়ুন →' : 'Read full verification rules →';
    vLink.addEventListener('click', () => go('verified'));
    vHead.append(vh, vLink);
    wrap.appendChild(vHead);

    const vGrid = document.createElement('div');
    vGrid.className = 'bp-st-grid-3';
    [
      [ICONS.edit, bn ? '১. অ্যাপে লেখা হয়' : 'Written in the app', bn ? 'রক্তদাতা ও পরিবার সরাসরি অ্যাপে গল্প লেখেন।' : 'Donors and families submit inside BloodPulse.'],
      [ICONS.shield, bn ? '২. BloodPulse যাচাই করে' : 'Reviewed by BloodPulse', bn ? 'ফোন নম্বর ও ব্যক্তিগত তথ্য মুছে ফেলা হয়।' : 'Phone numbers and private details are removed.'],
      [ICONS.verified, bn ? '৩. যাচাইকৃত টিকসহ প্রকাশ' : 'Published with a Verified tick', bn ? 'নিশ্চিত রক্তদানের গল্পে যাচাইকৃত চিহ্ন থাকে।' : 'Confirmed donations display the Verified tick.'],
    ].forEach(([icStr, t, d]) => {
      const c = document.createElement('article');
      c.className = 'bp-r11-step-card';
      const icBox = document.createElement('span');
      icBox.className = 'bp-r11-step-num';
      icBox.innerHTML = icStr;
      const h3 = document.createElement('h3');
      h3.className = 'bp-r11-step-title';
      h3.textContent = t;
      const p = document.createElement('p');
      p.className = 'bp-r11-step-body';
      p.textContent = d;
      c.append(icBox, h3, p);
      vGrid.appendChild(c);
    });
    wrap.appendChild(vGrid);

    main.appendChild(wrap);
  }

  paint();
}

bootPage({ activeTab: 'stories', render: renderStories });
