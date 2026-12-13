import "server-only";
import { redirect } from "next/navigation";
import { getIdentity } from "./queries/get-identity";
import { canStartTemplate, type Identity, type Plan } from "./domain/permissions";

/** Layer 2 of 3: every server action and query calls one of these first. */
export async function requireUser(): Promise<Identity> {
  const identity = await getIdentity();
  if (!identity) redirect("/login");
  return identity;
}

export async function requireAdmin(): Promise<Identity> {
  const identity = await requireUser();
  if (identity.role !== "admin") redirect("/dashboard");
  return identity;
}

/** Throws unless the user's plan may use something that needs `requiredPlan`. */
export function assertPlan(identity: Identity, requiredPlan: Plan): void {
  if (!canStartTemplate(identity.plan, requiredPlan)) {
    throw new Error("Your plan does not include this exam.");
  }
}
