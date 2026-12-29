import type { Commune } from "@/types";

interface CommuneOptions {
  /** Despacho propio de la comuna, distinto al de su zona. */
  shippingFee?: number;
  /** La tarifa depende de la distancia y se confirma por WhatsApp. */
  pricingMode?: Commune["pricingMode"];
  deliveryNote?: string;
}

const commune = (
  name: string,
  slug: string,
  zoneId: number,
  options: CommuneOptions = {},
): Commune => ({
  id: slug,
  name,
  slug,
  zoneId,
  active: true,
  deliveryNote: options.deliveryNote ?? null,
  shippingFeeOverride: options.shippingFee ?? null,
  pricingMode: options.pricingMode ?? "zone",
});

export const communes: Commune[] = [
  // ─────────────────────────── Zona 1 ───────────────────────────
  commune("Providencia", "providencia", 1),
  commune("Ñuñoa", "nunoa", 1),
  commune("Santiago", "santiago", 1),
  commune("Macul", "macul", 1),
  commune("San Miguel", "san-miguel", 1),
  commune("La Reina", "la-reina", 1),
  commune("Las Condes", "las-condes", 1),
  commune("Estación Central", "estacion-central", 1),
  commune("Vitacura", "vitacura", 1),
  commune("Recoleta", "recoleta", 1),
  commune("San Joaquín", "san-joaquin", 1),
  commune("Independencia", "independencia", 1),

  // ─────────────────────────── Zona 2 ───────────────────────────
  commune("La Cisterna", "la-cisterna", 2),
  commune("Huechuraba", "huechuraba", 2),
  commune("Conchalí", "conchali", 2),
  commune("El Bosque", "el-bosque", 2),
  commune("Cerrillos", "cerrillos", 2),
  commune("Peñalolén", "penalolen", 2),
  commune("Lo Espejo", "lo-espejo", 2),
  commune("Lo Prado", "lo-prado", 2),
  commune("Pedro Aguirre Cerda", "pedro-aguirre-cerda", 2),
  commune("Renca", "renca", 2),
  commune("Quinta Normal", "quinta-normal", 2),
  commune("Cerro Navia", "cerro-navia", 2),

  // ─────────────────────────── Zona 3 ───────────────────────────
  commune("Maipú", "maipu", 3),
  // La Florida conserva su referencia comercial de $5.000, distinta al
  // despacho de su zona.
  commune("La Florida", "la-florida", 3, { shippingFee: 5000 }),
  commune("Quilicura", "quilicura", 3),
  commune("San Ramón", "san-ramon", 3),
  commune("Puente Alto", "puente-alto", 3),
  commune("San Bernardo", "san-bernardo", 3),
  commune("La Granja", "la-granja", 3),
  commune("La Pintana", "la-pintana", 3),
  commune("Lo Barnechea", "lo-barnechea", 3),

  // ─────────────────────────── Zona 4 ───────────────────────────
  commune("Colina", "colina", 4),
  // Chicureo no es una comuna administrativa independiente, pero
  // comercialmente se utiliza como zona de entrega y se mantiene
  // seleccionable.
  commune("Chicureo", "chicureo", 4),
  commune("Lampa", "lampa", 4),
  commune("Talagante", "talagante", 4),
  commune("Peñaflor", "penaflor", 4),
  commune("Padre Hurtado", "padre-hurtado", 4),
  commune("Calera de Tango", "calera-de-tango", 4),
  commune("Pirque", "pirque", 4),

  // ───────────────────── Condición especial ─────────────────────
  // Pudahuel es muy extensa: la tarifa depende de la distancia vehicular
  // desde Matadero Franklin hasta la dirección exacta del cliente. Menos de
  // 15 km aplica Zona 2; de 15 a 20 km inclusive, Zona 3; sobre 20 km, Zona 4.
  // La aplicación no puede medir esa distancia, de modo que la tarifa queda
  // pendiente de confirmación en lugar de asignar un valor equivocado.
  commune("Pudahuel", "pudahuel", 2, {
    pricingMode: "distanceFromMatadero",
    deliveryNote:
      "En Pudahuel el despacho depende de la distancia hasta tu dirección. " +
      "Te confirmamos el valor exacto por WhatsApp antes de preparar el pedido.",
  }),
];

export const getCommune = (communeId: string | null): Commune | null =>
  communeId ? communes.find((item) => item.id === communeId) ?? null : null;
