"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { ChevronDown, LayoutDashboard, LogOut, Menu, User, X } from "lucide-react";
import Logo from "./Logo";
import NotificationsBell from "./Notifications";
import ThemeToggle from "./ThemeToggle";
import { Button } from "@/components/ui/button";
import { signOut, useSession } from "@/lib/auth-client";
import { cn, dashboardPathForRole, prettyStatus, profilePathForRole } from "@/lib/utils";

const LINKS = [
  ["Home", "/"],
  ["About Us", "/about"],
  ["Services", "/services"],
  ["Categories", "/waste-categories"],
];

export default function Navbar() {
  const { data: session, isPending } = useSession();
  const user = session?.user;
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => { setMobileOpen(false); setMenuOpen(false); }, [pathname]);

  useEffect(() => {
    const onClick = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const logout = async () => {
    await signOut();
    toast.success("Logged out. See you soon!");
    router.push("/");
    router.refresh();
  };

  const initial = (user?.name || user?.email || "U").trim().charAt(0).toUpperCase();

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
        <Logo />
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Main">
          {LINKS.map(([label, href]) => (
            <Link
              key={href}
              href={href}
              className={cn(
                "rounded-full px-4 py-2 text-sm font-bold transition-colors hover:bg-muted",
                pathname === href && "bg-muted text-primary"
              )}
            >
              {label}
            </Link>
          ))}
          {user ? (
            <Link
              href={dashboardPathForRole(user.role)}
              className="rounded-full px-4 py-2 text-sm font-bold transition-colors hover:bg-muted"
            >
              Dashboard
            </Link>
          ) : null}
        </nav>

        <div className="flex items-center gap-1.5">
          <ThemeToggle />
          {isPending ? (
            <span className="hidden h-10 w-24 animate-pulse rounded-full bg-muted sm:block" />
          ) : user ? (
            <>
              <NotificationsBell />
              <div className="relative" ref={menuRef}>
                <button
                  type="button"
                  onClick={() => setMenuOpen((v) => !v)}
                  className="flex items-center gap-2 rounded-full border border-border bg-card py-1 pl-1 pr-2.5 hover:bg-muted"
                  aria-label="Profile menu"
                >
                  {user.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={user.image} alt="" className="h-8 w-8 rounded-full object-cover" />
                  ) : (
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-600 font-bold text-white">
                      {initial}
                    </span>
                  )}
                  <span className="hidden max-w-28 truncate text-sm font-bold sm:block">{user.name || "Account"}</span>
                  <ChevronDown className="h-4 w-4 text-muted-foreground" />
                </button>
                {menuOpen ? (
                  <div className="absolute right-0 top-full z-50 mt-2 w-60 overflow-hidden rounded-2xl border border-border bg-card shadow-xl">
                    <div className="border-b border-border px-4 py-3">
                      <p className="truncate font-bold">{user.name || "EcoCollect user"}</p>
                      <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                      <p className="mt-1 text-xs font-bold text-primary">{prettyStatus(user.role || "customer")}</p>
                    </div>
                    <Link href={dashboardPathForRole(user.role)} className="flex items-center gap-2 px-4 py-2.5 text-sm font-semibold hover:bg-muted">
                      <LayoutDashboard className="h-4 w-4" /> Dashboard
                    </Link>
                    <Link href={profilePathForRole(user.role)} className="flex items-center gap-2 px-4 py-2.5 text-sm font-semibold hover:bg-muted">
                      <User className="h-4 w-4" /> Profile
                    </Link>
                    <button type="button" onClick={logout} className="flex w-full items-center gap-2 px-4 py-2.5 text-left text-sm font-semibold text-red-600 hover:bg-muted">
                      <LogOut className="h-4 w-4" /> Logout
                    </button>
                  </div>
                ) : null}
              </div>
            </>
          ) : (
            <span className="hidden items-center gap-2 sm:flex">
              <Button variant="outline" onClick={() => router.push("/login")}>Login</Button>
              <Button onClick={() => router.push("/register")}>Register</Button>
            </span>
          )}
          <Button
            variant="ghost" size="icon" className="lg:hidden"
            aria-label="Toggle menu" onClick={() => setMobileOpen((v) => !v)}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>
      </div>

      {mobileOpen ? (
        <nav className="border-t border-border bg-background px-4 py-3 lg:hidden" aria-label="Mobile">
          <div className="flex flex-col gap-1">
            {LINKS.map(([label, href]) => (
              <Link key={href} href={href} className="rounded-xl px-4 py-2.5 font-bold hover:bg-muted">{label}</Link>
            ))}
            {user ? (
              <>
                <Link href={dashboardPathForRole(user.role)} className="rounded-xl px-4 py-2.5 font-bold hover:bg-muted">Dashboard</Link>
                <Link href={profilePathForRole(user.role)} className="rounded-xl px-4 py-2.5 font-bold hover:bg-muted">Profile</Link>
                <button type="button" onClick={logout} className="rounded-xl px-4 py-2.5 text-left font-bold text-red-600 hover:bg-muted">Logout</button>
              </>
            ) : (
              <div className="mt-2 flex gap-2 px-2 pb-2">
                <Button variant="outline" className="flex-1" onClick={() => router.push("/login")}>Login</Button>
                <Button className="flex-1" onClick={() => router.push("/register")}>Register</Button>
              </div>
            )}
          </div>
        </nav>
      ) : null}
    </header>
  );
}
