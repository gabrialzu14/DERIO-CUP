"use client";
import { createContext, useContext, useState, type CSSProperties } from "react";
import { EGUBERRI_PATHS, EGUBERRI_VIEWBOX, URTE_BERRI_PATHS, URTE_BERRI_VIEWBOX } from "../lib/eguberriPaths";
import { useLang } from "../lib/i18n";
import { esNavidad } from "../lib/navidad";

/** Los que cuelgan del borde de un recuadro; en la base solo se apoya el muñeco de nieve. La bola dorada y la plateada no entran en el
    reparto: son de la Fase Oro y de la Fase Plata (y salen las dos en la pantalla de carga). */
const COLGANTES = ["campana", "verde", "balon", "estrella"] as const;
type Pieza = (typeof COLGANTES)[number] | "muneco" | "oro" | "plata";
const css = (v: Record<string, string | number>) => v as CSSProperties;
const barajar = <T,>(a: readonly T[]) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
/** Adorno como imagen de fondo: con el elemento oculto no se descarga. */
const Adorno = ({ k, alto }: { k: Pieza; alto?: number }) => <i className={"nv-a nv-" + k} style={alto ? css({ "--alto": alto + "px" }) : undefined} />;

/* ---------- Pantalla de carga ---------- */
const COLGADOS: [Pieza, number, number, number][] = [["verde", 9, 40, 34], ["oro", 26, 64, 44], ["estrella", 42, 34, 26], ["balon", 58, 50, 34], ["plata", 75, 70, 44], ["campana", 91, 36, 38]]; // pieza, % desde la izquierda, hilo (los primeros 26 px, tras la guirnalda), alto

/** Va siempre en el HTML del servidor; solo se ve (y se descarga) con html[data-navidad]. Los adornos cuelgan de la guirnalda;
    Olentzero y Mari Domingi están puestos desde el primer instante y no se mueven. */
export function SplashNavidad() {
  return (
    <div className="nv nv-carga" aria-hidden="true">
      {/* Transparente. Safari no pinta nada mientras la página le parezca vacía (poco texto y ninguna <img>) y queden descargas: con esta sale en cuanto está lista. */}
      <img className="nv-pinta" alt="" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='64' height='64'/%3E" />
      {COLGADOS.map(([k, x, hilo, alto], i) => <span key={k} className="nv-cuelga" style={css({ left: x + "%", "--hilo": hilo + "px", "--d": 200 + i * 70 + "ms" })}><span><Adorno k={k} alto={alto} /></span></span>)}
      <span className="nv-guirnalda" />
      <span className="nv-p nv-ole"><i /></span><span className="nv-p nv-mar"><i /></span>
    </div>
  );
}
/** «Eguberri on!» (o «Urte berri on!», con `urte`) en dorado. En la carga se escribe letra a letra cuando ya ha salido el logo, con su mismo trazo: contorno, relleno y brillo. */
const Eguberri = ({ id, escribe, urte }: { id: string; escribe?: boolean; urte?: boolean }) => (
  <svg viewBox={urte ? URTE_BERRI_VIEWBOX : EGUBERRI_VIEWBOX} role="img" aria-label={urte ? "Urte berri on!" : "Eguberri on!"} lang="eu">
    <defs>
      <linearGradient id={id} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="34" y2="74" spreadMethod="reflect"><stop className="nv-o1" /><stop className="nv-o2" offset=".55" /><stop className="nv-o3" offset="1" /></linearGradient>
      {escribe && <><linearGradient id={id + "-b"}><stop stopColor="#fff" stopOpacity="0" /><stop offset=".5" stopColor="#fff" stopOpacity=".9" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient><clipPath id={id + "-c"}><path d={EGUBERRI_PATHS.join("")} /></clipPath></>}
    </defs>
    <g fill={`url(#${id})`} stroke={`url(#${id})`}>{(urte ? URTE_BERRI_PATHS : EGUBERRI_PATHS).map((d, i) => <path key={i} d={d} pathLength={1} style={css({ "--i": i })} />)}</g>
    {escribe && <g clipPath={`url(#${id}-c)`}><rect className="nv-brillo" x="-70" y="-10" width="70" height="100" fill={`url(#${id}-b)`} /></g>}
  </svg>
);
export function FelizNavidad() {
  const { t } = useLang();
  return <span className="nv nv-felicita"><Eguberri id="nv-oro" escribe /><small>{t("Feliz Navidad", "eta urte berri on", "Joyeux Noël")}</small></span>;
}

