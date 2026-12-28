/** Adornos de Navidad (campaña 2026): apagados desde que terminó el torneo del 28 de diciembre.
    Todo cuelga de html[data-navidad]; sin él no se pinta ni se descarga nada. No se aplican en el modo web (?web=1). */
export const NAVIDAD_FIN = Date.parse("2026-12-28T00:00:00+01:00"); // retirados tras las últimas finales; para volver a ponerlos basta con una fecha futura

/** Pide las imágenes de la pantalla de carga (window.__nv: una promesa por grupo, que se cumple con todas decodificadas): «p», lo que
    está puesto desde el principio; después «c», lo que cuelga, y «r», lo de la tarjeta de equipo. Va también como módulo async, el
    primero del <head>: así Chrome las pide en cuanto llega el HTML, sin esperar a la hoja de estilos como con los demás scripts. Safari
    aplaza los async mientras lee el HTML: ahí las pide el script de abajo, justo después de los estilos. */
export const navidadPideScript = `(function(){try{if(window.__nv||Date.now()>=${NAVIDAD_FIN}||new URLSearchParams(location.search).get("web")==="1")return;try{if(sessionStorage.getItem("derio-cup-splash"))return}catch(e){}var n=window.__nv={i:[]},q=function(l,f){var p=Promise.all(l.map(function(x){var i=new Image;i.fetchPriority=f;i.src="/navidad/"+x+".webp";n.i.push(i);return i.decode()}));p.catch(function(){});return p},s=function(p,f){p=p.then(f,f);p.catch(function(){});return p};n.p=q(["olentzero","mari"],"high");n.c=s(n.p,function(){return q(["guirnalda","verde","oro","estrella","balon","plata","campana"],"high")});n.r=s(n.c,function(){return q(["nieve","arbol","muneco"],"low")})}catch(e){}})();`;

/** Se ejecuta en el <head>, justo antes de pintar. Olentzero y Mari Domingi tienen que estar en el primer fotograma de la
    pantalla de carga, quietos: hasta tenerlos no empieza (data-nv-espera). Si a los 1,5 s no han llegado, o fallan, sale sin ellos:
    nunca aparecen a mitad. data-nv-p: están; data-nv-c: la guirnalda y lo que cuelga ya pueden bajar; data-nv-r: nieve y árbol. */
export const navidadInitScript = navidadPideScript + `(function(){try{if(Date.now()>=${NAVIDAD_FIN}||new URLSearchParams(location.search).get("web")==="1")return;var h=document.documentElement,n=window.__nv,k=function(x){h.setAttribute("data-nv-"+x,"")};h.setAttribute("data-navidad","");if(!n||!n.r)return;k("espera");n.ya=new Promise(function(r){var a=function(){h.removeAttribute("data-nv-espera");r()},t=setTimeout(function(){t=0;a()},1500);n.p.then(function(){if(t){clearTimeout(t);k("p");a()}},function(){clearTimeout(t);a()})});n.c.then(function(){k("c")},function(){});n.r.then(function(){k("r")},function(){})}catch(e){}})();`;

/** Se cumple cuando empieza la pantalla de carga: en Navidad, cuando ya tiene sus figuras. */
export const introLista = (): Promise<unknown> => (window as Window & { __nv?: { ya?: Promise<unknown> } }).__nv?.ya ?? Promise.resolve();

/** ¿Hay adornos ahora? (solo en el navegador; en las piezas que ya van en el HTML del servidor manda el CSS). */
export const esNavidad = () => typeof document !== "undefined" && document.documentElement.hasAttribute("data-navidad") && !document.documentElement.hasAttribute("data-web");
