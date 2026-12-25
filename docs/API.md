# API Specification — BloodPulse Website

## 1. Release 1 Public API Boundary
Per [DATA_AND_API.md](file:///docs/DATA_AND_API.md), the website and app share the same Django backend and Neon database. The browser talks **only to public read-only Django API endpoints**, never directly to the database.
- **No Website Sign-In or Blood Request Submission**: Release 1 takes no sign-ins and submits no blood requests. `Be a donor` and `Request` open the web app or app install.
- **Public Donor Search**: Returns only opted-in donors (`is_searchable = true`, unchecked by default at registration) with public fields only: `name`, `photo`, `blood group`, `district`, `tier`, and `active`/`passive` status. Never returns phone, email, or exact location.
- **Counts**: District map and club counts are computed from real records (or `0` when none exist).
- **Unfinished Features**: Display `"Coming soon"`.

## 2. PulseAI Boundary
- **PulseAI**: Requires a server-side API key and rate limit; never embed an API key in client-side website code.
- **Endpoint / Schema**: TBD.

## 3. Release 2 Scope
- Login, profile, XP, story posting, pledge: TBD.
- **OTP**: Used only for forgot password and after a blood request is sent (in the app).

## 4. References
- [DATA_AND_API.md](file:///docs/DATA_AND_API.md)
- [ARCHITECTURE.md](file:///docs/ARCHITECTURE.md)
- [SECURITY.md](file:///docs/SECURITY.md)
