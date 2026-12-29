"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ChevronDown,
  LayoutDashboard,
  Menu,
  MoonStar,
  SunMedium,
  Search,
  Home,
  Server,
  Settings,
  UserRound,
  type LucideIcon,
  FileText,
  LogIn,
  LogOut,
  UserPlus,
  X,
} from "lucide-react";
import { useUser, useClerk } from "@clerk/nextjs";

/* ----------------------------- Types + Data ----------------------------- */

type NavItem = {
  href: string;
  label: string;
  Icon?: LucideIcon;
  badge?: string;
};

type NavSection = {
  title: string;
  items: NavItem[];
};

const navSections: NavSection[] = [
  {
    title: "Main",
    items: [
      { href: "/", label: "Home", Icon: Home },
    ],
  },
  {
    title: "Services",
    items: [
      { href: "/dashboard/services", label: "Services Hub", Icon: Server },
    ],
  },
  {
    title: "Portal",
    items: [
      { href: "/portal", label: "Portal", Icon: UserRound },
    ],
  },
  {
    title: "Documents",
    items: [{ href: "/documents", label: "Documents", Icon: FileText }],
  },
];

/* ----------------------------- Main Navbar ----------------------------- */

export function MainNavbar() {
  const pathname = usePathname();
  const { user, isSignedIn, isLoaded } = useUser();
  const { signOut } = useClerk();
  const [signOutError, setSignOutError] = React.useState("");

  async function handleSignOut() {
    setSignOutError("");
    try {
      await signOut({ redirectUrl: "/" });
    } catch {
      setSignOutError("Unable to sign out. Please try again.");
    }
  }

  const [drawerOpen, setDrawerOpen] = React.useState(false);
  const [openSection, setOpenSection] = React.useState<string | null>(null);
  const [profileOpen, setProfileOpen] = React.useState(false);
  const [dashboardOpen, setDashboardOpen] = React.useState(false);
  const [search, setSearch] = React.useState("");
  const headerRef = React.useRef<HTMLElement>(null);

  const filteredSections = React.useMemo(
    () => navSections.map((section) => ({
      ...section,
      items: section.items.filter((item) =>
        (section.title + " " + item.label).toLowerCase().includes(search.trim().toLowerCase())
      ),
    })).filter((section) => section.items.length > 0),
    [search]
  );

  // Close menus on route change
  React.useEffect(() => {
    setDrawerOpen(false);
    setOpenSection(null);
    setProfileOpen(false);
    setDashboardOpen(false);
    setSearch("");
  }, [pathname]);

  // Escape closes all menus; outside clicks close the desktop dropdown.
  React.useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setDrawerOpen(false);
        setDashboardOpen(false);
        setProfileOpen(false);
      }
    }
    function onPointerDown(event: PointerEvent) {
      if (event.target instanceof Node && !headerRef.current?.contains(event.target)) {
        setDashboardOpen(false);
        setProfileOpen(false);
      }
    }
    function onResize() {
      if (window.matchMedia("(min-width: 768px)").matches) setDrawerOpen(false);
      else setDashboardOpen(false);
    }
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("resize", onResize);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  // Prevent body scrolling while the mobile drawer is open.
  React.useEffect(() => {
    if (!drawerOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [drawerOpen]);

  // Open or close a navigation section.
  const toggleSection = (title: string) => {
    setOpenSection((cur) => (cur === title ? null : title));
  };

  // Find the most specific navigation item for the current route.
  const activeTop = React.useMemo(() => {
    return navSections.flatMap((section) => section.items)
      .filter((item) => pathname === item.href ||
        (item.href !== "/" && pathname?.startsWith(item.href + "/")))
      .sort((a, b) => b.href.length - a.href.length)[0];
  }, [pathname]);

  return (
    <>
      <style>{`
        @keyframes eth-nav-fade { from { opacity: 0; } to { opacity: 1; } }
        @keyframes eth-nav-slide { from { transform: translateX(-100%); } to { transform: translateX(0); } }
        @keyframes eth-nav-pop { from { opacity: 0; transform: translateY(8px) scale(.98); } to { opacity: 1; transform: translateY(0) scale(1); } }
        @keyframes eth-nav-glow { to { transform: rotate(360deg); } }
        .eth-nav-fade { animation: eth-nav-fade .2s ease-out; }
        .eth-nav-slide { animation: eth-nav-slide .3s cubic-bezier(.2,.8,.2,1); }
        .eth-nav-pop { animation: eth-nav-pop .18s ease-out; }
        .eth-nav-glow { animation: eth-nav-glow 6s linear infinite; }
        .eth-nav-icon { transition: transform .2s ease; }
        button:hover > .eth-nav-icon, a:hover .eth-nav-icon { transform: translateY(-2px) scale(1.12); }
        button:active > .eth-nav-icon, a:active .eth-nav-icon { transform: scale(.9); }
        @media (prefers-reduced-motion: reduce) {
          .eth-nav-fade, .eth-nav-slide, .eth-nav-pop, .eth-nav-glow { animation: none; }
          .eth-nav-icon { transition: none; }
          button:hover > .eth-nav-icon, a:hover .eth-nav-icon, button:active > .eth-nav-icon, a:active .eth-nav-icon { transform: none; }
        }
      `}</style>
      {/* Top bar */}
      <header ref={headerRef} className="sticky top-0 z-50 w-full border-b border-black/10 bg-background/78 backdrop-blur-xl dark:border-white/10">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-3 md:px-6">

          {/* Left */}
          <div className="flex items-center gap-2">

            {/* Mobile drawer button */}
            <button
              type="button"
              onClick={() => {
                setDrawerOpen(true);
                setDashboardOpen(false);
                setProfileOpen(false);
              }}
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-black/10 bg-black/5 text-foreground/80 shadow-sm transition hover:bg-black/10 dark:border-white/10 dark:bg-white/5 dark:hover:bg-white/10 md:hidden"
              aria-label="Open menu"
              aria-expanded={drawerOpen}
            >
              <Menu className="eth-nav-icon h-5 w-5" />
            </button>

            {/* Desktop dashboard dropdown */}
            <div className="hidden md:block">

              {/* Dashboard toggle button */}
              <button
                type="button"
                onClick={() => {
                  setDashboardOpen((previous) => !previous);
                  setProfileOpen(false);
                  setDrawerOpen(false);
                }}
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-black/10 bg-black/5 text-foreground/80 shadow-sm transition hover:bg-black/10 dark:border-white/10 dark:bg-white/5 dark:hover:bg-white/10"
                aria-label="Dashboard menu"
                aria-expanded={dashboardOpen}
              >
                <LayoutDashboard className="eth-nav-icon h-5 w-5" />
              </button>

              {/* Dashboard dropdown content */}
              {dashboardOpen && (
                <div className="eth-nav-pop absolute inset-x-4 top-full z-50 mt-3 max-h-[75vh] overflow-y-auto rounded-2xl border border-black/10 bg-background/95 p-6 backdrop-blur-2xl shadow-2xl dark:border-white/10">
                  <div className="mx-auto grid max-w-7xl grid-cols-3 gap-6 lg:grid-cols-4">
                  {/* Navigation sections */}
                  {navSections.map((section) => (
                    <div
                      key={section.title}
                      className="mb-4 last:mb-0"
                    >

                      {/* Section title */}
                      <h3 className="mb-2 px-2 text-xs font-semibold uppercase text-foreground/50">
                        {section.title}
                      </h3>

                      {/* Navigation icon grid */}
                      <div className="grid grid-cols-1 gap-2">

                        {section.items.map((item) => (
                          <Link
                            key={item.href}
                            href={item.href}
                            onClick={() => setDashboardOpen(false)}
                            className="relative flex flex-col items-center justify-center gap-2 rounded-xl p-3 text-foreground/80 transition hover:bg-black/5 dark:hover:bg-white/10"
                          >

                            {/* Navigation icon */}
                            {item.Icon && (
                              <item.Icon className="eth-nav-icon h-6 w-6" />
                            )}

                            {/* Navigation label */}
                            <span className="text-center text-xs">
                              {item.label}
                            </span>

                            {/* Optional badge */}
                            {item.badge && (
                              <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] text-primary">
                                {item.badge}
                              </span>
                            )}

                          </Link>
                        ))}

                      </div>
                    </div>
                  ))}

                  </div>
                </div>
              )}

            </div>
            {/* End desktop dashboard dropdown */}

          </div>
          {/* End Left */}

          {/* Center title: ETHOS with soft shadow */}
          <div className="absolute left-1/2 flex -translate-x-1/2 items-center justify-center">
            <Link
              href="/dashboard"
              className="select-none text-center text-sm font-semibold tracking-[0.38em] text-foreground/90 md:text-base"
            >
              HOSTSTAND
            </Link>

            <span className="pointer-events-none absolute -bottom-2 left-1/2 h-px w-14 -translate-x-1/2 bg-gradient-to-r from-transparent via-foreground/55 to-transparent" />
          </div>

          {/* Right */}
          <div className="flex items-center gap-2">

            <ThemeToggleButton />

            <ProfileBubble
              isOpen={profileOpen}
              onToggle={() => {
                setProfileOpen((v) => !v);
                setDashboardOpen(false);
                setDrawerOpen(false);
              }}
              onClose={() => setProfileOpen(false)}
              userName={user?.fullName || user?.username || "Guest"}
              imageUrl={user?.imageUrl}
              isAuthed={Boolean(isSignedIn)}
              isLoaded={isLoaded}
              signOut={handleSignOut}
            />

          </div>
          {/* End Right */}

        </div>

        {/* Active navigation strip */}
        <div className="mx-auto max-w-7xl px-3 pb-2 md:px-6">
          <div className="flex items-center justify-between rounded-2xl border border-black/10 bg-black/5 px-4 py-2 text-xs text-foreground/80 shadow-sm dark:border-white/10 dark:bg-white/5">

            <div className="flex items-center gap-2">
              <span className="uppercase tracking-[0.2em] text-foreground/55">
                Active
              </span>

              <span className="rounded-full bg-foreground/90 px-2 py-0.5 text-[11px] font-semibold text-background">
                {activeTop?.label || "Explore"}
              </span>
            </div>

            <button
              type="button"
              onClick={() => {
                setProfileOpen(false);
                if (window.matchMedia("(min-width: 768px)").matches) {
                  setDashboardOpen((open) => !open);
                } else {
                  setDrawerOpen(true);
                }
              }}
              className="flex items-center gap-2 rounded-lg px-2 py-1 hover:bg-black/5 dark:hover:bg-white/5"
              aria-label="Toggle navigation menu"
            >
              <Search className="eth-nav-icon h-3.5 w-3.5 opacity-70" />
              <span className="opacity-70">Menu</span>
            </button>

          </div>
        </div>

      </header>
      {signOutError && (
        <p role="alert" className="fixed bottom-4 left-4 z-[80] rounded-lg bg-red-950 p-3 text-sm text-red-100">
          {signOutError}
        </p>
      )}

      {/* Mobile Drawer */}

        {drawerOpen && (
          <>
            {/* backdrop */}
            <button
              type="button"
              className="eth-nav-fade fixed inset-0 z-[60] bg-black/35 backdrop-blur-[2px]"



              onClick={() => setDrawerOpen(false)}
              aria-label="Close menu overlay"
            />

            {/* drawer */}
            <aside
              className="eth-nav-slide fixed left-0 top-0 z-[70] h-dvh w-[86vw] max-w-[360px] overflow-hidden border-r border-black/10 bg-background shadow-2xl dark:border-white/10"




              role="dialog"
              aria-label="Navigation drawer"
            >
              <div className="flex h-full flex-col">
                {/* Drawer header */}
                <div className="flex items-center justify-between border-b border-black/10 px-4 py-3 dark:border-white/10">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold tracking-wide">Menu</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setDrawerOpen(false)}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-black/10 bg-black/5 text-foreground/80 transition hover:bg-black/10 dark:border-white/10 dark:bg-white/5 dark:hover:bg-white/10"
                    aria-label="Close menu"
                  >
                    <X className="eth-nav-icon h-5 w-5" />
                  </button>
                </div>

                {/* Search */}
                <div className="px-4 pt-3">
                  <div className="flex items-center gap-2 rounded-xl border border-black/10 bg-black/5 px-3 py-2 text-sm text-foreground/70 dark:border-white/10 dark:bg-white/5">
                    <Search className="eth-nav-icon h-4 w-4 opacity-70" />
                    <input
                      className="w-full bg-transparent outline-none placeholder:text-foreground/40"
                      placeholder="Search..."
                      aria-label="Search navigation"
                      value={search}
                      onChange={(event) => setSearch(event.target.value)}
                      inputMode="search"
                    />
                  </div>
                </div>

                {/* Account row */}
                <div className="px-4 pt-3">
                  <div className="flex items-center gap-3 rounded-2xl border border-black/10 bg-black/5 px-3 py-3 dark:border-white/10 dark:bg-white/5">
                    <ProfileAvatar
                      name={user?.fullName || user?.username || "Guest"}
                      imageUrl={user?.imageUrl}
                      size={40}
                    />
                    <div className="leading-tight">
                      <div className="text-sm font-semibold">Account</div>
                      <div className="text-xs text-foreground/60">Profile & settings</div>
                    </div>
                  </div>
                </div>

                {/* Links */}
                <nav className="mt-3 flex-1 overflow-y-auto px-2 pb-4">
                  {filteredSections.length === 0 && (
                    <p className="px-3 py-4 text-sm text-foreground/60">No matching pages.</p>
                  )}
                  {filteredSections.map((section) => {
                    const isOpen = Boolean(search.trim()) || openSection === section.title;
                    const hasChildren = section.items.length > 1;

                    // if only 1 item, render direct link (no accordion)
                    if (!hasChildren) {
                      const it = section.items[0];
                      if (!it) return null;
                      const active = pathname === it.href || (it.href !== "/" && Boolean(pathname?.startsWith(it.href + "/")));
                      return (
                        <LinkRow
                          key={section.title}
                          href={it.href}
                          label={it.label}
                          Icon={it.Icon}
                          active={active}
                          onClick={() => setDrawerOpen(false)}
                        />
                      );
                    }

                    return (
                      <div key={section.title} className="mb-1">
                        <button
                          type="button"
                          onClick={() => toggleSection(section.title)}
                          className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm text-foreground/90 hover:bg-black/5 dark:hover:bg-white/5"
                          aria-expanded={isOpen}
                        >
                          <span className="flex items-center gap-3">
                            <span className="grid h-8 w-8 place-items-center rounded-xl border border-black/10 bg-black/5 dark:border-white/10 dark:bg-white/5">
                              <span className="text-[12px] font-semibold opacity-70">
                                {section.title.slice(0, 1)}
                              </span>
                            </span>
                            <span className="font-medium">{section.title}</span>
                          </span>
                          <span
                            className={`inline-flex transition-transform duration-200 motion-reduce:transition-none ${isOpen ? "rotate-180" : "rotate-0"}`}
                          >
                            <ChevronDown className="h-4 w-4 opacity-70" />
                          </span>
                        </button>

                          {isOpen && (
                            <div




                              className="eth-nav-pop overflow-hidden"
                            >
                              <div className="mb-2 ml-2 mr-2 rounded-xl border border-black/10 bg-black/5 p-1 dark:border-white/10 dark:bg-white/5">
                                {section.items.map((it) => {
                                  const active =
                                    pathname === it.href || (it.href !== "/" && Boolean(pathname?.startsWith(it.href + "/")));
                                  return (
                                    <LinkRow
                                      key={it.href}
                                      href={it.href}
                                      label={it.label}
                                      Icon={it.Icon}
                                      active={active}
                                      onClick={() => setDrawerOpen(false)}
                                      compact
                                    />
                                  );
                                })}
                              </div>
                            </div>
                          )}

                      </div>
                    );
                  })}
                </nav>

                {/* Bottom sign out */}
                <div className="border-t border-black/10 p-3 dark:border-white/10">
                  {!isLoaded ? (
                    <p className="text-center text-xs text-foreground/60">Loading account…</p>
                  ) : isSignedIn ? (
                    <button
                      type="button"
                      onClick={() => void handleSignOut()}
                      className="flex w-full items-center justify-center gap-2 rounded-xl bg-red-500/10 px-3 py-2 text-sm font-semibold text-red-500 transition hover:bg-red-500/15"
                    >
                      <LogOut className="eth-nav-icon h-4 w-4" />
                      Sign out
                    </button>
                  ) : (
                    <div className="grid grid-cols-2 gap-2">
                      <Link
                        href="/sign-in"
                        onClick={() => setDrawerOpen(false)}
                        className="flex items-center justify-center gap-2 rounded-xl border border-black/10 bg-black/5 px-3 py-2 text-sm font-semibold text-foreground/85 hover:bg-black/10 dark:border-white/10 dark:bg-white/5 dark:hover:bg-white/10"
                      >
                        <LogIn className="eth-nav-icon h-4 w-4" />
                        Log in
                      </Link>
                      <Link
                        href="/sign-up"
                        onClick={() => setDrawerOpen(false)}
                        className="flex items-center justify-center gap-2 rounded-xl bg-foreground px-3 py-2 text-sm font-semibold text-background"
                      >
                        <UserPlus className="eth-nav-icon h-4 w-4" />
                        Sign up
                      </Link>
                    </div>
                  )}
                </div>
              </div>
            </aside>
          </>
        )}

    </>
  );
}

