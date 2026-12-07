"use client";
import { useEffect, useState } from "react";
import { TOURNAMENTS } from "./editions";
import { daysOf, isUpcoming, madridNow, type Tournament } from "./tournament";

/** Modo web (app incrustada en cdderio.com): SOLO si la dirección lleva «?web=1». Nada más lo activa
    (ni iframe, ni tamaño de pantalla, ni dispositivo). Sin el parámetro, la app es la de siempre. */
export const isWeb = () => typeof window !== "undefined" && new URLSearchParams(window.location.search).get("web") === "1";

/** En modo web nada se guarda en el navegador: así quien abra la web y luego el QR en el mismo navegador ve su
    bienvenida de siempre. Las escrituras quedan en memoria (la pestaña funciona igual) y las lecturas siguen siendo reales. */
function isolateStorage() {
  try {
    const proto = Storage.prototype, read = proto.getItem, mem = new WeakMap<Storage, Map<string, string | null>>();
    const of = (s: Storage) => { let m = mem.get(s); if (!m) mem.set(s, (m = new Map())); return m; };
    proto.setItem = function (this: Storage, k: string, v: string) { of(this).set(String(k), String(v)); };
    proto.removeItem = function (this: Storage, k: string) { of(this).set(String(k), null); };
    proto.clear = function () {};
    proto.getItem = function (this: Storage, k: string) { const m = of(this), key = String(k); return m.has(key) ? m.get(key)! : read.call(this, key); };
  } catch { /* sin almacenamiento: nada que aislar */ }
}
if (isWeb()) isolateStorage();

/** Marca <html data-web>: todos los estilos del modo web cuelgan de este atributo. */
export const markWeb = () => document.documentElement.setAttribute("data-web", "");

const WIDE = "(min-width: 1024px)";
/** Dentro del modo web: ordenador en horizontal (≥ 1024 px), con cabecera de navegación y rejilla. Fuera del modo web, siempre false. */
export function useWebWide() {
  const [w, setW] = useState(() => isWeb() && window.matchMedia(WIDE).matches);
  useEffect(() => {
    if (!isWeb()) return;
    const m = window.matchMedia(WIDE), on = () => setW(m.matches);
    on(); m.addEventListener("change", on); return () => m.removeEventListener("change", on);
  }, []);
  return w;
}

const first = (t: Tournament) => daysOf(t)[0], last = (t: Tournament) => daysOf(t).at(-1)!;
/** Torneo con el que entra el modo web: el de hoy; si no, el próximo; y si ya han pasado todos, el último. */
export function pickWebTournament(): Tournament {
  const today = madridNow().date, all = [...TOURNAMENTS].sort((a, b) => first(a).localeCompare(first(b)));
  return all.find(t => daysOf(t).includes(today)) ?? all.find(t => first(t) > today) ?? all.reduce((a, b) => (last(b) >= last(a) ? b : a));
}
/** Torneos que se ofrecen en la cabecera: los que siguen visibles en la app y, siempre, el que se muestra. */
export function webTournaments(current: Tournament): Tournament[] {
  const set = new Map<string, Tournament>();
  for (const t of [...TOURNAMENTS].sort((a, b) => first(a).localeCompare(first(b)))) if (isUpcoming(t) || t.id === current.id) set.set(t.id, t);
  return [...set.values()];
}
