"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { siteNavigation, type NavigationItem } from "../lib/site-navigation";
import { studentSupabase } from "../lib/student-supabase";
import { LogoutButton } from "./logout-button";

type NavigationProps = {
  onNavigate: () => void;
};

function AccountMenu({ name, onNavigate, compact = false }: { name: string; onNavigate: () => void; compact?: boolean }) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function closeOutside(event: PointerEvent) {
      if (!menuRef.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("pointerdown", closeOutside);
    return () => document.removeEventListener("pointerdown", closeOutside);
  }, []);

  return <div ref={menuRef} className="relative">
    <button type="button" onClick={() => setOpen((value) => !value)} aria-expanded={open} aria-haspopup="menu" className={compact ? "flex min-h-12 max-w-20 items-center gap-1 rounded-full px-2 text-[10px] font-black text-violet-950 hover:bg-violet-50 sm:max-w-28 sm:text-xs" : "inline-flex min-h-10 items-center gap-1 rounded-full px-4 py-2 text-sm font-semibold text-violet-950 transition hover:bg-violet-50"}>
      <span className="truncate">{name}</span><span className={`text-[9px] transition ${open ? "rotate-180" : ""}`} aria-hidden="true">▼</span>
    </button>
    {open ? <div role="menu" className="absolute right-0 top-full z-[90] mt-2 w-52 overflow-hidden rounded-2xl border border-violet-100 bg-white p-2 text-left shadow-xl shadow-violet-950/15">
      <Link role="menuitem" href="/mi-espacio" onClick={() => { setOpen(false); onNavigate(); }} className="flex min-h-11 items-center rounded-xl px-4 py-2 text-sm font-black text-violet-950 hover:bg-violet-50">Mi espacio</Link>
      <div className="my-1 border-t border-violet-100" />
      <LogoutButton onLoggedOut={() => { setOpen(false); onNavigate(); }} className="flex min-h-11 w-full items-center rounded-xl px-4 py-2 text-left text-sm font-black text-red-700 hover:bg-red-50 disabled:opacity-60" />
    </div> : null}
  </div>;
}

function DesktopNavigation({
  onNavigate,
  pathname,
  navigation,
}: NavigationProps & { pathname: string; navigation: NavigationItem[] }) {
  if (pathname.startsWith("/admin")) return null;

  return (
    <nav
      className="hidden items-center gap-1 justify-self-center rounded-full border border-violet-100 bg-violet-50/70 px-2 py-1 lg:flex"
      aria-label="Navegación principal"
    >
      {navigation.map((item) => {
        const isOpen = false;
        const isActive =
          pathname === item.href ||
          (item.href !== "/" && pathname.startsWith(`${item.href}/`));

        return (
        <div
          key={item.href}
          className="relative"
        >
          <Link
            href={item.href}
            onClick={onNavigate}
            className={`flex items-center gap-1 rounded-full px-3 py-2 text-sm font-medium transition hover:bg-white hover:text-violet-700 focus-visible:bg-white focus-visible:outline-none ${
              isActive
                ? "bg-white text-violet-700 shadow-sm shadow-violet-950/5"
                : "text-violet-950"
            }`}
          >
            {item.label}
            {item.children.length > 0 ? (
              <span
                className={`text-[10px] text-violet-500 transition ${isOpen ? "rotate-180" : ""}`}
                aria-hidden="true"
              >
                ▼
              </span>
            ) : null}
          </Link>

          {item.children.length > 0 ? (
            <div
              className={`absolute left-1/2 top-full z-[60] w-72 -translate-x-1/2 pt-3 transition duration-200 ${
                isOpen
                  ? "visible translate-y-0 opacity-100"
                  : "invisible translate-y-2 opacity-0"
              }`}
            >
              <div className="overflow-hidden rounded-xl border border-violet-100 bg-white p-2 shadow-xl shadow-violet-950/10">
                {item.children.map((child) => (
                  <Link
                    key={child.href}
                    href={child.href}
                    onClick={onNavigate}
                    className="block rounded-lg px-4 py-2.5 text-sm font-semibold leading-5 text-violet-950 transition hover:bg-violet-50 hover:text-violet-700"
                  >
                    {child.label}
                  </Link>
                ))}
              </div>
            </div>
          ) : null}
        </div>
        );
      })}
    </nav>
  );
}

