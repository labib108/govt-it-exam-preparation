import { getIdentity, homeFor, logOut } from "@/modules/identity";
import { AccountMenu, LoginButton } from "@/shared/ui/layouts/site-header";

/** Reads the session on the server: avatar menu when signed in, Log in button otherwise. */
export async function HeaderAccount() {
  const identity = await getIdentity();
  if (!identity) return <LoginButton />;
  return (
    <AccountMenu
      account={{
        href: homeFor(identity.role),
        name: identity.name.trim() || (identity.role === "admin" ? "Administrator" : "Student"),
        label: identity.role === "admin" ? "Administrator" : "Student",
        logoutAction: logOut,
      }}
    />
  );
}
