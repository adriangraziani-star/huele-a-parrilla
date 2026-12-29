/**
 * Cómo se ordena el catálogo de cara al cliente.
 *
 * Este archivo es editable a mano: cambiar una lista reordena la página sin
 * tocar código. No define precios ni productos, solo en qué orden y bajo qué
 * grupo se muestran los que ya existen en `data/products.ts`.
 */

/**
 * Los cortes que abren el catálogo, en el orden exacto en que deben aparecer.
 * Es la primera pantalla del cliente, de modo que la lista se mantiene corta
 * a propósito: mostrar el catálogo entero de entrada abruma.
 */
export const bestSellerIds: string[] = [
  "lomo-vetado",
  "punta-de-ganso",
  "tomahawk",
  "asado-de-tiras",
  "arrachera",
  "entrana",
  "filete",
  "malaya-de-cerdo",
  "lomo-liso",
  "entrecot",
  "pieza-vacio-argentino",
  "flat-iron",
];

/**
 * Cortes que van a la parrilla. Dentro de Vacuno y Cerdo se muestran primero,
 * y todo lo que no esté aquí cae en "Otros cortes". Ningún producto aparece
 * dos veces: la pertenencia a esta lista decide el grupo.
 */
export const grillCutIds: string[] = [
  // Vacuno
  "lomo-vetado",
  "entrana",
  "entrecot",
  "flat-iron",
  "lomo-liso",
  "filete",
  "tomahawk",
  "punta-de-ganso",
  "punta-picana",
  "pollo-barriga",
  "asado-americano",
  "arrachera",
  "chuleta-de-res",
  "pieza-vacio-argentino",
  "asado-de-tiras",
  "asiento",
  "tapabarriga",
  "palanca",
  "estomaguillo",
  "sobrecostilla",
  "huachalomo",
  // Cerdo
  "malaya-de-cerdo",
  "costillar-con-malaya",
  "costillar-americano",
  "pork-belly",
  "baby-ribs",
  "chuleta-ahumada",
  "chuleta-parrillera",
  "chuleta-centro",
  "solomillo-de-cerdo",
  "lomo-de-cerdo",
  "entrana-de-cerdo",
  "prietas",
];

const grillCuts = new Set(grillCutIds);

export const isGrillCut = (productId: string): boolean =>
  grillCuts.has(productId);
