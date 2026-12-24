/** Adornos de Navidad: se ven hasta el 7 de enero de 2027 incluido y después desaparecen solos.
    Todo cuelga de html[data-navidad]; sin él no se pinta ni se descarga nada. No se aplican en el modo web (?web=1). */
export const NAVIDAD_FIN = Date.parse("2027-01-08T00:00:00+01:00");

/** Se ejecuta en el <head>, antes de pintar, para que la pantalla de carga salga ya adornada. */
export const navidadInitScript = `try{if(Date.now()<${NAVIDAD_FIN}&&new URLSearchParams(location.search).get("web")!=="1")document.documentElement.setAttribute("data-navidad","")}catch(e){}`;

/** ¿Hay adornos ahora? (solo en el navegador; en las piezas que ya van en el HTML del servidor manda el CSS). */
export const esNavidad = () => typeof document !== "undefined" && document.documentElement.hasAttribute("data-navidad") && !document.documentElement.hasAttribute("data-web");
