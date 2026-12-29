// La voz de punta a punta, con un reconocimiento simulado: se "dice" una frase y se mira qué cambió.
import {createRequire} from 'module';const r=createRequire('/opt/node22/lib/node_modules/');let pw;try{pw=r('playwright')}catch{pw=r('/opt/node-tools/node_modules/playwright')}
const b=await pw.chromium.launch(),out=(process.env.FOTOS||'/tmp/fotos')+'/',err=[];const ok=(n,c)=>{console.log(c?'ok  ':'MAL ',n);if(!c)process.exitCode=1};
async function pag(o,con=true){const c=await b.newContext(o),p=await c.newPage();p.setDefaultTimeout(4000);p.on('pageerror',x=>err.push(x.message));await p.addInitScript(con=>{localStorage.setItem('tempo-prueba','1');delete window.SpeechRecognition;delete window.webkitSpeechRecognition;if(con)window.webkitSpeechRecognition=class{start(){window.R=this;window.vivos=(window.vivos||0)+1}abort(){window.vivos--;if(window.R===this)window.R=null}};
  window.dichos=[];Object.defineProperty(window,'speechSynthesis',{value:{getVoices:()=>[],cancel(){},speak(u){if(u.text){window.dichos.push(u.text);setTimeout(()=>u.onend?.(),30)}}}})},con);await p.goto('http://localhost:8124/');return p}
const st=p=>p.evaluate(()=>JSON.parse(localStorage.getItem('tempo-v1'))),re=p=>p.textContent('#voz .re');
const p=await pag({viewport:{width:1440,height:900}});await p.click('#hablar');
const di=async(...l)=>{await p.waitForFunction(()=>window.R);await p.evaluate(l=>{const f=l.map(transcript=>({transcript}));f.isFinal=true;window.R.onresult({resultIndex:0,results:[f]})},l);await p.waitForTimeout(80);return{s:await st(p),re:await re(p)}};
const T=(s,q)=>s.tarjetas.find(c=>c.titulo.startsWith(q)),col=(s,c)=>s.columnas.find(x=>x.id===c.col).nombre;
let x=await di('mové avisos por falta de respuesta a hecho');ok('mover por voz',col(x.s,T(x.s,'Avisos'))==='Hecho'&&/Moví/.test(x.re));await p.screenshot({path:out+'voz1.png'});
ok('lo dice en voz alta y vuelve a escuchar',(await p.evaluate(()=>window.dichos.length===1&&window.vivos===1)));
x=await di('deshacé eso');ok('deshacer por voz',col(x.s,T(x.s,'Avisos'))==='En curso');
x=await di('poné la demo en vivo al 60%');ok('avance',T(x.s,'Demo').avance===60);
x=await di('movela a revisión');ok('sigue con la misma tarjeta',col(x.s,T(x.s,'Demo'))==='En revisión');
x=await di('mové bot a hecho');ok('si hay dudas pregunta',/Cuál/.test(x.re)&&await p.locator('#voz .ops .b').count()===2);await p.screenshot({path:out+'voz2.png'});
const n=(await p.locator('#voz .ops .b').nth(0).textContent()).slice(3);x=await di('la primera');ok('elegir por voz',col(x.s,T(x.s,n))==='Hecho');
x=await di('creá una tarjeta que diga llamar a Marta en curso');ok('crear',col(x.s,T(x.s,'Llamar a Marta'))==='En curso');
x=await di('asigná llamar a Marta a Ana');ok('asignar',T(x.s,'Llamar a Marta').asig[0]==='ana');
x=await di('pasá la propuesta al próximo sprint');ok('sprint',x.s.sprints.find(q=>q.id===T(x.s,'Armar').sprint).nombre==='Sprint 4');
x=await di('esto generar dos pedidos dos tarjetas una que sea generar la propuesta los primeros flows y la segunda en reunirnos con Carla matraca');ok('dos tarjetas en una frase',T(x.s,'Generar la propuesta')&&T(x.s,'Reunirnos con Carla')&&/2 tarjetas/.test(x.re));await p.screenshot({path:out+'voz5.png'});
x=await di('deshacé');ok('deshace las dos juntas',!T(x.s,'Generar la propuesta')&&!T(x.s,'Reunirnos con Carla'));
await di('creá dos tarjetas una que sea comprar cables');x=await di('y la segunda llamar a Pedro');ok('una pausa en el medio no lo corta',T(x.s,'Comprar cables')&&T(x.s,'Llamar a Pedro'));
const a=JSON.stringify(x.s.tarjetas);x=await di('me parece que mañana llueve');ok('una charla no cambia nada',JSON.stringify(x.s.tarjetas)===a);
x=await di('cualquier cosa','poné página de precios con prioridad alta');ok('usa la segunda interpretación',T(x.s,'Página de precios').prio==='alta');
await di('abrí la demo');ok('abre la ficha',await p.locator('#dlg[open] #voz').isVisible());await di('poné esta al 80%');ok('la ficha se actualiza',await p.inputValue('#f-avance')==='80');await p.screenshot({path:out+'voz3.png'});
await di('cerrar');ok('cierra la ficha',!await p.locator('#dlg[open]').count()&&await p.locator('#voz').isVisible());
await p.fill('#vtx','mové la demo a hecho');await p.press('#vtx','Enter');let s=await st(p);ok('escrito también anda',col(s,T(s,'Demo'))==='Hecho');
await p.waitForTimeout(100);await p.waitForFunction(()=>window.R);await p.evaluate(()=>window.R.onend());await p.waitForTimeout(500);ok('si el navegador corta, sigue escuchando',await p.evaluate(()=>!!window.R));
await di('dejá de escuchar');ok('se apaga',await p.locator('#voz').isHidden()&&await p.evaluate(()=>!window.R));
const q=await pag({...pw.devices['iPhone 13']},false);await q.tap('#hablar');ok('sin reconocimiento avisa',/no reconoce/.test(await q.textContent('#voz .oi')));await q.screenshot({path:out+'voz4.png'});ok('no desborda en el teléfono',await q.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
ok('sin errores '+err,!err.length);await b.close();
