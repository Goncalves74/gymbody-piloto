# GymBody V76.2 — exercise muscle mapping
31 December 2026. Presentation-only correction (no database writes or data migration).

The former anatomy view always reused a neutral anterior/posterior illustration with a broad group halo. For many catalog entries the category was generic (strength), so the group filter was also uninformative. V76.2 derives the group from the curated visual catalog where present, or the first recorded target area otherwise, preserving fallback categories. The original source catalog has 1,397 exercises and 233 distinct target strings; 74 lack target_area (some have curated metadata or a named category).

The same existing neutral image is used with bilateral approximate region masks aligned to its original image dimensions. Primary regions red, associated regions amber; no mask when unknown, cardiovascular-only or deep/non-surface region. Curated mappings take precedence. Recorded target order is indicative only, not verified exercise biomechanics. Group-only records are labeled as such. No exercise, plan, image, account, video, booking, or historical data modified; V76.1 agenda and direct PDF remain.

Tests: 10 new focused checks, including all distinct live target tokens, distinct exercise regions, group derivation, duplicates, unknowns, and curated overrides. Existing regression tests retained; updated running-version assertion. Local Chromium unavailable (incomplete executable installation); physical iPhone test outstanding. Publish overlay onto previous release, no new binary assets.
