# GymBody V76.1 – Agenda e PDF
December 31, 2026. Additive release; V76.0 and all historical releases preserved.

- Weekly schedule (Mon–Sun), next/previous/current week, individual and organization activities, room filters, gaps in 06:00–22:00 reference window (not opening hours), dates/times in organization timezone.
- Reuse existing class sessions, bookings, attendance, facilities and active plan sessions. Weekly recurrence up to 12 occurrences, atomic batch; existing overlaps preserved and surfaced, new overlapping class room/coach assignments blocked. Individual events have creator and athlete authorization; scheduled plan sessions not duplicated. 
- Coach/organization session preparation can be private or explicitly shared with booked athletes, exercises/prescriptions, PDF with available existing exercise illustrations. Session roster RPC restricts names to authorized session managers. Group recurrence is per-session; no automatic booking of recurring group membership.
- Direct A4 PDF via retained self-contained PDF core for reports, individual plans and group preparation; device share sheet where supported, download/open alternative. No native print bridge call. No automatic email or external calendar synchronization.
- Migration database/gymbody_v76_1_agenda.sql creates two RLS tables, roster RPC, and server-side conflict guard. No update/delete to existing production records; existing overlaps unchanged. Test writes rolled back.
- Deploy via GitHub Pages overlay. Roll back web release by restoring prior workflow; additive DB remains compatible. Do not remove tables containing new agenda records. 
- Local regression scripts plus V76.1 date/time, overlap, plan deduplication, free interval, PDF tests; sample real PDF inspected by pdfinfo/pdftotext. Physical iPhone and authenticated end-to-end testing outstanding.
