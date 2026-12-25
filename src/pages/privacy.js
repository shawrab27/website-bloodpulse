import { bootPage } from '../shared/pageBoot.js';
import { createPageHero } from '../shared/PageHero.js';
import { createBreadcrumb, createSection } from '../shared/ui.js';

const PRIVACY_SECTIONS = [
  {
    title: '1. Clinical parameters & donation records',
    body: 'Your blood group, readiness checks, and donation dates are stored solely to confirm safe 90-day donation intervals and match compatible urgent requests.',
  },
  {
    title: '2. Contact details & masking',
    body: 'Your phone number, email, and exact location are never public. Public donor search shows only opted-in (is_searchable) donors with name, photo, blood group, district, tier, and active/passive status.',
  },
  {
    title: '3. Hospital partners (no advertising use)',
    body: 'BloodPulse never sells or shares personal donor details for advertising or commercial purposes.',
  },
  {
    title: '4. Geofenced radius privacy',
    body: 'District and nearby matching uses district/area level matching so exact home addresses are never exposed.',
  },
  {
    title: '5. Right to portability & erasure',
    body: 'You can update your search opt-in consent or request account and data deletion inside the BloodPulse Web App or Mobile App.',
  },
  {
    title: '6. Transfusion safety rules',
    body: 'All donations on BloodPulse are strictly voluntary and free. Hospitals always run a direct cross-match test before every transfusion.',
  },
];

function renderPrivacy(main) {
  main.appendChild(createBreadcrumb('Privacy Policy'));

  const hero = createPageHero({
    title: 'Privacy Policy',
    lead: 'How we protect donor records, contact masking, and transfusion safety across BloodPulse.',
  });
  main.appendChild(hero.el);

  const banner = document.createElement('div');
  banner.className = 'bp-card';
  banner.style.background = 'var(--maroon)';
  banner.style.color = 'var(--on-maroon)';
  banner.style.borderColor = 'var(--maroon)';
  banner.innerHTML = `
    <h2 class="bp-card__title" style="color:var(--on-maroon)">Your Data Protects Lives</h2>
    <p class="bp-card__body" style="color:var(--on-maroon)">We safeguard every donor record with strict privacy controls and never sell or share your personal details for advertising.</p>
    <p class="bp-card__body" style="color:var(--on-maroon);margin-top:0.5rem;opacity:0.9"><small>Last update · December 2026</small></p>
  `;
  main.appendChild(banner);

  const listSec = createSection('Privacy commitments');
  const stack = document.createElement('div');
  stack.style.display = 'grid';
  stack.style.gap = '0.75rem';

  PRIVACY_SECTIONS.forEach((sec, idx) => {
    const details = document.createElement('details');
    details.className = 'bp-card';
    if (idx === 0) details.open = true;

    const summary = document.createElement('summary');
    summary.style.fontWeight = '700';
    summary.style.fontSize = '1.125rem';
    summary.style.color = 'var(--heading)';
    summary.style.cursor = 'pointer';
    summary.textContent = sec.title;

    const p = document.createElement('p');
    p.className = 'bp-card__body';
    p.style.marginTop = '0.75rem';
    p.textContent = sec.body;

    details.append(summary, p);
    stack.appendChild(details);
  });

  listSec.appendChild(stack);
  main.appendChild(listSec);
}

bootPage({ activeTab: 'blood', render: renderPrivacy });
