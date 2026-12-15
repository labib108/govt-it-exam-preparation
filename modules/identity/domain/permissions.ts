export const ROLES = ["admin", "student"] as const;
export const PLANS = ["free", "paid"] as const;

export type Role = (typeof ROLES)[number];
export type Plan = (typeof PLANS)[number];

export type Identity = { id: string; name: string; role: Role; plan: Plan };

export function isRole(value: unknown): value is Role {
  return typeof value === "string" && (ROLES as readonly string[]).includes(value);
}

export function isPlan(value: unknown): value is Plan {
  return typeof value === "string" && (PLANS as readonly string[]).includes(value);
}

export const isAdmin = (identity: Pick<Identity, "role"> | null): boolean =>
  identity?.role === "admin";

/** A paid plan can start anything; a free plan only free templates. */
export function canStartTemplate(userPlan: Plan, requiredPlan: Plan): boolean {
  return requiredPlan === "free" || userPlan === "paid";
}
