"use client";

import { useMemo } from "react";

import { Notice } from "@/components/ui/Notice";
import { deliveryWindowLabel } from "@/data/business";
import { useMinuteClock } from "@/hooks/useMinuteClock";
import {
  formatDeliveryDate,
  isSelectableDate,
  listDeliverySlots,
} from "@/lib/schedule";
import { useOrder } from "@/store/order-store";

/** "martes 12" para el botón; la fecha completa queda en el aria-label. */
const shortLabel = (isoDate: string): { weekday: string; day: string } => {
  const [, , day] = isoDate.split("-");
  const full = formatDeliveryDate(isoDate);
  return { weekday: full.split(",")[0], day: String(Number(day)) };
};

/**
 * Calendario de despacho.
 *
 * Las jornadas se calculan contra la hora real del cliente, de modo que el
 * primer día ofrecido se corre solo conforme pasa el tiempo. El cálculo vive
 * en el cliente: en el servidor no se conoce "ahora" sin romper el prerender.
 */
export function DeliveryDatePicker() {
  const { delivery, setDelivery } = useOrder();
  const now = useMinuteClock();

  const slots = useMemo(() => (now ? listDeliverySlots(now) : []), [now]);

  // La jornada elegida puede dejar de servir mientras la página sigue
  // abierta: se cumple el plazo de anticipación o el negocio la bloquea. Se
  // comprueba en cada render, sin guardar la conclusión, de modo que el
  // pedido nunca viaje con una fecha vencida.
  const selectedDate =
    now !== null &&
    delivery.deliveryDate !== null &&
    isSelectableDate(delivery.deliveryDate, now)
      ? delivery.deliveryDate
      : null;
  const seleccionVencida = delivery.deliveryDate !== null && selectedDate === null;

  if (now === null) {
    return (
      <p className="text-[0.86rem] text-charcoal-muted">
        Cargando las fechas disponibles…
      </p>
    );
  }

  const available = slots.filter((slot) => slot.available);

  if (available.length === 0) {
    return (
      <Notice tone="warning" icon="alert">
        Por ahora no hay jornadas abiertas. Escríbenos por WhatsApp y
        coordinamos la entrega contigo.
      </Notice>
    );
  }

  return (
    <div>
      {seleccionVencida ? (
        <div className="mb-3">
          <Notice tone="warning" icon="alert">
            La fecha que habías elegido ya no alcanza a prepararse. Elige otra
            jornada.
          </Notice>
        </div>
      ) : null}

      <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4" role="list">
        {slots.map((slot) => {
          const { weekday, day } = shortLabel(slot.isoDate);
          const selected = selectedDate === slot.isoDate;
          const quedanPocos =
            slot.remainingCapacity !== null && slot.remainingCapacity <= 3;

          return (
            <li key={slot.isoDate}>
              <button
                type="button"
                disabled={!slot.available}
                aria-pressed={selected}
                aria-label={`${formatDeliveryDate(slot.isoDate)}${
                  slot.available ? "" : ` — ${slot.unavailableReason}`
                }`}
                onClick={() => setDelivery({ deliveryDate: slot.isoDate })}
                className={`w-full rounded-[var(--radius-field)] border px-3 py-2.5 text-left transition ${
                  selected
                    ? "border-charcoal bg-charcoal text-ivory"
                    : slot.available
                      ? "border-leather/30 bg-ivory hover:border-copper"
                      : "cursor-not-allowed border-leather/15 bg-cream opacity-55"
                }`}
              >
                <span className="block text-[0.74rem] uppercase tracking-wide opacity-80">
                  {weekday}
                </span>
                <span className="block text-[1.05rem] font-bold leading-tight">
                  {day}
                </span>
                {slot.available ? (
                  quedanPocos ? (
                    <span
                      className={`block text-[0.7rem] ${
                        selected ? "text-copper" : "text-leather"
                      }`}
                    >
                      Quedan {slot.remainingCapacity}
                    </span>
                  ) : null
                ) : (
                  <span className="block text-[0.7rem] text-charcoal-muted">
                    {slot.unavailableReason}
                  </span>
                )}
              </button>
            </li>
          );
        })}
      </ul>

      <p className="mt-3 text-[0.8rem] text-charcoal-muted" aria-live="polite">
        {selectedDate ? (
          <>
            Entregamos el{" "}
            <span className="font-semibold text-charcoal">
              {formatDeliveryDate(selectedDate)}
            </span>
            , entre {deliveryWindowLabel}.
          </>
        ) : (
          <>Elige el día de tu entrega. Repartimos entre {deliveryWindowLabel}.</>
        )}
      </p>
    </div>
  );
}
