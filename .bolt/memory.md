# Project memory

## Product intent & audience

- Membership platform with a member area (sign-in required); phase 2 adds richer member features, built feature-by-feature per user's working style.
- Domain concepts already in the data model: member profiles, chapters (local), industry communities, memberships, onboarding.
- Phase 2 roadmap: Profiles → chapter/community memberships → member-area screens; Profiles is complete.

## Brand personality & voice

- Warm, welcoming tone for member-facing copy ("greets them", "asks first-time members to create their profile") — community/ministry-adjacent language ("work or ministry experience").

## Visual design & UX direction

- First-run onboarding gate: member home detects missing profile and guides new members to an onboarding flow before anything else.
- Profile page: shows name, username, location, story, visibility; inline edit mode; username is immutable after creation.
- Skills managed as add/remove with level choice (beginner/intermediate/advanced); experiences as editable list entries with dates and a "current role" option.
- Profile visibility is member-controlled: members-only (default), public, or private; server enforces it on public profile views.
- Form field errors rendered via a shared field-error element; its `id` was made optional (used only for assistive tech) — prefer optional props for purely accessibility-driven attributes.

## Decisions, constraints & rationale

- Architecture follows the existing auth module pattern: server modules have repository, validators, service, and routes; client features have schemas, API client, and screens.
- Strict feature-by-feature delivery per user preference; each feature is built server-first, then client, and verified with a build before moving on.
- Treat only a "profile not found" API response as "no profile yet" — not any failure — when deciding onboarding state (robustness decision).
- Viewing another member's profile by username exists server-side but is intentionally unwired until a member directory feature.
- Project stacks/aliases/conventions are governed by `.bolt/prompt`; follow its rules without restating them here.
- Verification approach: compile/build checks; runtime click-through requires the user's live environment (server + DB + website), so note manual QA items back to the user.

## Open questions & assumptions

- Assume memberships data model (chapters/communities) is ready in the DB; next feature is joining chapters/industry communities.
- Member directory UI to consume the public-profile-by-username endpoint is deferred; placement and design undecided.
- End-to-end manual testing of Profiles screens pending on user's side (live preview couldn't run server+DB+website together).