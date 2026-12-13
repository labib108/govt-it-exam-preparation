---
paths:
  - "modules/**"
  - "app/**"
---

# Security rules

- Authenticate and authorize inside every server action and route handler. Read role and plan from the database, never from client input, cookies or headers.
- Validate all input with Zod at the boundary.
- Never select or return `is_correct` for a running attempt.
- Check `attempts.user_id = current user` and `status = 'in_progress'` and `now() <= ends_at` before any answer write.
- Marking runs server-side only. Client never supplies score or correctness.
- Service role client is server-only. Never import it in a client component. Never prefix secrets with `NEXT_PUBLIC_`.
- Do not log answers keys, tokens or service keys.
- Full checklist: `docs/security.md`.
