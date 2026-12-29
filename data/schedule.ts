/**
 * Control de la agenda de despacho.
 *
 * Este archivo es el panel de control del negocio: se edita a mano, sin tocar
 * código. Las fechas van en formato "AAAA-MM-DD".
 */

/**
 * Fechas en las que no se reparte, aunque caigan en un día hábil de despacho:
 * feriados, cierres, viajes o cualquier imprevisto.
 *
 * Ejemplo: ["2027-01-01", "2027-09-18"]
 */
export const blockedDeliveryDates: string[] = [];

/**
 * Cupos disponibles por jornada. Una fecha ausente no tiene control de cupos
 * y se ofrece sin límite; en cero, la jornada aparece completa.
 *
 * Ejemplo: { "2027-01-09": 12, "2027-01-11": 0 }
 */
export const deliverySlotCapacity: Record<string, number> = {};
