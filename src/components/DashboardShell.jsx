"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { LogOut, Menu, X } from "lucide-react";
import Guard from "./Guard";
import { Button } from "@/components/ui/button";
import { signOut, useSession } from "@/lib/auth-client";
import { cn, prettyStatus } from "@/lib/utils";

// Full-width dashboard with a responsive sidebar (collapses on mobile).
export default function DashboardShell({ roles, title, links, children }) {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session } = useSession();
  const user = session?.user;
  const [open, setOpen] = useState(false);

  const logout = async () => {
    await signOut();
    toast.success("Logged out. See you soon!");
    router.push("/");
    router.refresh();
  };

  const initial = (user?.name || user?.email || "U").trim().charAt(0).toUpperCase();
  const isActive = (href) =>
    href.endsWith("/dashboard") || href === "/dashboard"
      ? pathname === href
      : pathname === href || pathname.startsWith(`${href}/`);

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="border-b border-border px-5 py-5">
        <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">{title}</p>
        <div className="mt-3 flex items-center gap-3">
          {user?.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={user.image} alt="" className="h-11 w-11 rounded-full object-cover" />
          ) : (
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-emerald-600 font-bold text-white">
              {initial}
            </span>
          )}
          <span className="min-w-0">
            <span className="block truncate font-bold">{user?.name || "EcoCollect user"}</span>
            <span className="block truncate text-xs text-muted-foreground">{user?.email}</span>
            <span className="block text-xs font-bold text-primary">{prettyStatus(user?.role || "customer")}</span>
          </span>
        </div>
      </div>
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4" aria-label="Dashboard">
        {links.map(({ label, href, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            onClick={() => setOpen(false)}
            className={cn(
              "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-bold transition-colors hover:bg-muted",
              isActive(href) && "bg-emerald-600 text-white hover:bg-emerald-600"
            )}
          >
            {Icon ? <Icon className="h-5 w-5 shrink-0" /> : null}
            {label}
          </Link>
        ))}
      </nav>
      <div className="border-t border-border px-3 py-4">
        <button
          type="button"
          onClick={logout}
          className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-bold text-red-600 hover:bg-muted"
        >
          <LogOut className="h-5 w-5" /> Logout
        </button>
      </div>
    </div>
  );

  return (
    <Guard roles={roles}>
      <div className="mx-auto flex w-full max-w-[1440px] items-stretch">
        <aside className="sticky top-16 hidden h-[calc(100vh-4rem)] w-72 shrink-0 border-r border-border bg-card lg:block">
          {sidebar}
        </aside>

        {open ? (
          <div className="fixed inset-0 z-50 lg:hidden">
            <button aria-label="Close menu" className="absolute inset-0 bg-black/60" onClick={() => setOpen(false)} />
            <aside className="absolute inset-y-0 left-0 w-72 max-w-[85vw] bg-card shadow-xl">
              <button
                type="button" aria-label="Close menu" onClick={() => setOpen(false)}
                className="absolute right-3 top-3 rounded-full p-1.5 hover:bg-muted"
              >
                <X className="h-5 w-5" />
              </button>
              {sidebar}
            </aside>
          </div>
        ) : null}

        <div className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <Button variant="outline" size="sm" className="mb-4 lg:hidden" onClick={() => setOpen(true)}>
            <Menu className="h-4 w-4" /> Dashboard menu
          </Button>
          {children}
        </div>
      </div>
    </Guard>
  );
}
