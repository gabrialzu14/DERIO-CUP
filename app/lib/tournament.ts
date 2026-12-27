/* Tipos y utilidades comunes a todos los torneos.
   Los datos de cada edición viven en editions.tsx; la lógica de cálculo, en engine.ts. */

export type G = "A" | "B" | "C" | "D" | "E" | "F" | "G" | "H";
export type Team = { id: string; name: string; group: G; /** Nombre del club para buscar su escudo y color (si difiere de `name`). */ crest?: string; /** Nombre largo al elegir equipo. */ pick?: string; /** Plaza que se rellena con la clasificación de otro torneo («A1» = 1.º del grupo A de `Tournament.seedsFrom`). */ seed?: string; /** Retirado del torneo: no juega sus partidos (se le dan por perdidos). */ out?: boolean; /** Plaza ya resuelta: id del equipo real en `Tournament.seedsFrom`. */ from?: string };
export type Match = { id: string; /** Día en que se juega (siempre informado por el motor). */ date?: string; group: G; home: string; away: string; time: string; field: 1 | 2; hs: number | null; as: number | null };
export type ResultRow = { match_id: string; home_score: number; away_score: number; home_penalties: number | null; away_penalties: number | null; home_team?: string | null; away_team?: string | null; phase?: string | null; round?: string | null; updated_at?: string | null };
export type KOKind = "Oro" | "Plata";
export type KOGame = { id: string; kind: KOKind; round: "CF" | "SF" | "FINAL"; code: string; time: string; field: 1 | 2; home: string | null; away: string | null; homeLabel: string; awayLabel: string; result?: ResultRow };
export type Row = { id: string; pj: number; pg: number; pe: number; pp: number; gf: number; gc: number; dg: number; pts: number };
export type MatchState = "final" | "live" | "awaiting" | "pending";

export type GroupMatchDef = { /** Día (YYYY-MM-DD) si no es el de `Tournament.date`. */ date?: string; time: string; field: 1 | 2; group: G; home: string; away: string };

export type InfoSpec = {
  intro: string;
  /** Duración de cada partido en minutos. */
  minutes: number;
  penaltyRule: string;
  tiebreaks: string[];
  rules: string[];
  /** Normas con titular corto, pictograma y detalle (si existe, la app las muestra en lugar de `rules`). */
  ruleItems?: { icon: "shirt" | "flag" | "hand" | "ball"; title: string; text: string }[];
  warning: string;
  meals?: { price: string; includes: string; contact?: string };
  bar: string;
  wc?: string;
  /** Imágenes del plano de la sede y de los aparcamientos (rutas en /public). */
  venueImage?: { src: string; alt: string };
  parking?: { src: string; title: string; alt: string }[];
};

export type Tournament = {
  /** Identificador estable (también prefija los resultados en Supabase). */
  id: string;
  name: string;
  /** Categoría que se muestra, p. ej. «2015» o «Benjamín 2017». */
  category: string;
  season: string;
  /** Fecha del torneo (YYYY-MM-DD, hora de Madrid). Se oculta 48 horas después de su último día. */
  date: string;
  /** Torneos de varios días: todas las fechas, en orden (la primera es `date`). */
  dates?: string[];
  venue: string;
  /** Nombre de la sede en euskera y en francés. */
  venueEu?: string;
  venueFr?: string;
  venueShort: string;
  mapsUrl: string;
  /** Minutos entre el inicio de un partido y el siguiente (20 de juego + cambio). */
  matchMinutes: number;
  /** Prefijo de los ids de resultados en Supabase. Vacío solo en la edición original. */
  idPrefix: string;
  teams: Team[];
  schedule: GroupMatchDef[];
  /** Horas de las fases finales. Sin `cf` (torneos de 8 equipos) se empieza en semifinales.
      Sin `ko` (fases finales aún por determinar) la app muestra el aviso «Fases finales por determinar». */
  ko?: { cf?: string[]; sf: string[]; final: string };
  /** Partidos de fase final que se juegan fuera del campo de su fase («oro-cf3» → 2). */
  koFields?: Record<string, 1 | 2>;
  info: InfoSpec;
  /** Torneo de cuya clasificación salen los equipos con `seed` (p. ej. las fases finales del 2016 salen de su fase de grupos). */
  seedsFrom?: string;
  /** Equipos (id del torneo de origen) que no juegan este día, aunque sí jugaran antes. */
  retired?: string[];
  /** Torneos de fases finales que salen de este (se enseñan sus cuadros en «Fases» mientras este no tenga `ko`). */
  finals?: string[];
  /** Torneos que comparten tarjeta en la pantalla de inicio (uno por día) y se cambian desde la cabecera; en orden. */
  siblings?: string[];
  /** Qué equipos juegan ese día, para la pestaña del día: «1.º y 2.º». */
  dayNote?: [es: string, eu: string, fr: string];
  /** Se ofrece en la lista solo desde / hasta este día (incluidos, hora de Madrid). */
  listFrom?: string;
  listUntil?: string;
  /** Versión en euskera de los textos informativos. */
  infoEu?: InfoSpec;
  /** Versión en francés de los textos informativos. */
  infoFr?: InfoSpec;
};

