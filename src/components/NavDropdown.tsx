"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import type { NavLinkItem } from "./nav-items";

interface NavDropdownProps {
  label: string;
  items: NavLinkItem[];
  alignEnd?: boolean;
}

/**
 * Dropdown acessível de navegação no padrão disclosure (guia `navbar` do Modern Web Guidance):
 * - Usa `<button aria-expanded aria-controls>` seguido imediatamente pela lista de links
 * - Sem `role="menu"` ou `aria-haspopup="menu"`, mantendo links na ordem natural de `Tab`
 * - Fecha com `Escape` (devolvendo foco ao botão), clique fora, foco saindo do grupo ou troca de rota
 */
export function NavDropdown({
  label,
  items,
  alignEnd = false,
}: NavDropdownProps) {
  const pathname = usePathname();
  const panelId = useId();
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);

  const isGroupActive = items.some((item) => {
    if (item.href === "/") return pathname === "/";
    return pathname === item.href || pathname.startsWith(`${item.href}/`);
  });

  // Fecha automaticamente ao clicar fora ou pressionar Escape
  useEffect(() => {
    if (!open) return;

    const onPointerDown = (event: PointerEvent) => {
      if (
        event.target instanceof Node &&
        containerRef.current &&
        !containerRef.current.contains(event.target)
      ) {
        setOpen(false);
      }
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const handleBlur = (event: React.FocusEvent<HTMLDivElement>) => {
    if (
      open &&
      event.relatedTarget instanceof Node &&
      containerRef.current &&
      !containerRef.current.contains(event.relatedTarget)
    ) {
      setOpen(false);
    }
  };

  return (
    <div
      ref={containerRef}
      onBlur={handleBlur}
      className="relative"
    >
      <button
        ref={triggerRef}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((prev) => !prev)}
        className={`inline-flex min-h-[40px] items-center gap-1 whitespace-nowrap rounded-lg px-2.5 py-2 text-[0.88rem] font-medium transition-colors ${
          isGroupActive
            ? "bg-sand/85 text-ink underline decoration-gold decoration-2 underline-offset-4"
            : "text-ink hover:bg-canvas hover:text-gold-deep"
        }`}
      >
        <span>{label}</span>
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className={`transition-transform duration-150 ${open ? "rotate-180" : ""}`}
        >
          <path d="M6 9l6 6 6-6" />
        </svg>
      </button>

      {open ? (
        <div
          id={panelId}
          className={`absolute top-full z-50 mt-1.5 w-[min(17.5rem,90dvw)] rounded-[12px] border border-ink/15 bg-surface p-2 shadow-[0_18px_36px_-18px_rgba(26,24,22,0.34)] ${
            alignEnd ? "right-0" : "left-0"
          }`}
        >
          <ul className="flex flex-col gap-0.5">
            {items.map((item) => {
              const isActive =
                pathname === item.href ||
                (item.href !== "/pilares" &&
                  pathname.startsWith(`${item.href}/`));
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={isActive ? "page" : undefined}
                    onClick={() => setOpen(false)}
                    className={`flex min-h-[44px] flex-col justify-center rounded-lg px-3 py-2 text-left transition-colors ${
                      isActive
                        ? "bg-sand/85 text-ink underline decoration-gold decoration-2 underline-offset-4"
                        : "text-ink hover:bg-canvas hover:text-gold-deep"
                    }`}
                  >
                    <span className="text-sm font-medium leading-snug">
                      {item.label}
                    </span>
                    {item.description ? (
                      <span className="mt-0.5 text-xs leading-snug text-muted no-underline">
                        {item.description}
                      </span>
                    ) : null}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
