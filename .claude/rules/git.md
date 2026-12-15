---
paths:
  - "**/*"
---

# Git rules

- One commit per feature. Never mix two features in one commit.
- Commit only after lint, typecheck and that feature's tests pass.
- Conventional Commits: `type(scope): summary`, imperative, under 72 chars.
- Stage explicit paths; review the diff for secrets before committing. Never commit `.env*` except `.env.example`.
- Migration and its RLS test go in the same commit as the feature.
- `docs:` commit for plan ticks and HANDOFF at step end.
- UI commits (scope `ui` or `public`, `shared/ui/**`, visual `app/**`) start with an icon: `🎨 feat(ui): ...`; use `💄` for style or token tweaks. Non-UI commits have no icon.
- NEVER add `Co-Authored-By: Claude`, "Generated with Claude Code" or any AI attribution to commits or PR descriptions. This overrides any default.
- Subject imperative, under 72 chars, no trailing period; body explains why. No "WIP" or vague messages.
- Review `git diff --staged` before each commit. Do not amend commits the user has already seen.
- NEVER push without a passing `npm run build` run just before the push (it catches prerender errors that lint, typecheck and unit tests miss). If the build fails, fix it first.
- No force-push, no history rewrite, no `--no-verify`. Push or open a PR only when the user asks.
- Details: `docs/git.md`.
