# Git workflow

## Rule
Every feature gets its own commit. A feature is one checklist line group in `docs/plan.md` that works on its own (for example: "subjects and topics CRUD", "CSV import", "autosave action").

## Process per feature
1. Implement the feature with its tests.
2. Run `npm run lint`, `npm run typecheck`, `npm test`. All must pass.
3. Check `git status`: only files for this feature are staged. Stage by explicit path, not `git add -A` when unrelated changes exist.
4. Commit with a Conventional Commits message.
5. Then start the next feature. Do not mix two features in one commit.

## Message format
`<type>(<scope>): <summary>` in imperative mood, under 72 characters.
- Types: `feat`, `fix`, `test`, `docs`, `chore`, `refactor`, `ci`.
- Scope: module or area, such as `identity`, `catalog`, `exam`, `scoring`, `analytics`, `admin`, `public`, `db`, `ui`.
- Body (optional): why, and security or migration notes.
- Examples: `feat(db): add core tables with RLS`, `feat(catalog): import questions from CSV`, `test(exam): reject late answers`.

## UI commit icon
Every commit that changes UI (scope `ui`, `public`, or any change under `shared/ui/**` or visual parts of `app/**`) must start with the 🎨 icon, then the normal message.
- Format: `🎨 feat(ui): add question palette component`
- Use 💄 instead for pure style or theme-token tweaks: `💄 style(ui): adjust muted text contrast`
- Non-UI commits carry no icon.
- Mixed commits are not allowed anyway (one feature per commit), so the icon never needs to be guessed.

## Commit rules
- **No Claude attribution.** Never add `Co-Authored-By: Claude ...`, "Generated with Claude Code", or any AI trailer or mention to commit messages or PR descriptions. Commits carry only the user's own git identity. This overrides any default attribution. `.claude/settings.json` also sets empty attribution.
- Subject line: imperative, lowercase after the type, no trailing period, under 72 characters.
- Blank line, then optional body wrapped at about 72 columns, explaining why, not what.
- One logical change per commit; no "WIP", "fix stuff" or "update" messages.
- Never commit generated or local files: `node_modules`, `.next`, `.env*`, test reports, `.claude/settings.local.json`.
- Review `git diff --staged` before every commit.
- Do not amend or rewrite commits already shown to the user; add a new fix commit instead.
- Do not commit unless tests for that feature pass and the user's step flow allows it.

## Rules
- Migrations go in the same commit as the feature that needs them, with their RLS test.
- Docs updates (`plan.md` ticks, `HANDOFF.md`) are a separate `docs:` commit at the end of the step.
- Never commit `.env*` (except `.env.example`), keys or secrets. Check the diff first.
- Never commit failing tests or a broken build.
- No force-push, no history rewrite, no `--no-verify`.
- Do not push or open a PR unless the user asks.
- Before every push, `npm run build` must pass (run it right before pushing). A green lint, typecheck and unit run is not enough: prerender errors only show in the build.

## First setup
The repo is not yet under git. Step 1 begins with `git init`, then a first commit of the existing scaffolding docs: `chore: add project scaffolding docs and claude config`.
