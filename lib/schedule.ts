import { businessConfig } from "@/data/business";
import { blockedDeliveryDates, deliverySlotCapacity } from "@/data/schedule";
import type { DeliverySlot } from "@/types";

/**
 * Calendario de despacho.
 *
 * Reglas que no pueden relajarse:
 * - Solo se despacha en los días declarados en `businessConfig.deliveryDays`.
 * - Nunca se entrega el mismo día, aunque sobre tiempo en el reloj.
 * - Entre el pedido y la entrega deben mediar al menos `advanceHours` horas.
 * - Una fecha bloqueada no se ofrece, sea feriado, viaje o agenda llena.
 *
 * Todo se calcula en horario de Santiago. El navegador de un cliente puede
 * estar en otra zona horaria y la fecha de entrega es un hecho local.
 */

const TIME_ZONE = "America/Santiago";

/** Lunes = 1 … domingo = 7, en los mismos términos que `deliveryDays`. */
const DAY_NAMES = [
  "domingo",
  "lunes",
  "martes",
  "miércoles",
  "jueves",
  "viernes",
  "sábado",
] as const;

/** Partes de una fecha tal como se viven en Santiago. */
const santiagoParts = (date: Date) => {
  const formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
  const parts = Object.fromEntries(
    formatter.formatToParts(date).map((part) => [part.type, part.value]),
  );
  return {
    isoDate: `${parts.year}-${parts.month}-${parts.day}`,
    hour: Number(parts.hour),
    minute: Number(parts.minute),
  };
};

/** "2026-12-30" → Date al mediodía UTC, estable frente a cambios de hora. */
const fromIsoDate = (isoDate: string): Date =>
  new Date(`${isoDate}T12:00:00Z`);

/** "2026-12-30" → "martes" */
export const weekdayName = (isoDate: string): string =>
  DAY_NAMES[fromIsoDate(isoDate).getUTCDay()];

/** Suma días naturales a una fecha ISO. */
const addDays = (isoDate: string, days: number): string => {
  const date = fromIsoDate(isoDate);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
};

/** ¿El negocio reparte ese día de la semana? */
export const isDeliveryWeekday = (isoDate: string): boolean =>
  (businessConfig.deliveryDays as readonly string[]).includes(
    weekdayName(isoDate),
  );

/** Fechas retiradas a mano: feriados, agenda cerrada, imprevistos. */
export const isBlockedDate = (isoDate: string): boolean =>
  blockedDeliveryDates.includes(isoDate);

/**
 * Primera fecha que respeta la anticipación mínima.
 *
 * La entrega comienza a las 13:00. Si faltan menos de `advanceHours` horas
 * para ese momento, la jornada ya no alcanza a prepararse. El mismo día queda
 * descartado siempre, incluso cuando el reloj todavía lo permitiría.
 */
export const earliestDeliveryDate = (now: Date): string => {
  const { isoDate, hour, minute } = santiagoParts(now);
  const [openHour, openMinute] = businessConfig.deliveryWindow.from
    .split(":")
    .map(Number);

  // Horas que faltan hasta que abra la ventana de mañana.
  const minutesNow = hour * 60 + minute;
  const minutesOpen = openHour * 60 + openMinute;
  const minutesUntilTomorrowOpen = 24 * 60 - minutesNow + minutesOpen;

  const alcanzaManana =
    minutesUntilTomorrowOpen >= businessConfig.advanceHours * 60;

  // Nunca el mismo día: se parte desde mañana como mínimo.
  return addDays(isoDate, alcanzaManana ? 1 : 2);
};

/** Cupos restantes de una jornada. `null` cuando no se lleva control. */
export const remainingCapacity = (isoDate: string): number | null =>
  deliverySlotCapacity[isoDate] ?? null;

/**
 * Jornadas ofrecibles a partir de `now`, en orden cronológico.
 *
 * `weeks` acota la ventana que se dibuja en el calendario.
 */
export const listDeliverySlots = (
  now: Date,
  weeks = 4,
): DeliverySlot[] => {
  const first = earliestDeliveryDate(now);
  const slots: DeliverySlot[] = [];

  for (let offset = 0; offset < weeks * 7; offset += 1) {
    const isoDate = addDays(first, offset);
    if (!isDeliveryWeekday(isoDate)) continue;

    const capacity = remainingCapacity(isoDate);
    const blocked = isBlockedDate(isoDate);
    const sinCupos = capacity !== null && capacity <= 0;

    slots.push({
      isoDate,
      weekday: weekdayName(isoDate),
      available: !blocked && !sinCupos,
      remainingCapacity: capacity,
      unavailableReason: blocked
        ? "No repartimos ese día"
        : sinCupos
          ? "Jornada completa"
          : null,
    });
  }

  return slots;
};

/** ¿Esta fecha puede elegirse ahora mismo? */
export const isSelectableDate = (isoDate: string, now: Date): boolean =>
  listDeliverySlots(now).some(
    (slot) => slot.isoDate === isoDate && slot.available,
  );

/** "martes 30 de diciembre" */
export const formatDeliveryDate = (isoDate: string): string => {
  const date = fromIsoDate(isoDate);
  return new Intl.DateTimeFormat("es-CL", {
    timeZone: "UTC",
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(date);
};

/** "martes 30 de diciembre, 13:00 a 19:00 hrs" */
export const formatDeliverySlot = (isoDate: string): string =>
  `${formatDeliveryDate(isoDate)}, ${businessConfig.deliveryWindow.from} a ${
    businessConfig.deliveryWindow.to
  } hrs`;
