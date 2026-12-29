import { afterEach, describe, expect, it, vi } from "vitest";

import { blockedDeliveryDates, deliverySlotCapacity } from "@/data/schedule";
import {
  earliestDeliveryDate,
  formatDeliveryDate,
  formatDeliverySlot,
  isDeliveryWeekday,
  isSelectableDate,
  listDeliverySlots,
  weekdayName,
} from "@/lib/schedule";

/** Un instante concreto en horario de Santiago (UTC−3 en verano). */
const santiago = (iso: string) => new Date(`${iso}-03:00`);

afterEach(() => {
  blockedDeliveryDates.length = 0;
  for (const key of Object.keys(deliverySlotCapacity)) {
    delete deliverySlotCapacity[key];
  }
  vi.useRealTimers();
});

describe("días de reparto", () => {
  it("reconoce el día de la semana de una fecha", () => {
    expect(weekdayName("2027-01-11")).toBe("lunes");
    expect(weekdayName("2027-01-12")).toBe("martes");
    expect(weekdayName("2027-01-16")).toBe("sábado");
  });

  it("solo son hábiles martes, jueves, viernes y sábado", () => {
    expect(isDeliveryWeekday("2027-01-12")).toBe(true); // martes
    expect(isDeliveryWeekday("2027-01-14")).toBe(true); // jueves
    expect(isDeliveryWeekday("2027-01-15")).toBe(true); // viernes
    expect(isDeliveryWeekday("2027-01-16")).toBe(true); // sábado
    expect(isDeliveryWeekday("2027-01-11")).toBe(false); // lunes
    expect(isDeliveryWeekday("2027-01-13")).toBe(false); // miércoles
    expect(isDeliveryWeekday("2027-01-17")).toBe(false); // domingo
  });
});

describe("anticipación mínima de 14 horas", () => {
  it("nunca ofrece el mismo día", () => {
    // Lunes a las 02:00: faltarían 35 horas para el reparto de hoy, pero el
    // mismo día no se despacha en ningún caso.
    expect(earliestDeliveryDate(santiago("2027-01-11T02:00"))).toBe("2027-01-12");
  });

  it("pedido temprano alcanza el reparto del día siguiente", () => {
    // Lunes 10:00 → faltan 27 horas para las 13:00 del martes.
    expect(earliestDeliveryDate(santiago("2027-01-11T10:00"))).toBe("2027-01-12");
  });

  it("pedido en el límite todavía alcanza el día siguiente", () => {
    // Lunes 23:00 → faltan exactamente 14 horas para las 13:00 del martes.
    expect(earliestDeliveryDate(santiago("2027-01-11T23:00"))).toBe("2027-01-12");
  });

  it("pasado el límite se corre un día más", () => {
    // Lunes 23:30 → quedan 13,5 horas: insuficiente.
    expect(earliestDeliveryDate(santiago("2027-01-11T23:30"))).toBe("2027-01-13");
  });
});

describe("jornadas ofrecidas", () => {
  it("entrega solo días hábiles, en orden y sin repetir", () => {
    const slots = listDeliverySlots(santiago("2027-01-11T10:00"), 2);
    const fechas = slots.map((slot) => slot.isoDate);
    expect(fechas).toEqual([
      "2027-01-12", "2027-01-14", "2027-01-15", "2027-01-16",
      "2027-01-19", "2027-01-21", "2027-01-22", "2027-01-23",
    ]);
    expect(new Set(fechas).size).toBe(fechas.length);
    expect(slots.every((slot) => slot.available)).toBe(true);
  });

  it("una fecha bloqueada se ofrece deshabilitada, con su motivo", () => {
    blockedDeliveryDates.push("2027-01-14");
    const slots = listDeliverySlots(santiago("2027-01-11T10:00"), 1);
    const jueves = slots.find((slot) => slot.isoDate === "2027-01-14");
    expect(jueves?.available).toBe(false);
    expect(jueves?.unavailableReason).toBe("No repartimos ese día");
  });

  it("una jornada sin cupos aparece completa", () => {
    deliverySlotCapacity["2027-01-15"] = 0;
    const slots = listDeliverySlots(santiago("2027-01-11T10:00"), 1);
    const viernes = slots.find((slot) => slot.isoDate === "2027-01-15");
    expect(viernes?.available).toBe(false);
    expect(viernes?.unavailableReason).toBe("Jornada completa");
  });

  it("una jornada con cupos informa cuántos quedan", () => {
    deliverySlotCapacity["2027-01-15"] = 4;
    const slots = listDeliverySlots(santiago("2027-01-11T10:00"), 1);
    const viernes = slots.find((slot) => slot.isoDate === "2027-01-15");
    expect(viernes?.available).toBe(true);
    expect(viernes?.remainingCapacity).toBe(4);
  });

  it("solo son seleccionables las jornadas disponibles", () => {
    blockedDeliveryDates.push("2027-01-14");
    const ahora = santiago("2027-01-11T10:00");
    expect(isSelectableDate("2027-01-12", ahora)).toBe(true);
    expect(isSelectableDate("2027-01-14", ahora)).toBe(false); // bloqueada
    expect(isSelectableDate("2027-01-13", ahora)).toBe(false); // miércoles
    expect(isSelectableDate("2027-01-11", ahora)).toBe(false); // el mismo día
  });
});

describe("cómo se escribe la fecha", () => {
  it("se lee en español, con día y mes", () => {
    expect(formatDeliveryDate("2027-01-12")).toBe("martes, 12 de enero");
  });

  it("el resumen incluye la ventana horaria", () => {
    expect(formatDeliverySlot("2027-01-12")).toBe(
      "martes, 12 de enero, 13:00 a 19:00 hrs",
    );
  });
});
