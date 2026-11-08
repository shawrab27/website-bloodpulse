# Authentication & Authorization Specification — BloodPulse Website

## 1. Architectural Status: N/A by Design
The BloodPulse marketing website features **no user authentication, session state, access control, or identity management** (`docs/SECURITY.md#section-1`).

---

## 2. Exact Architectural Boundary
- **Zero Credentials Handled**: The site hosts no login forms, signup flows, password fields, or password recovery mechanisms (`index.html`).
- **Zero Tokens or Cookies**: Client scripts manage no JSON Web Tokens (JWTs), OAuth tokens, API bearer keys, or session cookies (`src/main.js`).
- **Anonymous Visitor Access**: The entire narrative presentation is publicly accessible without role gating or permissions (`docs/TRD.md`).
- **Persona Presentation**: The three platform roles defined in `docs/PRD.md#section-3` ("Donate & Request", "Only Request Blood", "Community or Club") are illustrated solely as educational content, not interactive authenticated states.
- **External Redirection**: Visitors wishing to sign in or manage blood donation requests are routed to the official Web App or app store downloads (`index.html`, `src/scenes/scene01.js`).

---

## 3. What Would Change It
Authentication would only be introduced if the website scope were expanded to:
1. Provide an in-browser donor account dashboard or medical history portal.
2. Embed an administrative console for website content editing or moderation.
3. Allow direct submission of donor verification documents via web forms.

All authentication, credential verification, and user session management are explicitly isolated to the Flutter mobile application and official Web App (`docs/PRD.md#section-5`).

---

## 4. References
- For user roles and scope, see [PRD.md](file:///docs/PRD.md).
- For threat modeling, see [SECURITY.md](file:///docs/SECURITY.md).
