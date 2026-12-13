---
paths:
  - "app/**"
  - "shared/ui/**"
---

# UI rules

- Use theme tokens only. No hardcoded hex in components. Palette in `docs/ui.md`.
- Flat design: white base, one blue accent (Primary #1D4ED8). No gradients, no heavy shadows.
- Status colors only as text-on-tint pairs (Success, Danger, Warning).
- Contrast at least WCAG AA. Visible focus. Touch targets 44px or more.
- Mobile first; verify at 360px width.
- Timer state must not rely on color alone.
- Reuse components from `shared/ui` before adding new ones.
- Routes in `app/` stay thin: no business logic.