export const GROUPS: G[] = ["A", "B", "C", "D", "E", "F", "G", "H"];
/** Grupos que realmente tiene un torneo (los de 8 equipos solo tienen A y B). */
export const groupsOf = (t: Pick<Tournament, "teams">): G[] => GROUPS.filter(g => t.teams.some(x => x.group === g));
/** Rondas de las fases finales de un torneo, en orden. */
export const roundsOf = (t: Pick<Tournament, "ko">): ("CF" | "SF" | "FINAL")[] => (!t.ko ? [] : t.ko.cf ? ["CF", "SF", "FINAL"] : ["SF", "FINAL"]);
export const ROUND_LABEL = { CF: "Cuartos de final", SF: "Semifinales", FINAL: "Final" } as const;
export const BRAND = "Derio Cup";

export const byTime = (a: { time: string; date?: string }, b: { time: string; date?: string }) => (a.date ?? "").localeCompare(b.date ?? "") || a.time.localeCompare(b.time);
export const validKO = (g: KOGame) => !!(g.result && g.home && g.away && g.result.home_team === g.home && g.result.away_team === g.away);
export function koWinner(g: KOGame) {
  if (!validKO(g)) return null;
  const r = g.result!;
  if (r.home_score > r.away_score) return g.home;
  if (r.away_score > r.home_score) return g.away;
  if (r.home_penalties == null || r.away_penalties == null) return null;
  return r.home_penalties > r.away_penalties ? g.home : g.away;
}