/* ---------- Títulos ---------- */
/** Añade «Eguberri on!» junto al nombre; fuera de Navidad devuelve el nombre tal cual. */
export const TituloNavidad = ({ children }: { children: React.ReactNode }) => esNavidad() ? <span className="brand-line">{children}<span className="nv-titulo"><Eguberri id="nv-oro-t" /></span></span> : children;
/** Portada (lista de torneos): bajo el nombre. */
export const EguberriPortada = () => esNavidad() ? <span className="nv-portada"><Eguberri id="nv-oro-p" /></span> : null;
/** Cartel azul de año nuevo, con Olentzero y Mari Domingi a los lados: cierra Inicio, debajo de «Afición». «Urte berri on!» se escribe cuando llega a la pantalla. */
export function CartelNavidad() {
  const { t } = useLang();
  return esNavidad() ? <section className="nv-cartel"><i className="nv-olen" aria-hidden="true" /><div><Eguberri id="nv-oro-c" urte /><small>{t("¡Feliz año nuevo!", "Zorionak guztioi!", "Bonne année !")}</small></div><i className="nv-mari" aria-hidden="true" /></section> : null;
}

/* ---------- Reparto por las pestañas ----------
   Dos mazos barajados, el de lo que cuelga y el de lo que se apoya, que avanzan lo que gasta cada pantalla: un recorrido por
   las cinco pestañas enseña las cuatro que cuelgan (más la bola de su fase) y, en uno solo de los cuatro sitios de pie, el
   muñeco de nieve; en el siguiente, cada pestaña enseña otras. En cada visita cambian también el sitio y la posición. El
   árbol no entra: está en la tarjeta de equipo. */
interface Reparto { cuelga: number; apoya: number; /** Entero al azar: decide los sitios. */ n: number; azar: number }
const GASTA: Record<string, [number, number]> = { inicio: [1, 1], partidos: [1, 2], clasificacion: [1, 1], mas: [1, 0], portada: [0, 1] };
let mazos: [Pieza[], (Pieza | null)[]] | null = null, van = [0, 0];
const repartir = (visita: string): Reparto => {
  mazos ??= [barajar<Pieza>(COLGANTES), barajar<Pieza | null>(["muneco", null, null, null])];
  if (visita === "portada") while (!toca(mazos[1], van[1])) van[1]++; // en la portada no cuelga nada: siempre está el muñeco
  const r = { cuelga: van[0], apoya: van[1], n: Math.floor(Math.random() * 60), azar: Math.random() }, g = GASTA[visita] ?? [0, 0];
  van = [van[0] + g[0], van[1] + g[1]];
  return r;
};
/** La pieza del puesto `p`: a cada vuelta del mazo se corre uno, así una pestaña no enseña siempre la misma. */
const toca = <T,>(m: T[], p: number) => m[(p + Math.floor(p / m.length)) % m.length];
const RepartoCtx = createContext<Reparto | null>(null);
/** Reparte de nuevo cada vez que cambia `visita` (la pestaña); mientras tanto los adornos no se mueven aunque lleguen resultados. */
export function RepartoNavidad({ visita, children }: { visita: string; children: React.ReactNode }) {
  const [st, setSt] = useState(() => ({ visita, r: repartir(visita) }));
  if (st.visita !== visita) setSt({ visita, r: repartir(visita) });
  return <RepartoCtx.Provider value={st.r}>{children}</RepartoCtx.Provider>;
}
/** Entero al azar de esta visita, para elegir en qué sitio de la pantalla va cada adorno; sin Navidad, null. */
export function useSitio() { const r = useContext(RepartoCtx); return r && esNavidad() ? r.n : null; }

/** Adorno que cuelga del borde inferior del recuadro de encima, en el hueco libre a la derecha del título siguiente.
    Va dentro de ese título o, en las listas de partidos, dentro de su bloque (.slot). `i`: cuántos cuelgan ya en la pantalla. `k`: bola de la fase. */
export function Cuelga({ i = 0, k }: { i?: number; k?: "oro" | "plata" }) {
  const r = useContext(RepartoCtx);
  if (!r || !mazos || !esNavidad()) return null;
  return <span className="nv-h" aria-hidden="true"><span key={k} className="nv-hilo" style={css({ "--x": ((r.azar + i * .381966) % 1).toFixed(3) })}><Adorno k={k ?? toca(mazos[0], r.cuelga + i)} /></span></span>;
}
/** Adorno apoyado en la base de un recuadro: en un partido, junto al campo (al lado que toque); en los demás, donde diga su CSS. `i`: cuántos hay ya en la pantalla. */
export function Apoya({ i = 0 }: { i?: number }) {
  const r = useContext(RepartoCtx), k = r && mazos && esNavidad() ? toca(mazos[1], r.apoya + i) : null;
  return r && k && <span className={"nv-b" + ((r.n + i) % 2 ? " izq" : "")} aria-hidden="true"><Adorno k={k} /></span>;
}

/* ---------- Tarjeta «Mi equipo» ----------
   Tres capas de copos (fondo repetido) que bajan a distinta velocidad: un solo movimiento por capa. Abajo, el manto de nieve
   y el árbol encima, en el hueco que queda bajo la hora. Todo va por detrás del texto y no ocupa sitio. */
export const NieveTarjeta = () => <span className="nv nv-nieve" aria-hidden="true"><span><i /><i /><i /></span><b className="nv-manto" /><b className="nv-a nv-arbol" /></span>;
