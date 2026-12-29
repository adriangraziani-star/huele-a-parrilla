import { describe, expect, it } from "vitest";

import { bestSellerIds, grillCutIds, isGrillCut } from "@/data/catalog-layout";
import { catalogProducts, getProduct } from "@/data/products";

describe("organización del catálogo", () => {
  it("los más vendidos abren el catálogo en el orden fijado", () => {
    expect(bestSellerIds).toEqual([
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
    ]);
  });

  it("todo producto destacado existe y se publica", () => {
    for (const id of bestSellerIds) {
      const product = getProduct(id);
      expect(product, `producto destacado ${id}`).not.toBeNull();
      expect(product?.active, `estado de ${id}`).toBe(true);
      expect(product?.price, `precio de ${id}`).not.toBeNull();
    }
  });

  it("ningún producto se repite entre los destacados", () => {
    expect(new Set(bestSellerIds).size).toBe(bestSellerIds.length);
  });

  it("todo corte parrillero existe en el catálogo", () => {
    for (const id of grillCutIds) {
      expect(getProduct(id), `corte parrillero ${id}`).not.toBeNull();
    }
  });

  it("ningún corte parrillero está declarado dos veces", () => {
    expect(new Set(grillCutIds).size).toBe(grillCutIds.length);
  });

  it("los cortes parrilleros solo son de vacuno o cerdo", () => {
    for (const id of grillCutIds) {
      expect(["vacuno", "cerdo"], `categoría de ${id}`).toContain(
        getProduct(id)?.categoryId,
      );
    }
  });

  it("cada corte de vacuno y cerdo cae en un grupo y solo en uno", () => {
    const deParrilla = catalogProducts.filter(
      (product) =>
        (product.categoryId === "vacuno" || product.categoryId === "cerdo") &&
        isGrillCut(product.id),
    );
    const otros = catalogProducts.filter(
      (product) =>
        (product.categoryId === "vacuno" || product.categoryId === "cerdo") &&
        !isGrillCut(product.id),
    );
    const total = catalogProducts.filter(
      (product) =>
        product.categoryId === "vacuno" || product.categoryId === "cerdo",
    );

    expect(deParrilla.length + otros.length).toBe(total.length);
    const ids = [...deParrilla, ...otros].map((product) => product.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(deParrilla.length).toBeGreaterThan(0);
    expect(otros.length).toBeGreaterThan(0);
  });

  it("los cortes nuevos quedaron clasificados", () => {
    // Se agregaron en la actualización de diciembre: deben tener grupo.
    expect(isGrillCut("prietas")).toBe(true);
    expect(isGrillCut("churrasco-de-posta")).toBe(false);
    expect(isGrillCut("cazuela-surtida-de-vacuno")).toBe(false);
    expect(isGrillCut("carne-de-cerdo-para-chicharron")).toBe(false);
    expect(isGrillCut("pernil-de-cerdo")).toBe(false);
  });
});
