"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { GraduationCap, LayoutDashboard, LogOut, Menu, UserRound } from "lucide-react";
import { Button } from "@/shared/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/shared/ui/dropdown-menu";
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from "@/shared/ui/sheet";
import { cn } from "@/shared/utils/cn";

export type SiteNavItem = { href: string; label: string };
/** Signed-in user shown in the header: home link, role label, server action for log out. */
export type SiteAccount = { href: string; name: string; label: string; logoutAction: () => void | Promise<void> };

function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}

/** Nav item. Extra props go to the link, so SheetClose asChild can close the menu on click. */
function NavLink({ active, className, children, ...link }: React.ComponentProps<typeof Link> & { active: boolean }) {
  return (
    <Button
      asChild
      variant="ghost"
      className={cn("justify-start", active && "bg-primary-light text-primary hover:bg-primary-light hover:text-primary", className)}
    >
      <Link aria-current={active ? "page" : undefined} {...link}>
        {children}
      </Link>
    </Button>
  );
}

function Logo({ name }: { name: string }) {
  return (
    <Link href="/" className="inline-flex min-h-11 items-center gap-2.5 rounded-md">
      <span className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
        <GraduationCap className="size-5" aria-hidden />
      </span>
      <span className="text-base font-semibold tracking-tight text-foreground">{name}</span>
    </Link>
  );
}

export function LoginButton() {
  return (
    <Button asChild>
      <Link href="/login">Log in</Link>
    </Button>
  );
}

/** Avatar dropdown for a signed-in user. */
export function AccountMenu({ account }: { account: SiteAccount }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="secondary" size="icon" aria-label="Account menu" className="rounded-full">
          <UserRound aria-hidden />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-44">
        <DropdownMenuLabel className="flex flex-col">
          <span>Hi, {account.name}</span>
          <span className="text-xs font-normal text-muted-foreground">{account.label}</span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link href={account.href}>
            <LayoutDashboard aria-hidden /> Dashboard
          </Link>
        </DropdownMenuItem>
        {/* preventDefault keeps the menu open so the form is not unmounted before it submits */}
        <DropdownMenuItem asChild onSelect={(e) => e.preventDefault()}>
          <form action={account.logoutAction}>
            <Button type="submit" variant="ghost" className="w-full justify-start">
              <LogOut aria-hidden /> Log out
            </Button>
          </form>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/** Public site header: logo left, nav centered, login right. Menu sheet below lg. */
export function SiteHeader({
  name,
  nav,
  actions,
}: {
  name: string;
  nav: readonly SiteNavItem[];
  /** Right-side slot (Log in button or account menu). Pass a server component to keep the header static. */
  actions?: React.ReactNode;
}) {
  const pathname = usePathname();
  return (
    <header className="sticky top-0 z-30 border-b border-border bg-background">
      <div className="mx-auto grid h-16 w-full max-w-7xl grid-cols-[1fr_auto] items-center gap-4 px-4 sm:px-6 lg:grid-cols-[1fr_auto_1fr]">
        <div className="justify-self-start">
          <Logo name={name} />
        </div>

        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {nav.map((n) => {
              const active = isActive(pathname, n.href);
              return (
                <li key={n.href}>
                  <NavLink href={n.href} active={active}>
                    {n.label}
                  </NavLink>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="flex items-center gap-2 justify-self-end">
          {actions ?? <LoginButton />}
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="secondary" size="icon" aria-label="Open menu" className="lg:hidden">
                <Menu aria-hidden />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-72 gap-0 p-0">
              <SheetTitle className="border-b border-border px-4 py-4 text-base font-semibold">{name}</SheetTitle>
              <nav aria-label="Mobile" className="p-2">
                <ul className="flex flex-col">
                  {nav.map((n) => {
                    const active = isActive(pathname, n.href);
                    return (
                      <li key={n.href}>
                        <SheetClose asChild>
                          <NavLink href={n.href} active={active} className="w-full">
                            {n.label}
                          </NavLink>
                        </SheetClose>
                      </li>
                    );
                  })}
                </ul>
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
