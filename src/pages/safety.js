import { EXTERNAL_LINKS } from '../config/links.js';
import { bootPage } from '../shared/pageBoot.js';
import { createPageHero } from '../shared/PageHero.js';
import { createBreadcrumb, createSection, createRichCard, createCallout } from '../shared/ui.js';

function renderSafety(main) {
  main.appendChild(createBreadcrumb('Safety rules'));

  const heroBand = document.createElement('div');
  heroBand.className = 'bp-hero-band';
  heroBand.appendChild(
    createPageHero({
      title: 'Safety rules',
      lead: 'All donations on BloodPulse are strictly voluntary and free. No advance money. Ever.',
    }).el
  );
  main.appendChild(heroBand);

  const rulesSec = createSection('Core safety rules');
  const grid = document.createElement('div');
  grid.className = 'bp-grid-3';
  grid.append(
    createRichCard({
      title: 'No advance money. Ever.',
      body: 'Never send transport fees, booking deposits, or mobile money before a donor arrives at the hospital.',
      badges: [{ text: 'Rule 1', variant: 'primary' }],
    }),
    createRichCard({
      title: 'Your phone is never public',
      body: 'Public donor search only shows opted-in donors with name, photo, blood group, district, tier, and active/passive status.',
      badges: [{ text: 'Rule 2', variant: 'info' }],
    }),
    createRichCard({
      title: 'Hospital screening is final',
      body: 'Always meet at a verified hospital or blood bank and rely on direct cross-match testing before every transfusion.',
      badges: [{ text: 'Rule 3' }],
    })
  );
  rulesSec.appendChild(grid);
  main.appendChild(rulesSec);

  const reportSec = createSection('Spot brokers & report issues');
  const reportGrid = document.createElement('div');
  reportGrid.className = 'bp-grid-2';
  reportGrid.append(
    createRichCard({
      title: 'Report a scammer',
      body: 'If anyone asks for money for blood on BloodPulse, stop immediately and report the account inside the BloodPulse Web App.',
      actions: [{ label: 'Open web app', variant: 'primary', href: EXTERNAL_LINKS.webApp, external: true }],
    }),
    createRichCard({
      title: 'Donor eligibility rules',
      body: 'Donors must be 18–65 years old with at least 90 days between whole blood donations.',
      actions: [{ label: 'Read health guide', variant: 'secondary', href: './health.html' }],
    })
  );
  reportSec.appendChild(reportGrid);
  main.appendChild(reportSec);

  const noteSec = createSection('');
  noteSec.appendChild(
    createCallout({
      title: 'Health info is guidance only',
      text: 'Final donation and transfusion decisions are always made by qualified hospital medical staff.',
    })
  );
  main.appendChild(noteSec);
}

bootPage({ activeTab: 'blood', render: renderSafety });
