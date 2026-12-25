import { bootPage } from '../shared/pageBoot.js';
import { createPageHero } from '../shared/PageHero.js';
import { createBreadcrumb, createSection, createCallout } from '../shared/ui.js';

const TERMS_SECTIONS = [
  {
    title: '1. Voluntary and free donations',
    body: 'BloodPulse is strictly a voluntary blood donor coordination platform. Commercial blood sales and advance money requests are prohibited. No advance money. Ever.',
  },
  {
    title: '2. Donor eligibility & screening',
    body: 'Registered donors must be aged 18–65 and respect the 90-day interval between whole blood donations (14 days for platelet apheresis). Final eligibility is always determined by hospital medical screening.',
  },
  {
    title: '3. Health information is guidance only',
    body: 'Compatibility charts, readiness checks, and PulseAI previews are for general guidance only and do not replace medical advice or direct hospital cross-match testing.',
  },
  {
    title: '4. Acceptable use & safety',
    body: 'Do not submit false requests, harass donors, or request money. Accounts violating safety rules may be suspended.',
  },
  {
    title: '5. Privacy & data',
    body: 'Donor contact details are never public on the website. See our Privacy Policy for details on how records are protected and deleted.',
  },
];

function renderTerms(main) {
  main.appendChild(createBreadcrumb('Terms of Use'));

  const heroBand = document.createElement('div');
  heroBand.className = 'bp-hero-band';
  heroBand.appendChild(
    createPageHero({
      title: 'Terms of Use',
      lead: 'Rules and responsibilities for using BloodPulse safely.',
    }).el
  );
  main.appendChild(heroBand);

  const sec = createSection('Terms summary');
  const stack = document.createElement('div');
  stack.style.display = 'grid';
  stack.style.gap = '0.75rem';

  TERMS_SECTIONS.forEach((item, idx) => {
    const details = document.createElement('details');
    details.className = 'bp-card';
    if (idx === 0) details.open = true;

    const summary = document.createElement('summary');
    summary.style.fontWeight = '700';
    summary.style.fontSize = '1.125rem';
    summary.style.color = 'var(--heading)';
    summary.style.cursor = 'pointer';
    summary.textContent = item.title;

    const p = document.createElement('p');
    p.className = 'bp-card__body';
    p.style.marginTop = '0.75rem';
    p.textContent = item.body;

    details.append(summary, p);
    stack.appendChild(details);
  });

  sec.appendChild(stack);
  main.appendChild(sec);

  const noteSec = createSection('');
  noteSec.appendChild(
    createCallout({
      title: 'Need privacy details?',
      text: 'Read our Privacy Policy or Safety Rules from the footer links below.',
    })
  );
  main.appendChild(noteSec);
}

bootPage({ activeTab: 'blood', render: renderTerms });
