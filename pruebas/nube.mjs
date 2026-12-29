import {createRequire} from 'module';import fs from 'fs';
const pw=createRequire('/opt/node22/lib/node_modules/')('playwright'),B='http://localhost:8124/',out=process.env.FOTOS;
const b=await pw.chromium.launch({args:['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream']}),err=[],z=Date.now();const ok=(n,c)=>{console.log(c?'ok  ':'MAL ',n);if(!c)process.exitCode=1};
const pag=async(h='',o={viewport:{width:1300,height:850}})=>{const c=await b.newContext(o),p=await c.newPage();p.setDefaultTimeout(6000);p.on('pageerror',x=>err.push(x.stack));await p.goto(B+h);return p};
const st=p=>p.evaluate(()=>JSON.parse(localStorage.getItem('tempo-nube'))?.S);
const espera=async(p,f,t=6000)=>{const h=Date.now()+t;while(Date.now()<h){const s=await st(p);try{if(s&&f(s))return true}catch{}await p.waitForTimeout(80)}return false};
const alta=async(p,n)=>{await p.fill('#a1',n);await p.fill('#a2',`${n}${z}@x.com`.toLowerCase());await p.fill('#a3','clave-larga');await p.click('form .b.p')};
const foto=(p,n)=>out?p.screenshot({path:`${out}/${n}.png`}):0;
const F=await pag();await foto(F,'n1');await alta(F,'Fede');await F.click('main [data-a=nuevoEq]');await F.fill('#q1','AI-Q');await F.click('#dlg [type=submit]');
await F.click('[data-a=invitar]');const link=await F.inputValue('#invl');await foto(F,'n2');ok('enlace de invitación',/#unirse=[a-f0-9]{32}$/.test(link));
await F.selectOption('#invr','ver');await F.click('[data-a=invitar]');await F.waitForFunction(l=>document.querySelector('#invl')?.value!==l,link);const link2=await F.inputValue('#invl');await F.click('#dlg [data-a=cerrar]');
await F.locator('main [data-a=nuevoTab]').click();await F.fill('#b1','Clientes');await F.fill('#b3','Uno, Dos');await F.click('#dlg [type=submit]');
await F.click('[data-a=nuevoSp]');await F.click('#dlg [type=submit]');await F.locator('[data-a=nueva]').first().click();await F.fill('#k1','Tarea compartida');await F.fill('#k2','5');await F.click('#dlg [type=submit]');await F.click('[data-a=arrancar]');
const A=await pag(link.split('/').pop());await alta(A,'Ana');ok('Ana entra por el enlace y ve el tablero',await A.locator('.t',{hasText:'Tarea compartida'}).waitFor().then(()=>1,()=>0));
ok('Fede ve a Ana en el equipo',await espera(F,s=>s.equipos[0].miembros.length===2));
// los dos tocan la misma tarjeta
await Promise.all([[F,'#f-desc','de Fede'],[A,'#f-titulo','Título de Ana']].map(async([p,s,v])=>{await p.locator('.t').first().click();await p.fill(s,v);await p.locator(s).blur()}));
const junta=s=>s.tarjetas[0].desc==='de Fede'&&s.tarjetas[0].titulo==='Título de Ana';ok('misma tarjeta, campos distintos, nadie pisa a nadie',await espera(F,junta)&&await espera(A,junta));
await Promise.all([F,A].map(async(p,i)=>{await p.fill('#f-com','hola '+i);await p.press('#f-com','Enter')}));ok('los dos comentarios quedan, firmados',await espera(F,s=>s.tarjetas[0].com.length===2&&new Set(s.tarjetas[0].com.map(c=>c.p)).size===2)&&await espera(A,s=>s.tarjetas[0].com.length===2));
// avance, links, archivos y audio
await F.locator('#f-avance').focus();for(let i=0;i<40;i++)await F.keyboard.press('ArrowRight');await F.locator('#f-avance').blur();ok('el avance le llega a Ana',await espera(A,s=>s.tarjetas[0].avance===40));
const val=(p,k)=>espera(p,s=>k(Object.entries(s.tarjetas[0]).filter(([n,v])=>v&&/^(link|adj)_/.test(n)).map(x=>x[1])));
await Promise.all([[F,'docs.google.com/x','Contrato'],[A,'https://ejemplo.com/b','']].map(async([p,u,t])=>{await p.fill('#f-lk',u);await p.fill('#f-lt',t);await p.press('#f-lt','Enter')}));ok('links sumados a la vez',await val(F,l=>l.length===2&&l.some(x=>x.u==='https://docs.google.com/x'&&x.t==='Contrato'))&&await val(A,l=>l.length===2));
await F.fill('#f-lk','javascript:alert(1)');await F.press('#f-lk','Enter');ok('rechaza links raros',(await F.locator('#aviso').textContent()).includes('no parece'));await F.fill('#f-lk','');await F.locator('#f-lk').blur();
await F.setInputFiles('#f-arc',{name:'Informe <b>.txt',mimeType:'text/plain',buffer:Buffer.from('contenido')});ok('adjuntar un archivo',await val(A,l=>l.some(x=>x.n==='Informe <b>.txt'&&x.s===9)));
await A.locator('.lk[data-a=bajar2]').waitFor();const [pop]=await Promise.all([A.context().waitForEvent('page'),A.click('.lk[data-a=bajar2]')]).catch(e=>[null]);ok('Ana lo abre',!!pop);await pop?.close();
const png=await F.evaluate(async()=>{const c=document.createElement('canvas');c.width=2600;c.height=1300;const x=c.getContext('2d');for(let i=0;i<40;i++){x.fillStyle=`hsl(${i*9} 70% 60%)`;x.fillRect(i*65,0,65,1300)}return c.toDataURL('image/png').split(',')[1]});
await F.setInputFiles('#f-img',{name:'foto.png',mimeType:'image/png',buffer:Buffer.from(png,'base64')});ok('imagen en la tarjeta, Ana la ve de tapa',await espera(A,s=>s.tarjetas[0].tapa)&&await A.waitForFunction(()=>{const i=document.querySelector('.t .tap');return i&&i.naturalWidth>0&&i.naturalWidth<=2600},null,{timeout:6000}).then(()=>1,()=>0));
await F.click('[data-a=grabar]');await F.locator('#grt').waitFor();await F.waitForTimeout(2200);await foto(F,'n6');await F.click('[data-a=parar]');ok('grabar un audio',await val(A,l=>l.some(x=>x.a&&x.d>=2&&x.s>500)));
await A.click('[data-a=oir]');ok('Ana lo escucha',await A.waitForFunction(()=>{const a=document.querySelector('#dlg audio');return a&&a.readyState>=2&&!a.error},null,{timeout:6000}).then(()=>1,()=>0));await foto(A,'n3');await A.evaluate(()=>document.querySelector('#dlg audio')?.pause());
await F.locator('.adj',{hasText:'Informe'}).locator('[data-a=sinAdj]').click();await F.locator('.ic.si').click();ok('borrar un archivo',await val(A,l=>!l.some(x=>x.n?.startsWith('Informe'))));
await A.click('#dlg [data-a=cerrar]');await F.click('#dlg [data-a=cerrar]');
// mover, deshacer
const x=await A.locator('.t').first().boundingBox(),y=await A.locator('.cel').nth(3).boundingBox();await A.mouse.move(x.x+30,x.y+15);await A.mouse.down();await A.mouse.move(x.x+60,x.y+20,{steps:3});await A.mouse.move(y.x+40,y.y+20,{steps:8});await A.mouse.up();
ok('Fede ve que Ana la movió',await espera(F,s=>s.tarjetas[0].hechoEn&&s.eventos.some(v=>v.txt.includes('a Hecho')&&v.p!==s.yo)));
await F.locator('[data-a=nueva]').first().click();await F.fill('#k1','Se deshace');await F.click('#dlg [type=submit]');ok('Ana la recibe',await espera(A,s=>s.tarjetas.length===2));await F.click('[data-a=deshacer]');ok('deshacer también le llega a Ana, sin tocar lo de ella',await espera(A,s=>s.tarjetas.length===1&&s.tarjetas[0].hechoEn));
// sólo mira
const V=await pag(link2.split('/').pop());await alta(V,'Vero');await V.locator('.t').first().waitFor();await V.locator('[data-a=nueva]').first().click();await V.fill('#k1','No debería');await V.click('#dlg [type=submit]');ok('quien sólo mira no puede cambiar',(await st(V)).tarjetas.length===1&&await V.locator('#aviso').textContent()==='En este equipo podés mirar, pero no cambiar.');
const rpc=(p,f,a)=>p.evaluate(([f,a])=>Nube.rpc(f,a).then(r=>({r}),e=>({e:e.message})),[f,a]);const s0=await st(F),q=s0.equipos[0].id,t0=s0.tarjetas[0].id;
ok('ni por fuera de la app',(await rpc(V,'guardar',{p_equipo:q,p_filas:[{id:t0,tipo:'tarjetas',datos:{titulo:'x'}}]})).e==='sin_permiso');
ok('Ana no puede invitar ni echar',(await rpc(A,'invitar',{p_equipo:q,p_rol:'miembro'})).e==='sin_permiso'&&(await rpc(A,'miembro',{p_equipo:q,p_persona:s0.yo,p_rol:null})).e==='sin_permiso');
ok('no puede quedar sin quien administre',(await rpc(F,'miembro',{p_equipo:q,p_persona:s0.yo,p_rol:null})).e==='falta_admin');
// extraño
const X=await pag();await alta(X,'Extra');await X.locator('main [data-a=nuevoEq]').waitFor();const tr=await rpc(X,'traer',{p_desde:{[q]:1}});ok('un extraño no ve nada',tr.r.equipos.length===0&&tr.r.filas.length===0&&tr.r.eventos.length===0);
ok('ni escribe',(await rpc(X,'guardar',{p_equipo:q,p_filas:[]})).e==='sin_permiso');await rpc(X,'equipo_crear',{p_id:'eqextra99',p_nombre:'X'});ok('ni roba una tarjeta con su equipo',(await rpc(X,'guardar',{p_equipo:'eqextra99',p_filas:[{id:t0,tipo:'tarjetas',datos:{titulo:'x'}}]})).e==='sin_permiso');
const mio=Object.values(s0.tarjetas[0]).find(x=>x?.a),up=(p,r)=>p.evaluate(r=>Nube.subir(r,new Blob(['x'])).then(()=>'pasa',()=>'no'),r),ve=p=>p.evaluate(r=>Nube.enlace(r).then(()=>'pasa',()=>'no'),`${q}/${t0}/${mio.id}`);ok('archivos: un extraño no ve ni sube, quien mira sólo ve',await ve(X)==='no'&&await up(X,`${q}/${t0}/abcdef1`)==='no'&&await ve(V)==='pasa'&&await up(V,`${q}/${t0}/abcdef2`)==='no');
ok('no firma comentarios por otro',await (async()=>{await rpc(A,'guardar',{p_equipo:q,p_filas:[{id:t0,tipo:'tarjetas',datos:{com:[{id:'falso1',p:s0.yo,f:1,t:'yo no fui'}]}}]});return espera(F,s=>{const c=s.tarjetas[0].com;return c.length===3&&c.find(k=>k.id==='falso1').p!==s.yo})})());
// sin conexión
await F.request.get(B+'corte?si');await F.locator('[data-a=nueva]').first().click();await F.fill('#k1','Hecha sin conexión');await F.click('#dlg [type=submit]');await F.locator('nav',{hasText:'Sin conexión'}).waitFor();await F.reload();ok('sin conexión se guarda acá y sobrevive al recargar',(await st(F)).tarjetas.length===2);await F.request.get(B+'corte');ok('al volver, le llega a Ana',await espera(A,s=>s.tarjetas.length===2));
// Trello con gente sin cuenta
const lc=Array.from({length:700},(_,i)=>({id:'c'+i,name:'T'+i,desc:'',idList:i%2?'l1':'l2',pos:i,closed:false,idLabels:[],idMembers:i%3?['m']:[]}));
await F.click('[data-a=trello]');await F.setInputFiles('#r1',{name:'t.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({name:'Viejo',lists:[{id:'l1',name:'Doing',pos:1},{id:'l2',name:'Done',pos:2}],members:[{id:'m',fullName:'Ana Trello'}],cards:lc,actions:[{type:'commentCard',idMemberCreator:'m',date:'2026-01-01T00:00:00Z',data:{text:'viejo',card:{id:'c1'}}}]}))});await F.click('#dlg [type=submit]');
ok('Trello con 700 tarjetas le llega a Ana',await espera(A,s=>s.tarjetas.length===702&&s.tarjetas.find(t=>t.titulo==='T1').com[0].f===Date.UTC(2026,0,1),15000));
await F.locator('nav [data-a=equipo]').first().click();const ana=(await st(A)).yo;await F.selectOption('[data-es]',ana);ok('la persona de Trello pasa a ser Ana',await espera(A,s=>s.tarjetas.find(t=>t.titulo==='T1').asig[0]===s.yo,10000));await foto(F,'n4');
// rol y salida
await F.selectOption(`[data-rol="${ana}"]`,'ver');ok('cambiar el permiso',await espera(A,s=>s.equipos[0].miembros.find(m=>m.p===s.yo).rol==='ver'));await F.locator(`[data-a=sinMi][data-id="${ana}"]`).click();ok('al sacarla, deja de tener los tableros',await espera(A,s=>s.equipos.length===0&&s.tableros.length===0&&s.tarjetas.length===0&&s.eventos.length===0));
await F.click('#dlg [data-a=cerrar]');const mail=`fede${z}@x.com`;await F.click('[data-a=cuenta]');await F.click('[data-a=salir]');await F.locator('#a2').waitFor();ok('salir limpia el navegador',!(await st(F)));
await F.fill('#a2',mail);await F.fill('#a3','mala-clave');await F.click('form .b.p');await F.locator('#a4',{hasText:'no coinciden'}).waitFor();await F.fill('#a3','clave-larga');await F.click('form .b.p');ok('volver a entrar trae todo',await espera(F,s=>s.tarjetas.length===702,10000));
await foto(F,'n7');{const R=await pag();await R.click('[data-a=otraForma]');await R.click('[data-a=olvide]');await R.fill('#a2',mail);await R.click('form .b.p');await R.locator('#aviso',{hasText:'te llega un enlace'}).waitFor();const l=await(await R.request.get(B+'correo')).json();await R.goto('about:blank');await R.goto(l);await R.locator('h1',{hasText:'Contraseña nueva'}).waitFor();ok('el enlace no queda en la dirección',!R.url().includes('token'));await R.fill('#a3','otra-clave-9');await R.click('form .b.p');ok('recuperar la contraseña',await espera(R,s=>s.tarjetas.length===702,10000));
await R.click('[data-a=cuenta]');await R.click('[data-a=salir]');await R.fill('#a2',mail);await R.fill('#a3','clave-larga');await R.click('form .b.p');await R.locator('#a4',{hasText:'no coinciden'}).waitFor();await R.fill('#a3','otra-clave-9');await R.click('form .b.p');ok('entra con la nueva y no con la vieja',await espera(R,s=>s.tarjetas.length===702,10000))}
await F.click('[data-a=cuenta]');await F.click('[data-a=borrarCta]');await F.fill('#z9','borrar');await F.click('#dlg [type=submit]');await F.locator('.ent form[data-f]').waitFor();ok('al irse quien administra, queda Vero',await espera(V,s=>s.equipos[0].miembros.length===1&&s.equipos[0].miembros[0].rol==='admin',8000));
const M=await pag('',{viewport:{width:390,height:800},isMobile:true,hasTouch:true});await foto(M,'n5');
ok('sin errores '+err.join('\n'),!err.length);await b.close();
