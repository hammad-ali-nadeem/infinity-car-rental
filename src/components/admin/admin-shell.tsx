
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import {
  LayoutDashboard,
  CarFront,
  CalendarDays,
  Users,
  CreditCard,
  UserCog,
  Settings,
  Menu,
  X,
  Bell,
  Search,
  LogOut,
  Loader2,
} from "lucide-react";

import {
  searchAdminRecords,
  type GlobalSearchResult,
} from "@/src/features/search/actions";

type AdminShellProps = {
  children: React.ReactNode;
  user: {
    name: string;
    email: string;
    role: "ADMIN" | "EMPLOYEE";
  };
};

const navigation = [
  {
    label: "Dashboard",
    href: "/admin/dashboard",
    icon: LayoutDashboard,
  },
  {
    label: "Cars",
    href: "/admin/cars",
    icon: CarFront,
  },
  {
    label: "Bookings",
    href: "/admin/bookings",
    icon: CalendarDays,
  },
  {
    label: "Customers",
    href: "/admin/customers",
    icon: Users,
  },
  {
    label: "Payments",
    href: "/admin/payments",
    icon: CreditCard,
  },
  {
    label: "Staff",
    href: "/admin/staff",
    icon: UserCog,
  },
  {
    label: "Settings",
    href: "/admin/settings",
    icon: Settings,
  },
];

function getInitials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

function getRoleLabel(role: "ADMIN" | "EMPLOYEE") {
  return role === "ADMIN" ? "Administrator" : "Employee";
}

function getResultIcon(type: GlobalSearchResult["type"]) {
  switch (type) {
    case "Car":
      return CarFront;
    case "Customer":
      return Users;
    case "Booking":
      return CalendarDays;
    case "Payment":
      return CreditCard;
  }
}

