interface EditorialSectionHeaderProps {
  title: string;
  subtitle?: string | null;
  eyebrow?: string | null;
  align?: "center" | "left";
  headingLevel?: "h1" | "h2";
}

export function EditorialSectionHeader({
  title,
  subtitle,
  eyebrow,
  align = "center",
  headingLevel = "h2",
}: EditorialSectionHeaderProps) {
  const Heading = headingLevel;

  if (align === "left") {
    return (
      <div className="max-w-[65ch]">
        {eyebrow ? (
          <div className="mb-3">
            <p className="text-xs font-semibold tracking-[0.18em] text-gold-deep uppercase">
              {eyebrow}
            </p>
            <div className="mt-2 h-[2px] w-12 bg-gold" aria-hidden="true" />
          </div>
        ) : null}
        <Heading className="font-editorial text-3xl leading-[1.12] font-semibold tracking-[-0.01em] text-ink sm:text-4xl lg:text-[2.75rem]">
          {title}
        </Heading>
        {subtitle ? (
          <p className="mt-3 text-base leading-relaxed text-muted sm:text-[1.0625rem]">
            {subtitle}
          </p>
        ) : null}
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl text-center">
      {eyebrow ? (
        <p className="mb-2 text-xs font-semibold tracking-[0.18em] text-gold-deep uppercase">
          {eyebrow}
        </p>
      ) : null}
      <div className="flex items-center justify-center gap-4 sm:gap-6">
        <span
          className="hidden h-[1.5px] w-16 shrink-0 bg-gold sm:inline-block md:w-28"
          aria-hidden="true"
        />
        <Heading className="font-editorial text-3xl leading-[1.12] font-semibold tracking-[-0.01em] text-ink sm:text-4xl lg:text-[2.85rem]">
          {title}
        </Heading>
        <span
          className="hidden h-[1.5px] w-16 shrink-0 bg-gold sm:inline-block md:w-28"
          aria-hidden="true"
        />
      </div>
      {subtitle ? (
        <p className="mx-auto mt-3 max-w-[58ch] text-base leading-relaxed text-muted">
          {subtitle}
        </p>
      ) : null}
    </div>
  );
}
