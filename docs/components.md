# Components index
Levels and rules: `docs/ui.md` (COMPONENT RULES). Update this file whenever a component is added, moved or removed. Visual check: `/dev/components` (dev only, 404 in production).

## Global (`shared/ui/`)
shadcn primitives (themed through tokens in `app/globals.css`): Alert dialog (`alert-dialog`), Badge, Breadcrumb, Button, Card, Checkbox, Collapsible, Dialog, Dropdown menu, Form (react-hook-form), Input, Label, Native select, Pagination, Radio group, Select, Separator, Sheet, Sidebar, Skeleton, Sonner toaster, Table, Tabs, Textarea, Tooltip.

Our wrappers:
- `button.tsx`: Button plus `buttonClass()` for links styled as buttons. Variants: default/primary, secondary (white, bordered), outline, ghost, destructive, link.
- `badge.tsx`: adds meaning variants success, danger, warning, info.
- `alert.tsx`: inline message, tone danger/success/warning.
- `page-header.tsx`: PageHeader (title, description, action).
- `section.tsx`: Section (title, description, action, content).
- `container.tsx`: Container (centered, width narrow/default/wide).
- `empty-state.tsx`: EmptyState (title, description, action).
- `stat-card.tsx`: StatCard (label, value, hint).
- `form-section.tsx`: FormSection (card with title for a group of fields).
- `fields.tsx`: TextField, TextareaField, SelectField, CheckField (label, control, description, error message bound to react-hook-form).
- `resource-form.tsx`: ResourceForm (RHF + Zod form shell: server action, field errors, disabled while saving, toast, Save & add another).
- `confirm-dialog.tsx`: ConfirmDialog (destructive confirmation).
- `data-table.tsx`: DataTable (TanStack, server-driven: search, filters, sort, column visibility, pagination, row actions, bulk delete) and TableSkeleton.
- `flash-toast.tsx`: FlashToast (success toast after a redirect with `?saved=1`).
- `layouts/dashboard-layout.tsx`: DashboardLayout (collapsible grouped sidebar, breadcrumb top bar, user menu, mobile Sheet). Used by admin; 7b reuses it for students.
- `action-form.tsx`, `submit-button.tsx`, `auth-form.tsx`: simple server-action forms for login, sign up and small actions.

Adapters to remove in 7b and 7c (no styling of their own): `legacy-card.tsx`, `legacy-fields.tsx`.

`buttonClass()` is a legacy helper for public and user links; remove it after 7c (use Button `asChild`). `primary` is an alias of `default`.

Planned layouts: PublicLayout and AuthLayout (7c), ExamLayout (7b).

## Feature
- Module queries that feed admin lists (`pageSubjects`, `pageTopics`, `pageTemplates`, `pageNotices`, `pageImports`, identity `pageUsers`) keep routes thin.
- `modules/catalog/ui/: QuestionForm, OptionsEditor, QuestionPreview, SubjectForm, TopicForm, TemplateForm, NoticeForm.
- `modules/exam/ui/`: ExamScreen, SampleMockForm, StartButton.
- `modules/scoring/ui/`: DashboardView, ResultView.

## Page-local (`_components/`)
- `app/(admin)/admin/{subjects,topics,questions,templates,notices,users,imports}/_components/*-table.tsx`: column definitions and filters for each list.
- `app/(admin)/admin/imports/new/_components/import-form.tsx`: CSV upload, preview and confirm.
- `app/(admin)/admin/_components/recent-imports.tsx`: overview table.
- `app/dev/components/_components/demos.tsx`: client demos for the component page.
