export { getIdentity } from "./queries/get-identity";
export { requireUser, requireAdmin, assertPlan } from "./guards";
export { signUp, logIn, logOut, type AuthState } from "./actions/auth";
export { updateName, changePassword, type ProfileState } from "./actions/profile";
export { getOwnEmail } from "./queries/own-email";
export { AccountSummary } from "./ui/account-summary";
export { ProfileForm } from "./ui/profile-form";
export { PasswordForm } from "./ui/password-form";
export { decideAccess, homeFor, type AccessDecision } from "./domain/access";
export {
  canStartTemplate,
  isAdmin,
  isPlan,
  isRole,
  type Identity,
  type Plan,
  type Role,
} from "./domain/permissions";
export { listUsers, type UserRow } from "./queries/list-users";
export { countStudents } from "./queries/count-students";
export { getUserNames } from "./queries/user-names";
export { pageUsers, getUserRow, USER_LIST } from "./queries/page-users";
export { getUserAuthInfo } from "./queries/user-email";
