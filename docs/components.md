# Components index
Levels and rules: `docs/ui.md` (COMPONENT RULES). Update this file whenever a component is added, moved or removed. Visual check: `/dev/components` (dev only, 404 in production).

## Global (`shared/ui/`)
shadcn primitives (themed through tokens in `app/globals.css`): Alert dialog (`alert-dialog`), Badge, Breadcrumb, Button, Card, Checkbox, Collapsible, Dialog, Dropdown menu, Form (react-hook-form), Input, Label, Native select, Pagination, Radio group, Select, Separator, Sheet, Sidebar, Skeleton, Sonner toaster, Table, Tabs, Textarea, Tooltip.

Our wrappers:
- `button.tsx`: Button. Links styled as buttons use `<Button asChild><Link/></Button>`. Variants: default/primary (alias), secondary (white, bordered), outline, ghost, destructive, link.
- `badge.tsx`: adds meaning variants success, danger, warning, info.
- `alert.tsx`: inline message, tone danger/success/warning.
- `page-header.tsx`: PageHeader (title, description, action; `size="hero"` for the home title).
- `card.tsx` (shadcn): CardTitle takes `as="h1"|"h2"|"h3"` when it names a section.
- `section.tsx`: Section (title, description, action, content; `size="lg"` for page-level headings, `id` for aria-labelledby).
- `container.tsx`: Container (centered, width narrow/default/wide).
- `empty-state.tsx`: EmptyState (title, description, action).
- `stat-card.tsx`: StatCard (label, value, hint, tone: success/danger for correct/wrong, brand = display font + primary color for public marketing numbers, testId).
- `progress.tsx`: Progress (0-100 meter with an accessible label; always shown beside a text value).
- `form-section.tsx`: FormSection (card with title for a group of fields).
- `fields.tsx`: TextField, TextareaField, SelectField, CheckField (label, control, description, error message bound to react-hook-form).
- `resource-form.tsx`: ResourceForm (RHF + Zod form shell: server action, field errors, disabled while saving, toast, Save & add another).
- `confirm-dialog.tsx`: ConfirmDialog (confirmation; `tone` danger or default, custom cancel and confirm labels, optional `children` body). Also used for the exam submit and leave prompts.
- `data-table.tsx`: DataTable (TanStack, server-driven: search, filters, sort, refresh button, column visibility, pagination, row actions incl. extra `rowActions` such as Publish, bulk delete) and TableSkeleton.
- `audit-columns.tsx`: auditColumns() adds Created at, Updated at and Created by columns to every admin table; AuditFields type.
- `combobox.tsx`: Combobox, a select with a search box for long lists (type to filter, arrows and Enter to pick, shows at most 100 rows). Used through `SearchableSelectField` in `fields.tsx`, e.g. subject and topic pickers.
- `flash-toast.tsx`: FlashToast (success toast after a redirect with `?saved=1`).
- `layouts/dashboard-layout.tsx`: DashboardLayout (collapsible grouped sidebar, breadcrumb top bar, user menu, mobile Sheet). Used by admin and by the student area (`app/(user)/(portal)`).
- `layouts/exam-layout.tsx`: ExamLayout (sticky header with title, save status and timer; question area; side panel that becomes a Sheet below `lg`).
- `icon-tile.tsx`: IconTile (tinted square for an icon or step number).
- `field.tsx`: Field (label plus input for plain, non-RHF forms such as log in).
- `link-list.tsx`: LinkList (card of divided link rows with a title and hint; notices).
- `prose.tsx`: Prose (readable running text; `plain` keeps line breaks and shows text as written, used for notice bodies).
- `bullet-list.tsx`: BulletList (bulleted `<ul>` with standard spacing; `size` sm or md).
- `layouts/public-layout.tsx`: PublicLayout (promo bar, sticky SiteHeader, main, footer). Used by `app/(public)/layout.tsx`.
- `coming-soon.tsx`: ComingSoon (placeholder page body for unbuilt features).
- `layouts/site-header.tsx`: SiteHeader (logo, centered nav with active state, Log in button or, when signed in, an avatar menu with Dashboard and Log out, Sheet menu below `lg`). Used by PublicLayout.
- `layouts/auth-layout.tsx`: AuthLayout (centered card with title, description and a footer link). Used by log in and sign up.
- `action-form.tsx`, `submit-button.tsx`, `auth-form.tsx`: simple server-action forms for login, sign up and small actions.

`primary` is an alias of `default` on Button. The legacy adapters and `buttonClass()` are removed.

## Feature
- Module queries that feed admin lists (`pageSubjects`, `pageTopics`, `pageTemplates`, `pageNotices`, `pageImports`, identity `pageUsers`, scoring `pageAttempts`) keep routes thin.
- `modules/catalog/ui/`: QuestionForm, OptionsEditor, QuestionPreview, SubjectForm, TopicForm, TemplateForm, TemplateTypePicker, TemplateSummary, TopicCountsEditor, NoticeForm.
- `modules/exam/ui/`: ExamScreen, ExamCard (one published exam with its start button), AnswerOptions, QuestionPalette, SampleMockForm, StartButton (asks with the rules popup first), ExamRules + `startConfirm` (the popup), TopicPicker (topics by subject, search), TopicExamList (topic-wise student page), ExamList (generic list by kind), ExamGrid (search + exam cards).
- `modules/identity/ui/`: AccountSummary (avatar, name, email, role), ProfileForm (own name, read-only email), PasswordForm (own password, needs the current one). Used by `/admin/settings`.
- `modules/scoring/ui/`: DashboardOverview (StatCards), ChartsSection (GrowthChart, DailyAttemptsChart with daily/weekly/monthly select, BreakdownChart by topic and subject), RecentAttempts, WeakTopics, AccuracyTable, AttemptStatusBadge, ResultView (score StatCards, accuracy tables, review cards with verdict badges).

## Config
- `shared/config/seo.ts`: `pageMetadata({ title, description, path })` gives every public page its title, canonical link, Open Graph and Twitter tags.

## Page-local (`_components/`)
- `app/(admin)/admin/{subjects,topics,questions,templates,notices,users,imports}/_components/*-table.tsx`: column definitions and filters for each list.
- `app/(admin)/admin/imports/new/_components/import-form.tsx`: CSV upload, preview and confirm.
- `app/(admin)/admin/_components/recent-imports.tsx`: overview table.
- `app/(user)/(portal)/dashboard/attempts/_components/attempts-table.tsx`: column definitions for the student's attempts list.
- `app/(public)/_components/home-sections.tsx`: Hero, Stats, Features, Steps, FinalCta for the home page.
- `app/dev/components/public-layout/page.tsx` shows PublicLayout, SiteHeader, AuthLayout and AuthForm (dev only, 404 in production).
- `app/(public)/(pages)/_components/coming-soon.tsx`: ComingSoon placeholder shared by Courses, CSE Job Preparation, Question Bank and Circular.
- `app/dev/components/exam-layout/page.tsx` shows ExamLayout with stub content (dev only, 404 in production).
- `app/dev/components/_components/demos.tsx`: client demos for the component page.
