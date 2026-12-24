"use client";
import { createContext, useContext, useState, type CSSProperties } from "react";
import { EGUBERRI_PATHS, EGUBERRI_VIEWBOX } from "../lib/eguberriPaths";
import { useLang } from "../lib/i18n";
import { esNavidad } from "../lib/navidad";

const PIEZAS = ["campana", "oro", "plata", "verde", "balon", "estrella", "regalo", "regalo-azul", "muneco", "baston"] as const;
type Pieza = (typeof PIEZAS)[number];
/** Los que cuelgan de un hilo; el resto se apoya en la tarjeta de debajo. */
const CUELGAN = new Set<Pieza>(["campana", "oro", "plata", "verde", "balon", "estrella"]);
const css = (v: Record<string, string | number>) => v as CSSProperties;
const barajar = <T,>(a: readonly T[]) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
/** Adorno como imagen de fondo: con el elemento oculto no se descarga. */
const Adorno = ({ k, alto }: { k: Pieza; alto?: number }) => <i className={"nv-a nv-" + k} style={alto ? { height: alto } : undefined} />;

/* ---------- Pantalla de carga ---------- */
const COLGADOS: [Pieza, number, number, number][] = [["verde", 9, 34, 46], ["oro", 26, 78, 62], ["estrella", 42, 26, 36], ["balon", 58, 52, 46], ["plata", 75, 88, 62], ["campana", 91, 28, 52]]; // pieza, % desde la izquierda, hilo, alto

/** Va siempre en el HTML del servidor; solo se ve (y se descarga) con html[data-navidad]. */
export function SplashNavidad() {
  return (
    <div className="nv nv-carga" aria-hidden="true">
      {COLGADOS.map(([k, x, hilo, alto], i) => <span key={k} className="nv-cuelga" style={css({ left: x + "%", "--hilo": hilo + "px", "--d": 100 + i * 70 + "ms" })}><span><Adorno k={k} alto={alto} /></span></span>)}
      <span className="nv-p nv-ole"><i /></span><span className="nv-p nv-mar"><i /></span>
      <span className="nv-suelo"><Adorno k="regalo-azul" alto={34} /><Adorno k="regalo" alto={44} /></span>
    </div>
  );
}
/** «Eguberri on!» en dorado. En la carga se escribe letra a letra cuando ya ha salido el logo, con su mismo trazo: contorno, relleno y brillo. */
const Eguberri = ({ id, escribe }: { id: string; escribe?: boolean }) => (
  <svg viewBox={EGUBERRI_VIEWBOX} role="img" aria-label="Eguberri on!" lang="eu">
    <defs>
      <linearGradient id={id} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="34" y2="74" spreadMethod="reflect"><stop className="nv-o1" /><stop className="nv-o2" offset=".55" /><stop className="nv-o3" offset="1" /></linearGradient>
      {escribe && <><linearGradient id={id + "-b"}><stop stopColor="#fff" stopOpacity="0" /><stop offset=".5" stopColor="#fff" stopOpacity=".9" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient><clipPath id={id + "-c"}><path d={EGUBERRI_PATHS.join("")} /></clipPath></>}
    </defs>
    <g fill={`url(#${id})`} stroke={`url(#${id})`}>{EGUBERRI_PATHS.map((d, i) => <path key={i} d={d} pathLength={1} style={css({ "--i": i })} />)}</g>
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

/* ---------- Reparto por las pestañas ----------
   Los títulos de cada pestaña tienen un hueco libre a la derecha. En cada visita se llenan solo algunos (uno de cada
   `paso`, empezando al azar), en una posición al azar. Las piezas salen de un mazo barajado que avanza lo que gasta cada
   pestaña: un recorrido por las cinco enseña las diez piezas sin repetir ninguna. El árbol no entra: está en la tarjeta de equipo. */
interface Reparto { desde: number; desfase: number; azar: number }
const GASTA: Record<string, number> = { inicio: 2, partidos: 3, clasificacion: 2, fases: 2, mas: 1, portada: 1 };
let mazo: Pieza[] = [], siguiente = 0;
const repartir = (visita: string): Reparto => {
  if (!mazo.length) mazo = barajar(PIEZAS);
  const r = { desde: siguiente, desfase: Math.floor(Math.random() * 12), azar: Math.random() };
  siguiente = (siguiente + (GASTA[visita] ?? 0)) % PIEZAS.length;
  return r;
};
const RepartoCtx = createContext<Reparto | null>(null);
/** Reparte de nuevo cada vez que cambia `visita` (la pestaña); mientras tanto los adornos no se mueven aunque lleguen resultados. */
export function RepartoNavidad({ visita, children }: { visita: string; children: React.ReactNode }) {
  const [st, setSt] = useState(() => ({ visita, r: repartir(visita) }));
  if (st.visita !== visita) setSt({ visita, r: repartir(visita) });
  return <RepartoCtx.Provider value={st.r}>{children}</RepartoCtx.Provider>;
}
/** Hueco `i` (0, 1, 2… de arriba abajo); con `paso` 1 se llena siempre. `base`: piezas ya usadas por otros huecos de la pantalla. Va dentro del título, detrás del texto. */
export function Hueco({ i = 0, paso = 1, base = 0 }: { i?: number; paso?: number; base?: number }) {
  const r = useContext(RepartoCtx);
  if (!r || (i + r.desfase) % paso || !esNavidad()) return null;
  const k = mazo[(r.desde + base + Math.floor(i / paso)) % mazo.length], x = (r.azar + (base + i) * .381966) % 1;
  return <span className="nv-h" aria-hidden="true"><span className={CUELGAN.has(k) ? "nv-hilo" : "nv-pie"} style={css({ "--x": x.toFixed(3) })}><Adorno k={k} /></span></span>;
}

/* ---------- Tarjeta «Mi equipo» ----------
   Tres capas de copos (fondo repetido) que bajan a distinta velocidad: un solo movimiento por capa. Abajo, el manto de nieve
   y el árbol encima, en el hueco que queda bajo la hora. Todo va por detrás del texto y no ocupa sitio. */
export const NieveTarjeta = () => <span className="nv nv-nieve" aria-hidden="true"><span><i /><i /><i /></span><b className="nv-manto" /><b className="nv-a nv-arbol" /></span>;
