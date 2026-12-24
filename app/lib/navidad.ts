/** Adornos de Navidad: se ven hasta el 7 de enero de 2027 incluido y después desaparecen solos.
    Todo cuelga de html[data-navidad]; sin él no se pinta ni se descarga nada. No se aplican en el modo web (?web=1). */
export const NAVIDAD_FIN = Date.parse("2027-01-08T00:00:00+01:00");

/** Se ejecuta en el <head>, antes de pintar, para que la pantalla de carga salga ya adornada.
    También pide las imágenes de esa pantalla y avisa cuando están decodificadas: data-nv-c (guirnalda y lo que cuelga) y
    data-nv-p (Olentzero, Mari Domingi y los regalos, 0,4 s después del primer fotograma). La animación de cada grupo empieza
    con su aviso: con mala cobertura entran un poco más tarde, pero nunca aparecen de golpe. */
export const navidadInitScript = `try{if(Date.now()<${NAVIDAD_FIN}&&new URLSearchParams(location.search).get("web")!=="1"){var h=document.documentElement;h.setAttribute("data-navidad","");if(!h.hasAttribute("data-seen")){var v=window.__nv=[],g=function(k,n,t){Promise.all(n.map(function(x){var i=new Image;i.src="/navidad/"+x+".webp";v.push(i);return i.decode()}).concat(t)).then(function(){h.setAttribute("data-nv-"+k,"")},function(){})};g("c",["guirnalda","verde","oro","estrella","balon","plata","campana"]);g("p",["olentzero","mari","regalo-azul","regalo","regalo-verde"],new Promise(function(r){document.addEventListener("DOMContentLoaded",function(){requestAnimationFrame(function(){setTimeout(r,400)})})}));g("r",["nieve","arbol","muneco"])}}}catch(e){}`;

/** ¿Hay adornos ahora? (solo en el navegador; en las piezas que ya van en el HTML del servidor manda el CSS). */
export const esNavidad = () => typeof document !== "undefined" && document.documentElement.hasAttribute("data-navidad") && !document.documentElement.hasAttribute("data-web");