/* ----------------------------- Pieces ----------------------------- */

function LinkRow({
  href,
  label,
  Icon,
  active,
  onClick,
  compact,
}: {
  href: string;
  label: string;
  Icon?: LucideIcon;
  active: boolean;
  onClick: () => void;
  compact?: boolean;
}) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className={
        "flex items-center gap-3 rounded-xl px-3 py-2 text-sm transition " +
        (active
          ? "bg-black text-white shadow-sm dark:bg-white dark:text-black"
          : "text-foreground/85 hover:bg-black/5 dark:hover:bg-white/5") +
        (compact ? " my-0.5" : " mx-1 my-0.5")
      }
    >
      <span className="grid h-8 w-8 place-items-center rounded-xl border border-black/10 bg-black/5 text-foreground/80 dark:border-white/10 dark:bg-white/5">
        {Icon ? <Icon className="eth-nav-icon h-4 w-4" /> : <span className="text-[12px] font-semibold">•</span>}
      </span>
      <span className="font-medium">{label}</span>
    </Link>
  );
}

/* Theme toggle: light/dark */
function ThemeToggleButton() {
  const [isDark, setIsDark] = React.useState(false);

  React.useEffect(() => {
    let saved: string | null = null;
    try { saved = localStorage.getItem("ethos-theme"); } catch {}
    const dark = saved === "dark" || (saved !== "light" && window.matchMedia("(prefers-color-scheme: dark)").matches);
    document.documentElement.classList.toggle("dark", dark);
    setIsDark(dark);
  }, []);

  function toggleTheme() {
    const dark = !isDark;
    document.documentElement.classList.toggle("dark", dark);
    setIsDark(dark);
    try { localStorage.setItem("ethos-theme", dark ? "dark" : "light"); } catch {}
  }
  return (
    <button
      type="button"
      onClick={toggleTheme}
      className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-black/10 bg-black/5 text-foreground/80 shadow-sm transition hover:bg-black/10 dark:border-white/10 dark:bg-white/5 dark:hover:bg-white/10"
      aria-label="Toggle theme"
    >
      {isDark ? <SunMedium className="eth-nav-icon h-4 w-4" /> : <MoonStar className="eth-nav-icon h-4 w-4" />}
    </button>
  );
}