function Sidebar({
  user,
  onClose,
}: {
  user: AdminShellProps["user"];
  onClose?: () => void;
}) {
  const pathname = usePathname();

  return (
    <aside className="flex h-full w-64 flex-col bg-slate-950 text-white">
      <div className="flex h-20 items-center justify-between border-b border-white/10 px-6">
        <div>
          <h1 className="text-xl font-bold tracking-tight">
            Infinity <span className="text-blue-400">Car Rental</span>
          </h1>
          <p className="mt-1 text-xs text-slate-400">
            Rental Management
          </p>
        </div>

        {onClose && (
          <button
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 hover:bg-white/10 hover:text-white lg:hidden"
            aria-label="Close navigation"
          >
            <X size={20} />
          </button>
        )}
      </div>

      <div className="px-4 py-6">
        <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
          Main Menu
        </p>

        <nav className="space-y-1">
          {navigation
            .filter(
              (item) =>
                (item.href !== "/admin/staff" &&
                  item.href !== "/admin/settings") ||
                user.role === "ADMIN"
            )
            .map((item) => {
              const Icon = item.icon;

              const isActive =
                pathname === item.href ||
                (item.href !== "/admin/dashboard" &&
                  pathname.startsWith(`${item.href}/`));

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onClose}
                  className={`flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-blue-600 text-white"
                      : "text-slate-400 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <Icon size={19} />
                  {item.label}
                </Link>
              );
            })}
        </nav>
      </div>

      <div className="mt-auto border-t border-white/10 p-4">
        <div className="flex items-center gap-3 rounded-lg bg-white/5 p-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-600 text-sm font-semibold">
            {getInitials(user.name)}
          </div>

          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">{user.name}</p>
            <p className="truncate text-xs text-slate-400">
              {getRoleLabel(user.role)}
            </p>
          </div>

          <button
            type="button"
            onClick={() => signOut({ redirectTo: "/admin/login" })}
            aria-label="Sign out"
            title="Sign out"
            className="rounded-lg p-2 text-slate-400 transition hover:bg-white/10 hover:text-white"
          >
            <LogOut size={17} />
          </button>
        </div>
      </div>
    </aside>
  );
}

function GlobalSearch() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<GlobalSearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const trimmedQuery = query.trim();

    if (trimmedQuery.length < 2) {
      setResults([]);
      setIsSearching(false);
      return;
    }

    let cancelled = false;

    const timeout = setTimeout(async () => {
      setIsSearching(true);

      try {
        const data = await searchAdminRecords(trimmedQuery);

        if (!cancelled) {
          setResults(data);
        }
      } catch {
        if (!cancelled) {
          setResults([]);
        }
      } finally {
        if (!cancelled) {
          setIsSearching(false);
        }
      }
    }, 300);

    return () => {
      cancelled = true;
      clearTimeout(timeout);
    };
  }, [query]);

  return (
    <div className="relative hidden md:block">
      <div className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 focus-within:border-blue-400 focus-within:ring-2 focus-within:ring-blue-100">
        {isSearching ? (
          <Loader2 size={16} className="animate-spin text-slate-400" />
        ) : (
          <Search size={16} className="text-slate-400" />
        )}

        <input
          type="search"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              setIsOpen(false);
            }
          }}
          placeholder="Search cars, bookings..."
          aria-label="Search cars, customers, bookings and payments"
          className="w-48 bg-transparent text-sm outline-none placeholder:text-slate-400"
        />
      </div>

      {isOpen && query.trim().length >= 2 && (
        <div className="absolute right-0 top-full z-50 mt-2 max-h-96 w-80 overflow-y-auto rounded-xl border border-slate-200 bg-white py-2 shadow-xl">
          {isSearching && results.length === 0 && (
            <p className="px-4 py-3 text-sm text-slate-500">
              Searching...
            </p>
          )}

          {!isSearching && results.length === 0 && (
            <p className="px-4 py-3 text-sm text-slate-500">
              No matching records found.
            </p>
          )}

          {results.length > 0 && (
            <>
              <p className="px-4 pb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                Search Results
              </p>

              {results.map((result) => {
                const Icon = getResultIcon(result.type);

                return (
                  <Link
                    key={result.id}
                    href={result.href}
                    onClick={() => {
                      setIsOpen(false);
                      setQuery("");
                    }}
                    className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-slate-50"
                  >
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                      <Icon size={17} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-slate-800">
                        {result.title}
                      </p>
                      <p className="truncate text-xs text-slate-500">
                        {result.subtitle}
                      </p>
                    </div>

                    <span className="shrink-0 rounded-md bg-slate-100 px-2 py-1 text-xs text-slate-500">
                      {result.type}
                    </span>
                  </Link>
                );
              })}
            </>
          )}
        </div>
      )}

      {isOpen && (
        <button
          type="button"
          aria-label="Close search results"
          className="fixed inset-0 z-[-1] cursor-default"
          onClick={() => setIsOpen(false)}
        />
      )}
    </div>
  );
}

export default function AdminShell({
  children,
  user,
}: AdminShellProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Desktop Sidebar */}
      <div className="fixed inset-y-0 left-0 z-30 hidden lg:block">
        <Sidebar user={user} />
      </div>

      {/* Mobile Sidebar */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            className="absolute inset-0 bg-black/50"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Close navigation overlay"
          />

          <div className="absolute inset-y-0 left-0">
            <Sidebar
              user={user}
              onClose={() => setMobileMenuOpen(false)}
            />
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col lg:pl-64">
        <header className="sticky top-0 z-20 flex h-20 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-8">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
              aria-label="Open navigation"
            >
              <Menu size={22} />
            </button>

            <div>
              <p className="text-sm font-semibold text-slate-800">
                Administration
              </p>
              <p className="hidden text-xs text-slate-500 sm:block">
                Manage your rental business
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <GlobalSearch />

            <button
              className="relative rounded-lg p-2 text-slate-500 hover:bg-slate-100"
              aria-label="Notifications"
            >
              <Bell size={20} />
              <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-red-500" />
            </button>

            <div className="hidden items-center gap-2 border-l border-slate-200 pl-4 sm:flex">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-100 text-sm font-semibold text-blue-700">
                {getInitials(user.name)}
              </div>

              <div className="hidden xl:block">
                <p className="text-sm font-medium text-slate-800">
                  {user.name}
                </p>
                <p className="text-xs text-slate-500">
                  {getRoleLabel(user.role)}
                </p>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-8">{children}</main>
      </div>
    </div>
  );
}
