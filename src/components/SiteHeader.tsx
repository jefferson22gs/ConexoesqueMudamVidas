"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BrandMark } from "./BrandMark";
import { MobileNavDrawer } from "./MobileNavDrawer";
import { NavDropdown } from "./NavDropdown";
import {
  buildNavGroups,
  DEFAULT_PILLAR_NAV_ITEMS,
  HEADER_CTA,
  type PillarNavSeed,
} from "./nav-items";

interface SiteHeaderProps {
  brandName: string;
  pillars?: PillarNavSeed[];
}

export function SiteHeader({
  brandName,
  pillars = DEFAULT_PILLAR_NAV_ITEMS,
}: SiteHeaderProps) {
  const pathname = usePathname();
  const navGroups = buildNavGroups(pillars);

  return (
    <header className="safe-header sticky top-0 z-40 border-b border-gold/55 bg-surface/95 backdrop-blur-sm">
      <div className="safe-x mx-auto flex max-w-[1260px] items-center justify-between gap-3 py-3 lg:min-h-[72px]">
        <div className="shrink-0">
          <BrandMark brandName={brandName} />
        </div>

        <nav
          aria-label="Navegação principal"
          className="hidden items-center gap-0.5 xl:flex"
        >
          {navGroups.map((group, index) => {
            if (group.items && group.items.length > 0) {
              return (
                <NavDropdown
                  key={group.label}
                  label={group.label}
                  items={group.items}
                  alignEnd={index >= navGroups.length - 3}
                />
              );
            }

            if (!group.href) return null;
            const isActive =
              pathname === group.href || pathname.startsWith(`${group.href}/`);
            return (
              <Link
                key={group.href}
                href={group.href}
                aria-current={isActive ? "page" : undefined}
                className={`inline-flex min-h-[40px] items-center whitespace-nowrap rounded-lg px-2.5 py-2 text-[0.88rem] font-medium transition-colors ${
                  isActive
                    ? "bg-sand/85 text-ink underline decoration-gold decoration-2 underline-offset-4"
                    : "text-ink hover:bg-canvas hover:text-gold-deep"
                }`}
              >
                {group.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex shrink-0 items-center gap-2.5">
          <Link
            href={HEADER_CTA.href}
            className="btn-primary hidden min-h-[42px] whitespace-nowrap px-4 py-2 text-sm sm:inline-flex"
          >
            {HEADER_CTA.label}
          </Link>
          <MobileNavDrawer brandName={brandName} pillars={pillars} />
        </div>
      </div>
    </header>
  );
}
