import { describe, expect, it } from "vitest";

import { getProduct } from "@/data/products";
import { formatPriceRange } from "@/lib/format";
import {
  buildCartLines,
  calculateCartItem,
  calculateCartTotal,
  getQuantityUnit,
  type CartLine,
} from "@/lib/pricing";
import type { CartItem, PreparationType, Product } from "@/types";

const product = (id: string): Product => {
  const found = getProduct(id);
  if (!found) throw new Error(`Producto inexistente en el catálogo: ${id}`);
  return found;
};

const line = (
  id: string,
  quantity: number,
  preparationType: PreparationType | null = null,
): CartLine => {
  const target = product(id);
  const item: CartItem = {
    cartItemId: `test-${id}-${quantity}-${preparationType ?? "none"}`,
    productId: id,
    quantity,
    preparationType,
    portionInstructions: null,
    specialInstructions: null,
    requiresAdvancePreparation: preparationType === "portioned",
  };
  return {
    item,
    product: target,
    calculation: calculateCartItem(target, quantity, preparationType),
  };
};

describe("auditoría matemática obligatoria", () => {
  it("1. Filete — 1 pieza de 1,8–2,8 kg a $18.990/kg", () => {
    const result = calculateCartItem(product("filete"), 1);
    expect(result.min).toBe(34182);
    expect(result.max).toBe(53172);
    expect(result.exact).toBe(false);
    expect(formatPriceRange(result.min, result.max)).toBe("$34.182–$53.172");
  });

  it("2. Tomahawk — 2 piezas de 1–1,5 kg a $14.990/kg", () => {
    const result = calculateCartItem(product("tomahawk"), 2);
    expect(result.weightMin).toBe(2);
    expect(result.weightMax).toBe(3);
    expect(result.min).toBe(29980);
    expect(result.max).toBe(44970);
  });

  it("3. Vacío Argentino — 1 pieza de 4,6–5,7 kg a $12.990/kg", () => {
    const result = calculateCartItem(product("pieza-vacio-argentino"), 1);
    expect(result.min).toBe(59754);
    expect(result.max).toBe(74043);
  });

  it("4. Estomaguillo — 1 pieza de 6–8 kg a $12.990/kg", () => {
    const result = calculateCartItem(product("estomaguillo"), 1);
    expect(result.min).toBe(77940);
    expect(result.max).toBe(103920);
  });

  it("5. Asado de Tiras por kilogramo — 2 kg a $11.990/kg, con margen", () => {
    const result = calculateCartItem(product("asado-de-tiras"), 2, "portioned");
    expect(result.min).toBe(23980);
    expect(result.max).toBe(27577);
    expect(result.weightMin).toBe(2);
    expect(result.weightMax).toBe(2.3);
    expect(result.exact).toBe(false);
  });

  it("6. Asado de Tiras pieza entera — 4–6 kg", () => {
    const result = calculateCartItem(product("asado-de-tiras"), 1, "whole");
    expect(result.weightMin).toBe(4);
    expect(result.weightMax).toBe(6);
    expect(result.min).toBe(47960);
    expect(result.max).toBe(71940);
  });

  it("7. Costillar Americano — 1 pieza de 1,5–2,2 kg a $10.990/kg", () => {
    const result = calculateCartItem(product("costillar-americano"), 1);
    expect(result.min).toBe(16485);
    expect(result.max).toBe(24178);
  });

  it("8. Flat Iron — 1 pieza de 1,5–2,2 kg a $15.990/kg", () => {
    const result = calculateCartItem(product("flat-iron"), 1);
    expect(result.min).toBe(23985);
    expect(result.max).toBe(35178);
  });

  it("9. Punta de Ganso — 1 pieza de 1,4–2 kg a $14.990/kg", () => {
    const result = calculateCartItem(product("punta-de-ganso"), 1);
    expect(result.min).toBe(20986);
    expect(result.max).toBe(29980);
  });

  it("10. Lengua — 1 pieza de 1,4–1,9 kg a $11.990/kg", () => {
    const result = calculateCartItem(product("lengua"), 1);
    expect(result.min).toBe(16786);
    expect(result.max).toBe(22781);
  });

  it("11. Carbón — 3 bolsas a $4.990", () => {
    const result = calculateCartItem(product("carbon"), 3);
    expect(result.min).toBe(14970);
    expect(result.exact).toBe(true);
    expect(result.quantityLabel).toBe("3 bolsas de 2,5 kg");
  });

  it("12. Pata de Vacuno — 2 unidades a $10.990", () => {
    const result = calculateCartItem(product("pata-de-vacuno"), 2);
    expect(result.min).toBe(21980);
    expect(result.quantityLabel).toBe("2 unidades");
  });

  it("13. Lomo Vetado — 2,5 kg a $17.990/kg, con margen de pesaje", () => {
    const result = calculateCartItem(product("lomo-vetado"), 2.5);
    expect(result.min).toBe(44975);
    expect(result.max).toBe(50372);
    expect(result.exact).toBe(false);
    expect(formatPriceRange(result.min, result.max)).toBe("$44.975–$50.372");
  });

  it("14. Pedido mixto: Lomo Vetado 2 kg + Filete 1 pieza + Carbón 2 bolsas", () => {
    const lines = [line("lomo-vetado", 2), line("filete", 1), line("carbon", 2)];
    const totals = calculateCartTotal(lines, null);
    expect(totals.cartMin).toBe(80142);
    expect(totals.cartMax).toBe(104529);
    expect(totals.itemCount).toBe(3);
  });

  it("15. Pedido mixto + despacho de Ñuñoa ($2.990)", () => {
    const lines = [line("lomo-vetado", 2), line("filete", 1), line("carbon", 2)];
    const totals = calculateCartTotal(lines, 2990);
    expect(totals.totalMin).toBe(83132);
    expect(totals.totalMax).toBe(107519);
  });

  it("19. Pollo Entero — sin rango estimable, nunca $0", () => {
    const result = calculateCartItem(product("pollo-entero"), 1);
    expect(result.pricePending).toBe(true);
    expect(result.priceLabel).toBe("Valor final según peso real");
    expect(result.priceLabel).not.toContain("$0");
  });
});

