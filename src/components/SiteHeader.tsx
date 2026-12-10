"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BrandMark } from "./BrandMark";
import { MobileNavDrawer } from "./MobileNavDrawer";
import { PRIMARY_NAV_ITEMS } from "./nav-items";

interface SiteHeaderProps {
  brandName: string;
}

export function SiteHeader({ brandName }: SiteHeaderProps) {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 border-b border-gold/55 bg-surface/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-[1260px] items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:min-h-[72px] lg:px-8">
        <BrandMark brandName={brandName} />

        <nav
          aria-label="Navegação principal"
          className="hidden items-center gap-1 xl:flex"
        >
          {PRIMARY_NAV_ITEMS.map((item) => {
            const isActive =
              pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={`rounded-lg px-3 py-2 text-[0.92rem] font-medium transition-colors ${
                  isActive
                    ? "bg-sand/85 text-ink underline decoration-gold decoration-2 underline-offset-4"
                    : "text-ink hover:bg-canvas hover:text-gold-deep"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2.5">
          <Link
            href="/contato"
            className="btn-primary hidden min-h-[42px] px-5 py-2 text-sm sm:inline-flex"
          >
            Entre em contato
          </Link>
          <MobileNavDrawer brandName={brandName} />
        </div>
      </div>
    </header>
  );
}
