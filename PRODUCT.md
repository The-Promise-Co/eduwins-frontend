# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Parents and tutors are co-primary audiences** (user-confirmed). Parents discover and vet-match tutors, book sessions for their children, pay, and oversee learning. Tutors build teaching profiles, pass vetting, accept bookings, run live sessions, create courses and assessments, and track earnings and payouts.
- **Children/students** are secondary users: they join live sessions via short public join codes (no account needed, Google Meet style) and take assessments.
- **Admin staff** review tutor vetting within this codebase (`app/admin`); a separate `eduwins-admin` project also exists at the workspace root.

## Product Purpose

Eduwins is a Nigerian tutors marketplace that connects parents with vetted private tutors for their children — covering school subjects and exam preparation (WAEC, JAMB, IELTS, French, Music, etc.) — and delivers the tutoring itself inside the platform through live one-to-one video classrooms with a collaborative whiteboard, screen sharing, and shared/personal session notes. It also hosts structured courses and assessments, so the full learning journey (discover → book → learn live → assess → track) happens in one place. Success means completed bookings, effective live sessions, measurable learning outcomes for children, and sustainable tutor earnings.

## Positioning

Two confirmed differentiators (user-confirmed):

1. **Welfare/ecosystem for tutors**: a welfare fund, referrals, and earnings/payout infrastructure that treat tutor livelihood as a product pillar — not just a supply-side directory.
2. **Full-stack learning in one platform**: marketplace + live video classroom + courses + assessments combined, versus a neighboring product that is only a directory or only a call tool.

A competitor could truthfully copy "find a tutor in Nigeria"; it could not copy the combination of vetting, in-platform live classroom, structured courses/assessments, and the tutor welfare ecosystem.

## Operating Context

- **Nigeria-first**: pricing in Naira (₦), Lagos-area locations (Lekki, Ikeja, Victoria Island, etc.), local exam systems (WAEC, JAMB) alongside IELTS.
- **Public marketing site** (`app/(website)`): home, about, for-parents, become-a-tutor, course catalog and detail, tutor profiles, search, FAQ, payment confirm pages.
- **Authenticated app** (`app/app`): dashboard, booking requests and lifecycle, schedule, live session pages, courses (create/edit/learn), assessments (create/take/results), chat, children management, profile (teaching, education, certifications, security, notifications, video), earnings, payouts, referrals, welfare fund, subscription.
- **Children join sessions by code** via the public `/join/[code]` route.
- **Live sessions run on LiveKit** with a custom composed video grid, screen share + TLDraw whiteboard in dual-presentation mode (teacher-controlled student permissions), and shared/personal notes sidebars.
- **OTP verification flow** exists at `/verify-otp`.

## Capabilities and Constraints

- **Stack**: Next.js 15 App Router, React 19, Tailwind CSS 3, TanStack Query, react-hook-form, Firebase auth, axios against a sibling `backend` project, LiveKit for real-time video, socket.io-client for chat, Tiptap for rich text, Sonner for toasts.
- **Booking lifecycle**: request → payment → scheduled session; session pages use a 2/5–3/5 details/preview split on desktop.
- **Time convention**: all user-facing times are 12-hour AM/PM; payloads stay `HH:MM:SS`.
- **Session UX constraints** (documented in AGENTS.md): full-bleed call while `inCall`, header/sidebar hidden in fullscreen, dark/light in-call theming, nav locks collapsed during calls.
- **Product state**: past MVP and significantly further along than AGENTS.md suggests (user-confirmed, Nov 2026). Treat AGENTS.md's "Upcoming Phases" list as possibly stale; verify integration status in code before assuming an endpoint is missing.

## Brand Commitments

- **Name**: Eduwins.
- **Tagline in use on the marketing hero**: "Nigeria's #1 Tutors Marketplace".

## Evidence on Hand

- Implemented marketing site with subject/tutor/testimonial content — **tutor cards, ratings, and testimonials on the marketing pages are fictional sample data**; future work must not treat them as real customer evidence or fabricate more.
- Working authenticated app covering booking, sessions, courses, assessments, chat, and earnings flows (past MVP).
- Sibling `backend` and `eduwins-admin` repositories at the workspace root.
- No verified case studies, press, or real testimonials on hand.

## Product Principles

1. **Trust is the product**: vetting, transparent booking/payment flows, and reliable sessions earn the parent's confidence before any visual flourish does.
2. **One journey, one place**: keep discovery, booking, live learning, assessment, and progress tracking connected rather than fragmenting them.
3. **Tutor livelihood matters**: earnings, payouts, welfare fund, and referrals are first-class product surfaces, not settings.
4. **Child-appropriate by design**: children participate safely through join codes with parent oversight.
5. **Nigeria-local by default**: currency, exams, places, and cultural context are the norm, not an afterthought.