describe("modalidades de venta", () => {
  it("el Filete no admite selección por kilogramo", () => {
    expect(getQuantityUnit(product("filete"), null)).toBe("piece");
  });

  it("el Estomaguillo opera siempre en piezas, con cualquier preparación", () => {
    expect(getQuantityUnit(product("estomaguillo"), "whole")).toBe("piece");
    expect(getQuantityUnit(product("estomaguillo"), "portioned")).toBe("piece");
  });

  it("el Estomaguillo mantiene su rango aunque se porcione", () => {
    const whole = calculateCartItem(product("estomaguillo"), 1, "whole");
    const portioned = calculateCartItem(product("estomaguillo"), 1, "portioned");
    expect(portioned.min).toBe(whole.min);
    expect(portioned.max).toBe(whole.max);
  });

  it("el Asado de Tiras cambia de kilogramos a piezas al elegir pieza entera", () => {
    expect(getQuantityUnit(product("asado-de-tiras"), "portioned")).toBe("kg");
    expect(getQuantityUnit(product("asado-de-tiras"), "whole")).toBe("piece");
  });

  it("el Lomo Vetado en pieza entera conserva los kilos solicitados", () => {
    const result = calculateCartItem(product("lomo-vetado"), 2, "whole");
    expect(result.min).toBe(35980);
    expect(result.weightMin).toBe(2);
  });

  it("la preparación nunca modifica el precio", () => {
    const whole = calculateCartItem(product("lomo-vetado"), 2, "whole");
    const portioned = calculateCartItem(product("lomo-vetado"), 2, "portioned");
    expect(whole.min).toBe(portioned.min);
  });
});

describe("totales del carrito", () => {
  it("suma los extremos por separado, sin promediar", () => {
    const lines = [line("lomo-vetado", 2), line("filete", 1)];
    const totals = calculateCartTotal(lines, null);
    expect(totals.cartMin).toBe(35980 + 34182);
    expect(totals.cartMax).toBe(41377 + 53172);
    expect(totals.exact).toBe(false);
  });

  it("marca los productos sin estimación sin sumarlos al subtotal", () => {
    const lines = [line("lomo-vetado", 2), line("pollo-entero", 1)];
    const totals = calculateCartTotal(lines, null);
    expect(totals.hasUnpricedItem).toBe(true);
    expect(totals.cartMin).toBe(35980);
  });

  it("el despacho se suma a ambos extremos del rango", () => {
    const lines = [line("filete", 1)];
    const totals = calculateCartTotal(lines, 4990);
    expect(totals.totalMin).toBe(34182 + 4990);
    expect(totals.totalMax).toBe(53172 + 4990);
  });

  it("detecta la necesidad de anticipación cuando hay porcionado", () => {
    const totals = calculateCartTotal([line("lomo-vetado", 1, "portioned")], null);
    expect(totals.requiresAdvancePreparation).toBe(true);
  });
});

describe("margen de pesaje de los productos por kilogramo", () => {
  it("cotiza hasta 300 g adicionales sobre la cantidad pedida", () => {
    const result = calculateCartItem(product("lomo-vetado"), 2);
    expect(result.weightMin).toBe(2);
    expect(result.weightMax).toBe(2.3);
    expect(result.min).toBe(35980);
    expect(result.max).toBe(41377);
    expect(formatPriceRange(result.min, result.max)).toBe("$35.980–$41.377");
  });

  it("el margen no crece con los kilos pedidos", () => {
    const dos = calculateCartItem(product("lomo-vetado"), 2);
    const diez = calculateCartItem(product("lomo-vetado"), 10);
    expect(dos.weightMax! - dos.weightMin!).toBeCloseTo(0.3);
    expect(diez.weightMax! - diez.weightMin!).toBeCloseTo(0.3);
  });

  it("un mismo producto en dos líneas lo paga una sola vez", () => {
    const items: CartItem[] = [
      {
        cartItemId: "a",
        productId: "lomo-vetado",
        quantity: 2,
        preparationType: "whole",
        portionInstructions: null,
        specialInstructions: null,
        requiresAdvancePreparation: false,
      },
      {
        cartItemId: "b",
        productId: "lomo-vetado",
        quantity: 1,
        preparationType: "portioned",
        portionInstructions: "En bistecs",
        specialInstructions: null,
        requiresAdvancePreparation: true,
      },
    ];
    const lines = buildCartLines(items, (id) => getProduct(id));
    const totals = calculateCartTotal(lines, null);

    // 3 kg en total: el rango llega a 3,3 kg, no a 3,6 kg.
    expect(totals.cartMin).toBe(3 * 17990);
    expect(totals.cartMax).toBe(Math.round(3.3 * 17990));
  });

  it("las piezas conservan su propio rango, sin los 300 g", () => {
    const result = calculateCartItem(product("filete"), 1);
    expect(result.weightMin).toBe(1.8);
    expect(result.weightMax).toBe(2.8);
  });

  it("los productos por unidad mantienen su valor fijo", () => {
    const result = calculateCartItem(product("tuetano"), 3);
    expect(result.exact).toBe(true);
    expect(result.min).toBe(3 * 3990);
  });
});
