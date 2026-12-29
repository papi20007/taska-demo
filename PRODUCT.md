# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **People who know a trade but have no CV** (cleaning, cooking, construction, electricity, childcare and elder care, gardening, security, delivery and more), in El Salvador. They mostly use the site on simple Android phones with little mobile data. They sign up in a 13-step registration (department, then district grouped by municipality, then age range, and later DUI or passport number) and want to be found for work.
- **People who hire**, both **businesses** (restaurants, offices, construction, warehouses) and **households** (domestic work: cleaning, cooking, childcare, elder care). They look for permanent staff, temporary workers or someone for one specific job. They search by trade, department, district, schedule or transport, open a profile and request contact.
- **The taska team (admin)**, who call each worker's reference to confirm it, edit or delete profiles, and track contact requests (New → Contacted → Hired).

## Product Purpose

taska connects people who know a trade, with no CV, to businesses and households that need to hire. Success means **more hires**: workers who get a job through the platform.

Current stage: being prepared for **testing with real users** (a pilot with workers and employers). Without Supabase keys it runs as a local demo; with them, all data goes to one Supabase database (see `SUPABASE.md`).

## Positioning

Profiles with a **confirmed reference**: the taska team calls the worker's previous employer, client or coworker and marks the profile as confirmed. Hiring rests on a confirmed reference, not a CV.

## Operating Context

- Workers register on their own phone, possibly at a job fair, on cheap Android devices with slow connections.
- Employers search and filter, then fill in a contact request form.
- The admin panel is used by the team to confirm references and change request status.
- Each screen has its own URL hash (`#buscar`, `#perfil/7`, `#registro/3`) so the phone's back button works.

## Capabilities and Constraints

- Static HTML/CSS/JS, no build step, hosted on GitHub Pages. Two data modes chosen in `js/config.js` (`supabase.url`/`supabase.clave`): **cloud** (Supabase REST + Auth via plain fetch, no client library; rules in `supabase/esquema.sql`) or **local demo** (localStorage; "Reiniciar demo" resets it).
- Lists (trades, age ranges, transport, experience, availability) live in `js/config.js`; departments, municipalities and districts (2024 municipal reorganization) live in `js/territorio.js`. There are 123 trades: the common ones show first and the rest appear through the trade search box or "Ver todos los oficios". Trades show alphabetically with "Otro oficio" last.
- Name and tagline set in `js/config.js` (`taska`, "Trabajo, conectado.").
- Admin panel: in cloud mode, email/password sign-in and only accounts listed in the `equipo` table can read phones, DUI/passport numbers and references; public visitors get profiles without them through `perfiles_publicos()`. In local demo mode it is only a code written in the page: never use demo mode with real people's data.
- taska only makes the connection: `#condiciones` states it is not responsible for problems between worker and employer. Both sides accept it, and the version date is stored.
- The DUI or passport number is only checked for format, not verified.
- Undecided / missing for the real version: lawyer review of the conditions, audit log of who confirmed each reference, privacy policy and data deletion/export under Salvadoran law, phone verification (SMS/WhatsApp), reference-call script and log, notifications to workers, server-side photo storage.
- Cards avoid `backdrop-filter` (only the scrolled header uses it) to keep low-end phones fast.

## Brand Commitments

- Name **taska**, tagline **"Trabajo, conectado."**, block-built logo (see favicon in `index.html` and `js/iconos.js`).
- Copy in Spanish (`es-SV`) using **tú** («Crea tu perfil», «¿Cómo te llamas?»), plain dictionary words and short sentences. **No voseo** («tenés», «querés»).
- Fonts are bundled locally with their OFL license in `css/OFL.txt`; keep the license file.

## Evidence on Hand

- 14 invented sample workers and 2 sample requests in `js/datos.js` (fake phones starting with 7000, fake DUI numbers starting with 9000). No real people, testimonials, statistics or partner logos exist: do not fabricate them.

## Product Principles

1. **Trust through confirmed references.** The confirmed-reference badge is the core promise; make it visible and honest.
2. **Built for the worker's phone.** Cheap Android, little data, possibly low reading confidence: fast, light, large touch targets, short words.
3. **Serve both sides plainly.** Workers and employers (businesses and households) each get a clear path from the home page.
4. **Hires are the measure.** Every flow should move toward a contact request that becomes a hire.
5. **Honest demo.** Never present sample data as real, and never invite real personal data into the unsecured demo.

## Accessibility & Inclusion

- Respects `prefers-reduced-motion` (only short fades).
- Minimum text contrast 4.5:1.
- Pending: screen reader review with TalkBack on Android.
