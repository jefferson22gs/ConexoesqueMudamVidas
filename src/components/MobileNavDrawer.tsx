"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import {
  buildNavGroups,
  DEFAULT_PILLAR_NAV_ITEMS,
  HEADER_CTA,
  type PillarNavSeed,
} from "./nav-items";
import { InstallAppButton } from "./pwa/InstallAppButton";

interface MobileNavDrawerProps {
  brandName: string;
  pillars?: PillarNavSeed[];
}

/**
 * Drawer de navegação mobile construído com `<dialog>` modal nativo + scroll-snap
 * horizontal e `IntersectionObserver`, seguindo o guia `navigation-drawer` do Modern Web Guidance.
 */
export function MobileNavDrawer({
  brandName,
  pillars = DEFAULT_PILLAR_NAV_ITEMS,
}: MobileNavDrawerProps) {
  const pathname = usePathname();
  const drawerId = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const sheetRef = useRef<HTMLElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [isOpen, setIsOpen] = useState(false);

  const navGroups = buildNavGroups(pillars);

  const closeDrawer = useCallback(() => {
    const dialog = dialogRef.current;
    const scroller = scrollerRef.current;
    if (!dialog || !scroller || !dialog.open) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      dialog.close();
      setIsOpen(false);
      return;
    }
    scroller.scrollTo({ left: scroller.offsetWidth, behavior: "auto" });
  }, []);

  const openDrawer = useCallback(async () => {
    const dialog = dialogRef.current;
    const scroller = scrollerRef.current;
    if (!dialog || !scroller || dialog.open) return;

    dialog.showModal();
    setIsOpen(true);

    if (
      typeof CSS !== "undefined" &&
      !CSS.supports("scroll-initial-target", "nearest")
    ) {
      scroller.scrollTo({ left: scroller.offsetWidth, behavior: "instant" });
      await new Promise<void>((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
      );
    }

    scroller.scrollTo({ left: 0, behavior: "auto" });
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog?.open) {
      dialog.close();
    }
  }, [pathname]);

  useEffect(() => {
    const dialog = dialogRef.current;
    const scroller = scrollerRef.current;
    const sheet = sheetRef.current;
    if (!dialog || !scroller || !sheet) return;

    const visibleThreshold = Math.min(0.05, 1 / Math.max(window.innerWidth, 320));
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries.at(-1);
        if (!entry || !dialog.open) return;
        if (entry.intersectionRatio < visibleThreshold) {
          dialog.close();
          setIsOpen(false);
        } else if (entry.intersectionRatio >= 0.98) {
          setIsOpen(true);
        }
      },
      { root: dialog, threshold: [visibleThreshold, 1] }
    );
    observer.observe(sheet);

    const hasScrollTimeline =
      typeof CSS !== "undefined" && CSS.supports("animation-timeline: scroll()");
    const onScroll = () => {
      if (!sheet.offsetWidth) return;
      const ratio = Math.max(
        0,
        Math.min(1, 1 - scroller.scrollLeft / sheet.offsetWidth)
      );
      dialog.style.setProperty("--drawer-backdrop", String(ratio));
    };
    if (!hasScrollTimeline) {
      scroller.addEventListener("scroll", onScroll, { passive: true });
    }

    const onCancel = (event: Event) => {
      if (event.cancelable) {
        event.preventDefault();
        closeDrawer();
      }
    };
    const onNativeClose = () => {
      setIsOpen(false);
      triggerRef.current?.focus();
    };
    const onBackdropClick = (event: MouseEvent) => {
      if (event.target instanceof Node && !sheet.contains(event.target)) {
        closeDrawer();
      }
    };

    dialog.addEventListener("cancel", onCancel);
    dialog.addEventListener("close", onNativeClose);
    dialog.addEventListener("click", onBackdropClick);

    return () => {
      observer.disconnect();
      if (!hasScrollTimeline) {
        scroller.removeEventListener("scroll", onScroll);
      }
      dialog.removeEventListener("cancel", onCancel);
      dialog.removeEventListener("close", onNativeClose);
      dialog.removeEventListener("click", onBackdropClick);
    };
  }, [closeDrawer]);

  const directGroups = navGroups.filter((g) => g.href && !g.items);
  const nestedGroups = navGroups.filter((g) => g.items && g.items.length > 0);

  return (
    <div className="xl:hidden">
      <button
        ref={triggerRef}
        type="button"
        onClick={openDrawer}
        aria-label="Abrir menu de navegação"
        aria-expanded={isOpen}
        aria-controls={drawerId}
        className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-2 rounded-[10px] border border-ink bg-surface px-3 text-sm font-medium text-ink transition-colors hover:bg-sand"
      >
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          aria-hidden="true"
        >
          <path d="M4 7h16M4 12h16M4 17h16" />
        </svg>
        <span>Menu</span>
      </button>

      <dialog
        ref={dialogRef}
        id={drawerId}
        className="Drawer"
        aria-label={`Menu de navegação — ${brandName}`}
      >
        <div ref={scrollerRef} className="Drawer-scroller">
          <nav ref={sheetRef} className="Drawer-sheet" aria-label="Navegação móvel">
            <div className="flex items-center justify-between border-b border-border-subtle px-5 py-4">
              <span className="font-editorial text-xl font-semibold text-ink">
                {brandName}
              </span>
              <button
                type="button"
                onClick={closeDrawer}
                autoFocus
                aria-label="Fechar menu"
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-ink/30 bg-canvas text-ink transition-colors hover:bg-sand"
              >
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  aria-hidden="true"
                >
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              </button>
            </div>

            <div className="space-y-5 px-4 py-4">
              <div>
                <Link
                  href="/"
                  onClick={closeDrawer}
                  aria-current={pathname === "/" ? "page" : undefined}
                  className={`flex min-h-[44px] items-center rounded-lg px-3.5 text-base font-medium transition-colors ${
                    pathname === "/"
                      ? "bg-sand text-ink underline decoration-gold decoration-2 underline-offset-4"
                      : "text-ink/90 hover:bg-canvas"
                  }`}
                >
                  Início
                </Link>
              </div>

              {nestedGroups.map((group) => (
                <div key={group.label}>
                  <p className="px-3.5 pb-1 text-[0.72rem] font-semibold tracking-[0.16em] text-gold-deep uppercase">
                    {group.label}
                  </p>
                  <ul className="flex flex-col gap-0.5">
                    {group.items!.map((item) => {
                      const active =
                        pathname === item.href ||
                        (item.href !== "/pilares" &&
                          pathname.startsWith(`${item.href}/`));
                      return (
                        <li key={`${group.label}-${item.href}`}>
                          <Link
                            href={item.href}
                            onClick={closeDrawer}
                            aria-current={active ? "page" : undefined}
                            className={`flex min-h-[44px] items-center rounded-lg px-3.5 text-[0.95rem] font-medium transition-colors ${
                              active
                                ? "bg-sand text-ink underline decoration-gold decoration-2 underline-offset-4"
                                : "text-ink/90 hover:bg-canvas"
                            }`}
                          >
                            {item.label}
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}

              <div>
                <p className="px-3.5 pb-1 text-[0.72rem] font-semibold tracking-[0.16em] text-gold-deep uppercase">
                  Atuação e parcerias
                </p>
                <ul className="flex flex-col gap-0.5">
                  {directGroups.map((group) => {
                    const href = group.href!;
                    const active =
                      pathname === href || pathname.startsWith(`${href}/`);
                    const mobileLabel =
                      href === "/acoes-sociais" ? "Ações sociais" : group.label;
                    return (
                      <li key={href}>
                        <Link
                          href={href}
                          onClick={closeDrawer}
                          aria-current={active ? "page" : undefined}
                          className={`flex min-h-[44px] items-center rounded-lg px-3.5 text-[0.95rem] font-medium transition-colors ${
                            active
                              ? "bg-sand text-ink underline decoration-gold decoration-2 underline-offset-4"
                              : "text-ink/90 hover:bg-canvas"
                          }`}
                        >
                          {mobileLabel}
                        </Link>
                      </li>
                    );
                  })}
                  <li>
                    <Link
                      href="/contato"
                      onClick={closeDrawer}
                      aria-current={pathname === "/contato" ? "page" : undefined}
                      className={`flex min-h-[44px] items-center rounded-lg px-3.5 text-[0.95rem] font-medium transition-colors ${
                        pathname === "/contato"
                          ? "bg-sand text-ink underline decoration-gold decoration-2 underline-offset-4"
                          : "text-ink/90 hover:bg-canvas"
                      }`}
                    >
                      Contato
                    </Link>
                  </li>
                </ul>
              </div>
            </div>

            <div className="flex flex-col gap-2.5 border-t border-border-subtle bg-canvas/60 p-4">
              <InstallAppButton className="w-full" onTrigger={closeDrawer} />
              <Link
                href={HEADER_CTA.href}
                onClick={closeDrawer}
                className="btn-primary w-full"
              >
                {HEADER_CTA.label}
              </Link>
            </div>
          </nav>
        </div>
      </dialog>
    </div>
  );
}