function MobileDrawer({
  isOpen,
  onClose,
  onNavigate,
  pathname,
  navigation,
}: NavigationProps & {
  isOpen: boolean;
  onClose: () => void;
  pathname: string;
  navigation: NavigationItem[];
}) {
  return (
    <div
      className={`fixed inset-0 z-[70] lg:hidden ${isOpen ? "pointer-events-auto" : "pointer-events-none"}`}
      aria-hidden={!isOpen}
    >
      <button
        type="button"
        onClick={onClose}
        className={`absolute inset-0 bg-violet-950/35 backdrop-blur-[2px] transition-opacity duration-300 ${
          isOpen ? "opacity-100" : "opacity-0"
        }`}
        aria-label="Cerrar menú"
        tabIndex={isOpen ? 0 : -1}
      />
      <aside
        id="mobile-navigation-drawer"
        className={`absolute inset-y-0 left-0 flex w-[min(88vw,360px)] flex-col bg-white shadow-2xl shadow-violet-950/25 transition-transform duration-300 ease-out ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
        aria-label="Menú principal"
      >
        <div className="flex items-center justify-between border-b border-violet-100 px-5 py-4">
          <span className="text-sm font-black uppercase tracking-[0.2em] text-violet-800">
            Menú
          </span>
          <button
            type="button"
            onClick={onClose}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-violet-50 text-2xl leading-none text-violet-950 transition hover:bg-violet-100"
            aria-label="Cerrar menú"
            tabIndex={isOpen ? 0 : -1}
          >
            ×
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto p-3" aria-label="Navegación móvil">
          {navigation.map((item) => {
            const isActive =
              pathname === item.href ||
              (item.href !== "/" && pathname.startsWith(`${item.href}/`));

            return (
            <div key={item.href} className="group/item border-b border-violet-50 last:border-b-0">
              <div className="flex items-center gap-2">
                <Link
                  href={item.href}
                  onClick={onNavigate}
                  tabIndex={isOpen ? 0 : -1}
                  className={`min-w-0 flex-1 rounded-lg px-3 py-3 text-sm font-bold transition hover:bg-violet-50 ${
                    isActive ? "bg-violet-50 text-violet-800" : "text-violet-950"
                  }`}
                >
                  {item.label}
                </Link>
                {item.children.length > 0 ? (
                  <details className="group/submenu relative">
                    <summary
                      className="mr-1 flex h-9 w-9 cursor-pointer list-none items-center justify-center rounded-full bg-violet-50 text-xs text-violet-800"
                      aria-label={`Mostrar opciones de ${item.label}`}
                      tabIndex={isOpen ? 0 : -1}
                    >
                      <span className="transition group-open/submenu:rotate-180" aria-hidden="true">
                        ▼
                      </span>
                    </summary>
                  </details>
                ) : null}
              </div>
              {item.children.length > 0 ? (
                <div className="-mt-1 hidden space-y-1 pb-2 pl-4 pr-2 group-has-[details[open]]/item:block">
                  {item.children.map((child) => (
                    <Link
                      key={child.href}
                      href={child.href}
                      onClick={onNavigate}
                      tabIndex={isOpen ? 0 : -1}
                      className="block rounded-lg px-3 py-2 text-sm font-medium leading-5 text-slate-600 transition hover:bg-violet-50 hover:text-violet-800"
                    >
                      {child.label}
                    </Link>
                  ))}
                </div>
              ) : null}
            </div>
            );
          })}
        </nav>
      </aside>
    </div>
  );
}

function MobileHeader({
  isMenuOpen,
  onOpenMenu,
  onNavigate,
  accountName,
}: NavigationProps & { isMenuOpen: boolean; onOpenMenu: () => void; accountName: string }) {
  return (
    <div className="relative flex h-16 items-center justify-between px-3 lg:hidden">
      <button
        type="button"
        onClick={onOpenMenu}
        className="flex h-10 w-10 flex-col items-center justify-center gap-1.5 rounded-full text-violet-950 transition hover:bg-violet-50"
        aria-label="Abrir menú"
        aria-expanded={isMenuOpen}
        aria-controls="mobile-navigation-drawer"
      >
        <span className="h-0.5 w-5 rounded-full bg-current" />
        <span className="h-0.5 w-5 rounded-full bg-current" />
        <span className="h-0.5 w-5 rounded-full bg-current" />
      </button>

      <Link
        href="/"
        onClick={onNavigate}
        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
        aria-label="Inicio EFOVI"
      >
        <Image
          src="/efovi-logo-oficial.jpeg"
          alt="EFOVI - Escuela de Formación para la Vida"
          width={500}
          height={200}
          className="h-auto w-20 rounded-sm object-contain shadow-md shadow-violet-950/10 sm:w-24"
          priority
        />
      </Link>

      <div className="ml-auto flex items-center gap-0.5">
        {accountName ? <AccountMenu name={accountName} onNavigate={onNavigate} compact /> : <Link
          href="/ingresar"
          onClick={onNavigate}
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-violet-950 transition hover:bg-violet-50"
          aria-label="Mi Cuenta"
        >
          <svg
            viewBox="0 0 24 24"
            className="h-6 w-6"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            aria-hidden="true"
          >
            <circle cx="12" cy="8" r="3.25" />
            <path d="M5.5 19c.7-3.3 3-5 6.5-5s5.8 1.7 6.5 5" />
          </svg>
        </Link>}
        <Link
          href="/inscripcion"
          onClick={onNavigate}
          className="rounded-full bg-[#5f168f] px-3 py-2 text-[10px] font-bold text-white shadow-md shadow-violet-950/20 transition hover:bg-[#310b63] sm:px-4 sm:text-xs"
        >
          MEMBRESÍA
        </Link>
      </div>
    </div>
  );
}

function SiteHeaderContent({ navigation = siteNavigation }: { navigation?: NavigationItem[] }) {
  const pathname = usePathname();
  const [currentNavigation, setCurrentNavigation] = useState(navigation);
  const headerRef = useRef<HTMLElement>(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [accountName, setAccountName] = useState("");

  useEffect(() => {
    let active = true;
    let requestId = 0;
    async function refreshNavigation() {
      const currentRequest = ++requestId;
      try {
        const response = await fetch("/api/site-navigation", { cache: "no-store" });
        if (!response.ok) return;
        const items: NavigationItem[] = await response.json();
        if (active && currentRequest === requestId) setCurrentNavigation(items);
      } catch {
        // Keep the last navigation if the refresh fails.
      }
    }
    void refreshNavigation();
    window.addEventListener("focus", refreshNavigation);
    return () => { active = false; window.removeEventListener("focus", refreshNavigation); };
  }, [pathname]);

  const closeMenus = useCallback(() => {
    setIsMobileMenuOpen(false);
    headerRef.current
      ?.querySelectorAll<HTMLDetailsElement>("details[open]")
      .forEach((details) => details.removeAttribute("open"));
    document
      .querySelectorAll<HTMLDetailsElement>(
        "#mobile-navigation-drawer details[open]",
      )
      .forEach((details) => details.removeAttribute("open"));

    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
  }, []);

  useEffect(() => {
    const closeFrame = window.requestAnimationFrame(closeMenus);
    return () => window.cancelAnimationFrame(closeFrame);
  }, [pathname, closeMenus]);

  useEffect(() => {
    if (!isMobileMenuOpen) return;

    const previousBodyOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeMenus();
    };

    window.addEventListener("keydown", handleEscape);

    return () => {
      document.body.style.overflow = previousBodyOverflow;
      window.removeEventListener("keydown", handleEscape);
    };
  }, [isMobileMenuOpen, closeMenus]);

  useEffect(() => {
    let frame = 0;
    const updateScrolledState = () => {
      window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(() => setIsScrolled(window.scrollY > 16));
    };
    updateScrolledState();
    window.addEventListener("scroll", updateScrolledState, { passive: true });
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", updateScrolledState);
    };
  }, []);

  useEffect(() => {
    let active = true;
    const client = studentSupabase();
    async function refreshName() {
      const session = await client.auth.getSession();
      const token = session.data.session?.access_token;
      if (!token) { if (active) setAccountName(""); return; }
      const response = await fetch("/api/auth/validate", { headers: { authorization: `Bearer ${token}` }, cache: "no-store" });
      const body = await response.json().catch(() => ({}));
      if (!active) return;
      if (!response.ok) { setAccountName(""); return; }
      setAccountName(String(body.profile?.first_name || body.profile?.email?.split("@")[0] || ""));
    }
    void refreshName();
    const listener = client.auth.onAuthStateChange(() => { window.setTimeout(() => void refreshName(), 0); });
    const refreshFromEvent = () => void refreshName();
    window.addEventListener("efovi:auth-changed", refreshFromEvent);
    return () => { active = false; listener.data.subscription.unsubscribe(); window.removeEventListener("efovi:auth-changed", refreshFromEvent); };
  }, []);

  if (pathname.startsWith("/admin")) return null;

  return (
    <>
      <header
        ref={headerRef}
        className={`sticky top-0 z-50 border-b transition-[background-color,border-color,box-shadow,backdrop-filter] duration-300 ${isScrolled ? "border-white/45 bg-white/55 shadow-sm shadow-violet-950/5 backdrop-blur-md" : "border-violet-100/80 bg-white/90 backdrop-blur-xl"}`}
      >
        <MobileHeader
          isMenuOpen={isMobileMenuOpen}
          onOpenMenu={() => setIsMobileMenuOpen(true)}
          onNavigate={closeMenus}
          accountName={accountName}
        />

        <div className="mx-auto hidden w-full max-w-none items-center justify-between gap-2 px-3 py-3 sm:gap-4 sm:px-6 sm:py-4 lg:grid lg:grid-cols-[auto_minmax(0,1fr)_auto] lg:gap-4 lg:px-5 xl:gap-6 xl:px-7 2xl:px-8">
          <Link
            href="/"
            onClick={closeMenus}
            className="flex shrink-0 items-center"
            aria-label="Inicio EFOVI"
          >
            <Image
              src="/efovi-logo-oficial.jpeg"
              alt="EFOVI - Escuela de Formación para la Vida"
              width={500}
              height={200}
              className="h-auto w-24 rounded-sm object-contain shadow-lg shadow-violet-950/15 sm:w-44 lg:w-52"
              priority
            />
          </Link>

          <DesktopNavigation
            key={pathname}
            pathname={pathname}
            onNavigate={closeMenus}
            navigation={currentNavigation}
          />

          <div className="flex items-center gap-1.5 sm:gap-2 lg:justify-self-end">
            {accountName ? <AccountMenu name={accountName} onNavigate={closeMenus} /> : <Link href="/ingresar" onClick={closeMenus} className="inline-flex rounded-full px-3 py-2 text-xs font-semibold text-violet-950 transition hover:bg-violet-50 sm:px-4 sm:text-sm">Mi Cuenta</Link>}
            <Link
              href="/inscripcion"
              onClick={closeMenus}
              className="rounded-full bg-[#5f168f] px-3 py-2 text-xs font-bold text-white shadow-lg shadow-violet-950/25 transition hover:bg-[#310b63] sm:px-5 sm:py-2.5 sm:text-sm"
            >
              MEMBRESÍA
            </Link>
          </div>
        </div>
      </header>
      <MobileDrawer
        isOpen={isMobileMenuOpen}
        onClose={closeMenus}
        onNavigate={closeMenus}
        pathname={pathname}
        navigation={currentNavigation}
      />
    </>
  );
}

export function SiteHeader({navigation=siteNavigation}:{navigation?:NavigationItem[]}){
  const pathname=usePathname();
  if(pathname==="/mi-panel"||pathname.startsWith("/mi-panel/")||pathname==="/app/mi-panel"||pathname.startsWith("/app/mi-panel/"))return null;
  return <SiteHeaderContent navigation={navigation}/>;
}
