# PRD — MCSC Portal Launch Page (v2)

**Product:** Single-section teaser/launch page for the MCSC Portal
**Owner:** Muhammed Sinan M
**Redirect target:** https://mcsc.marian.cloud
**Status:** v2.0 — for build
**Date:** 11 Aug 2026

---

## 1. Problem & Goal

Build one self-contained page whose only job is to create a few seconds of anticipation and then hand the visitor off to the live MCSC portal. This is a ceremonial doorway, not a homepage — no navigation, no content, no multi-page flow.

---

## 2. Attached assets (provided with this brief)

Three assets are attached alongside this PRD. All three are required inputs, not optional references:

| Asset | File | How it's used |
|---|---|---|
| **Logo** | `mcsc_logo-Photoroom.webp` | Official MCSC mark — transparent background, blue-and-orange ribbon "M" with wordmark. Use the actual file as a real image asset. No recreation, no placeholder icon, no background box behind it. |
| **College photo** | campus building image | Full-bleed hero background for the page. Use the actual attached photo, natural color preserved, cropped/covered responsively — not a small inset image. |
| **Screen recording** | design/motion reference video | A recorded reference of the intended look, feel, and motion timing. Treat this as the primary source of truth for animation choreography, pacing, and visual style — build to match what's shown in the recording, not a generic interpretation of the brief. Where the recording and this PRD conflict on a detail, the recording wins for anything visual/motion-related; this PRD wins for content, technical requirements, and flow logic. |

**Build instruction:** before writing any code, review the screen recording in full and note down: entrance sequence order and timing, easing/motion character (snappy vs. floaty, linear vs. spring), what happens on interaction, and the overall pacing of the whole flow. Match that reference as closely as the target stack allows.

---

## 3. Core user flow

1. Page loads → intro sequence plays (per the reference recording) → idle state settles.
2. User taps the launch element once.
3. A 5-second on-screen countdown begins (5 → 1), animated per the reference recording's motion character.
4. At 0, a short, high-impact completion animation plays.
5. Browser redirects to the target URL.

**Escape hatch:** tapping the launch element again *during* the countdown cancels it and animates back to idle — no forced trap.

---

## 4. Design direction

- Follow the attached screen recording as the primary visual/motion reference.
- Use the attached college photo as the full-bleed hero background.
- Use the attached logo as a real, transparent-background image asset placed within the composition.
- No further design or layout decisions are prescribed here beyond what the recording and photo dictate — that's intentionally left to the recording as source of truth.

---

## 5. Content

- `MCSC · Marian College Students' Council`
- `The Council Portal Opens Soon.`
- `One tap starts the countdown to mcsc.marian.cloud.`
- `Designed & engineered by Muhammed Sinan M`
- `Launch the MCSC portal`

---

## 6. What "premium animation" means for this build

1. **Physics over linear tweens** — spring-based motion for anything interactive, not fixed-duration linear curves.
2. **Orchestration, not simultaneity** — every multi-element moment is a staged sequence with deliberate stagger, matching the reference recording's timing.
3. **GPU-only properties** — animate only `transform` and `opacity` for guaranteed smooth performance.
4. **One consistent motion language** — a small set of reusable durations/easings/spring configs, not a mix of different animation styles.
5. **Restraint** — ambient/idle motion (photo movement, glow, logo float) stays subtle enough to read as atmosphere, never competing with the main content.
6. **Responsive to real input** — hover, focus, and press each get their own micro-animation.
7. **Purposeful, not decorative** — every animation communicates progress or state change.
8. **No jank on exit** — unmounting elements (cancel, completion transition) animate out with the same care as they animated in.

---

## 7. Technical requirements

- React + TypeScript, component-based structure.
- Framer Motion (or equivalent) for all animation/orchestration.
- Use all three attached assets as real inputs — logo and photo as optimized image assets, screen recording as the build-time animation reference (not rendered on the page itself).
- Countdown logic must be cancel-safe — clears all timers on re-tap, no stray/duplicate redirects.
- Respect `prefers-reduced-motion` — collapse the full motion system to a simple, functional version with minimal or no animation, while keeping the flow fully usable.
- Keyboard accessible: launch element is a real `<button>`, visible focus state, countdown changes announced via `aria-live="polite"`.
- Fully responsive, 320px → desktop, no horizontal scroll, no layout shift during any animation.
- No tracking, no analytics, no unrelated third-party libraries beyond the animation library.
- Optimized performance — target a consistent 60fps; lazy-load the full-resolution photo with a low-res placeholder during any loading state.

---

## 8. Success criteria

- Visually and motion-wise, a reviewer watching the finished build side-by-side with the reference recording should recognize it as the same design intent.
- Countdown → redirect works reliably on first tap, every time, on mobile Safari/Chrome and desktop.
- Nothing distracts from the single action: tap → countdown → arrive at the portal.

---

## 9. Out of scope

- Navigation, multiple sections, forms, footers with extra links, social icons, or any live content pulled from the real portal.
- Rendering or embedding the reference screen recording itself on the page — it is a build reference only.
- This page is static and disposable, meant to be swapped out after launch day.
