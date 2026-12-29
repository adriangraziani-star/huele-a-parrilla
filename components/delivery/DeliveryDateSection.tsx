"use client";

import { DeliveryDatePicker } from "@/components/delivery/DeliveryDatePicker";
import { Notice } from "@/components/ui/Notice";
import { businessConfig, deliveryDaysLabel } from "@/data/business";
import { scrollToSection } from "@/lib/scroll";
import { useOrder } from "@/store/order-store";

/**
 * Tercer paso del pedido: elegir la jornada de entrega.
 *
 * Va después del catálogo y antes de los datos personales, siguiendo el
 * recorrido que el cliente hace de verdad: primero sabe qué lleva, después
 * cuándo lo quiere y recién entonces entrega sus datos.
 */
export function DeliveryDateSection() {
  const { commune, lines } = useOrder();

  return (
    <section id="fecha" className="section bg-ivory">
      <div className="container-page">
        <div className="grid gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:gap-14">
          <header>
            <p className="eyebrow">Fecha de entrega</p>
            <h2 className="display-2 mt-3">¿Qué día te lo llevamos?</h2>
            <p className="mt-4 max-w-xl text-[1.02rem] leading-relaxed text-charcoal-muted">
              Repartimos los días {deliveryDaysLabel}. Necesitamos al menos{" "}
              {businessConfig.advanceHours} horas para preparar tu pedido, de
              modo que no despachamos el mismo día.
            </p>
          </header>

          <div className="panel px-6 py-7">
            {lines.length === 0 ? (
              <div className="space-y-4">
                <Notice tone="info" icon="clock">
                  Arma primero tu pedido y vuelve a elegir la fecha.
                </Notice>
                <button
                  type="button"
                  onClick={() => scrollToSection("catalogo")}
                  className="btn btn-outline w-full"
                >
                  Ir al catálogo
                </button>
              </div>
            ) : (
              <>
                <DeliveryDatePicker />
                {commune === null ? (
                  <div className="mt-5">
                    <Notice tone="info" icon="alert">
                      Recuerda seleccionar tu comuna para conocer el despacho y
                      el pedido mínimo.
                    </Notice>
                  </div>
                ) : null}
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
