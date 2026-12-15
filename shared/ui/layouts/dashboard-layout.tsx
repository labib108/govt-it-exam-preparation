"use client";

import {
  BookOpen,
  Bell,
  CreditCard,
  FileUp,
  Globe,
  Files,
  FolderTree,
  History,
  LayoutDashboard,
  ListChecks,
  ChevronRight,
  ClipboardList,
  Gift,
  GraduationCap,
  LogOut,
  Package,
  Settings,
  TrendingUp,
  Users,
  UserRound,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Fragment, Suspense } from "react";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "../breadcrumb";
import { Button } from "../button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "../collapsible";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "../dropdown-menu";
import { FlashToast } from "../flash-toast";
import { Separator } from "../separator";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarProvider,
  SidebarRail,
  SidebarTrigger,
} from "../sidebar";

const ICONS = {
  overview: LayoutDashboard,
  subjects: BookOpen,
  topics: FolderTree,
  questions: ListChecks,
  templates: Files,
  imports: FileUp,
  users: Users,
  notices: Bell,
  subscription: CreditCard,
  account: UserRound,
  attempts: History,
  performance: TrendingUp,
  referral: Gift,
  settings: Settings,
  exams: ClipboardList,
  packages: Package,
  learn: GraduationCap,
} satisfies Record<string, LucideIcon>;

export type NavIcon = keyof typeof ICONS;
export type MenuLink = { href: string; label: string; icon: NavIcon };
export type NavItem = {
  /** Link target. For an item with `children` it is only the base path used to mark it active. */
  href: string;
  label: string;
  icon: NavIcon;
  /** Sub-links. The item then expands and collapses instead of navigating. */
  children?: { href: string; label: string }[];
};
export type NavGroup = { label: string; items: NavItem[] };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function crumbs(pathname: string, root: string, rootLabel: string) {
  const inside = pathname === root || pathname.startsWith(`${root}/`);
  // A page outside the root (e.g. /results/<id> under the student area) trails from the root label.
  const parts = pathname.split("/").filter(Boolean).slice(inside ? 1 : 0);
  const out = [{ href: root, label: rootLabel }];
  let href = inside ? root : "";
  for (const part of parts) {
    href += `/${part}`;
    const label = UUID.test(part) ? "Details" : part.charAt(0).toUpperCase() + part.slice(1).replace(/-/g, " ");
    out.push({ href, label });
  }
  return out;
}

