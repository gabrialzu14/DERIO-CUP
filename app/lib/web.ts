"use client";
import { useEffect, useState } from "react";
import { TOURNAMENTS } from "./editions";
import { isUpcoming, madridNow, type Tournament } from "./tournament";

export const isWeb = () => typeof document !== "undefined" && document.documentElement.hasAttribute("data-web");

const WIDE = "(min-width: 1024px)";
/** Modo web en ordenador en horizontal (≥ 1024 px): cabecera con navegación y contenido en rejilla. */
export function useWebWide() {
  const [w, setW] = useState(() => typeof window !== "undefined" && isWeb() && window.matchMedia(WIDE).matches);
  useEffect(() => {
    const m = window.matchMedia(WIDE), on = () => setW(isWeb() && m.matches);
    on(); m.addEventListener("change", on); return () => m.removeEventListener("change", on);
  }, []);
  return w;
}

/** Torneo con el que entra el modo web: el de hoy; si no, el próximo; y si ya han pasado todos, el último. */
export function pickWebTournament(): Tournament {
  const today = madridNow().date, all = [...TOURNAMENTS].sort((a, b) => a.date.localeCompare(b.date));
  return all.find(t => t.date === today) ?? all.find(t => t.date > today) ?? all[all.length - 1];
}
/** Torneos que se ofrecen en la cabecera: los que quedan por jugar y, si no hay ninguno, el último. */
export function webTournaments(): Tournament[] {
  const all = [...TOURNAMENTS].sort((a, b) => a.date.localeCompare(b.date)), up = all.filter(isUpcoming);
  return up.length ? up : all.slice(-1);
}
