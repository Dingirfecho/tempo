import {createRequire} from 'module';import fs from 'fs';
const r=createRequire('/opt/node22/lib/node_modules/');let pw;try{pw=r('playwright')}catch{pw=r('/opt/node-tools/node_modules/playwright')}
const b=await pw.chromium.launch(),out=''+(process.env.FOTOS||'/tmp/fotos')+'/';fs.mkdirSync(out,{recursive:true});
const err=[];const ok=(n,c)=>{console.log(c?'ok  ':'MAL ',n);if(!c)process.exitCode=1};
async function pag(o){const c=await b.newContext(o),p=await c.newPage();p.setDefaultTimeout(5000);p.on('pageerror',x=>err.push(x.message));await p.addInitScript(()=>localStorage.setItem('tempo-prueba','1'));await p.goto('http://localhost:8124/');return p}
const st=p=>p.evaluate(()=>JSON.parse(localStorage.getItem('tempo-v1')));
const p=await pag({viewport:{width:1440,height:900}});await p.screenshot({path:out+'1.png'});
// arrastrar
const bb=async(l)=>{await l.scrollIntoViewIfNeeded();return l.boundingBox()};
let T=p.locator('.t',{hasText:'Avisos por falta'}),a=await bb(T),z=await bb(p.locator('.cel').nth(3));
await p.mouse.move(a.x+40,a.y+15);await p.mouse.down();await p.mouse.move(a.x+90,a.y+25,{steps:4});await p.mouse.move(z.x+60,z.y+30,{steps:10});await p.mouse.up();
let s=await st(p),c=s.tarjetas.find(x=>x.titulo.startsWith('Avisos'));ok('arrastrar a Hecho marca fecha y evento',c.hechoEn&&s.eventos.at(-1).txt.includes('a Hecho'));ok('soltar no abre la ficha',!(await p.locator('#dlg[open]').count()));
await p.click('[data-a=deshacer]');s=await st(p);ok('deshacer',!s.tarjetas.find(x=>x.titulo.startsWith('Avisos')).hechoEn);
await p.selectOption('#carril','persona');await p.screenshot({path:out+'2.png'});await p.selectOption('#carril','propios');
await p.locator('.t',{hasText:'Demo en vivo'}).click();await p.screenshot({path:out+'3.png'});await p.fill('#f-com','hola <b>x</b>');await p.press('#f-com','Enter');await p.selectOption('#f-puntos','8');await p.fill('#f-desc','nueva');await p.click('#dlg [data-a=cerrar]');
s=await st(p);c=s.tarjetas.find(x=>x.titulo.startsWith('Demo en vivo'));ok('ficha guarda',c.puntos===8&&c.desc==='nueva'&&c.com.length===2);
await p.click('text=Backlog y sprints');await p.screenshot({path:out+'4.png'});
await p.click('text=Métricas');await p.screenshot({path:out+'5.png',fullPage:true});
await p.click('[role=tab]:has-text("Tablero")');await p.click('[data-a=editSp]');const f0=await p.inputValue('#s4');await p.fill('#s4','2020-01-01');await p.click('#dlg [type=submit]');ok('rechaza fechas al revés',await p.locator('#s6').textContent());await p.fill('#s4',f0);await p.fill('#s5','30');await p.click('#dlg [type=submit]');s=await st(p);ok('ajustar sprint en marcha',s.sprints.find(x=>x.estado==='activo').cap===30);
await p.click('[data-a=cerrarSp]');await p.fill('#z4','Acción uno\nAcción dos');await p.click('#dlg [type=submit]');s=await st(p);const cl=s.sprints[2];ok('cerrar sprint',cl.estado==='cerrado'&&cl.resumen.hecho===10&&s.tarjetas.filter(x=>x.sprint===cl.id).every(x=>x.hechoEn)&&s.tarjetas.filter(x=>x.titulo.startsWith('Acción')).length===2);
await p.click('text=Backlog y sprints');await p.click('[data-a=arrancar]');s=await st(p);ok('arrancar el siguiente',s.sprints[3].estado==='activo');
await p.click('text=Ajustes');await p.screenshot({path:out+'6.png'});await p.locator('[data-a=archivar][data-l=carriles]').first().click();await p.click('[role=tab]:has-text("Archivo")');await p.click('[data-a=restaurar]');s=await st(p);ok('archivar y restaurar carril con tarjetas',!s.carriles.some(x=>x.arch)&&!s.tarjetas.some(x=>x.arch));
// trello
const j={name:'Viejo',lists:[{id:'l1',name:'To do',pos:1,closed:false},{id:'l2',name:'Done',pos:2,closed:false},{id:'l3',name:'Vieja',pos:3,closed:true}],labels:[{id:'e',name:'<img src=x onerror=alert(1)>',color:'red_dark'}],members:[{id:'m',fullName:'Dora Paz'}],cards:[{id:'c1',name:'<img src=x onerror=window.mal=1>',desc:'d',idList:'l1',pos:2,closed:false,idLabels:['e'],idMembers:['m'],due:'2027-01-05T12:00:00Z'},{id:'c2',name:'B',idList:'l2',pos:1,closed:false,idLabels:[],idMembers:[]},{id:'c3',name:'C',idList:'l1',pos:1,closed:true},{id:'c4',name:'D',idList:'l3',pos:1,closed:false}],checklists:[{idCard:'c1',checkItems:[{name:'p',state:'complete'}]}],actions:[{type:'commentCard',idMemberCreator:'m',date:'2026-01-01T00:00:00Z',data:{text:'com',card:{id:'c1'}}}]};
await p.click('[data-a=trello]');await p.fill('#r2','nada');await p.click('#dlg [type=submit]');await p.waitForTimeout(100);ok('Trello inválido avisa',await p.locator('#r4').textContent());
await p.setInputFiles('#r1',{name:'t.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(j))});await p.click('#dlg [type=submit]');await p.waitForTimeout(200);s=await st(p);const n=s.tableros.at(-1),k=s.tarjetas.filter(x=>x.tab===n.id);ok('importa Trello',k.length===4&&k.filter(x=>x.arch).length===2&&k.find(x=>x.desc==='d').com.length===1&&k.find(x=>x.desc==='d').check[0].h&&k.find(x=>x.titulo==='B').hechoEn);ok('sin inyección',!(await p.evaluate(()=>window.mal)));
await p.click('[data-a=mio]');await p.screenshot({path:out+'7.png'});
await p.click('[data-a=nuevoTab]');await p.fill('#b1','Nuevo');await p.fill('#b3','A, B');await p.click('#dlg [type=submit]');s=await st(p);ok('tablero nuevo con carriles',s.carriles.filter(x=>x.tab===s.tableros.at(-1).id).length===2);
await p.click('[data-a=cero]');await p.click('#dlg [type=submit]');s=await st(p);ok('de cero',!s.tableros.length);await p.screenshot({path:out+'8.png'});
// celular
const m=await pag({viewport:{width:390,height:800},hasTouch:true,isMobile:true,deviceScaleFactor:2,colorScheme:'dark'});await m.screenshot({path:out+'m1.png'});ok('celular sin desborde',await m.evaluate(()=>document.documentElement.scrollWidth<=390));
const cd=await m.context().newCDPSession(m),q=await m.locator('.t').first().boundingBox(),id0=await m.locator('.t').first().getAttribute('data-t');const tp=(type,x,y)=>cd.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]});
await tp('touchStart',q.x+50,q.y+20);await m.waitForTimeout(400);for(let i=1;i<=10;i++){await tp('touchMove',Math.min(372,q.x+50+i*27),q.y+20+i);await m.waitForTimeout(20)}await m.screenshot({path:out+'m2.png'});await m.waitForTimeout(500);await tp('touchEnd');const s2=await st(m);ok('arrastre con el dedo',s2&&s2.eventos.some(x=>x.tar===id0&&x.txt.startsWith('movió')));
await m.locator('.t').first().tap();await m.screenshot({path:out+'m3.png'});await m.locator('#dlg [data-a=cerrar]').tap();await m.locator('.menu').tap();await m.screenshot({path:out+'m4.png'});
ok('sin errores de script '+err.join('|'),!err.length);await b.close();
