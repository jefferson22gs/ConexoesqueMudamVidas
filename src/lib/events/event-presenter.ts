import type { EventRecord } from "../types/domain.ts";
import { sanitizeHttpsOnlyUrl } from "../security/urls.ts";

export interface PresentedEventAction {
  kind: "closed" | "external_registration" | "interest" | "info_only";
  label: string;
  href: string | null;
  isExternal: boolean;
  hasConfirmedSchedule: boolean;
  formattedDateRange: string | null;
  statusBadge: string;
}

export function isEventEnded(event: EventRecord, now: Date = new Date()): boolean {
  if (event.event_status === "encerrado" || event.event_status === "cancelado") {
    return true;
  }
  const referenceIso = event.ends_at ?? event.starts_at;
  if (!referenceIso) return false;
  const parsed = new Date(referenceIso);
  if (Number.isNaN(parsed.getTime())) return false;
  return parsed.getTime() < now.getTime();
}

export function formatEventSchedule(
  startsAt: string | null,
  endsAt: string | null,
  timezone = "America/Sao_Paulo"
): string | null {
  if (!startsAt) return null;
  const start = new Date(startsAt);
  if (Number.isNaN(start.getTime())) return null;

  const dateFmt = new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    timeZone: timezone,
  });
  const timeFmt = new Intl.DateTimeFormat("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: timezone,
  });

  const startDateStr = dateFmt.format(start);
  const startTimeStr = timeFmt.format(start);

  if (!endsAt) {
    return `${startDateStr}, às ${startTimeStr}`;
  }

  const end = new Date(endsAt);
  if (Number.isNaN(end.getTime())) {
    return `${startDateStr}, às ${startTimeStr}`;
  }

  const endDateStr = dateFmt.format(end);
  const endTimeStr = timeFmt.format(end);

  if (startDateStr === endDateStr) {
    return `${startDateStr}, das ${startTimeStr} às ${endTimeStr}`;
  }
  return `${startDateStr} (${startTimeStr}) a ${endDateStr} (${endTimeStr})`;
}

export function presentEventAction(
  event: EventRecord,
  now: Date = new Date()
): PresentedEventAction {
  const formattedDateRange = formatEventSchedule(
    event.starts_at,
    event.ends_at,
    event.timezone || "America/Sao_Paulo"
  );
  const hasConfirmedSchedule =
    event.event_status === "confirmado" && Boolean(formattedDateRange);

  if (event.event_status === "cancelado") {
    return {
      kind: "closed",
      label: "Evento cancelado",
      href: null,
      isExternal: false,
      hasConfirmedSchedule: false,
      formattedDateRange,
      statusBadge: "Cancelado",
    };
  }

  if (isEventEnded(event, now)) {
    return {
      kind: "closed",
      label: "Evento encerrado",
      href: null,
      isExternal: false,
      hasConfirmedSchedule: false,
      formattedDateRange,
      statusBadge: "Encerrado",
    };
  }

  const safeExternalUrl = sanitizeHttpsOnlyUrl(event.external_registration_url);
  if (event.participation_mode === "inscricao_externa" && safeExternalUrl) {
    return {
      kind: "external_registration",
      label: "Inscrever-se",
      href: safeExternalUrl,
      isExternal: true,
      hasConfirmedSchedule,
      formattedDateRange,
      statusBadge: hasConfirmedSchedule ? "Agenda confirmada" : "Inscrições abertas",
    };
  }

  if (event.participation_mode === "informativo") {
    return {
      kind: "info_only",
      label: "Mais informações",
      href: `/contato?interesse=${event.audience_type === "casais" ? "evento_casais" : "evento_mulheres"}&evento=${encodeURIComponent(event.slug)}`,
      isExternal: false,
      hasConfirmedSchedule,
      formattedDateRange,
      statusBadge: hasConfirmedSchedule ? "Confirmado" : "Em preparação",
    };
  }

  return {
    kind: "interest",
    label: "Tenho interesse",
    href: `/contato?interesse=${event.audience_type === "casais" ? "evento_casais" : "evento_mulheres"}&evento=${encodeURIComponent(event.slug)}`,
    isExternal: false,
    hasConfirmedSchedule,
    formattedDateRange,
    statusBadge: hasConfirmedSchedule ? "Agenda confirmada" : "Em planejamento",
  };
}
