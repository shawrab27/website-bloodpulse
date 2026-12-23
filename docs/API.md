# API Specification — BloodPulse Website

## 1. Release 1 Status
The Release 1 marketing website has **no client-side database or blood-request APIs** (`docs/DECISIONS.md`).

## 2. PulseAI Boundary
- **PulseAI**: Requires a server-side API key and rate limit; never embed an API key in the website.
- **Endpoint / Schema**: TBD.

## 3. Release 2 Scope
- Login, profile, XP, story posting, pledge: TBD.
- OTP: Used only for forgot password and after a blood request is sent (in the app).

## 4. References
- [ARCHITECTURE.md](file:///docs/ARCHITECTURE.md)
- [SECURITY.md](file:///docs/SECURITY.md)
