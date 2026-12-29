"use client";

import { useSyncExternalStore } from "react";

/**
 * Hora actual del cliente, redondeada al minuto.
 *
 * Devuelve `null` mientras se renderiza en el servidor y durante la
 * hidratación: allí no existe un "ahora" del cliente y fingir uno produciría
 * un calendario distinto al que verá el navegador.
 *
 * Se apoya en `useSyncExternalStore` en lugar de un efecto con estado, para
 * no encadenar renders cada vez que avanza el reloj.
 */
const subscribe = (onStoreChange: () => void) => {
  const id = setInterval(onStoreChange, 60_000);
  return () => clearInterval(id);
};

const getSnapshot = (): number | null => Math.floor(Date.now() / 60_000);

const getServerSnapshot = (): number | null => null;

export const useMinuteClock = (): Date | null => {
  const minute = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  return minute === null ? null : new Date(minute * 60_000);
};
