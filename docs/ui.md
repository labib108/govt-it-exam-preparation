# UI rules

Flat design only. No gradients, no heavy shadows, no decorative backgrounds. Thin borders and at most a very light shadow. White base. Clean, spacious, readable, calm for long study sessions. Mobile-friendly and fast.

## Palette tokens
Defined once as Tailwind theme tokens. Never hard-coded elsewhere.

| Token | Value |
|---|---|
| Background | #FFFFFF |
| Surface | #F8FAFC |
| Border | #E2E8F0 |
| Text | #0F172A |
| Muted | #64748B |
| Primary | #1D4ED8 (hover #1E40AF) |
| Primary light | #EFF6FF |
| Success | #15803D on #F0FDF4 |
| Danger | #B91C1C on #FEF2F2 |
| Warning | #B45309 on #FFFBEB |

## Rules
- One accent color: blue. Green, red and amber carry meaning only (correct, wrong or low time, flagged), never decoration.
- Meet WCAG AA contrast (4.5:1 body, 3:1 large text and UI). Visible focus on every interactive element. Touch targets at least 44px.
- Buttons: solid Primary for the main action, white with Border for secondary. Corners 6 to 8 px.
- Admin dashboard uses the same palette with a white sidebar, not a dark theme.
- Mobile first. Exam screen must work at 360px without horizontal scroll.
- Timer state is never conveyed by color alone.

## Question palette
- Unanswered: white with grey Border.
- Answered: Primary light with blue border.
- Flagged: Warning amber.
- Current: solid Primary.

## Typography
Inter or system sans. Bangla text uses Noto Sans Bengali. Base 16px, line height 1.5.

## Components
Button, Input, Select, Card, Badge, Alert, Table, Modal, Tabs, Progress, QuestionPalette, Timer, Sidebar. Live in `shared/ui`, use tokens only, cover hover, focus, disabled, loading.
