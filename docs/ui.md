# UI rules

Flat, white base, one blue accent. No gradients, no decorative shadows, no glassmorphism.

## Palette tokens
| Token | Value |
|---|---|
| Background | #FFFFFF |
| Surface | #F8FAFC |
| Border | #E2E8F0 |
| Text | #0F172A |
| Muted | #64748B |
| Primary | #1D4ED8 |
| Primary hover | #1E40AF |
| Primary light | #EFF6FF |
| Success | #15803D on #F0FDF4 |
| Danger | #B91C1C on #FEF2F2 |
| Warning | #B45309 on #FFFBEB |

Define once as Tailwind theme tokens / CSS variables in `shared/ui`. Never hardcode hex in components.

## Rules
- Primary is the only accent. Use it for primary buttons, links, selected state, focus ring.
- Success/Danger/Warning only for status (correct, wrong, low time) as text-on-tint pairs above.
- Surfaces separate by 1px Border, not shadows. Radius small and consistent (6-8px).
- Body text uses Text; secondary text uses Muted (Muted only on Background/Surface, large enough to pass contrast).
- Contrast at least WCAG AA (4.5:1 body, 3:1 large text/UI).
- Focus visible on every interactive element. Touch targets at least 44px.
- Mobile first. Exam screen must work on a 360px wide phone: question, options, timer, nav all reachable without horizontal scroll.
- Timer always visible; turns Warning under 10 minutes, Danger under 2 minutes (color plus text, not color alone).

## Components
Button (primary, secondary, ghost, danger), Input, Select, Card, Badge, Alert, Table, Modal, Tabs, Progress, QuestionNav (grid of numbered buttons: answered, current, unanswered), Timer.
Each component lives in `shared/ui`, takes tokens only, has all states (hover, focus, disabled, loading).

## Typography
System/Inter sans. Base 16px. Headings semibold. Line height 1.5 for body. Bangla text must render with a Bangla-capable font fallback.
