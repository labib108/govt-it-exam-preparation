---
paths:
  - "modules/**"
  - "app/**"
  - "middleware.ts"
---

# Security rules

- Every server action, query and API route checks login, role and plan first, even if the page is hidden.
- Read role and plan from `profiles`, never from client input, cookies, headers or editable user metadata.
- Validate all input with Zod at the boundary.
- Never select or return `options.is_correct` for a running attempt. Use a server query or view that omits it.
- Before any answer write: attempt belongs to current user, `status = 'running'`, `now() <= ends_at`, question is in `attempt_questions`, option belongs to the question.
- Set `ends_at` on the server only. Auto-submit expired running attempts when opened or listed.
- Marking and score run server-side only. Client never sends score or correctness.
- Service-role client is server-only. Never import it in client components. Never use `NEXT_PUBLIC_` for secrets. Never log keys.
- Modules never read another module's tables; go through its `index.ts`.
- Every security item needs a test. Full checklist: `docs/security.md`.
