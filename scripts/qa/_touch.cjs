/* Arrastre táctil real (CDP) para los QA de scroll en móvil. */
const { chromium, devices } = require('playwright');
const drag=async(cdp,dy)=>{const x=200;let y=600;await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
for(let i=1;i<=12;i++){y-=dy/12;await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y}]});await new Promise(r=>setTimeout(r,16))}
await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await new Promise(r=>setTimeout(r,400))};
module.exports.drag=drag;
