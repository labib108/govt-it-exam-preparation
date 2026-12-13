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
- Buttons: solid Primary for the main action, white with Border for secondary. Corners 8px (radius token `--radius`).
- Admin dashboard uses the same palette with a white sidebar, not a dark theme.
- Mobile first. Exam screen must work at 360px without horizontal scroll.
- Timer state is never conveyed by color alone.

## Question palette
- Unanswered: white with grey Border.
- Answered: Primary light with blue border.
- Flagged: Warning amber.
- Current: solid Primary.

## Typography
Inter or system sans. Bangla text uses Noto Sans Bengali. Base 14px (`text-sm` body in app screens), line height 1.5. Heading scale: page title 24px semibold, section 18px semibold, card title 16px semibold. Light mode only.

## Components
shadcn/ui, installed into `shared/ui` (Button, Input, Select, Textarea, Form with react-hook-form + Zod, Table, Dialog, AlertDialog for deletes, DropdownMenu, Tabs, Badge, Card, Sheet, Sidebar, Breadcrumb, Skeleton, Sonner toasts, Pagination, Checkbox, Radio group). shadcn CSS variables (`--primary`, `--border`, ...) map to the palette tokens in `app/globals.css`, the only place colors are defined.

Shared composites in `shared/ui`: PageHeader (title, description, action), DataTable (TanStack Table), EmptyState, ConfirmDialog, StatCard, FormSection.

## Admin page pattern
Every resource has a list page and separate pages `/new` and `/[id]/edit`. No inline or modal create/edit forms. Delete uses a confirm dialog.
- List: DataTable with search, filters, sortable columns, column visibility, server-side pagination (URL search params), row actions (Edit, Delete), bulk select with bulk delete, empty and loading states.
- Forms: field errors under fields, submit disabled while saving, toast on success or failure.
- Shell: collapsible white sidebar (Overview, Catalog, Exams, Users, Content), top bar with breadcrumb and user menu, Sheet menu on mobile.
