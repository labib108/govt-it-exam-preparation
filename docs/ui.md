# UI rules

Exam and admin screens: flat design only. No gradients, no heavy shadows, no decorative backgrounds. Thin borders and at most a very light shadow. White base. Clean, spacious, readable, calm for long study sessions. Mobile-friendly and fast.

Public site `(public)`: premium look. Deep-emerald hero and footer (`ink`), ivory body (`surface`), a soft emerald glow gradient behind the hero only, layered soft shadows, 16-24px card radius, brass hairline on the featured card. Brass stays rare. Tokens only, never hex.

## Palette tokens
Defined once as Tailwind theme tokens. Never hard-coded elsewhere.

| Token | Value |
|---|---|
| Background | #FFFFFF |
| Surface (ivory) | #F7F5EF |
| Border | #E4E0D2 |
| Text | #10201A |
| Muted | #5E6B64 |
| Ink (deep emerald, hero/footer) | #06251C |
| Primary (emerald) | #0A7F5A (hover #086848) |
| Primary light | #E6F6EF |
| Accent (brass, rare; dark text on it) | #C8B27A (hover #B39A5F) |
| Accent light | #F4EEDC |
| Highlight (bright emerald, on ink only) | #10B981 |
| Success | #15803D on #F0FDF4 |
| Danger | #B91C1C on #FEF2F2 |
| Warning | #B45309 on #FFFBEB |

## Rules
- Brand is deep emerald + ivory. Brass accent only for badges, dividers, stat numbers. Bright emerald highlight only on ink backgrounds. Success green (#15803D) is for meaning only. Green, red and amber carry meaning only (correct, wrong or low time, flagged), never decoration.
- Meet WCAG AA contrast (4.5:1 body, 3:1 large text and UI). Visible focus on every interactive element. Touch targets at least 44px below the `md` breakpoint; dense 36px controls are allowed from `md` up (pointer devices).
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
Inter or system sans. Bangla text uses Hind Siliguri. Base 14px (`text-sm` body in app screens), line height 1.5. Heading scale: page title 24px semibold, section 18px semibold, card title 16px semibold. Light mode only.

## Components
shadcn/ui, installed into `shared/ui` (Button, Input, Select, Textarea, Form with react-hook-form + Zod, Table, Dialog, AlertDialog for deletes, DropdownMenu, Tabs, Badge, Card, Sheet, Sidebar, Breadcrumb, Skeleton, Sonner toasts, Pagination, Checkbox, Radio group). shadcn CSS variables (`--primary`, `--border`, ...) map to the palette tokens in `app/globals.css`, the only place colors are defined.

Shared composites in `shared/ui`: PageHeader (title, description, action), DataTable (TanStack Table), EmptyState, ConfirmDialog, StatCard, FormSection.

## Admin page pattern
Every resource has a list page and separate pages `/new` and `/[id]/edit`. No inline or modal create/edit forms. Delete uses a confirm dialog.
- List: DataTable with search, filters, sortable columns, column visibility, server-side pagination (URL search params), row actions (Edit, Delete), bulk select with bulk delete, empty and loading states.
- Forms: field errors under fields, submit disabled while saving, toast on success or failure.
- Shell: collapsible white sidebar (Overview, Catalog, Exams, Users, Content), top bar with breadcrumb and user menu, Sheet menu on mobile.

## Student area pattern (7b)
- Shell: `DashboardLayout` with a "Study" group (Overview, My attempts). The exam route does not use it; it uses `ExamLayout` (no sidebar, so nothing distracts during the exam).
- Overview: StatCards, exam cards (ExamCard), recent attempts and weak topics. Full history is a DataTable at `/dashboard/attempts`.
- Result: PageHeader with a back link, four StatCards (score, correct, wrong, skipped), accuracy tables, then one review Card per question. Verdicts are Badges with a text label; the right answer is also labeled in text, never color alone.
- Exam: sticky header with title, save status and timer; the palette is a side panel from `lg` and a Sheet below it (opened by the "Question palette" button, which also holds Submit). Submit and leave prompts are ConfirmDialogs.

## Public site pattern (7c)
- Shell: `PublicLayout` (promo bar, sticky `SiteHeader` with a Sheet menu below `lg`, footer) from `app/(public)/layout.tsx`. Content pages sit in `app/(public)/(pages)` inside a standard `Container`; the home page opts out for full-width sections.
- Pages: `PageHeader`, then Cards, `Prose`, `BulletList`, `EmptyState`. Loading uses `Skeleton`. Log in and sign up use `AuthLayout`.
- Links styled as buttons: `<Button asChild><Link/></Button>`. No bare styled anchors.
- SEO: every page sets `pageMetadata({ title, description, path })` (canonical, Open Graph, Twitter). `app/sitemap.ts` lists the public paths; `app/robots.ts` blocks `/admin`, `/dashboard`, `/exam`, `/results`, `/api`. No Open Graph image yet.
- Check at 360px: no horizontal scroll (E2E covers every public page).

## COMPONENT RULES
Index of every global and feature component: `docs/components.md`. Update it whenever one is added or moved.

### Three levels
1. **Global** (`shared/ui/`): base UI used anywhere. shadcn primitives and our wrappers (Button, Input, Select, DataTable, PageHeader, EmptyState, ConfirmDialog, StatCard, FormField, Badge, Card, Section, Container, layouts). They hold all styling decisions. Nothing else defines its own look.
2. **Feature** (`modules/<name>/ui/`): built only from global components, specific to one module (QuestionForm, OptionsEditor, ExamCard, QuestionPalette, ResultSummary). Exported through the module's `index.ts`.
3. **Page-local** (`_components/` next to the route in `app/`): used by one page only. If a second page needs it, move it up a level.

### Rules
- Before writing UI, search `shared/ui` and the module's `ui` folder and reuse. Create a new component only if nothing fits, and justify it in one line in the step summary.
- Choose the level on creation: used in 2+ modules = global; 2+ pages of one module = feature; else page-local.
- No raw HTML elements or hard-coded styles for what a global component covers (buttons, inputs, tables, cards, badges, headings, dialogs).
- No hard-coded colors, font sizes, spacing or radii. Theme tokens and the Tailwind scale only. Change the look in the tokens or the global component, never per page.
- Variants and props over copies: extend the global component instead of duplicating it.
- Every global component has a props type, sensible defaults, accessible labels and states (loading, error, empty, disabled) where they apply.
- Page layouts come from shared layouts (PublicLayout, DashboardLayout, AuthLayout, ExamLayout). Pages only fill content.
- `/dev/components` shows every global component and its variants. It is not linked and returns 404 in production.
- ui-reviewer fails a review for any duplicated component, hard-coded style, or raw element where a global one exists.
