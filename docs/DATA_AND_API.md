# Data and API (2026-12-24; overrides older "website has no database" lines in DATABASE.md, API.md, SECURITY.md)
- Website and app use the same Django backend and Neon database. The browser talks only to public API endpoints, never to the database.
- Still no website sign-in and no blood request submission in Release 1.
- Be a donor / Request open the web app or app install.
- Donor search shows ONLY donors who opted in (is_searchable). Consent is asked at registration in the app/web app, unchecked by default.
- Public donor fields: name, photo, blood group, district, tier, active/passive. Never phone, email or exact location.
- Active = can donate now. Passive = opted in but not eligible now.
- Counts (district map, clubs) are computed from real records; otherwise 0.
- Unfinished features show "Coming soon".
