/** Script inicial (se ejecuta antes del primer pintado): marca <html data-web> si la app va dentro de la web del club
    (?web=1 o dentro de un iframe) y lo recuerda en la pestaña por si la dirección pierde el parámetro. */
export const webInitScript = 'try{var u=new URLSearchParams(location.search).get("web")==="1",f=false;try{f=self!==top}catch(e){f=true}if(u||f)sessionStorage.setItem("derio-cup-web","1");if(u||f||sessionStorage.getItem("derio-cup-web"))document.documentElement.setAttribute("data-web","")}catch(e){}';