/* ---------- Fechas (siempre en hora de Madrid) ---------- */
export function madridNow() {
  const parts = Object.fromEntries(new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Madrid", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date()).map(p => [p.type, p.value]));
  return { date: `${parts.year}-${parts.month}-${parts.day}`, mins: Number(parts.hour) * 60 + Number(parts.minute) };
}
const at = (iso: string) => new Date(iso + "T12:00:00");
const EU_MONTHS = ["urtarrila", "otsaila", "martxoa", "apirila", "maiatza", "ekaina", "uztaila", "abuztua", "iraila", "urria", "azaroa", "abendua"];
const EU_DAYS = ["igandea", "astelehena", "asteartea", "asteazkena", "osteguna", "ostirala", "larunbata"];
export const dateParts = (iso: string, locale = "es-ES") => {
  const d = at(iso), eu = locale.startsWith("eu"), fr = locale.startsWith("fr"), f = (o: Intl.DateTimeFormatOptions) => d.toLocaleDateString(locale, o);
  const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1), month = eu ? EU_MONTHS[d.getMonth()] : f({ month: "long" });
  // francés: «8 décembre», «mardi 8 décembre» (mes en minúscula, como manda la norma francesa)
  if (fr) { const n = d.getDate() === 1 ? "1er" : String(d.getDate()); return { day: String(d.getDate()), monthShort: f({ month: "short" }).replace(".", ""), label: `${n}\u00a0${month}`, tag: `${n}\u00a0${month}`, short: `${n}\u00a0${f({ month: "short" })}`, long: cap(f({ weekday: "long" })) + " " + n + "\u00a0" + month, monthYear: cap(f({ month: "long", year: "numeric" })) }; }
  return { day: String(d.getDate()), monthShort: eu ? EU_MONTHS[d.getMonth()].slice(0, 3) : f({ month: "short" }).replace(".", ""), label: eu ? `${month}ren ${d.getDate()}a` : `${d.getDate()} de ${month}`, tag: eu ? `${cap(month)}ren ${d.getDate()}a` : `${d.getDate()} de ${cap(month)}`, short: eu ? `${EU_MONTHS[d.getMonth()].slice(0, 3)}. ${d.getDate()}` : `${d.getDate()} ${f({ month: "short" }).replace(".", "")}`, long: eu ? `${cap(month)}ren ${d.getDate()}a, ${EU_DAYS[d.getDay()]}` : cap(f({ weekday: "long", day: "numeric", month: "long" }).replace(",", "")), monthYear: cap(f({ month: "long", year: "numeric" })) };
};
/** Todos los días del torneo, en orden. */
export const daysOf = (t: Pick<Tournament, "date" | "dates">) => t.dates ?? [t.date];
/** Une varias fechas: «21 y 22 de Diciembre» (cada idioma con su conjunción). */
const joinDays = (parts: { day: string; label: string }[], locale: string, key: "label" | "tag" | "long" = "label") => {
  const ps = parts as unknown as Record<string, string>[], last = ps[ps.length - 1][key];
  if (ps.length === 1) return last;
  const and = locale.startsWith("eu") ? " eta " : locale.startsWith("fr") ? " et " : " y ";
  return locale.startsWith("eu") ? ps.map(p => p[key]).join(and) : ps.slice(0, -1).map(p => p.day).join(", ") + and + last;
};
/** «21 y 22 de Diciembre» (o la fecha única). */
export const datesLabel = (t: Pick<Tournament, "date" | "dates">, locale = "es-ES") => joinDays(daysOf(t).map(d => dateParts(d, locale)), locale, "label");
/** Fecha larga para la lista de partidos. */
export const datesLong = (t: Pick<Tournament, "date" | "dates">, locale = "es-ES") => joinDays(daysOf(t).map(d => dateParts(d, locale)), locale, "long");
/** Etiqueta de cabecera: «2015 • 8 de Diciembre». */
export const tournamentTag = (t: Pick<Tournament, "category" | "date" | "dates">, locale = "es-ES") => {
  // Torneo ya terminado (pero aún visible): en vez de la fecha se indica «Finalizado».
  if (daysUntil(daysOf(t).at(-1)!) < 0) return `${t.category} • ${locale.startsWith("eu") ? "Amaituta" : locale.startsWith("fr") ? "Terminé" : "Finalizado"}`;
  const ds = daysOf(t).map(d => dateParts(d, locale));
  // Varios días: mes abreviado («21 y 22 dic») para que quepa en la cabecera junto a los botones.
  return `${t.category} • ${ds.length > 1 ? joinDays(ds.map(p => ({ day: p.day, label: `${p.day} ${p.monthShort}` })), locale, "label") : ds[0].tag}`;
};
/** Día corto de un partido: «21 dic». */
export const dayShort = (iso: string, locale = "es-ES") => { const p = dateParts(iso, locale); return `${p.day} ${p.monthShort}`; };
export function daysUntil(iso: string) {
  const a = at(madridNow().date).getTime(), b = at(iso).getTime();
  return Math.round((b - a) / 86400000);
}
/** Textos informativos y sede en el idioma elegido (con el castellano como respaldo). */
export const infoFor = (t: Pick<Tournament, "info" | "infoEu" | "infoFr">, lang: string): InfoSpec => (lang === "eu" && t.infoEu) || (lang === "fr" && t.infoFr) || t.info;
export const venueFor = (t: Pick<Tournament, "venue" | "venueEu" | "venueFr">, lang: string) => (lang === "eu" && t.venueEu) || (lang === "fr" && t.venueFr) || t.venue;
/** Un torneo sigue visible hasta 48 horas después de acabar (el último día, hasta su final, más 2 días). */
export const VISIBLE_AFTER_DAYS = 2;
export const isUpcoming = (t: Pick<Tournament, "date" | "dates">) => daysUntil(daysOf(t).at(-1)!) >= -VISIBLE_AFTER_DAYS;
/** ¿Se ofrece ahora en la lista de torneos? (vigente y dentro de su ventana `listFrom`–`listUntil`). */
export const isListed = (t: Pick<Tournament, "date" | "dates" | "listFrom" | "listUntil">) => {
  const today = madridNow().date;
  return isUpcoming(t) && (!t.listFrom || today >= t.listFrom) && (!t.listUntil || today <= t.listUntil);
};

/* ---------- Supabase (lectura pública con clave publishable) ---------- */
export const SB_URL = "https://qxhphzesbxlojcqjmswm.supabase.co";
export const SB_KEY = "sb_publishable_yg4zkg0KBqPXxymmXD8y3w_5hHwcRzy";
export const sbHeaders = { apikey: SB_KEY, Authorization: "Bearer " + SB_KEY };