/* Profile bubble (blend / glow) */
function ProfileBubble({
  isOpen,
  onToggle,
  onClose,
  userName,
  imageUrl,
  isAuthed,
  isLoaded,
  signOut,
}: {
  isOpen: boolean;
  onToggle: () => void;
  onClose: () => void;
  userName: string;
  imageUrl?: string | null;
  isAuthed: boolean;
  isLoaded: boolean;
  signOut: () => Promise<void>;
}) {
  const authedLinks: NavItem[] = [
    { href: "/dashboard", label: "Dashboard", Icon: LayoutDashboard },
    { href: "/documents", label: "Documents", Icon: FileText },
    { href: "/dashboard/settings", label: "Profile & Settings", Icon: Settings },
  ];

  const guestLinks: NavItem[] = [
    { href: "/sign-in", label: "Log in", Icon: LogIn },
    { href: "/sign-up", label: "Create account", Icon: UserPlus },
  ];

  const links = isAuthed ? authedLinks : guestLinks;

  return (
    <div className="relative">
      {/* subtle Siri-like ring behind */}
      <div className="pointer-events-none absolute inset-0 grid place-items-center">
        <div
          className="eth-nav-glow h-10 w-10 rounded-full blur-xl opacity-60"
          style={{
            background:
              "conic-gradient(from 0deg, rgba(34,211,238,0.55), rgba(168,85,247,0.5), rgba(244,114,182,0.5), rgba(245,158,11,0.45), rgba(34,211,238,0.55))",
          }}


        />
      </div>

      <button
        type="button"
        onClick={onToggle}
        disabled={!isLoaded}
        className="relative z-10 flex h-9 items-center gap-2 overflow-hidden rounded-full border border-black/10 bg-black/5 px-2 text-xs text-foreground shadow-sm backdrop-blur transition hover:bg-black/10 dark:border-white/10 dark:bg-white/5 dark:hover:bg-white/10"
        aria-haspopup="menu"
        aria-expanded={isOpen}
      >
        <ProfileAvatar name={userName} imageUrl={imageUrl} size={26} />
        <span className="hidden text-foreground/80 sm:inline">{userName}</span>
        <ChevronDown className={`h-3 w-3 opacity-70 transition-transform duration-200 motion-reduce:transition-none ${isOpen ? "rotate-180" : "rotate-0"}`} />
      </button>

        {isOpen && (
          <>
            {/* click-away */}
            <button
              type="button"
              className="fixed inset-0 z-[55] cursor-default"
              onClick={onClose}



              aria-label="Close profile menu"
            />
            <div
              className="eth-nav-pop absolute right-0 z-[60] mt-2 w-56 overflow-hidden rounded-2xl border border-black/10 bg-background/95 p-1 text-sm shadow-2xl ring-1 ring-black/5 backdrop-blur dark:border-white/10 dark:ring-white/10"




            >
              <div className="flex items-center gap-2 rounded-xl bg-black/5 px-2 py-2 dark:bg-white/5">
                <ProfileAvatar name={userName} imageUrl={imageUrl} size={30} />
                <div className="leading-tight">
                  <p className="text-xs text-foreground/60">{isAuthed ? "Signed in" : "Guest"}</p>
                  <p className="text-sm font-semibold text-foreground">{userName}</p>
                </div>
              </div>

              <div className="mt-1 space-y-1">
                {links.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={onClose}
                    className="flex items-center gap-2 rounded-xl px-2 py-1.5 text-foreground/80 transition hover:bg-black/5 hover:text-foreground dark:hover:bg-white/5"
                  >
                    {item.Icon ? <item.Icon className="eth-nav-icon h-4 w-4" /> : null}
                    {item.label}
                  </Link>
                ))}
              </div>

              {isAuthed && (
                <button
                  type="button"
                  onClick={() => {
                    void signOut();
                    onClose();
                  }}
                  className="mt-2 flex w-full items-center gap-2 rounded-xl px-2 py-1.5 text-left text-red-500 transition hover:bg-red-500/10"
                >
                  <LogOut className="eth-nav-icon h-4 w-4" />
                  Sign out
                </button>
              )}
            </div>
          </>
        )}

    </div>
  );
}

function ProfileAvatar({
  name,
  imageUrl,
  size,
}: {
  name: string;
  imageUrl?: string | null;
  size: number;
}) {
  const initials = (name || "G")
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("");

  return (
    <div
      className="overflow-hidden rounded-full border border-white/20 bg-white/10"
      style={{ width: size, height: size }}
    >
      {imageUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={imageUrl} alt={name} className="h-full w-full object-cover" />
      ) : (
        <div className="grid h-full w-full place-items-center text-[11px] font-semibold text-foreground">
          {initials}
        </div>
      )}
    </div>
  );
}

export default MainNavbar;
