---
paths:
  - "app/**"
  - "shared/ui/**"
---

# UI rules

- Colors only from Tailwind theme tokens defined once. No hard-coded hex anywhere else. Palette in `docs/ui.md`.
- Exam and admin screens are flat: white base, thin borders, at most a very light shadow. No gradients, no decorative backgrounds.
- Public `(public)` pages are premium: ink hero/footer, ivory body, hero-only glow gradient, soft shadows. See `docs/ui.md`.
- Brand: deep emerald primary + ivory surface, brass accent (rare). Green, red, amber only for meaning: correct, wrong or low time, flagged.
- Question palette: unanswered white + grey border, answered primary light + blue border, flagged amber, current solid primary.
- Buttons: solid primary main action, white with border secondary, 6-8px corners.
- Admin uses a white sidebar, not dark.
- WCAG AA contrast, visible focus, 44px touch targets. Timer state not by color alone.
- Fonts: Inter or system sans; Noto Sans Bengali for Bangla.
- Mobile first; verify at 360px.
- `app/` routes stay thin: no business logic.
- Component levels (global `shared/ui`, feature `modules/<name>/ui`, page-local `_components`): see `docs/ui.md` COMPONENT RULES. Reuse before creating; keep `docs/components.md` current.