/** Shell for signed-in areas: collapsible grouped sidebar, top bar with breadcrumb and user menu, Sheet menu on mobile. */
export function DashboardLayout({
  title,
  root,
  groups,
  userLabel,
  userRole,
  menuLinks = [],
  logoutAction,
  children,
}: {
  title: string;
  /** Base path of the area, e.g. "/admin". Used for the breadcrumb and the first nav item. */
  root: string;
  groups: NavGroup[];
  userLabel: string;
  /** Small text under the name, e.g. "Administrator". */
  userRole: string;
  /** Extra links in the user menu, above Log out. */
  menuLinks?: MenuLink[];
  logoutAction: () => void | Promise<void>;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const trail = crumbs(pathname, root, title);
  const isActive = (href: string) => (href === root ? pathname === root : pathname === href || pathname.startsWith(`${href}/`));

  return (
    <SidebarProvider>
      <Sidebar collapsible="icon">
        <SidebarHeader>
          <p className="px-2 py-1 text-base font-semibold text-sidebar-foreground group-data-[collapsible=icon]:hidden">{title}</p>
        </SidebarHeader>
        <SidebarContent>
          <nav aria-label={title} className="contents">
          {groups.map((group) => (
            <SidebarGroup key={group.label}>
              <SidebarGroupLabel>{group.label}</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {group.items.map((item) => {
                    const Icon = ICONS[item.icon];
                    if (item.children) {
                      return (
                        <Collapsible key={item.href} asChild defaultOpen={isActive(item.href)} className="group/collapsible">
                          <SidebarMenuItem>
                            <CollapsibleTrigger asChild>
                              <SidebarMenuButton tooltip={item.label} isActive={isActive(item.href)}>
                                <Icon />
                                <span>{item.label}</span>
                                <ChevronRight className="ml-auto transition-transform group-data-[state=open]/collapsible:rotate-90" aria-hidden />
                              </SidebarMenuButton>
                            </CollapsibleTrigger>
                            <CollapsibleContent>
                              <SidebarMenuSub>
                                {item.children.map((child) => (
                                  <SidebarMenuSubItem key={child.href}>
                                    <SidebarMenuSubButton asChild isActive={isActive(child.href)}>
                                      <Link href={child.href} aria-current={isActive(child.href) ? "page" : undefined}>
                                        <span>{child.label}</span>
                                      </Link>
                                    </SidebarMenuSubButton>
                                  </SidebarMenuSubItem>
                                ))}
                              </SidebarMenuSub>
                            </CollapsibleContent>
                          </SidebarMenuItem>
                        </Collapsible>
                      );
                    }
                    return (
                      <SidebarMenuItem key={item.href}>
                        <SidebarMenuButton asChild isActive={isActive(item.href)} tooltip={item.label}>
                          <Link href={item.href} aria-current={isActive(item.href) ? "page" : undefined}>
                            <Icon />
                            <span>{item.label}</span>
                          </Link>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    );
                  })}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          ))}
          </nav>
        </SidebarContent>
        <SidebarFooter>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton asChild tooltip="View site">
                <Link href="/">
                  <Globe />
                  <span>View site</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <form action={logoutAction}>
                <SidebarMenuButton type="submit" tooltip="Log out">
                  <LogOut />
                  <span>Log out</span>
                </SidebarMenuButton>
              </form>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
        <SidebarRail />
      </Sidebar>
      <SidebarInset>
        <header className="sticky top-0 z-10 flex h-14 items-center gap-2 border-b border-border bg-background px-4">
          <SidebarTrigger aria-label="Toggle menu" />
          <Separator orientation="vertical" className="mx-1 h-5" />
          <Breadcrumb className="min-w-0 flex-1">
            <BreadcrumbList className="flex-nowrap">
              {trail.map((c, i) => (
                <Fragment key={c.href}>
                  {i > 0 && <BreadcrumbSeparator className="hidden sm:block" />}
                  <BreadcrumbItem className={i < trail.length - 1 ? "hidden sm:inline-flex" : undefined}>
                    {i === trail.length - 1 ? (
                      <BreadcrumbPage className="truncate">{c.label}</BreadcrumbPage>
                    ) : (
                      <BreadcrumbLink asChild>
                        <Link href={c.href}>{c.label}</Link>
                      </BreadcrumbLink>
                    )}
                  </BreadcrumbItem>
                </Fragment>
              ))}
            </BreadcrumbList>
          </Breadcrumb>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="secondary" aria-label="User menu">
                <UserRound />
                <span className="hidden text-left leading-tight sm:flex sm:flex-col">
                  <span>{userLabel}</span>
                  <span className="text-xs font-normal text-muted-foreground">{userRole}</span>
                </span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>
                {userLabel} · {userRole}
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              {menuLinks.map((m) => {
                const Icon = ICONS[m.icon];
                return (
                  <DropdownMenuItem key={m.href} asChild>
                    <Link href={m.href}>
                      <Icon aria-hidden /> {m.label}
                    </Link>
                  </DropdownMenuItem>
                );
              })}
              <DropdownMenuItem asChild>
                <Link href="/">
                  <Globe aria-hidden /> View site
                </Link>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              {/* preventDefault keeps the menu mounted so the form submits */}
              <DropdownMenuItem asChild onSelect={(e) => e.preventDefault()}>
                <form action={logoutAction}>
                  <Button type="submit" variant="ghost" className="w-full justify-start">
                    <LogOut /> Log out
                  </Button>
                </form>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </header>
        <main id="main" className="flex-1 p-4 text-sm md:p-6">
          <Suspense>
            <FlashToast />
          </Suspense>
          {children}
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
