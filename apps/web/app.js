'use strict';{
/* ---------- utilidades ---------- */
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const e=v=>String(v??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const id=()=>Math.random().toString(36).slice(2,10)+Date.now().toString(36).slice(-3);
const dia=(d=new Date())=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const fecha=s=>{const[a,m,d]=s.split('-').map(Number);return new Date(a,m-1,d,12)};
const mas=(s,n)=>{const d=fecha(s);d.setDate(d.getDate()+n);return dia(d)};
const dif=(a,b)=>Math.round((fecha(b)-fecha(a))/864e5);
const corta=s=>fecha(s).toLocaleDateString('es-AR',{day:'numeric',month:'short'});
const pl=(n,a,b=a+'s')=>n+' '+(n===1?a:b);
const COL=['#8DA2FF','#FF9A76','#7FD1A3','#F2C14E','#D9A5F0','#79CBE0','#F28FAD','#C9C2AE'];
const urls={},malas=new Set,anotar=(i,u)=>{urls[i]=u;setTimeout(()=>delete urls[i],33e5)};
const ruta=(c,i)=>`${de('tableros',c.tab).equipo}/${c.id}/${i}`;
const varios=(c,q)=>Object.keys(c).filter(k=>k.startsWith(q)&&c[k]).map(k=>c[k]).sort((a,b)=>a.f-b.f);
const peso=n=>n<1e6?Math.max(1,Math.round(n/1e3))+' KB':(n/1e6).toLocaleString('es-AR',{maximumFractionDigits:1})+' MB',reloj=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
const PRI={alta:'Alta',media:'Media',baja:'Baja'};
const CLAVE='tempo-v1';
const llano=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const LOGO='<svg viewBox="0 0 80 80" aria-hidden="true"><rect x="2" y="2" width="76" height="76" fill="none" stroke="#0A0A0A" stroke-width="2"/><path d="M2 40h76M40 2v76" stroke="#0A0A0A"/><circle cx="40" cy="40" r="18" fill="none" stroke="#FF3D00" stroke-width="2"/><circle cx="40" cy="40" r="4" fill="#FF3D00"/></svg><span>tempo<i>/</i></span>';

/* ---------- datos ---------- */
function vacio(){return{v:1,yo:'yo',personas:[{id:'yo',nombre:'Federico',color:COL[0]}],equipos:[{id:'e1',nombre:'Mi equipo',miembros:[{p:'yo',rol:'admin'}]}],tableros:[],columnas:[],carriles:[],etiquetas:[],sprints:[],tarjetas:[],eventos:[]}}
function crearTablero(S,{nombre,equipo,sprints,cols,cars,ets}){
  const t={id:id(),nombre,equipo,sprints,dur:14,num:0,arch:null};S.tableros.push(t);
  (cols||(sprints?['Por hacer','En curso','En revisión','Hecho']:['Ideas','Por hacer','En curso','Hecho'])).forEach((n,i,a)=>S.columnas.push({id:id(),tab:t.id,nombre:n,pos:i+1,wip:0,hecho:i===a.length-1,arch:null}));
  (cars||['General']).forEach((n,i)=>S.carriles.push({id:id(),tab:t.id,nombre:n,pos:i+1,arch:null}));
  (ets||['Cliente','Error','Mejora']).forEach((n,i)=>S.etiquetas.push({id:id(),tab:t.id,nombre:n,color:COL[(i*3+1)%8]}));
  return t}
function tarjeta(S,t,o){t.num++;const c={id:id(),tab:t.id,num:t.num,col:null,car:null,pos:t.num,titulo:'',desc:'',asig:[],etiq:[],prio:'media',puntos:0,vence:'',sprint:null,check:[],com:[],hechoEn:null,arch:null,archCon:null,...o};S.tarjetas.push(c);return c}
function ejemplo(){
  const S=vacio(),h=dia();S.ejemplo=true;
  S.personas.push({id:'ana',nombre:'Ana',color:COL[1]},{id:'bru',nombre:'Bruno',color:COL[2]},{id:'car',nombre:'Carla',color:COL[3]});
  S.equipos=[{id:'e1',nombre:'AI-Q',miembros:[{p:'yo',rol:'admin'},{p:'ana',rol:'miembro'},{p:'bru',rol:'miembro'}]},{id:'e2',nombre:'Apps',miembros:[{p:'yo',rol:'admin'},{p:'car',rol:'miembro'}]}];
  const t=crearTablero(S,{nombre:'Entregas a clientes',equipo:'e1',sprints:true,cars:['Automatizaciones','Webs y demos','Interno']});
  const C=S.columnas.filter(x=>x.tab===t.id),L=S.carriles.filter(x=>x.tab===t.id),E=S.etiquetas.filter(x=>x.tab===t.id);C[1].wip=4;C[2].wip=2;
  const sp=(nombre,meta,ini,cap,estado,resumen)=>{const s={id:id(),tab:t.id,nombre,meta,ini,fin:mas(ini,13),cap,estado,resumen:resumen||null};S.sprints.push(s);return s};
  sp('Sprint 1','Primer cliente andando',mas(h,-36),20,'cerrado',{comp:21,hecho:14,bien:'Las demos cortas funcionan',mejor:'Cortar tareas más chicas'});
  sp('Sprint 2','Cobros y tablero del cliente',mas(h,-22),20,'cerrado',{comp:20,hecho:18,bien:'',mejor:''});
  const A=sp('Sprint 3','Que el bot de turnos quede en manos del cliente',mas(h,-8),24,'activo'),P=sp('Sprint 4','Retenciones en modo autoservicio',mas(h,6),24,'plan');
  [['Conectar el bot de turnos con el calendario',3,0,'yo',5,'alta',A,-6],['Diseñar los mensajes del bot',3,0,'ana',3,'media',A,-4],['Probar 20 conversaciones reales',2,0,'ana',3,'alta',A],['Avisos por falta de respuesta',1,0,'bru',5,'media',A],['Página de precios',3,1,'bru',2,'media',A,-2],['Demo en vivo para la reunión del jueves',1,1,'yo',3,'alta',A],['Pasar formularios a la base',0,1,'bru',2,'baja',A],['Armar propuesta tipo para clientes nuevos',0,2,'yo',1,'media',A],
   ['Alta de usuarios sin ayuda',0,0,'yo',8,'alta',P],['Exportar a Excel',0,0,'bru',3,'media',P],['Página de ayuda',0,1,'ana',2,'baja',P],
   ['Panel con consumo por cliente',0,0,'',5,'media',null],['Versión en inglés de las demos',0,1,'',3,'baja',null],['Ordenar contraseñas del equipo',0,2,'',1,'media',null]]
  .forEach(([titulo,c,l,a,puntos,prio,s,hd])=>tarjeta(S,t,{titulo,col:C[c].id,car:L[l].id,asig:a?[a]:[],puntos,prio,sprint:s?s.id:null,hechoEn:hd?mas(h,hd):null,etiq:l<2?[E[l?2:0].id]:[]}));
  const x=S.tarjetas[5];x.vence=mas(h,2);x.desc='Mostrar el flujo completo en menos de cinco minutos.';x.check=[{id:id(),t:'Datos de prueba',h:true},{id:id(),t:'Guion de la demo',h:false},{id:id(),t:'Ensayo',h:false}];x.com=[{id:id(),p:'ana',f:Date.now()-72e5,t:'Tengo los datos de prueba listos.'}];
  const k=crearTablero(S,{nombre:'Mis apps',equipo:'e2',sprints:false,cars:['iPhone','Android']});
  const KC=S.columnas.filter(q=>q.tab===k.id),KL=S.carriles.filter(q=>q.tab===k.id);
  [['Grabar el video para la revisión',1,0,'yo'],['Capturas en seis idiomas',2,0,'car'],['Subir versión nueva',1,1,'yo'],['Ficha de la tienda',3,1,'car'],['Widget para la pantalla de inicio',0,0,'']].forEach(([titulo,c,l,a])=>tarjeta(S,k,{titulo,col:KC[c].id,car:KL[l].id,asig:a?[a]:[],hechoEn:c===3?h:null}));
  S.eventos.push({id:id(),f:Date.now()-72e5,p:'ana',tab:t.id,tar:x.id,txt:'comentó en «'+x.titulo+'»'},{id:id(),f:Date.now()-2e8,p:'bru',tab:t.id,tar:S.tarjetas[4].id,txt:'movió «Página de precios» de En revisión a Hecho'});
  return S}
const leer=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}};
const poner=(k,v)=>{try{v==null?localStorage.removeItem(k):localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}};
const TIPOS=['personas','tableros','columnas','carriles','etiquetas','sprints','tarjetas'];
let S,U,nube=false,prueba=false,revs={},cola=[],conexion=true,hist=[],falla=false,nuevosEv=[];
function cargar(){
  nube=!!Nube.sesion;prueba=!nube&&!!leer('tempo-prueba');hist=[];cola=[];revs={};
  if(nube){const g=leer('tempo-nube');if(g?.yo===Nube.sesion.id){S=g.S;revs=g.revs;cola=g.cola}else S={v:1,yo:Nube.sesion.id,...Object.fromEntries([...TIPOS,'equipos','eventos'].map(t=>[t,[]]))}}
  else{S=leer(CLAVE);if(S?.v!==1)S=ejemplo()}
  U={tab:null,vista:'tablero',q:'',per:'',carril:'propios',alcance:'sprint',cerr:{},...leer(CLAVE+(nube?'-ui-nube':'-ui'))};ubicar()}
function ubicar(){if(U.tab&&!S.tableros.some(t=>t.id===U.tab&&!t.arch))U.tab=null;if(!U.tab&&U.vista!=='mio')U.tab=S.tableros.find(t=>!t.arch)?.id||null;if(!U.tab)U.vista='mio'}
function guardar(){const ok=nube?poner('tempo-nube',{yo:S.yo,S,revs,cola}):poner(CLAVE,S);poner(CLAVE+(nube?'-ui-nube':'-ui'),U);if(!ok&&!falla&&!nube){falla=true;setTimeout(()=>avisar('Este navegador no deja guardar. Los cambios se pierden al cerrar.'),50)}}

/* Cada cambio se guarda como la lista de campos que tocó: sirve para deshacer y para mandar a la nube sin pisar a los demás. */
const foto=()=>Object.fromEntries(TIPOS.map(t=>[t,new Map(S[t].filter(o=>t!=='personas'||o.equipo).map(o=>[o.id,JSON.stringify(o)]))]));
const eqDe=(t,o)=>t==='personas'||t==='tableros'?o.equipo:S.tableros.find(x=>x.id===o.tab)?.equipo;
function dif2(a,b){const r=[];for(const tipo of TIPOS){
  for(const[i,j]of b[tipo]){const v=a[tipo].get(i);if(v===j)continue;const n=JSON.parse(j);if(!v){r.push({tipo,id:i,eq:eqDe(tipo,n),datos:n,borrado:false});continue}const o=JSON.parse(v),d={};for(const k in n)if(JSON.stringify(n[k])!==JSON.stringify(o[k]))d[k]=n[k];for(const k in o)if(!(k in n))d[k]=null;r.push({tipo,id:i,eq:eqDe(tipo,n),datos:d})}
  for(const[i,j]of a[tipo])if(!b[tipo].has(i))r.push({tipo,id:i,eq:eqDe(tipo,JSON.parse(j)),datos:{},borrado:true})}return r}
function aplicar(l){for(const c of l){const L=S[c.tipo],k=L.findIndex(o=>o.id===c.id);if(c.borrado){if(k>=0)L.splice(k,1)}else if(k>=0)Object.assign(L[k],c.datos);else if(c.datos.id)L.push({...c.datos})}}
const inversa=(a,b)=>dif2(b,a).map(c=>{if(c.borrado==null)for(const k in c.datos)if(k==='com'||k.startsWith('adj_'))delete c.datos[k];return c});
const miRol=q=>de('equipos',q)?.miembros.find(m=>m.p===S.yo)?.rol;
function hacer(fn,msj){const a=foto();nuevosEv=[];let b;
  try{fn();b=foto()}catch(x){aplicar(dif2(foto(),a));nuevosEv=[];throw x}
  const ida=dif2(a,b);
  if(nube&&ida.some(c=>miRol(c.eq)==='ver')){aplicar(dif2(b,a));S.eventos=S.eventos.filter(x=>!nuevosEv.includes(x));ubicar();pintar();avisar('En este equipo podés mirar, pero no cambiar.');return false}
  hist.push(inversa(a,b));if(hist.length>40)hist.shift();encolar(ida);guardar();pintar();if(msj)avisar(msj,true)}
function deshacer(){const h=hist.pop();if(!h)return;if(h.todo)S=JSON.parse(h.todo);else{const a=foto();nuevosEv=[];aplicar(h);const t=h.find(c=>S.tarjetas.some(k=>k.id===c.id)),k=t&&de('tarjetas',t.id);if(k)ev(k.tab,`deshizo un cambio en «${k.titulo}»`,k.id);encolar(dif2(a,foto()))}
  ubicar();guardar();if(dlg.open)dlg.close();pintar();avisar('Deshecho')}
let rel;function avisar(m,des){clearTimeout(rel);$('#aviso').innerHTML=`<div><span>${e(m)}</span>${des?'<button data-a="deshacer">Deshacer</button>':''}</div>`;rel=setTimeout(()=>$('#aviso').innerHTML='',6000)}
function ev(tab,txt,tar){const x={id:id(),f:Date.now(),p:S.yo,tab,tar:tar||null,txt:txt.slice(0,590)};S.eventos.push(x);nuevosEv.push(x);if(S.eventos.length>3000)S.eventos.splice(0,500)}

/* ---------- nube: manda la cola y trae lo nuevo cada 10 segundos ---------- */
function encolar(l){if(!nube)return;const por={};l.forEach(c=>{if(c.eq)(por[c.eq]??={f:[],e:[]}).f.push({id:c.id,tipo:c.tipo,datos:c.datos,...(c.borrado!=null&&{borrado:c.borrado})})});
  nuevosEv.forEach(x=>{const q=de('tableros',x.tab)?.equipo;if(q)(por[q]??={f:[],e:[]}).e.push({id:x.id,tab:x.tab,tar:x.tar,txt:x.txt})});nuevosEv=[];
  for(const q in por){const{f,e}=por[q];for(let i=0;i===0||i<f.length;i+=300)cola.push({n:id(),eq:q,f:f.slice(i,i+300),e:i?[]:e})}
  sincro()}
let andando=null,otra=false;
function sincro(){if(!nube)return Promise.resolve();if(andando){otra=true;return andando}
  const yo=S.yo;andando=(async()=>{do{otra=false;await vuelta(yo)}while(otra&&nube&&S.yo===yo&&conexion)})().finally(()=>andando=null);return andando}
async function vuelta(yo){let nuevo=false;const antes=conexion;
  try{
    while(cola.length){const c=cola[0];try{await Nube.rpc('guardar',{p_equipo:c.eq,p_filas:c.f,p_eventos:c.e})}catch(x){if(x.red||x.estado===401||!Nube.sesion)throw x;delete revs[c.eq];avisar('Un cambio no se pudo guardar. Vuelvo a traer el equipo.')}
      if(!nube||S.yo!==yo)return;cola=cola.filter(k=>k!==c);guardar()}
    const desde={...revs},d=await Nube.rpc('traer',{p_desde:desde});if(!nube||S.yo!==yo)return;
    conexion=true;nuevo=unir(d,desde);sinPerfil=!d.perfil;
  }catch(x){if(!nube||S.yo!==yo)return;if(!Nube.sesion||x.estado===401){Nube.olvidar();cargar();pintar();avisar('Tu sesión venció. Volvé a entrar.');return}conexion=false}
  lista=true;guardar();if(nuevo||antes!==conexion)repintar()}
let olvido=false,nuevaClave=false,sinPerfil=false,lista=false,pendiente=false;
function unir(d,desde){let n=false;const ids=new Set(d.equipos.map(q=>q.id));
  const sacar=q=>{const tt=new Set(S.tableros.filter(t=>t.equipo===q).map(t=>t.id));TIPOS.forEach(t=>S[t]=S[t].filter(o=>t==='personas'||t==='tableros'?o.equipo!==q:!tt.has(o.tab)));S.eventos=S.eventos.filter(x=>!tt.has(x.tab))};
  S.equipos.filter(q=>!ids.has(q.id)).forEach(q=>{sacar(q.id);delete revs[q.id];cola=cola.filter(c=>c.eq!==q.id);n=true});
  d.equipos.forEach(q=>{if(!q.miembros)return;n=true;if(!desde[q.id])sacar(q.id);q.miembros.forEach(m=>{const p={id:m.p,nombre:m.nombre,color:m.color},k=S.personas.findIndex(x=>x.id===m.p);k<0?S.personas.push(p):S.personas[k]=p})});
  S.equipos=d.equipos.map(q=>({id:q.id,nombre:q.nombre,miembros:q.miembros?q.miembros.map(m=>({p:m.p,rol:m.rol})):de('equipos',q.id).miembros}));
  aplicar(d.filas);const v=new Map(S.eventos.map(x=>[x.id,x]));d.eventos.forEach(({equipo,...x})=>v.set(x.id,x));if(d.eventos.length)S.eventos=[...v.values()].sort((a,b)=>a.f-b.f).slice(-3000);
  cola.forEach(c=>aplicar(c.f));d.equipos.forEach(q=>revs[q.id]=q.rev);if(n)ubicar();return n}
function repintar(){const f=document.activeElement;if(D||(f?.dataset?.c&&f.closest('main'))){pendiente=true;return}pendiente=false;pintar();
  if(dlg.open&&abierta&&$$('audio',dlg).some(a=>!a.paused)){pendiente=true;return}
  if(dlg.open&&abierta&&!libre(f)){pendiente=true;return}
  if(dlg.open&&abierta)de('tarjetas',abierta)?ficha(abierta):dlg.close()}
const ERR={invitacion_vencida:'Esa invitación venció o ya no vale. Pedí otra.',falta_admin:'Tiene que quedar alguien que administre el equipo.',sin_permiso:'No tenés permiso para eso.',invalid_credentials:'El correo o la contraseña no coinciden.',user_already_exists:'Ya hay una cuenta con ese correo. Probá entrar.',email_exists:'Ya hay una cuenta con ese correo. Probá entrar.',same_password:'Es la misma contraseña que tenías. Elegí otra.',email_address_not_authorized:'El correo de recuperación todavía no está configurado. Avisale a quien administra Tempo.',over_email_send_rate_limit:'Ya se mandaron varios correos. Probá de nuevo en un rato.',weak_password:'La contraseña es muy fácil. Usá al menos 8 caracteres.',email_address_invalid:'Revisá el correo.',validation_failed:'Revisá el correo.'};
const claro=x=>x.red&&!ERR[x.codigo]?'No hay conexión. Probá de nuevo.':ERR[x.message]||ERR[x.codigo]||'No se pudo. Probá de nuevo.';
async function remoto(f,a,despues){try{const r=await Nube.rpc(f,a);await andando;await sincro();despues?.(r)}catch(x){avisar(claro(x));pintar()}}
async function llegar(){await sincro();if(!nube||sinPerfil||!conexion)return;const c=leer('tempo-inv');if(c){poner('tempo-inv',null);await remoto('unirse',{p_codigo:c},q=>{U.vista='mio';const t=S.tableros.find(t=>t.equipo===q&&!t.arch);if(t){U.tab=t.id;U.vista='tablero'}guardar();pintar();avisar('Ya estás en el equipo '+de('equipos',q).nombre)})}}

/* ---------- consultas ---------- */
const de=(l,x)=>S[l].find(o=>o.id===x),tb=()=>S.tableros.find(t=>t.id===U.tab&&!t.arch);
const xpos=(a,b)=>a.pos-b.pos;
const cols=t=>S.columnas.filter(c=>c.tab===t&&!c.arch).sort(xpos),cars=t=>S.carriles.filter(c=>c.tab===t&&!c.arch).sort(xpos);
const tars=t=>S.tarjetas.filter(c=>c.tab===t&&!c.arch).sort(xpos);
const activo=t=>S.sprints.find(s=>s.tab===t&&s.estado==='activo');
const plan=t=>S.sprints.filter(s=>s.tab===t&&s.estado==='plan').sort((a,b)=>a.ini<b.ini?-1:1);
const pts=l=>l.reduce((a,c)=>a+(+c.puntos||0),0);
const gente=t=>[...(de('equipos',t.equipo)?.miembros||[]).map(m=>de('personas',m.p)).filter(Boolean),...S.personas.filter(p=>p.equipo===t.equipo&&!p.arch)];
const pasa=c=>(!U.q||llano(c.titulo+' '+c.desc).includes(llano(U.q)))&&(!U.per||(U.per==='-'?!c.asig.length:c.asig.includes(U.per)));
const cerrada=c=>c.sprint&&de('sprints',c.sprint)?.estado==='cerrado';
function mover(c,colN){if(c.col===colN)return;const a=de('columnas',c.col),b=de('columnas',colN);c.col=colN;if(b.hecho){c.hechoEn??=dia();c.avance=100}if(!b.hecho)c.hechoEn=null;ev(c.tab,`movió «${c.titulo}» de ${a?.nombre||'—'} a ${b.nombre}`,c.id)}
function aSprint(c,s){if((c.sprint||null)===(s||null))return;c.sprint=s||null;ev(c.tab,`pasó «${c.titulo}» a ${s?de('sprints',s).nombre:'backlog'}`,c.id)}
function filas(t){
  if(U.carril==='persona')return[...gente(t).map(p=>({id:p.id,nombre:p.nombre,es:c=>c.asig[0]===p.id,pone:c=>{if(c.asig[0]!==p.id)c.asig=[p.id,...c.asig.slice(1).filter(x=>x!==p.id)]}})),{id:'-',nombre:'Sin asignar',es:c=>!c.asig.length||!gente(t).some(p=>p.id===c.asig[0]),pone:c=>c.asig=[]}];
  if(U.carril==='prioridad')return Object.entries(PRI).map(([k,n])=>({id:k,nombre:'Prioridad '+n.toLowerCase(),es:c=>c.prio===k,pone:c=>c.prio=k}));
  return cars(t.id).map(l=>({id:l.id,nombre:l.nombre,es:c=>c.car===l.id,pone:c=>c.car=l.id}))}

/* ---------- piezas ---------- */
const av=p=>p?`<span class="av" style="background:${e(p.color)}" title="${e(p.nombre)}">${e(p.nombre.trim().split(/\s+/).map(x=>x[0]).join('').slice(0,2).toUpperCase())}</span>`:'';
const img=j=>/^image\/(png|jpe?g|gif|webp)$/.test(j.m),tapa=c=>{const j=c.tapa&&c['adj_'+c.tapa];return j&&img(j)?j:null};
let pidiendo=false;
async function traerImg(){if(!nube||pidiendo)return;const l=[...new Set($$('img[data-tapa]').filter(i=>!i.getAttribute('src')).map(i=>i.dataset.tapa))].filter(r=>!urls[r.split('/')[2]]&&!malas.has(r)).slice(0,300);if(!l.length)return;pidiendo=true;
  try{const d=await Nube.enlaces(l);d.forEach(([r,u])=>{if(u)anotar(r.split('/')[2],u);else malas.add(r)});$$('img[data-tapa]').forEach(i=>{const u=urls[i.dataset.tapa.split('/')[2]];if(u&&!i.getAttribute('src'))i.src=u})}catch{}finally{pidiendo=false}}
function tj(c,mini){const L=varios(c,'link_').length,J=varios(c,'adj_'),Au=J.filter(x=>x.a).length,Ar=J.length-Au,h=c.check.filter(x=>x.h).length,v=c.vence&&!c.hechoEn;
  return`<button class="t" data-a="abrir" data-t="${c.id}">${tapa(c)?`<img class="tap" alt="" draggable="false" data-tapa="${e(ruta(c,tapa(c).id))}" ${urls[tapa(c).id]?`src="${e(urls[tapa(c).id])}"`:''}>`:''}<b>${e(c.titulo)}</b><span class="met">${mini?`<span>${e(mini)}</span>`:''}${c.etiq.map(x=>{const t=de('etiquetas',x);return t?`<span class="et" style="background:${e(t.color)}">${e(t.nombre)}</span>`:''}).join('')}${c.prio==='alta'?'<span class="alt">Alta</span>':''}${v?`<span class="${c.vence<dia()?'ven':''}">${c.vence<dia()?'Venció':'Vence'} ${corta(c.vence)}</span>`:''}${c.check.length?`<span>Lista ${h}/${c.check.length}</span>`:''}${c.com.length?`<span>${pl(c.com.length,'comentario')}</span>`:''}${L?`<span>${pl(L,'link')}</span>`:''}${Ar?`<span>${pl(Ar,'archivo')}</span>`:''}${Au?`<span>${pl(Au,'audio')}</span>`:''}${+c.avance?`<span class="avc" title="Avance"><i><i style="width:${+c.avance}%"></i></i>${+c.avance}%</span>`:''}${+c.puntos?`<span class="pt" title="Puntos">${+c.puntos}</span>`:''}<span class="avs">${c.asig.map(x=>av(de('personas',x))).join('')}</span></span></button>`}
const op=(v,n,s)=>`<option value="${e(v)}"${v===s?' selected':''}>${e(n)}</option>`;
const VIS=t=>[['tablero','Tablero'],...(t.sprints?[['plan','Backlog y sprints'],['metricas','Métricas']]:[]),['actividad','Actividad'],['archivo','Archivo'],['ajustes','Ajustes']];

function pNav(){
  return`<nav id="nav"><div class="m marca">${LOGO}</div><button data-a="mio" ${U.vista==='mio'?'aria-current="page"':''}>Mi trabajo</button>
  ${S.equipos.map(q=>`<button class="eq" data-a="equipo" data-id="${q.id}" title="Ver el equipo"><span class="esp">${e(q.nombre)}</span><span class="ap">${pl(gente({equipo:q.id}).length,'persona')}</span></button>${S.tableros.filter(t=>t.equipo===q.id&&!t.arch).map(t=>`<button class="sub" data-a="ir" data-id="${t.id}" ${U.tab===t.id&&U.vista!=='mio'?'aria-current="page"':''}>${e(t.nombre)}</button>`).join('')}<button class="sub ap" data-a="nuevoTab" data-id="${q.id}">+ Tablero</button>`).join('')}
  <button class="eq" data-a="nuevoEq">+ Equipo</button>${S.equipos.length?'<button data-a="trello">Traer de Trello</button>':''}
  ${S.tableros.some(t=>t.arch)?'<button data-a="tabArch">Tableros archivados</button>':''}
  <div class="pie">${nube?`${conexion?'':'Sin conexión. Lo que cambies se manda al volver. '}<button data-a="cuenta">Mi cuenta</button>`:`${S.ejemplo?'Los datos son de ejemplo. ':''}Se guarda sólo en este navegador.<button data-a="cero">${S.ejemplo?'Empezar de cero':'Volver al ejemplo'}</button><button data-a="aEntrar">Entrar o crear cuenta</button>`}</div></nav>`}
const menu='<button class="ic menu" data-a="menu" aria-label="Abrir menú">☰</button>';

function pTablero(t){
  const A=t.sprints&&activo(t.id),solo=t.sprints&&U.alcance==='sprint';
  const base=tars(t.id).filter(c=>solo?A&&c.sprint===A.id:!cerrada(c)),lis=base.filter(pasa),C=cols(t.id),F=filas(t);
  const barra=`<div class="bar"><input id="q" type="search" placeholder="Buscar" aria-label="Buscar" value="${e(U.q)}"><select id="per" aria-label="Persona">${op('','Todas las personas',U.per)}${gente(t).map(p=>op(p.id,p.nombre,U.per)).join('')}${op('-','Sin asignar',U.per)}</select><select id="carril" aria-label="Carriles">${op('propios','Carriles propios',U.carril)}${op('persona','Carriles por persona',U.carril)}${op('prioridad','Carriles por prioridad',U.carril)}</select>${t.sprints?`<select id="alcance" aria-label="Qué mostrar">${op('sprint','Sprint activo',U.alcance)}${op('todo','Todo lo abierto',U.alcance)}</select>`:''}</div>`;
  if(solo&&!A)return barra+`<div class="vac"><h2>No hay un sprint en marcha</h2><p>Elegí qué entra en el próximo y arrancalo. También podés ver todo lo abierto con el filtro de arriba.</p><button class="b p" data-a="vista" data-id="plan">Planificar el sprint</button></div>`;
  let cab='';if(A){const h=pts(base.filter(c=>c.hechoEn)),tt=pts(base),r=dif(dia(),A.fin);if(solo)cab=`<div class="sp"><div><strong>${e(A.nombre)}</strong> ${e(A.meta)}<div class="nota">${corta(A.ini)} al ${corta(A.fin)}, ${r<0?'terminó hace '+pl(-r,'día'):r===0?'termina hoy':(r===1?'queda ':'quedan ')+pl(r,'día')}. ${h} de ${tt} puntos hechos.</div></div><div class="fila"><button class="b s" data-a="editSp" data-id="${A.id}">Ajustar</button><button class="b s" data-a="cerrarSp" data-id="${A.id}">Cerrar sprint</button></div><div class="pr"><i style="width:${tt?h/tt*100:0}%"></i></div></div>`}
  return barra+cab+`<div class="tab" id="scr"><div class="gri" style="min-width:${C.length*266}px;grid-template-columns:repeat(${C.length},minmax(0,1fr))">
  ${C.map(c=>{const n=base.filter(x=>x.col===c.id).length,p=c.wip&&n>c.wip;return`<div class="col ${p?'pas':''}"><span class="esp">${e(c.nombre)}</span><span class="n">${c.wip?`${n} de ${c.wip}${p?', pasada':''}`:n}</span></div>`}).join('')}
  ${F.map(f=>{const m=lis.filter(f.es),k=U.carril+f.id,x=U.cerr[k];return`${F.length>1?`<div class="car"><button data-a="plegar" data-id="${e(k)}" aria-expanded="${!x}">${x?'▸':'▾'} ${e(f.nombre)} <span class="n">${m.length}</span></button></div>`:'<div class="car"></div>'}${x?'':C.map(c=>`<div class="cel" data-col="${c.id}" data-fila="${e(f.id)}">${m.filter(q=>q.col===c.id).map(q=>tj(q)).join('')}<button class="add" data-a="nueva" data-col="${c.id}" data-fila="${e(f.id)}" aria-label="Agregar tarjeta en ${e(c.nombre)}, ${e(f.nombre)}">+ Tarjeta</button></div>`).join('')}`}).join('')}</div></div>`}

function pPlan(t){
  const T=tars(t.id),A=activo(t.id),bl=(s)=>{const l=T.filter(c=>s?c.sprint===s.id:!c.sprint&&!c.hechoEn),p=pts(l);
    return`<section class="lis"><header><div class="esp"><h2>${s?e(s.nombre):'Backlog'} ${s?`<span class="est ${s.estado==='activo'?'a':''}">${s.estado==='activo'?'En marcha':'Planificado'}</span>`:''}</h2><div class="nota">${s?`${corta(s.ini)} al ${corta(s.fin)}${s.meta?'. '+e(s.meta):''}`:'Lo que todavía no entró en ningún sprint, en orden de importancia.'}</div></div>
    <div class="${s&&s.cap&&p>s.cap?'alt':'nota'}">${s?.cap?`${p} de ${s.cap} puntos${p>s.cap?', pasado':''}`:pl(p,'punto')}</div>
    ${s?`<button class="b s" data-a="editSp" data-id="${s.id}">Ajustar</button>${s.estado==='activo'?`<button class="b s" data-a="cerrarSp" data-id="${s.id}">Cerrar</button>`:A?'':`<button class="b s p" data-a="arrancar" data-id="${s.id}">Arrancar</button>`}`:''}</header>
    <div class="cel" data-sprint="${s?s.id:''}">${l.map(c=>tj(c,de('columnas',c.col)?.nombre)).join('')}<button class="add" data-a="nueva" data-sprint="${s?s.id:''}">+ Tarjeta</button></div></section>`};
  return`<div class="cont" id="scr"><div class="fila" style="margin-bottom:14px"><p class="nota esp">Arrastrá tarjetas entre el backlog y los sprints.</p><button class="b p" data-a="nuevoSp">Nuevo sprint</button></div>${A?bl(A):''}${plan(t.id).map(bl).join('')}${bl(null)}</div>`}

function quema(t,s){const T=tars(t.id).filter(c=>c.sprint===s.id),tot=pts(T),n=Math.max(1,dif(s.ini,s.fin)+1),hoy=dia(),r=[];for(let i=0;i<n;i++){const d=mas(s.ini,i);if(d>hoy)break;r.push([d,tot-pts(T.filter(c=>c.hechoEn&&c.hechoEn<=d))])}return{tot,n,r}}
function pMetricas(t){
  const A=activo(t.id),Z=S.sprints.filter(s=>s.tab===t.id&&s.estado==='cerrado').sort((a,b)=>a.fin<b.fin?-1:1).slice(-6),mx=Math.max(1,...Z.flatMap(s=>[s.resumen.comp,s.resumen.hecho])),vel=Z.slice(-3),pv=vel.length?Math.round(vel.reduce((a,s)=>a+s.resumen.hecho,0)/vel.length):0;
  let a='';if(A){const q=quema(t,A),fal=q.r.length?q.r.at(-1)[1]:q.tot,T=tars(t.id).filter(c=>c.sprint===A.id);
    a=`<section><div class="num"><div><strong>${fal}</strong>puntos por hacer</div><div><strong>${Math.max(0,dif(dia(),A.fin))}</strong>días por delante</div>${pv?`<div><strong>${pv}</strong>puntos por sprint en promedio</div>`:''}</div>
    <h2>Trabajo pendiente de ${e(A.nombre)}</h2><p class="nota" style="margin:4px 0 10px">La línea llena es lo que falta. La punteada es el ritmo parejo para llegar. Usa los puntos que tiene hoy el sprint.</p><div class="gra"><svg id="bd" role="img" aria-label="Puntos pendientes por día"></svg><details><summary>Ver los números</summary><table><tr><th>Día<th>Puntos pendientes</tr>${q.r.map(([d,v])=>`<tr><td>${corta(d)}<td>${v}</tr>`).join('')}</table></details></div></section>
    <section><h2 style="margin-bottom:10px">Carga por persona</h2><div class="gra vel">${[...gente(t),null].map(p=>{const l=T.filter(c=>p?c.asig[0]===p.id:!c.asig.length),x=pts(l),h=pts(l.filter(c=>c.hechoEn));return !p&&!l.length?'':`<span>${p?e(p.nombre):'Sin asignar'}</span><span class="z"><i class="c" style="width:${q.tot?x/q.tot*100:0}%"></i><i class="h" style="width:${q.tot?h/q.tot*100:0}%"></i></span><span>${h} de ${x}</span>`}).join('')}</div></section>`}
  return`<div class="cont" id="scr">${a}<section><h2>Velocidad</h2><p class="nota" style="margin:4px 0 10px">Puntos hechos (lleno) sobre puntos comprometidos (contorno) en cada sprint cerrado.</p>${Z.length?`<div class="gra vel">${Z.map(s=>`<span>${e(s.nombre)}</span><span class="z"><i class="c" style="width:${s.resumen.comp/mx*100}%"></i><i class="h" style="width:${s.resumen.hecho/mx*100}%"></i></span><span>${s.resumen.hecho} de ${s.resumen.comp}</span>`).join('')}</div>`:'<p>Aparece cuando cierres el primer sprint.</p>'}</section>
  ${Z.some(s=>s.resumen.bien||s.resumen.mejor)?`<section><h2 style="margin-bottom:10px">Retrospectivas</h2><div class="lis">${Z.filter(s=>s.resumen.bien||s.resumen.mejor).reverse().map(s=>`<div class="reg"><div><strong>${e(s.nombre)}</strong>${s.resumen.bien?`<div>Funcionó: ${e(s.resumen.bien)}</div>`:''}${s.resumen.mejor?`<div>A mejorar: ${e(s.resumen.mejor)}</div>`:''}</div></div>`).join('')}</div></section>`:''}</div>`}
function dibBD(){if(!S)return;const g=$('#bd'),t=tb(),A=t&&activo(t.id);if(!g||!A)return;const w=g.clientWidth,h=230,q=quema(t,A),mx=Math.max(1,q.tot),X=i=>34+i*(w-50)/q.n,Y=v=>12+(1-v/mx)*(h-42);g.setAttribute('height',h);g.setAttribute('viewBox',`0 0 ${w} ${h}`);
  const P=[[0,q.tot],...q.r.map(([,v],i)=>[i+1,v])],u=P.at(-1);
  g.innerHTML=[0,.5,1].map(f=>`<line x1="34" x2="${w-16}" y1="${Y(mx*f)}" y2="${Y(mx*f)}" stroke="var(--sua)"/><text x="28" y="${Y(mx*f)+4}" text-anchor="end">${Math.round(mx*f)}</text>`).join('')+`<line x1="${X(0)}" y1="${Y(q.tot)}" x2="${X(q.n)}" y2="${Y(0)}" stroke="var(--ink2)" stroke-width="2" stroke-dasharray="5 5"/><polyline fill="none" stroke="var(--azul)" stroke-width="2.5" points="${P.map(([i,v])=>X(i)+','+Y(v)).join(' ')}"/><circle cx="${X(u[0])}" cy="${Y(u[1])}" r="5" fill="var(--azul)" stroke="var(--pan)" stroke-width="2"/><text x="34" y="${h-6}">${corta(A.ini)}</text><text x="${w-16}" y="${h-6}" text-anchor="end">${corta(A.fin)}</text>`+q.r.map(([d,v],i)=>`<circle cx="${X(i+1)}" cy="${Y(v)}" r="14" fill="transparent"><title>${corta(d)}: ${v} puntos pendientes</title></circle>`).join('')}

const cuando=f=>new Date(f).toLocaleString('es-AR',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
const evs=(l)=>l.length?`<div class="lis">${l.map(x=>{const p=de('personas',x.p);return`<div class="reg">${av(p)}<span class="esp">${e(p?.nombre||'Alguien')} ${e(x.txt)}</span><span class="nota">${cuando(x.f)}</span></div>`}).join('')}</div>`:'<p class="nota">Todavía no hay movimientos.</p>';
function pArchivo(t){const r=(tipo,l,n)=>l.length?`<section><h2 style="margin-bottom:10px">${n}</h2><div class="lis">${l.map(c=>`<div class="reg"><span class="esp">${e(c.titulo||c.nombre)}</span><span class="nota">Archivado el ${corta(c.arch)}</span><button class="b s" data-a="restaurar" data-l="${tipo}" data-id="${c.id}">Restaurar</button></div>`).join('')}</div></section>`:'';
  const h=x=>S[x].filter(c=>c.tab===t.id&&c.arch),z=r('tarjetas',h('tarjetas').filter(c=>!c.archCon),'Tarjetas')+r('columnas',h('columnas'),'Columnas')+r('carriles',h('carriles'),'Carriles');
  return`<div class="cont" id="scr">${z||'<div class="vac"><h2>El archivo está vacío</h2><p>Nada se borra: lo que archives aparece acá y se puede restaurar.</p></div>'}</div>`}
function pAjustes(t){const L=(l,arr,n)=>`<section><div class="fila" style="margin-bottom:10px"><h2 class="esp">${n}</h2><button class="b s" data-a="masFila" data-l="${l}">Agregar</button></div><div class="lis">${arr.map((c,i)=>`<div class="reg"><button class="ic" data-a="subir" data-l="${l}" data-id="${c.id}" aria-label="Subir ${e(c.nombre)}" ${i?'':'disabled style="opacity:.25"'}>↑</button><button class="ic" data-a="bajar" data-l="${l}" data-id="${c.id}" aria-label="Bajar ${e(c.nombre)}" ${i<arr.length-1?'':'disabled style="opacity:.25"'}>↓</button><input id="n-${c.id}" style="flex:1 1 150px;width:auto" data-c="nombre" data-l="${l}" data-id="${c.id}" value="${e(c.nombre)}" aria-label="Nombre">${l==='columnas'?`<label class="fila" style="font-weight:400">Límite <input id="w-${c.id}" type="number" min="0" max="99" style="width:70px;margin:0" data-c="wip" data-l="columnas" data-id="${c.id}" value="${c.wip||''}" placeholder="sin"></label><label class="fila" style="font-weight:400"><input id="h-${c.id}" type="checkbox" style="margin:0" data-c="hecho" data-l="columnas" data-id="${c.id}" ${c.hecho?'checked':''}> Cuenta como hecho</label>`:''}<button class="b s" data-a="archivar" data-l="${l}" data-id="${c.id}">Archivar</button></div>`).join('')}</div></section>`;
  return`<div class="cont" id="scr"><section><h2 style="margin-bottom:10px">Tablero</h2><div class="par"><label>Nombre<input id="tn" data-c="nombre" data-l="tableros" data-id="${t.id}" value="${e(t.nombre)}"></label>${nube?"":`<label>Equipo<select id="te" data-c="equipo" data-l="tableros" data-id="${t.id}">${S.equipos.map(q=>op(q.id,q.nombre,t.equipo)).join('')}</select></label>`}</div><div class="fila" style="margin-top:12px;gap:20px"><label class="ck"><input id="ts" type="checkbox" style="margin:0" data-c="sprints" data-l="tableros" data-id="${t.id}" ${t.sprints?'checked':''}> Trabajar con sprints</label>${t.sprints?`<label class="fila">Duración habitual <select id="td" style="width:auto;margin:0" data-c="dur" data-l="tableros" data-id="${t.id}">${[7,14,21,28].map(d=>op(String(d),d===7?'1 semana':d/7+' semanas',String(t.dur))).join('')}</select></label>`:''}<button class="b s" data-a="archTab" data-id="${t.id}">Archivar tablero</button></div></section>
  ${L('columnas',cols(t.id),'Columnas')}${L('carriles',cars(t.id),'Carriles')}
  <section><div class="fila" style="margin-bottom:10px"><h2 class="esp">Etiquetas</h2><button class="b s" data-a="masEt">Agregar</button></div><div class="lis">${S.etiquetas.filter(x=>x.tab===t.id).map(x=>`<div class="reg"><input id="c-${x.id}" type="color" style="width:46px;padding:3px" data-c="color" data-l="etiquetas" data-id="${x.id}" value="${e(x.color)}" aria-label="Color"><input id="n-${x.id}" style="flex:1" data-c="nombre" data-l="etiquetas" data-id="${x.id}" value="${e(x.nombre)}" aria-label="Nombre"><button class="b s" data-a="sinEt" data-id="${x.id}">Quitar</button></div>`).join('')}</div></section></div>`}
function pVacio(){const q=S.equipos.find(q=>miRol(q.id)!=='ver');return`<header class="cab"><div class="fila" style="padding-bottom:14px">${menu}<h1 class="esp">Mi trabajo</h1></div></header><div class="cont" id="scr"><div class="vac">${!lista&&nube?'<p>Trayendo tus tableros…</p>':!S.equipos.length?`<h2>Armá tu primer equipo</h2><p>Los tableros viven en un equipo y los ve toda su gente. Si alguien te invitó, abrí el enlace que te mandó.</p><button class="b p" data-a="nuevoEq">Crear equipo</button>`:q?`<h2>Todavía no hay tableros</h2><p>Empezá uno nuevo o traé el que tenés en Trello.</p><div class="fila"><button class="b p" data-a="nuevoTab" data-id="${q.id}">Crear tablero</button><button class="b" data-a="trello">Traer de Trello</button></div>`:'<h2>Todavía no hay tableros</h2><p>Cuando tu equipo cree uno, aparece acá.</p>'}</div></div>`}
function pEntrar(){const c=U.alta!==false,i=leer('tempo-inv');return`<main class="ent"><form class="dc" data-f="${c?'alta':'entrar'}"><h1 class="marca" aria-label="Tempo">${LOGO}</h1><p>${i?'Te invitaron a un equipo. '+(c?'Creá tu cuenta para entrar.':'Entrá para sumarte.'):'Tableros y sprints para tu equipo.'}</p>${c?'<label>Tu nombre<input id="a1" name="nombre" required maxlength="60" autocomplete="name"></label>':''}<label>Correo<input id="a2" name="email" type="email" required autocomplete="email"></label><label>Contraseña<input id="a3" name="clave" type="password" required minlength="8" autocomplete="${c?'new-password':'current-password'}"></label><p id="a4" class="alt" role="alert"></p><button class="b p">${c?'Crear cuenta':'Entrar'}</button><button type="button" class="lk" data-a="otraForma">${c?'Ya tengo cuenta':'Crear una cuenta nueva'}</button>${c?'':'<button type="button" class="lk" data-a="olvide">Olvidé mi contraseña</button>'}<button type="button" class="lk" data-a="probar">Probar sin cuenta</button><a class="nota" href="privacidad.html">Privacidad</a></form></main>`}
function pOlvido(){return`<main class="ent"><form class="dc" data-f="olvido"><h1>Recuperar contraseña</h1><p>Te mandamos un correo con un enlace para elegir una nueva.</p><label>Correo<input id="a2" name="email" type="email" required autocomplete="email"></label><p id="a4" class="alt" role="alert"></p><button class="b p">Mandar el correo</button><button type="button" class="lk" data-a="volverEntrar">Volver</button></form></main>`}
function pClave(){return`<main class="ent"><form class="dc" data-f="clave"><h1>Contraseña nueva</h1><p>${e(Nube.sesion.email)}</p><input type="hidden" autocomplete="username" value="${e(Nube.sesion.email)}"><label>Contraseña<input id="a3" name="clave" type="password" required minlength="8" autocomplete="new-password"></label><p id="a4" class="alt" role="alert"></p><button class="b p">Guardar</button>${nuevaClave==='cuenta'?'<button type="button" class="lk" data-a="volverEntrar">Cancelar</button>':''}</form></main>`}
function pNombre(){return`<main class="ent"><form class="dc" data-f="perfil"><h1>¿Cómo te llamás?</h1><p>Así te va a ver tu equipo.</p><label>Tu nombre<input id="a1" name="nombre" required maxlength="60"></label><p id="a4" class="alt" role="alert"></p><button class="b p">Seguir</button></form></main>`}
function pMio(){if(!S.tableros.some(t=>!t.arch))return pVacio();const m=S.tarjetas.filter(c=>!c.arch&&!c.hechoEn&&c.asig.includes(S.yo)&&!cerrada(c)&&S.tableros.some(t=>t.id===c.tab&&!t.arch)),h=dia(),s=mas(h,7),ac=c=>c.sprint&&de('sprints',c.sprint).estado==='activo',g=[['Vencidas',c=>c.vence&&c.vence<h],['Para esta semana',c=>c.vence&&c.vence>=h&&c.vence<=s],['En el sprint activo',ac],['Lo demás',()=>true]],v=new Set;
  return`<header class="cab"><div class="fila" style="padding-bottom:14px">${menu}<h1 class="esp">Mi trabajo</h1></div></header><div class="cont" id="scr"><p style="margin-bottom:16px">${pl(m.length,'tarjeta abierta','tarjetas abiertas')} a tu nombre en todos los equipos.</p>${g.map(([n,f])=>{const l=m.filter(c=>!v.has(c.id)&&f(c));l.forEach(c=>v.add(c.id));return l.length?`<section class="lis"><header><h2>${n}</h2></header><div class="cel" data-no>${l.map(c=>tj(c,de('tableros',c.tab).nombre+', '+(de('columnas',c.col)?.nombre||''))).join('')}</div></section>`:''}).join('')}</div>`}

function pintar(){
  const s=$('#scr'),x=s?.scrollLeft,y=s?.scrollTop,k=s?.dataset.k,f=document.activeElement?.id,cur=document.activeElement?.selectionStart,na=$('#nav')?.classList.contains('ab');
  if(!nube&&!prueba||nube&&(sinPerfil||nuevaClave)){const v=$$('.ent input').map(i=>[i.id,i.value]),en=document.activeElement?.id;$('#app').innerHTML=nube?nuevaClave?pClave():pNombre():olvido?pOlvido():pEntrar();$('#app').className='solo';if(vz.on)callar();v.forEach(([i,x])=>{const q=document.getElementById(i);if(q)q.value=x});if(en)document.getElementById(en)?.focus();return}$('#app').className='';
  const t=tb();let h;
  if(U.vista==='mio'||!t)h=pMio();else{if(!VIS(t).some(v=>v[0]===U.vista))U.vista='tablero';
    h=`<header class="cab"><div class="fila">${menu}<h1 class="esp">${e(t.nombre)}</h1><button data-a="equipo" data-id="${t.equipo}" class="avs" aria-label="Ver el equipo">${gente(t).map(av).join('')}</button></div><div class="pes" role="tablist">${VIS(t).map(([v,n])=>`<button role="tab" data-a="vista" data-id="${v}" aria-selected="${U.vista===v}">${n}</button>`).join('')}</div></header>`+
    ({tablero:pTablero,plan:pPlan,metricas:pMetricas,archivo:pArchivo,ajustes:pAjustes,actividad:t=>`<div class="cont" id="scr"><section>${evs(S.eventos.filter(x=>x.tab===t.id).sort((a,b)=>b.f-a.f).slice(0,150))}</section></div>`})[U.vista](t)}
  $('#app').innerHTML=pNav()+`<main>${h}</main>`;
  const n=$('#scr'),kk=U.tab+U.vista;if(n){n.dataset.k=kk;if(k===kk){n.scrollLeft=x;n.scrollTop=y}}
  if(na&&pintar.menu)$('#nav').classList.add('ab');pintar.menu=false;
  if(f&&!dlg.open){const q=document.getElementById(f);if(q){q.focus({preventScroll:true});try{q.setSelectionRange(cur,cur)}catch{}}}
  dibBD();traerImg()}

/* ---------- diálogos ---------- */
const dlg=$('#dlg');let alCerrar=null;
function abrir(html,ch,fn){dlg.className=ch?'ch':'';dlg.innerHTML=html;alCerrar=fn||null;if(vz.on)dlg.append(caja);if(!dlg.open)dlg.showModal()}
const cx='<button class="ic" data-a="cerrar" type="button" aria-label="Cerrar">✕</button>';
function forma(tit,campos,boton,ok){abrir(`<form class="dc" method="dialog"><header><h2>${e(tit)}</h2>${cx}</header>${campos}<div class="fila"><button class="b p" type="submit">${e(boton)}</button><button class="b" type="button" data-a="cerrar">Cancelar</button></div></form>`,true);$('form',dlg).onsubmit=x=>{x.preventDefault();const d=Object.fromEntries(new FormData(x.target));if(ok(d)!==false)dlg.close()}}
let abierta=null;
function ficha(cid){const c=de('tarjetas',cid);if(!c)return;const otra=dlg.open&&abierta===cid,foc=otra&&document.activeElement?.id,bor=otra?['f-ck','f-com','f-lk','f-lt'].map(i=>[i,document.getElementById(i)?.value]).filter(x=>x[1]):[];abierta=cid;const t=de('tableros',c.tab),y=dlg.open?dlg.scrollTop:0,ct=(n,v)=>`data-tc="${n}" id="f-${n}"`;
  const E=S.etiquetas.filter(x=>x.tab===t.id),sp=S.sprints.filter(s=>s.tab===t.id&&(s.estado!=='cerrado'||s.id===c.sprint));
  abrir(`<div class="dc"><header><textarea class="tit" rows="1" ${ct('titulo')} aria-label="Título">${e(c.titulo)}</textarea>${cx.replace("<button","<button autofocus")}</header>
  <div class="dos"><div><label>Avance <output id="avn">${+c.avance||0}%</output><input type="range" min="0" max="100" step="1" value="${+c.avance||0}" ${ct('avance')}></label><label>Descripción<textarea ${ct('desc')}>${e(c.desc)}</textarea></label>
  <div><h3>Lista de pasos</h3>${c.check.map(k=>`<div class="fila"><label class="ck esp ${k.h?'h':''}"><input type="checkbox" style="margin:0" data-ck="${k.id}" ${k.h?'checked':''}><span>${e(k.t)}</span></label><button class="ic" data-a="sinCk" data-id="${k.id}" aria-label="Quitar paso">✕</button></div>`).join('')}<form data-f="ck"><input id="f-ck" placeholder="Agregar un paso y Enter" aria-label="Agregar un paso"></form></div>
  <div><h3>Links a documentación</h3>${varios(c,'link_').map(l=>`<div class="fila"><a class="esp lnk" href="${/^https?:\/\//i.test(l.u)?e(l.u):'#'}" target="_blank" rel="noopener noreferrer">${e(l.t||l.u)}</a><button class="ic" data-a="sinLink" data-id="${e(l.id)}" aria-label="Quitar el link">✕</button></div>`).join('')}<form data-f="link" class="fila"><input id="f-lk" name="u" style="flex:2 1 170px;width:auto" placeholder="Pegar un link" aria-label="Link" inputmode="url"><input id="f-lt" name="t" style="flex:1 1 110px;width:auto" placeholder="Nombre" aria-label="Nombre del link"><button class="b">Sumar</button></form></div>
  <div><h3>Imágenes, archivos y audios</h3>${varios(c,'adj_').map(j=>`<div class="adj">${img(j)?`<button data-a="bajar2" data-id="${e(j.id)}" aria-label="Abrir ${e(j.n)}"><img class="min" alt="" data-tapa="${e(ruta(c,j.id))}" ${urls[j.id]?`src="${e(urls[j.id])}"`:''}></button>`:''}<div class="esp"><button class="lk" data-a="${j.a?'oir':'bajar2'}" data-id="${e(j.id)}">${j.a?'Escuchar audio de '+reloj(+j.d||0):e(j.n)}</button> <span class="nota">${j.a?'':peso(+j.s||0)+', '}${e(de('personas',j.p)?.nombre||'')} ${cuando(+j.f)}</span>${img(j)?`<br><button class="lk" data-a="tapa" data-id="${e(j.id)}">${c.tapa===j.id?'Sacar de la tapa':'Usar de tapa'}</button>`:''}</div><button class="ic" data-a="sinAdj" data-id="${e(j.id)}" aria-label="Borrar ${e(j.n)}">✕</button>${j.a&&urls[j.id]?`<audio controls preload="metadata" src="${e(urls[j.id])}"></audio>`:''}</div>`).join('')}
  ${!nube?'<p class="nota">Para poner imágenes, grabar audios y adjuntar archivos hace falta entrar con una cuenta.</p>':grab?`<div class="fila"><span class="grb" id="grt">Grabando ${reloj((Date.now()-grab.ini)/1e3)}</span><button class="b p" data-a="parar">Guardar audio</button><button class="b" data-a="tirar">Descartar</button></div>`:`<div class="fila"><label class="b arc">Poner imagen<input id="f-img" type="file" accept="image/*" multiple></label><button class="b" data-a="grabar">Grabar audio</button><label class="b arc">Adjuntar archivo<input id="f-arc" type="file" multiple></label>${subiendo?`<span class="nota">Subiendo…</span>`:''}</div><p class="nota">Hasta 25 MB por archivo. También podés pegar una imagen.</p>`}</div>
  <div><h3>Comentarios</h3>${c.com.map(m=>{const p=de('personas',m.p);return`<div class="reg" style="padding-inline:0;align-items:flex-start">${av(p)}<div class="esp"><strong>${e(p?.nombre)}</strong> <span class="nota">${cuando(m.f)}</span><div style="overflow-wrap:anywhere">${e(m.t)}</div></div></div>`}).join('')}<form data-f="com"><input id="f-com" placeholder="Escribir un comentario y Enter" aria-label="Escribir un comentario"></form></div>
  <details><summary>Historial de la tarjeta</summary><div style="margin-top:8px">${evs(S.eventos.filter(x=>x.tar===c.id).sort((a,b)=>b.f-a.f))}</div></details></div>
  <div><div><h3 style="margin-bottom:6px">Responsables</h3><div class="chi">${gente(t).map(p=>`<button data-a="asig" data-id="${p.id}" aria-pressed="${c.asig.includes(p.id)}">${av(p)}${e(p.nombre)}</button>`).join('')}</div></div>
  <label>Columna<select ${ct('col')}>${cols(t.id).map(x=>op(x.id,x.nombre,c.col)).join('')}</select></label><label>Carril<select ${ct('car')}>${cars(t.id).map(x=>op(x.id,x.nombre,c.car)).join('')}</select></label>
  ${t.sprints?`<label>Sprint<select ${ct('sprint')}>${op('','Backlog',c.sprint||'')}${sp.map(x=>op(x.id,x.nombre,c.sprint)).join('')}</select></label>`:''}
  <div class="par"><label>Puntos<select ${ct('puntos')}>${[...new Set([0,1,2,3,5,8,13,21,+c.puntos||0])].sort((a,b)=>a-b).map(n=>op(String(n),n?String(n):'Sin estimar',String(+c.puntos||0))).join('')}</select></label><label>Prioridad<select ${ct('prio')}>${Object.entries(PRI).map(([k,n])=>op(k,n,c.prio)).join('')}</select></label></div>
  <label>Vence<input type="date" ${ct('vence')} value="${e(c.vence)}"></label>
  <div><h3 style="margin-bottom:6px">Etiquetas</h3><div class="chi">${E.map(x=>`<button data-a="etiq" data-id="${x.id}" aria-pressed="${c.etiq.includes(x.id)}"><i style="background:${e(x.color)}"></i>${e(x.nombre)}</button>`).join('')||'<span class="nota">Se crean en Ajustes.</span>'}</div></div>
  <button class="b" data-a="archTar">Archivar tarjeta</button></div></div></div>`,false,()=>{abierta=null;if(grab)parar(true)});bor.forEach(([i,v])=>document.getElementById(i).value=v);if(foc)document.getElementById(foc)?.focus({preventScroll:true});dlg.scrollTop=y;traerImg()}
const libre=f=>!dlg.contains(f)||!/INPUT|TEXTAREA|SELECT/.test(f.tagName)||f.tagName!=='SELECT'&&(f.value===f.defaultValue||['f-ck','f-com','f-lk','f-lt'].includes(f.id));
const enFicha=(fn,foco)=>{const c=de('tarjetas',abierta);hacer(()=>fn(c));ficha(c.id);if(foco)$('#'+foco)?.focus()};
function campo(n,v){const c=de('tarjetas',abierta);if(!c)return;if(n==='titulo'&&!v.trim()){ficha(c.id);return}
  hacer(()=>{if(n==='col')mover(c,v);else if(n==='sprint')aSprint(c,v);else{c[n]=n==='puntos'||n==='avance'?+v:n==='titulo'?v.trim():v;const q={titulo:'el título',desc:'la descripción',puntos:'los puntos',prio:'la prioridad',vence:'el vencimiento',car:'el carril'}[n];ev(c.tab,n==='avance'?`puso «${c.titulo}» en ${c.avance}%`:`cambió ${q} de «${c.titulo}»`,c.id)}});if(n==='col')ficha(c.id)}
/* links, archivos y audios: cada uno es un campo propio de la tarjeta, así dos personas suman a la vez sin pisarse */
let grab=null,subiendo=0;
const puedo=c=>miRol(de('tableros',c.tab).equipo)!=='ver'||(avisar('En este equipo podés mirar, pero no cambiar.'),false);
const refi=cid=>{if(dlg.open&&abierta===cid)libre(document.activeElement)?ficha(cid):pendiente=true};
async function achicar(a){if(!/^image\//.test(a.type)||a.type==='image/gif'||a.type==='image/svg+xml')return a;
  try{const b=await createImageBitmap(a,{imageOrientation:'from-image'}),k=Math.min(1,1800/Math.max(b.width,b.height));if(k===1&&a.size<6e5&&img({m:a.type}))return a;const v=document.createElement('canvas');v.width=Math.round(b.width*k);v.height=Math.round(b.height*k);const x=v.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,v.width,v.height);x.drawImage(b,0,0,v.width,v.height);return await new Promise(r=>v.toBlob(z=>r(z&&(z.size<a.size||!img({m:a.type}))?z:a),'image/jpeg',.85))}catch{return a}}
const ponerImg=async(cid,l)=>{for(const a of l)await subir(cid,await achicar(a),{n:a.name||'Imagen',tapa:true})};
async function subir(cid,blob,o){const c=de('tarjetas',cid);if(!c||!puedo(c))return;
  if(blob.size>26214400)return avisar(`${o.n} pesa más de 25 MB. Subilo a Drive y pegá el link.`);
  const i=id();subiendo++;refi(cid);try{await Nube.subir(ruta(c,i),blob);const k=de('tarjetas',cid);if(k)hacer(()=>{k['adj_'+i]={id:i,n:o.n.slice(0,200),m:blob.type,s:blob.size,p:S.yo,f:Date.now(),...(o.d!=null&&{a:true,d:o.d})};if(o.tapa&&!tapa(k)&&img({m:blob.type}))k.tapa=i;ev(k.tab,o.d!=null?`grabó un audio en «${k.titulo}»`:`adjuntó ${o.n.slice(0,120)} en «${k.titulo}»`,k.id)})}
  catch(x){avisar(o.d!=null&&x.red?'No se pudo subir el audio. Lo intento de nuevo en un rato, no cierres la página.':x.red?`No se pudo subir ${o.n}. Revisá la conexión y probá de nuevo.`:'No se pudo guardar el archivo.');if(o.d!=null&&x.red)setTimeout(()=>subir(cid,blob,o),15000)}
  finally{subiendo--;refi(cid)}}
async function grabar(){const cid=abierta,c=de('tarjetas',cid);if(grab||!puedo(c))return;if(vz.on)callar();let st;
  try{st=await navigator.mediaDevices.getUserMedia({audio:true})}catch{return avisar('No pude usar el micrófono. Dale permiso a esta página en el navegador.')}
  if(abierta!==cid){st.getTracks().forEach(t=>t.stop());return}
  const m=['audio/mp4;codecs=mp4a.40.2','audio/webm;codecs=opus','audio/mp4'].find(t=>MediaRecorder.isTypeSupported(t)),R=new MediaRecorder(st,{...(m&&{mimeType:m}),audioBitsPerSecond:48000}),ch=[],g=grab={R,ini:Date.now(),va:true};
  R.ondataavailable=x=>x.data.size&&ch.push(x.data);R.onstop=()=>{st.getTracks().forEach(t=>t.stop());clearInterval(g.iv);if(grab===g)grab=null;const d=Math.round((Date.now()-g.ini)/1e3);if(g.va&&ch.length)subir(cid,new Blob(ch,{type:(R.mimeType||'audio/webm').split(';')[0]}),{n:'audio',d});else refi(cid)};
  R.start(1000);g.iv=setInterval(()=>{const s=(Date.now()-g.ini)/1e3,el=$('#grt');if(el)el.textContent='Grabando '+reloj(s);if(s>1800)parar(true)},500);ficha(cid)}
function parar(va){if(!grab)return;grab.va=va;if(grab.R.state!=='inactive')grab.R.stop()}
const camSp=(s)=>`<label>Nombre<input id="s1" name="nombre" required value="${e(s.nombre)}"></label><label>Objetivo<textarea id="s2" name="meta" style="min-height:60px">${e(s.meta)}</textarea></label><div class="par"><label>Empieza<input id="s3" name="ini" type="date" required value="${s.ini}"></label><label>Termina<input id="s4" name="fin" type="date" required value="${s.fin}"></label></div><label>Capacidad del equipo, en puntos<input id="s5" name="cap" type="number" min="0" value="${s.cap||''}"></label><p id="s6" class="alt" role="alert"></p>`;
const okSp=d=>d.fin<d.ini?($('#s6').textContent='El sprint tiene que terminar después de empezar.',false):true;

/* ---------- Trello ---------- */
function deTrello(j,eq){if(!j||!Array.isArray(j.lists)||!Array.isArray(j.cards))throw 0;const ls=j.lists.slice().sort(xpos);
  const t=crearTablero(S,{nombre:String(j.name||'Tablero de Trello'),equipo:eq,sprints:false,cols:[],cars:['General'],ets:[]}),car=cars(t.id)[0],mc={},me={},mp={};
  ls.forEach((l,i)=>{const c={id:id(),tab:t.id,nombre:String(l.name),pos:i+1,wip:0,hecho:false,arch:l.closed?dia():null};mc[l.id]=c;S.columnas.push(c)});
  if(!cols(t.id).length)S.columnas.push({id:id(),tab:t.id,nombre:'Por hacer',pos:0,wip:0,hecho:false,arch:null});
  const fin=cols(t.id).filter(c=>/^(hech|done|list[oa]s?$|terminad|complet|finaliz|entregad)/i.test(c.nombre.trim()));fin.forEach(c=>c.hecho=true);
  const ce={green:2,yellow:3,orange:1,red:6,purple:4,blue:0,sky:5,pink:6,lime:2,black:7};
  (j.labels||[]).forEach(l=>{const x={id:id(),tab:t.id,nombre:String(l.name||l.color||'Etiqueta'),color:COL[ce[String(l.color).split('_')[0]]??7]};me[l.id]=x.id;S.etiquetas.push(x)});
  (j.members||[]).forEach(m=>{const n=String(m.fullName||m.username||'Persona').slice(0,60);let p=gente(t).find(x=>x.nombre.toLowerCase()===n.toLowerCase());if(!p){p={id:id(),nombre:n,color:COL[S.personas.length%8],equipo:eq};S.personas.push(p)}mp[m.id]=p.id});
  const mt={};j.cards.slice().sort(xpos).forEach(k=>{const c=mc[k.idList]||cols(t.id)[0],due=k.due&&!isNaN(new Date(k.due))?dia(new Date(k.due)):'',f=k.dateLastActivity&&!isNaN(new Date(k.dateLastActivity))?dia(new Date(k.dateLastActivity)):dia();
    mt[k.id]=tarjeta(S,t,{titulo:String(k.name||'Sin título'),desc:String(k.desc||''),col:c.id,car:car.id,vence:due,asig:(k.idMembers||[]).map(x=>mp[x]).filter(Boolean),etiq:(k.idLabels||[]).map(x=>me[x]).filter(Boolean),hechoEn:c.hecho?f:null,arch:k.closed||c.arch?dia():null,archCon:c.arch&&!k.closed?c.id:null})});
  j.cards.forEach(k=>(k.attachments||[]).forEach((a,n)=>{if(!/^https?:\/\//i.test(a.url||''))return;const i=id();mt[k.id]['link_'+i]={id:i,u:String(a.url),t:String(a.name||a.url).slice(0,120),p:S.yo,f:Date.now()+n}}));
  (j.checklists||[]).forEach(k=>mt[k.idCard]?.check.push(...(k.checkItems||[]).map(i=>({id:id(),t:String(i.name),h:i.state==='complete'}))));
  (j.actions||[]).filter(a=>a.type==='commentCard').reverse().forEach(a=>mt[a.data?.card?.id]?.com.push({id:id(),p:mp[a.idMemberCreator]||S.yo,f:+new Date(a.date)||Date.now(),t:String(a.data.text||'')}));
  ev(t.id,'trajo el tablero desde Trello');U.tab=t.id;U.vista='tablero';U.q=U.per='';return Object.keys(mt).length}

/* ---------- acciones ---------- */
function archCon(l,c){c.arch=dia();S.tarjetas.forEach(k=>{if(!k.arch&&k[l==='columnas'?'col':'car']===c.id){k.arch=dia();k.archCon=c.id}});ev(c.tab,`archivó ${l==='columnas'?'la columna':'el carril'} ${c.nombre}`)}
const X={
 voz:()=>vz.on?callar():hablar(),vozElegir:d=>elegir(+d.i),
 deshacer,cerrar:()=>dlg.close(),menu:()=>$('#nav').classList.toggle('ab'),
 mio(){U.vista='mio';guardar();pintar()},ir(d){U.tab=d.id;U.vista='tablero';U.q=U.per='';guardar();pintar()},vista(d){U.vista=d.id;guardar();pintar()},
 plegar(d){U.cerr[d.id]=!U.cerr[d.id];guardar();pintar()},abrir:d=>ficha(d.t),
 cero(){forma(S.ejemplo?'Empezar de cero':'Volver al ejemplo','<p>Se reemplaza lo que hay en este navegador. Lo podés deshacer enseguida.</p>',S.ejemplo?'Empezar de cero':'Volver al ejemplo',()=>{const n=S.ejemplo?vacio():ejemplo();hist.push({todo:JSON.stringify(S)});S=n;U.tab=S.tableros[0]?.id||null;U.vista=U.tab?'tablero':'mio';guardar();pintar();avisar('Listo',true)})},
 nueva(d){const t=tb();forma('Nueva tarjeta','<label>Título<input id="k1" name="titulo" required autofocus autocomplete="off"></label>'+(t.sprints?'<label>Puntos<input id="k2" name="puntos" type="number" min="0" max="99"></label>':''),'Crear',v=>{if(!v.titulo.trim())return false;hacer(()=>{const col=d.col||cols(t.id)[0].id,A=activo(t.id),c=tarjeta(S,t,{titulo:v.titulo.trim(),puntos:+v.puntos||0,col,car:cars(t.id)[0].id,sprint:'sprint'in d?d.sprint||null:A&&U.alcance==='sprint'?A.id:null,hechoEn:de('columnas',col).hecho?dia():null});c.pos=Math.max(0,...S.tarjetas.map(x=>x.pos))+1;if(d.fila)filas(t).find(f=>f.id===d.fila)?.pone(c);ev(t.id,`creó «${c.titulo}»`,c.id)},'Tarjeta creada')})},
 asig:d=>enFicha(c=>{const s=c.asig.includes(d.id);c.asig=s?c.asig.filter(x=>x!==d.id):[...c.asig,d.id];ev(c.tab,`${s?'sacó':'sumó'} a ${de('personas',d.id).nombre} ${s?'de':'a'} «${c.titulo}»`,c.id)}),
 etiq:d=>enFicha(c=>{c.etiq=c.etiq.includes(d.id)?c.etiq.filter(x=>x!==d.id):[...c.etiq,d.id]}),
 sinCk:d=>enFicha(c=>{c.check=c.check.filter(k=>k.id!==d.id)}),
 tapa:d=>enFicha(c=>{c.tapa=c.tapa===d.id?null:d.id;ev(c.tab,`${c.tapa?'cambió':'sacó'} la imagen de tapa de «${c.titulo}»`,c.id)}),
 grabar,parar:()=>parar(true),tirar:()=>parar(false),
 sinLink:d=>enFicha(c=>{const l=c['link_'+d.id];c['link_'+d.id]=null;ev(c.tab,`quitó el link ${l.t||l.u} de «${c.titulo}»`,c.id)}),
 async oir(d){const cid=abierta;try{anotar(d.id,await Nube.enlace(ruta(de('tarjetas',cid),d.id)));if(abierta===cid){ficha(cid);const a=$$('audio',dlg).find(x=>x.src===urls[d.id]);a?.play().catch(()=>{})}}catch(x){avisar(claro(x))}},
 async bajar2(d){const c=de('tarjetas',abierta),j=c['adj_'+d.id];try{const u=await Nube.enlace(ruta(c,d.id));const a=document.createElement('a');a.href=/^(image\/(png|jpe?g|gif|webp)|application\/pdf)$/.test(j.m)?u:u+'&download='+encodeURIComponent(j.n);a.target='_blank';a.rel='noopener';document.body.append(a);a.click();a.remove()}catch(x){avisar(claro(x))}},
 async sinAdj(d,b){if(b.dataset.si==null){b.dataset.si='';b.textContent='¿Borrar?';b.classList.add('si');setTimeout(()=>{if(b.isConnected){delete b.dataset.si;b.textContent='✕';b.classList.remove('si')}},4000);return}const c=de('tarjetas',abierta);if(!puedo(c))return;try{await Nube.sacar([ruta(c,d.id)]);const k=de('tarjetas',c.id),n=k['adj_'+d.id];hacer(()=>{k['adj_'+d.id]=null;ev(k.tab,`borró ${n?.a?'un audio':n?.n} de «${k.titulo}»`,k.id)});refi(c.id)}catch(x){avisar(claro(x))}},
 archTar(){const c=de('tarjetas',abierta);dlg.close();hacer(()=>{c.arch=dia();ev(c.tab,`archivó «${c.titulo}»`,c.id)},'Tarjeta archivada')},
 restaurar(d){const c=de(d.l,d.id);if(d.l==='tarjetas'){const k=de('columnas',c.col),r=de('carriles',c.car);hacer(()=>{c.arch=c.archCon=null;if(k?.arch)c.col=cols(c.tab)[0].id;if(r?.arch)c.car=cars(c.tab)[0].id;if(!de('columnas',c.col).hecho)c.hechoEn=null;ev(c.tab,`restauró «${c.titulo}»`,c.id)},'Restaurada')}else hacer(()=>{c.arch=null;S.tarjetas.forEach(k=>{if(k.archCon===c.id){k.arch=k.archCon=null;if(de('columnas',k.col).arch)k.col=cols(k.tab)[0].id;if(de('carriles',k.car).arch)k.car=cars(k.tab)[0].id}});ev(c.tab,`restauró ${c.nombre}`)},'Restaurado con sus tarjetas')},
 archivar(d){const c=de(d.l,d.id),r=d.l==='columnas'?cols(c.tab):cars(c.tab);if(r.length<2)return avisar('Tiene que quedar al menos uno.');hacer(()=>archCon(d.l,c),'Archivado con sus tarjetas')},
 masFila(d){const t=tb(),a=d.l==='columnas'?cols(t.id):cars(t.id),n={id:id(),tab:t.id,nombre:d.l==='columnas'?'Columna nueva':'Carril nuevo',pos:(a.at(-1)?.pos||0)+1,arch:null,...(d.l==='columnas'?{wip:0,hecho:false}:{})};hacer(()=>S[d.l].push(n));const i=document.getElementById('n-'+n.id);i.focus();i.select()},
 subir:d=>cambiar(d,-1),bajar:d=>cambiar(d,1),
 masEt(){const n={id:id(),tab:U.tab,nombre:'Etiqueta nueva',color:COL[S.etiquetas.length%8]};hacer(()=>S.etiquetas.push(n));const i=document.getElementById('n-'+n.id);i.focus();i.select()},
 sinEt:d=>hacer(()=>{S.etiquetas=S.etiquetas.filter(x=>x.id!==d.id);S.tarjetas.forEach(c=>c.etiq=c.etiq.filter(x=>x!==d.id))},'Etiqueta quitada'),
 archTab(d){hacer(()=>{de('tableros',d.id).arch=dia();U.tab=S.tableros.find(t=>!t.arch)?.id||null;U.vista=U.tab?'tablero':'mio'},'Tablero archivado')},
 tabArch(){abrir(`<div class="dc"><header><h2>Tableros archivados</h2>${cx}</header><div class="lis">${S.tableros.filter(t=>t.arch).map(t=>`<div class="reg"><span class="esp">${e(t.nombre)}</span><button class="b s" data-a="resTab" data-id="${t.id}">Restaurar</button></div>`).join('')}</div></div>`,true)},
 resTab(d){dlg.close();hacer(()=>{de('tableros',d.id).arch=null;U.tab=d.id;U.vista='tablero'},'Tablero restaurado')},
 nuevoTab(d){forma('Nuevo tablero',`<label>Nombre<input id="b1" name="nombre" required autofocus autocomplete="off"></label><label>Tipo<select id="b2" name="tipo">${op('s','Con sprints')}${op('k','Kanban simple, sin sprints')}</select></label><label>Carriles, separados por coma<input id="b3" name="cars" placeholder="General"></label>`,'Crear tablero',v=>{if(!v.nombre.trim())return false;const c=v.cars.split(',').map(x=>x.trim()).filter(Boolean);hacer(()=>{const t=crearTablero(S,{nombre:v.nombre.trim(),equipo:d.id,sprints:v.tipo==='s',cars:c.length?c:null});ev(t.id,'creó el tablero');U.tab=t.id;U.vista=t.sprints?'plan':'tablero';U.q=U.per=''},'Tablero creado')})},
 nuevoEq(){forma('Nuevo equipo','<label>Nombre<input id="q1" name="nombre" required maxlength="80" autofocus autocomplete="off"></label>','Crear equipo',v=>{const n=v.nombre.trim();if(!n)return false;const q=id();if(nube)remoto('equipo_crear',{p_id:q,p_nombre:n},()=>X.equipo({id:q}));else{S.equipos.push({id:q,nombre:n,miembros:[{p:S.yo,rol:'admin'}]});guardar();pintar();setTimeout(()=>X.equipo({id:q}))}})},
 equipo(d){const q=de('equipos',d.id);if(!q)return;const ad=!nube||miRol(q.id)==='admin',G=S.personas.filter(p=>p.equipo===q.id&&!p.arch),M=q.miembros.map(m=>de('personas',m.p)).filter(Boolean),R={admin:'Administra',miembro:'Edita',ver:'Sólo mira'};
  abrir(`<div class="dc" data-eq="${q.id}"><header><h2>Equipo ${e(q.nombre)}</h2>${cx}</header>${ad?`<label>Nombre<input id="eqn" data-eqn maxlength="80" value="${e(q.nombre)}"></label>`:''}<div class="lis">${q.miembros.map(m=>{const p=de('personas',m.p);return`<div class="reg">${av(p)}<span class="esp">${e(p.nombre)}</span>${ad&&p.id!==S.yo?`<select data-rol="${p.id}" style="width:auto" aria-label="Permiso de ${e(p.nombre)}">${Object.entries(R).map(([k,n])=>op(k,n,m.rol)).join('')}</select><button class="ic" data-a="sinMi" data-id="${p.id}" aria-label="Quitar a ${e(p.nombre)}">✕</button>`:`<span class="nota">${R[m.rol]}</span>`}</div>`}).join('')}
  ${G.map(p=>`<div class="reg">${av(p)}<span class="esp">${e(p.nombre)} <span class="nota">sin cuenta</span></span><select data-es="${p.id}" style="width:auto" aria-label="Quién es ${e(p.nombre)}">${op('','Es…','')}${M.map(x=>op(x.id,x.nombre)).join('')}</select><button class="ic" data-a="sinGen" data-id="${p.id}" aria-label="Quitar a ${e(p.nombre)}">✕</button></div>`).join('')}</div>
  ${nube&&ad?`<div class="fila"><select id="invr" style="width:auto" aria-label="Permiso del invitado">${op('miembro','Puede editar')}${op('ver','Sólo mira')}</select><button class="b p" data-a="invitar" data-id="${q.id}">Crear enlace para invitar</button></div><div id="inv"></div>`:''}
  <form data-f="miembro" class="fila"><input id="eqm" class="esp" style="width:auto" maxlength="60" placeholder="Persona sin cuenta, para asignarle tareas" aria-label="Nombre de la persona sin cuenta" required><button class="b">Sumar</button></form>
  ${nube?`<div><button class="lk" data-a="salirEq" data-id="${q.id}">Salir de este equipo</button></div>`:'<p class="nota">Para invitar gente de verdad hace falta entrar con una cuenta.</p>'}</div>`,true)},
 async invitar(d){const rol=$('#invr').value;try{const c=await Nube.rpc('invitar',{p_equipo:d.id,p_rol:rol});$('#inv').innerHTML=`<label>Mandale este enlace. Vale 14 días y reemplaza al anterior.<input id="invl" readonly value="${e(location.href.split('#')[0]+'#unirse='+c)}"></label><button class="b s" style="margin-top:8px" data-a="copiar">Copiar</button>`;$('#invl').select()}catch(x){avisar(claro(x))}},
 async copiar(){try{await navigator.clipboard.writeText($('#invl').value);avisar('Enlace copiado')}catch{$('#invl').select()}},
 sinMi(d){const q=$('[data-eq]',dlg).dataset.eq;if(nube)return remoto('miembro',{p_equipo:q,p_persona:d.id,p_rol:null},()=>X.equipo({id:q}));const x=de('equipos',q);x.miembros=x.miembros.filter(m=>m.p!==d.id);guardar();pintar();X.equipo({id:q})},
 sinGen(d){const q=$('[data-eq]',dlg).dataset.eq;hacer(()=>{de('personas',d.id).arch=dia()});X.equipo({id:q})},
 salirEq(d){forma('Salir del equipo','<p>Dejás de ver sus tableros. Para volver, alguien te tiene que invitar.</p>','Salir del equipo',()=>{remoto('miembro',{p_equipo:d.id,p_persona:S.yo,p_rol:null})})},
 cuenta(){const p=de('personas',S.yo)||{nombre:'',color:COL[0]};forma('Mi cuenta',`<p class="nota">${e(Nube.sesion.email)}</p><label>Nombre<input id="m1" name="nombre" required maxlength="60" value="${e(p.nombre)}"></label><label>Color<input id="m2" name="color" type="color" value="${e(p.color)}" style="padding:3px"></label><div class="fila"><button class="b s" type="button" data-a="salir">Cerrar sesión</button><button class="b s" type="button" data-a="cambiarClave">Cambiar contraseña</button><button class="lk" type="button" data-a="borrarCta">Borrar mi cuenta</button><a class="nota" href="privacidad.html">Privacidad</a></div>`,'Guardar',v=>{if(!v.nombre.trim())return false;remoto('perfil',{p_nombre:v.nombre,p_color:v.color})})},
 async salir(){if(cola.length){await sincro();if(cola.length)return avisar('Hay cambios sin mandar. Esperá a tener conexión.')}dlg.close();await Nube.salir();poner('tempo-nube',null);U.alta=false;cargar();U.alta=false;pintar()},
 borrarCta(){forma('Borrar mi cuenta','<p>Se borra tu cuenta y no se puede deshacer. Los equipos donde estás solo se borran con sus tableros. Los demás siguen con el resto de la gente.</p><label>Escribí BORRAR para confirmar<input id="z9" name="ok" autocomplete="off" required></label>','Borrar mi cuenta',v=>{if(v.ok.trim().toUpperCase()!=='BORRAR')return false;(async()=>{try{const solo=S.equipos.filter(q=>q.miembros.length===1).map(q=>q.id),fs=S.tarjetas.filter(c=>solo.includes(de('tableros',c.tab)?.equipo)).flatMap(c=>varios(c,'adj_').map(a=>ruta(c,a.id)));for(let i=0;i<fs.length;i+=100)await Nube.sacar(fs.slice(i,i+100));await Nube.rpc('borrar_cuenta',{});Nube.olvidar();poner('tempo-nube',null);cargar();pintar();avisar('Cuenta borrada')}catch(x){avisar(claro(x))}})()})},
 olvide(){olvido=true;pintar()},volverEntrar(){olvido=nuevaClave=false;pintar()},cambiarClave(){dlg.close();nuevaClave='cuenta';pintar()},
 otraForma(){U.alta=U.alta===false;pintar()},probar(){poner('tempo-prueba',1);cargar();pintar()},aEntrar(){poner('tempo-prueba',null);prueba=false;pintar()},
 nuevoSp(){const t=tb(),l=S.sprints.filter(s=>s.tab===t.id),u=l.map(s=>s.fin).sort().at(-1),h=dia(),ini=u&&u>=h?mas(u,1):h;forma('Nuevo sprint',camSp({nombre:'Sprint '+(l.length+1),meta:'',ini,fin:mas(ini,+t.dur-1),cap:l.at(-1)?.cap}),'Crear sprint',v=>okSp(v)&&hacer(()=>{S.sprints.push({id:id(),tab:t.id,nombre:v.nombre,meta:v.meta,ini:v.ini,fin:v.fin,cap:+v.cap||0,estado:'plan',resumen:null});ev(t.id,'creó '+v.nombre)},'Sprint creado'))},
 editSp(d){const s=de('sprints',d.id);forma('Ajustar '+s.nombre,camSp(s),'Guardar',v=>okSp(v)&&hacer(()=>{const m=v.ini!==s.ini||v.fin!==s.fin;Object.assign(s,{...v,cap:+v.cap||0});ev(s.tab,`ajustó ${s.nombre}${m?`: del ${corta(s.ini)} al ${corta(s.fin)}`:''}`)},'Sprint ajustado'))},
 arrancar(d){const s=de('sprints',d.id),n=tars(s.tab).filter(c=>c.sprint===s.id);if(!n.length)return avisar('Primero pasá alguna tarjeta a este sprint.');hacer(()=>{const l=dif(s.ini,s.fin);if(s.ini!==dia()){s.ini=dia();s.fin=mas(s.ini,l)}s.estado='activo';U.vista='tablero';U.alcance='sprint';ev(s.tab,'arrancó '+s.nombre)},'Sprint en marcha desde hoy')},
 cerrarSp(d){const s=de('sprints',d.id),T=tars(s.tab).filter(c=>c.sprint===s.id),f=T.filter(c=>!c.hechoEn),P=plan(s.tab);forma('Cerrar '+s.nombre,`<p>${pts(T)-pts(f)} de ${pts(T)} puntos hechos. ${f.length?pl(f.length,'tarjeta quedó sin terminar','tarjetas quedaron sin terminar')+'.':'Se terminó todo.'}</p>${f.length?`<label>Lo que quedó va a<select id="z1" name="dest">${P.map(x=>op(x.id,x.nombre)).join('')}${op('','Backlog')}</select></label>`:''}<label>Qué funcionó<textarea id="z2" name="bien" style="min-height:56px"></textarea></label><label>Qué mejorar<textarea id="z3" name="mejor" style="min-height:56px"></textarea></label><label>Acciones, una por renglón<textarea id="z4" name="acc" style="min-height:56px" placeholder="Cada una pasa a ser una tarjeta del backlog"></textarea></label>`,'Cerrar sprint',v=>hacer(()=>{s.resumen={comp:pts(T),hecho:pts(T)-pts(f),bien:v.bien.trim(),mejor:v.mejor.trim()};s.estado='cerrado';f.forEach(c=>c.sprint=v.dest||null);const t=de('tableros',s.tab);v.acc.split('\n').map(x=>x.trim()).filter(Boolean).forEach(a=>tarjeta(S,t,{titulo:a,col:cols(t.id)[0].id,car:cars(t.id)[0].id}));ev(s.tab,`cerró ${s.nombre} con ${s.resumen.hecho} de ${s.resumen.comp} puntos`);U.vista='metricas'},'Sprint cerrado'))},
 trello(){forma('Traer un tablero de Trello',`<p>En Trello, abrí el tablero y entrá a Menú, Imprimir, exportar y compartir, Exportar como JSON. Después subí ese archivo o pegá el texto.</p><label>Archivo<input id="r1" type="file" accept=".json,application/json"></label><label>O pegar el texto<textarea id="r2" name="txt"></textarea></label><label>Equipo<select id="r3" name="eq">${S.equipos.filter(q=>miRol(q.id)!=='ver').map(q=>op(q.id,q.nombre)).join('')}</select></label><p id="r4" class="alt" role="alert"></p>`,'Traer',v=>{(async()=>{try{const a=$('#r1').files[0],j=JSON.parse(a?await a.text():v.txt),n=(()=>{let n;return hacer(()=>{n=deTrello(j,v.eq)})===false?null:n})();dlg.close();if(n!=null)avisar(pl(n,'tarjeta traída','tarjetas traídas'),true)}catch{const r=$('#r4');if(r)r.textContent='No pude leerlo. Tiene que ser el JSON que exporta Trello, completo.'}})();return false})}
};
function cambiar(d,n){const c=de(d.l,d.id),a=d.l==='columnas'?cols(c.tab):cars(c.tab),o=a[a.indexOf(c)+n];if(o)hacer(()=>{[c.pos,o.pos]=[o.pos,c.pos]})}


/* ---------- voz: escucha seguido hasta que se apaga; voz.js entiende la frase y acá se hace ---------- */
const caja=$('#voz'),Rec=window.SpeechRecognition||window.webkitSpeechRecognition;
const vz={on:false,rec:null,dice:false,ult:null,ops:null,mal:0,antes:[]};
function cartel(o){if('es'in o)$('.es',caja).textContent=o.es;if('oi'in o)$('.oi',caja).textContent=o.oi;if('re'in o){$('.re',caja).textContent=o.re;$('.ops',caja).innerHTML=(o.ops||[]).map((x,i)=>`<button class="b" data-a="vozElegir" data-i="${i}">${i+1}. ${e(x)}</button>`).join('')+(o.des?'<button class="b" data-a="deshacer">Deshacer</button>':'')}caja.classList.toggle('oye',!!vz.rec)}
function hablar(){vz.on=true;vz.sinIA=false;vz.antes=[];vz.vez=(vz.vez||0)+1;vz.ops=null;vz.mal=0;document.body.classList.add('voz');caja.hidden=false;if(dlg.open)dlg.append(caja);
  cartel({oi:Rec?'El navegador pasa tu voz a texto'+(nube?' y Claude lo interpreta con los datos del tablero.':'. Tempo no guarda ese audio.'):'Este navegador no reconoce la voz. Probá con Chrome o Safari, o escribí el pedido.',re:'Decime, por ejemplo: «mové la propuesta a en curso».',es:Rec?'Escuchando':'Sin micrófono'});
  try{speechSynthesis.speak(new SpeechSynthesisUtterance(''))}catch{}oir()}
function callar(){vz.on=false;vz.ops=null;frenar();try{speechSynthesis.cancel()}catch{}vz.dice=false;caja.hidden=true;document.body.classList.remove('voz')}
function frenar(){const r=vz.rec;vz.rec=null;try{r?.abort()}catch{}}
function oir(){if(!vz.on||!Rec||vz.rec||vz.dice||document.hidden||grab)return;const r=vz.rec=new Rec;r.lang='es-AR';r.continuous=true;r.interimResults=true;r.maxAlternatives=4;
  r.onresult=x=>{if(vz.rec!==r)return;vz.mal=0;for(let i=x.resultIndex;i<x.results.length;i++){const q=x.results[i];if(q.isFinal){pedido([...q].map(a=>a.transcript));if(vz.rec!==r)return}else cartel({oi:q[0].transcript})}};
  r.onerror=x=>{if(vz.rec!==r)return;if(/not-allowed|service-not-allowed|audio-capture|language/.test(x.error)){vz.rec=null;cartel({es:'Sin micrófono',re:x.error==='audio-capture'?'No encuentro un micrófono. También podés escribir el pedido.':'No pude usar el micrófono. Dale permiso a esta página en el navegador, o escribí el pedido.'})}else if(x.error==='network')vz.mal+=2};
  r.onend=()=>{if(vz.rec!==r)return;vz.rec=null;if(++vz.mal>12){cartel({es:'En pausa',oi:'Dejé de escuchar porque no llegaba nada. Apagá y volvé a prender para seguir.'});return}setTimeout(oir,Math.min(3000,150*vz.mal))};
  try{r.start();cartel({es:'Escuchando'})}catch{vz.rec=null}}
function decir(m,o={}){cartel({re:m,...o});if(!vz.on||o.mudo||!window.speechSynthesis)return;const u=new SpeechSynthesisUtterance(m+(o.ops?' '+o.ops.map((x,i)=>`${i+1}, ${x}.`).join(' '):''));u.lang='es-AR';u.rate=1.1;const v=speechSynthesis.getVoices();u.voice=v.find(x=>/es[-_]AR/.test(x.lang))||v.find(x=>/es[-_](MX|US|419)/.test(x.lang))||v.find(x=>/^es/.test(x.lang))||null;
  if(!u.voice&&v.length)return;let k=false;const fin=()=>{if(k||vz.voz!==u)return;k=true;vz.dice=false;oir()};vz.voz=u;vz.dice=true;frenar();u.onend=u.onerror=fin;setTimeout(fin,1500+u.text.length*90);speechSynthesis.cancel();speechSynthesis.speak(u)}
function entorno(todo){const t=tb(),T=todo||U.vista==='mio'||!t?S.tableros.filter(x=>!x.arch):[t],u=(f)=>[...new Map(T.flatMap(f).map(x=>[x.nombre,x])).values()],a=de('tarjetas',abierta)||de('tarjetas',vz.ult);
  return{yo:S.yo,actual:a&&!a.arch?{id:a.id,nombre:a.titulo}:null,eligiendo:vz.ops?.ids.length||0,tarjetas:T.flatMap(x=>tars(x.id)).filter(c=>!cerrada(c)).map(c=>({id:c.id,nombre:c.titulo})),columnas:u(x=>cols(x.id)),carriles:u(x=>cars(x.id)),sprints:u(x=>S.sprints.filter(s=>s.tab===x.id&&s.estado!=='cerrado')),personas:u(x=>gente(x)),tableros:S.tableros.filter(x=>!x.arch)}}
/* Lo corto y claro se resuelve acá al instante. Lo demás lo interpreta Claude (supabase/functions/tempo-voz); si no está, quedan las reglas. */
function pedido(l){if(!vz.on)return;const vez=vz.vez;vz.fila=(vz.fila||Promise.resolve()).then(()=>vz.on&&vz.vez===vez&&atender(l)).catch(x=>{console.error(x);cartel({re:'Algo falló. Probá de nuevo.'})})}
async function atender(l){const n=l[0].trim();if(!nube||!conexion||vz.sinIA)return reglas(l);
  if(n.split(/\s+/).length<9&&!/ y |después|,/i.test(n)){const q=Voz.entender(n,entorno(false));if(q&&!q.falta)return reglas([n])}
  const md=vz.medio&&Date.now()-vz.medio.f<20000?vz.medio.t+' ':'',dicho=(md+n).slice(0,2000),{tablero,M}=paraClaude(dicho),vez=vz.vez;cartel({es:'Pensando',oi:'«'+dicho+'»',re:'…'});let r;
  try{r=await Nube.voz({dicho,tablero,antes:vz.antes})}catch(x){if(!vz.on||vz.vez!==vez)return;const corte=/voz_(sin_llave|sin_permiso|limite)/.test(x.message);if(corte)vz.sinIA=true;estado();reglas(l);if(x.message==='voz_limite')cartel({oi:'Se llegó al tope de pedidos de hoy. Sigo con frases simples.'});return}
  if(!vz.on||vz.vez!==vez)return;estado();vz.medio=null;vz.ops=null;
  if(r.estado==='no_es_pedido')return cartel({re:''});
  if(r.estado==='incompleto'){vz.medio={t:dicho,f:Date.now()};return cartel({re:'Te sigo escuchando.'})}
  vz.antes=[...vz.antes,{dicho,respuesta:r.respuesta}].slice(-4);
  if(r.estado!=='listo'||!r.acciones.length)return decir(r.respuesta||'No entendí.');
  const h=obrar(r.acciones,M);if(h===false)return decir('En este equipo podés mirar, pero no cambiar.');
  if(h.mal)return decir(h.bien?`Hice ${h.bien} de ${h.bien+h.mal} cosas. Fijate qué faltó.`:'No pude hacerlo.',{des:h.toco});decir(r.respuesta||'Listo.',{des:h.toco})}
const estado=()=>cartel({es:Rec?'Escuchando':'Sin micrófono'});
/* Claude ve códigos cortos (t1, c1…) y M los traduce de vuelta: un código que no existe no hace nada. */
function paraClaude(dicho){const M={},cod={},k=(l,x)=>{const n=l+(Object.keys(M).filter(q=>q[0]===l).length+1);M[n]=x.id;return cod[x.id]=n},t=tb(),B=U.vista==='mio'||!t?S.tableros.filter(x=>!x.arch):[t],pal=llano(dicho).split(/\W+/).filter(x=>x.length>3),ac=de('tarjetas',abierta),ul=de('tarjetas',vz.ult);
  const personas=[...new Map(B.flatMap(gente).map(p=>[p.id,p])).values()].slice(0,80).map(p=>({cod:k('p',p),nombre:p.nombre,...(p.id===S.yo&&{habla:true})}));
  const tableros=B.slice(0,20).map(x=>({nombre:x.nombre,columnas:cols(x.id).map(c=>({cod:k('c',c),nombre:c.nombre,...(c.hecho&&{hecho:true})})),carriles:cars(x.id).map(c=>({cod:k('k',c),nombre:c.nombre})),sprints:S.sprints.filter(s=>s.tab===x.id&&s.estado!=='cerrado').map(s=>({cod:k('s',s),nombre:s.nombre,estado:s.estado==='activo'?'en marcha':'planificado',desde:s.ini,hasta:s.fin}))}));
  const pes=c=>{const q=llano(c.titulo);return(c===ac||c===ul?50:0)+pal.filter(w=>q.includes(w.slice(0,5))).length*5+(c.hechoEn?0:2)},todas=B.slice(0,20).flatMap(x=>tars(x.id)).filter(c=>!cerrada(c)).map(c=>[pes(c),c]).sort((a,b)=>b[0]-a[0]).map(x=>x[1]);
  const tarjetas=todas.slice(0,250).map(c=>({cod:k('t',c),titulo:c.titulo.slice(0,140),columna:cod[c.col],carril:cod[c.car],...(c.sprint&&{sprint:cod[c.sprint]}),...(c.asig.length&&{personas:c.asig.map(p=>cod[p]).filter(Boolean)}),...(+c.avance&&{avance:+c.avance}),...(c.prio!=='media'&&{prioridad:c.prio}),...(+c.puntos&&{puntos:+c.puntos}),...(c.vence&&{vence:c.vence}),...(c.hechoEn&&{hecha:c.hechoEn})}));
  return{M,tablero:{hoy:dia()+' '+new Date().toLocaleDateString('es-AR',{weekday:'long'}),tableros,personas,tarjetas,...(todas.length>250&&{aviso:`Hay ${todas.length} tarjetas y acá van 250`}),...(ac&&{actual:cod[ac.id]}),...(ul&&{ultima:cod[ul.id]})}}}
function obrar(L,M){const v=(l,x)=>typeof x==='string'&&x[0]===l&&M[x]||null,num=(x,a,b)=>/^\d+$/.test(x)&&+x>=a&&+x<=b?+x:null,fec=x=>/^\d{4}-\d\d-\d\d$/.test(x)&&dia(fecha(x))===x,fin=[];let bien=0,mal=0,toco=false;
  const pon=(c,a)=>{let n=0;const t=de('tableros',c.tab),mio=(l,x)=>{const o=x&&de(l,x);return o&&o.tab===t.id&&!o.arch?o:null},co=mio('columnas',v('c',a.columna)),ca=mio('carriles',v('k',a.carril)),sp=mio('sprints',v('s',a.sprint));
    if(sp||a.sprint==='backlog'){aSprint(c,sp?.id||null);n++}if(co){mover(c,co.id);n++}if(ca){if(c.car!==ca.id){c.car=ca.id;ev(c.tab,`pasó «${c.titulo}» a ${ca.nombre}`,c.id)}n++}return n},
  dato={avance(c,a){const x=num(a.avance,0,100);if(x==null)return;c.avance=x;ev(c.tab,`puso «${c.titulo}» en ${x}%`,c.id);return 1},prioridad(c,a){if(!PRI[a.prioridad])return;c.prio=a.prioridad;ev(c.tab,`cambió la prioridad de «${c.titulo}»`,c.id);return 1},puntos(c,a){const x=num(a.puntos,0,99);if(x==null)return;c.puntos=x;ev(c.tab,`cambió los puntos de «${c.titulo}»`,c.id);return 1},vence(c,a){if(a.vence!=='no'&&!fec(a.vence))return;c.vence=a.vence==='no'?'':a.vence;ev(c.tab,`cambió el vencimiento de «${c.titulo}»`,c.id);return 1}},
  quien=(c,a)=>a.personas.map(x=>v('p',x)).filter(x=>x&&gente(de('tableros',c.tab)).some(p=>p.id===x)),tx=a=>a.texto.trim();
  const H={...dato,mover:pon,
   crear(_,a){const t=tb()||de('tableros',de('columnas',v('c',a.columna))?.tab)||(S.tableros.filter(x=>!x.arch).length===1?S.tableros.find(x=>!x.arch):null);if(!t||!tx(a))return;const A=activo(t.id),c=tarjeta(S,t,{titulo:tx(a).slice(0,300),col:cols(t.id)[0].id,car:cars(t.id)[0].id,sprint:A&&U.alcance==='sprint'?A.id:null});c.pos=Math.max(0,...S.tarjetas.map(x=>x.pos))+1;if(cols(t.id)[0].hecho)c.hechoEn=dia();ev(t.id,`creó «${c.titulo}»`,c.id);c.asig=quien(c,a);pon(c,a);for(const k in dato)if(a[k])dato[k](c,a);vz.ult=c.id;return 1},
   titulo(c,a){if(!tx(a))return;c.titulo=tx(a).slice(0,300);ev(c.tab,`cambió el título de «${c.titulo}»`,c.id);return 1},descripcion(c,a){c.desc=tx(a);ev(c.tab,`cambió la descripción de «${c.titulo}»`,c.id);return 1},paso(c,a){if(!tx(a))return;c.check.push({id:id(),t:tx(a),h:false});return 1},comentar(c,a){if(!tx(a))return;c.com.push({id:id(),p:S.yo,f:Date.now(),t:tx(a)});ev(c.tab,`comentó en «${c.titulo}»`,c.id);return 1},
   asignar(c,a){const q=quien(c,a);if(!q.length)return;c.asig=[...new Set([...c.asig,...q])];ev(c.tab,`sumó a ${q.map(x=>de('personas',x).nombre).join(', ')} a «${c.titulo}»`,c.id);return 1},desasignar(c,a){const q=quien(c,a);if(!q.length)return;c.asig=c.asig.filter(x=>!q.includes(x));ev(c.tab,`sacó a ${q.map(x=>de('personas',x).nombre).join(', ')} de «${c.titulo}»`,c.id);return 1},
   archivar(c){c.arch=dia();ev(c.tab,`archivó «${c.titulo}»`,c.id);return 1}};
  const cambios=L.filter(a=>H[a.que]);
  if(cambios.length&&hacer(()=>{for(const a of cambios){const c=a.que==='crear'?null:de('tarjetas',v('t',a.tarjeta));if(a.que!=='crear'&&(!c||c.arch)){mal++;continue}if(H[a.que](c,a)){bien++;toco=true;if(c)vz.ult=c.id}else mal++}})===false)return false;
  if(toco&&dlg.open&&abierta)de('tarjetas',abierta)?.arch?dlg.close():refi(abierta);
  for(const a of L)if(!H[a.que]){if(a.que==='abrir'&&v('t',a.tarjeta)){vz.ult=v('t',a.tarjeta);ficha(vz.ult);bien++}else if(a.que==='buscar'&&tb()){dlg.close();U.vista='tablero';U.q=a.texto;guardar();pintar();bien++}else if(a.que==='deshacer'&&hist.length&&!toco){deshacer();bien++}else mal++}
  return{bien,mal,toco}}
function reglas(l){let r=null,f=null,dicho=l[0].trim();
  // Una pausa al hablar corta el pedido en dos: si lo anterior quedó por la mitad, se prueba todo junto.
  const md=vz.medio&&Date.now()-vz.medio.f<15000?vz.medio:null;vz.medio=null;if(md){const j=l.map(x=>md.t+' '+x.trim());l=md.sigue?[...j,...l]:[...l,...j]}
  for(const todo of[false,true]){const c=entorno(todo);for(const x of l){const q=Voz.entender(x,c);if(q&&!q.falta){r=q;dicho=x.trim();break}f??=q}if(r)break}
  r??=f;if(r?.falta==='seguir'){vz.medio={t:md&&l[0].startsWith(md.t)?l[0]:dicho,f:Date.now(),sigue:true};return cartel({oi:'«'+vz.medio.t+'»',re:'Te sigo escuchando.'})}
  cartel({oi:'«'+dicho+'»'});if(!r||r.falta)vz.medio={t:dicho,f:Date.now()};if(r?.falta==='partir')return decir('No sé dónde termina cada tarjeta. Decilo así: una que diga tal cosa, y otra que diga tal otra.');if(!r)return cartel({re:'No entendí. Decí «ayuda» para ver ejemplos.'});
  if(r.que==='elegir')return elegir(r.i);vz.ops=null;
  if(r.falta==='tarjeta')return decir(r.dicho?.trim()?`No encontré ninguna tarjeta que diga «${r.dicho.trim()}».`:'¿Qué tarjeta?');
  if(r.falta)return decir('No encontré esa columna, carril o sprint.');
  if(r.opciones){vz.ops={r,ids:r.opciones};return decir('¿Cuál de estas?',{ops:r.opciones.map(i=>de('tarjetas',i).titulo)})}
  cumplir(r)}
function elegir(i){const o=vz.ops;vz.ops=null;if(!o)return;if(i<0||!o.ids[i])return decir('Lo dejo como está.');cumplir({...o.r,opciones:null,tarjeta:o.ids[i]})}
const VOZ={
 mover(c,r){const d=r.destino,t=de('tableros',c.tab),n=llano(d.nombre||'');
  if(d.tipo==='sprint'){const s=d.cual==='backlog'?null:d.cual==='activo'?activo(t.id):d.cual==='proximo'?plan(t.id)[0]:S.sprints.find(x=>x.tab===t.id&&x.estado!=='cerrado'&&llano(x.nombre)===n);if(s===undefined)return['No hay un sprint así en este tablero.'];if((c.sprint||null)===(s?.id||null))return[`«${c.titulo}» ya estaba en ${s?s.nombre:'el backlog'}.`];return[`Pasé «${c.titulo}» a ${s?s.nombre:'el backlog'}.`,()=>aSprint(c,s?.id||null)]}
  const b=(d.tipo==='columna'?cols:cars)(t.id).find(x=>llano(x.nombre)===n);if(!b)return[`El tablero ${t.nombre} no tiene ${d.nombre}.`];if(c[d.tipo==='columna'?'col':'car']===b.id)return[`«${c.titulo}» ya estaba en ${b.nombre}.`];
  return[`Moví «${c.titulo}» a ${b.nombre}.`,()=>{if(d.tipo==='columna')mover(c,b.id);else{c.car=b.id;ev(c.tab,`pasó «${c.titulo}» a ${b.nombre}`,c.id)}}]},
 hecha(c){const h=cols(c.tab).filter(x=>x.hecho).at(-1);if(!h)return['Este tablero no tiene una columna que cuente como hecho.'];if(de('columnas',c.col).hecho)return[`«${c.titulo}» ya estaba hecha.`];return[`«${c.titulo}» quedó en ${h.nombre}.`,()=>mover(c,h.id)]},
 avance:(c,r)=>[`«${c.titulo}» quedó en ${r.v}%.`,()=>{c.avance=r.v;ev(c.tab,`puso «${c.titulo}» en ${r.v}%`,c.id)}],
 prioridad:(c,r)=>[`«${c.titulo}» quedó con prioridad ${r.v}.`,()=>{c.prio=r.v;ev(c.tab,`cambió la prioridad de «${c.titulo}»`,c.id)}],
 puntos:(c,r)=>[`«${c.titulo}» vale ${pl(r.v,'punto')}.`,()=>{c.puntos=r.v;ev(c.tab,`cambió los puntos de «${c.titulo}»`,c.id)}],
 asignar(c,r){const p=de('personas',r.p);if(!gente(de('tableros',c.tab)).includes(p))return[`${p.nombre} no está en ese equipo.`];if(c.asig.includes(p.id))return[`${p.nombre} ya estaba en «${c.titulo}».`];return[`Sumé a ${p.nombre} a «${c.titulo}».`,()=>{c.asig=[...c.asig,p.id];ev(c.tab,`sumó a ${p.nombre} a «${c.titulo}»`,c.id)}]},
 desasignar(c,r){const p=de('personas',r.p);if(!c.asig.includes(p.id))return[`${p.nombre} no estaba en «${c.titulo}».`];return[`Saqué a ${p.nombre} de «${c.titulo}».`,()=>{c.asig=c.asig.filter(x=>x!==p.id);ev(c.tab,`sacó a ${p.nombre} de «${c.titulo}»`,c.id)}]},
 comentar:(c,r)=>[`Comenté en «${c.titulo}»: ${r.texto}`,()=>{c.com.push({id:id(),p:S.yo,f:Date.now(),t:r.texto});ev(c.tab,`comentó en «${c.titulo}»`,c.id)}],
 archivar:c=>[`Archivé «${c.titulo}».`,()=>{c.arch=dia();ev(c.tab,`archivó «${c.titulo}»`,c.id)}]};
function cumplir(r){const t=tb();
  if(r.tarjeta){const c=de('tarjetas',r.tarjeta);if(!c)return decir('Esa tarjeta ya no está.');vz.ult=c.id;if(r.que==='abrir'){ficha(c.id);return decir(`Abrí «${c.titulo}».`,{mudo:true})}
    const[m,fn]=VOZ[r.que](c,r);if(!fn)return decir(m);if(hacer(fn)===false)return decir('En este equipo podés mirar, pero no cambiar.');if(dlg.open&&abierta)c.arch?dlg.close():refi(abierta);return decir(m,{des:true})}
  if(r.que==='crear'){if(!t)return decir('Primero abrí un tablero.');const A=activo(t.id),donde=d=>{const n=llano(d?.nombre||''),b=x=>x.find(y=>llano(y.nombre)===n);return{col:d?.tipo==='columna'&&b(cols(t.id))||cols(t.id)[0],car:d?.tipo==='carril'&&b(cars(t.id))||cars(t.id)[0],sp:d?.tipo==='sprint'?d.cual==='backlog'?null:d.cual==='proximo'?plan(t.id)[0]:d.cual==='activo'?A:b(S.sprints.filter(s=>s.tab===t.id)):A&&U.alcance==='sprint'?A:null}};
    const L=r.l.map(x=>({titulo:x.titulo.slice(0,300),...donde(x.destino)}));
    if(hacer(()=>{let p=Math.max(0,...S.tarjetas.map(x=>x.pos));for(const x of L){const c=tarjeta(S,t,{titulo:x.titulo,col:x.col.id,car:x.car.id,sprint:x.sp?.id||null,hechoEn:x.col.hecho?dia():null});c.pos=++p;vz.ult=c.id;ev(t.id,`creó «${c.titulo}»`,c.id)}})===false)return decir('En este equipo podés mirar, pero no cambiar.');
    return decir(L.length>1?`Creé ${L.length} tarjetas: ${L.map(x=>`«${x.titulo}»`).join(' y ')}.`:`Creé «${L[0].titulo}» en ${L[0].col.nombre}${L[0].sp?', '+L[0].sp.nombre:''}.`,{des:true})}
  if(r.que==='deshacer'){if(!hist.length)return decir('No hay nada para deshacer.');deshacer();return decir('Listo, lo deshice.')}
  if(r.que==='apagar')return callar();
  if(r.que==='cerrar'){dlg.close();return cartel({re:'Cerrada.'})}
  if(r.que==='tablero'){dlg.close();X.ir({id:r.id});return decir('Tablero '+de('tableros',r.id).nombre+'.',{mudo:true})}
  if(r.que==='vista'){dlg.close();if(r.v==='mio')X.mio();else if(!t||!VIS(t).some(v=>v[0]===r.v))return decir('Este tablero no tiene esa vista.');else X.vista({id:r.v});return cartel({re:'Ahí está.'})}
  if(r.que==='buscar'){dlg.close();if(!t)return decir('Primero abrí un tablero.');U.vista='tablero';U.q=r.v;guardar();pintar();return cartel({re:r.v?`Mostrando lo que dice «${r.v}». Para volver, decí «mostrá todo».`:'Mostrando todo.'})}
  if(r.que==='mias'){const l=S.tarjetas.filter(c=>!c.arch&&!c.hechoEn&&c.asig.includes(S.yo)&&!cerrada(c)&&S.tableros.some(x=>x.id===c.tab&&!x.arch));dlg.close();X.mio();return decir(l.length?`Tenés ${pl(l.length,'tarjeta abierta','tarjetas abiertas')}. ${l.slice(0,5).map(c=>c.titulo).join('. ')}.`:'No tenés tarjetas abiertas.')}
  if(r.que==='ayuda')return cartel({re:'«Mové la propuesta a en curso». «Poné la demo al 60%». «Asigná la propuesta a Ana». «Creá dos tarjetas, una que diga llamar al contador y otra que diga pagar la luz». «Terminé la página de precios». «Pasá la propuesta al próximo sprint». «Comentá en la demo que falta el precio». «Abrí la demo». «Deshacé». «Dejá de escuchar».'})}

/* ---------- eventos ---------- */
let trag=false;
document.addEventListener('click',x=>{if(trag){trag=false;x.preventDefault();return}const n=$('#nav');if(n?.classList.contains('ab')&&!x.target.closest('#nav,.menu')){n.classList.remove('ab');return}const b=x.target.closest('[data-a]');if(b)X[b.dataset.a](b.dataset,b);else if(x.target===dlg)dlg.close()});
dlg.addEventListener('close',()=>{if(dlg.contains(caja))document.body.append(caja);const f=alCerrar;alCerrar=null;f?.()});
document.addEventListener('change',x=>{const i=x.target,d=i.dataset;
  if(i.id==='f-img'){const c=abierta,l=[...i.files];i.value='';ponerImg(c,l);return}
  if(i.id==='f-arc'){const c=abierta,l=[...i.files];i.value='';l.forEach(a=>subir(c,a,{n:a.name}));return}
  if(d.tc)return campo(d.tc,i.value);
  if(d.ck)return enFicha(c=>{c.check.find(k=>k.id===d.ck).h=i.checked});
  if(d.rol){const q=i.closest('[data-eq]').dataset.eq;if(nube)return remoto('miembro',{p_equipo:q,p_persona:d.rol,p_rol:i.value},()=>X.equipo({id:q}));de('equipos',q).miembros.find(m=>m.p===d.rol).rol=i.value;return guardar()}
  if(d.es){const q=i.closest('[data-eq]').dataset.eq;if(!i.value)return;hacer(()=>{S.tarjetas.forEach(c=>{if(c.asig.includes(d.es))c.asig=[...new Set(c.asig.map(x=>x===d.es?i.value:x))]});de('personas',d.es).arch=dia()},'Listo');return X.equipo({id:q})}
  if('eqn'in d){const v=i.value.trim();const q=i.closest('[data-eq]').dataset.eq;if(!v)return;if(nube)return remoto('equipo_nombre',{p_equipo:q,p_nombre:v});de('equipos',q).nombre=v;guardar();return pintar()}
  if(['per','carril','alcance'].includes(i.id)){U[i.id]=i.value;guardar();return pintar()}
  if(d.c){const o=de(d.l,d.id),v=i.type==='checkbox'?i.checked:d.c==='wip'?Math.max(0,+i.value||0):d.c==='dur'?+i.value:i.value;if(d.c==='nombre'&&!v.trim())return pintar();
    hacer(()=>{o[d.c]=v;if(d.c==='hecho')S.tarjetas.forEach(c=>{if(c.col===o.id)c.hechoEn=v?c.hechoEn||dia():null});if(o.tab||d.l==='tableros')ev(o.tab||o.id,'cambió los ajustes de '+o.nombre)})}});
document.addEventListener('input',x=>{if(x.target.id==='f-avance')$('#avn').textContent=x.target.value+'%';if(x.target.id==='q'){U.q=x.target.value;guardar();pintar()}});
document.addEventListener('submit',x=>{const f=x.target.dataset.f;if(!f)return;x.preventDefault();if(f==='voz'){const i=$('input',x.target),v=i.value.trim();x.target.reset();if(v)pedido([v]);return}if(['alta','entrar','perfil','olvido','clave'].includes(f))return;const i=$('input',x.target),v=i.value.trim();if(!v)return;const nom=$('#f-lt')?.value.trim();
  if(f==='link'){let u=/^[a-z][a-z0-9+.-]*:/i.test(v)&&!/^[\w.-]+:\d/.test(v)?v:'https://'+v;try{const q=new URL(u);if(!/^https?:$/.test(q.protocol)||!/\./.test(q.hostname)&&q.hostname!=='localhost')throw 0;u=q.href}catch{return avisar('Eso no parece un link.')}const t=nom.slice(0,120);x.target.reset();return enFicha(c=>{const k=id();c['link_'+k]={id:k,u,t:t||u.replace(/^https?:\/\/(www\.)?/,'').replace(/\/$/,'').slice(0,80),p:S.yo,f:Date.now()};ev(c.tab,`sumó el link ${c['link_'+k].t} a «${c.titulo}»`,c.id)},'f-lk')}
  x.target.reset();
  if(f==='ck')enFicha(c=>c.check.push({id:id(),t:v,h:false}),'f-ck');
  if(f==='com')enFicha(c=>{c.com.push({id:id(),p:S.yo,f:Date.now(),t:v});ev(c.tab,`comentó en «${c.titulo}»`,c.id)},'f-com');
  if(f==='miembro'){const q=x.target.closest('[data-eq]').dataset.eq;hacer(()=>S.personas.push({id:id(),nombre:v,color:COL[S.personas.length%8],equipo:q}));X.equipo({id:q});$('#eqm').focus()}});
document.addEventListener('submit',async x=>{const f=x.target.dataset.f;if(!['alta','entrar','perfil','olvido','clave'].includes(f))return;const b=$('.b.p',x.target),d=Object.fromEntries(new FormData(x.target));if(b.disabled)return;b.disabled=true;$('#a4').textContent='';
  try{if(f==='olvido'){await Nube.recuperar(d.email.trim(),location.origin+location.pathname);olvido=false;U.alta=false;pintar();return avisar('Si ese correo tiene cuenta, te llega un enlace en unos minutos. Mirá también en spam.')}
    if(f==='clave'){await Nube.clave(d.clave);nuevaClave=false;pintar();avisar('Contraseña guardada');return llegar()}
    if(f==='alta')await Nube.crear(d.email.trim(),d.clave);if(f==='entrar')await Nube.entrar(d.email.trim(),d.clave);if(f!=='entrar')await Nube.rpc('perfil',{p_nombre:d.nombre,...(f==='alta'&&{p_color:COL[Math.floor(Math.random()*8)]})});
    if(f!=='perfil'){lista=false;cargar()}sinPerfil=false;pintar();await llegar();pintar()}catch(y){if(Nube.sesion&&f==='alta'){cargar();sinPerfil=true;pintar()}const z=$('#a4');if(z)z.textContent=claro(y)}finally{b.disabled=false}});
document.addEventListener('keydown',x=>{if((x.ctrlKey||x.metaKey)&&x.key==='z'&&!x.shiftKey&&!/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)){x.preventDefault();deshacer()}});

document.addEventListener('paste',x=>{const l=[...x.clipboardData?.files||[]].filter(f=>/^image\//.test(f.type));if(dlg.open&&abierta&&nube&&l.length){x.preventDefault();ponerImg(abierta,l)}});
/* arrastre: mouse directo, dedo con toque largo */
let D=null;
document.addEventListener('pointerdown',x=>{trag=false;const el=x.target.closest('.t');if(!el||x.button||D||!el.closest('[data-col],[data-sprint]'))return;D={el,id:el.dataset.t,x:x.clientX,y:x.clientY,pid:x.pointerId,on:false};if(x.pointerType!=='mouse')D.tm=setTimeout(()=>D&&levantar(),280)});
function levantar(){const r=D.el.getBoundingClientRect();D.on=true;D.dx=D.x-r.left;D.dy=D.y-r.top;D.g=D.el.cloneNode(true);D.g.classList.add('fa');D.g.style.width=r.width+'px';document.body.append(D.g);D.el.classList.add('va');navigator.vibrate?.(15);seguir();D.iv=setInterval(orilla,16)}
function seguir(){D.g.style.left=D.x-D.dx+'px';D.g.style.top=D.y-D.dy+'px';const c=document.elementFromPoint(D.x,D.y)?.closest('.cel[data-col],.cel[data-sprint]');if(c!==D.c){D.c?.classList.remove('on');c?.classList.add('on');D.c=c}
  if(c){const o=$$('.t',c).filter(t=>t!==D.el).find(t=>{const r=t.getBoundingClientRect();return D.y<r.top+r.height/2});c.insertBefore(D.el,o||$('.add',c))}}
function orilla(){const s=$('#scr');if(!s||!D?.on)return;const r=s.getBoundingClientRect(),b=48;let dx=0,dy=0;if(D.x>r.right-b)dx=10;else if(D.x<r.left+b)dx=-10;if(D.y>r.bottom-b)dy=10;else if(D.y<r.top+b)dy=-10;if(dx||dy){s.scrollBy(dx,dy);seguir()}}
function limpiar(){if(!D)return;clearTimeout(D.tm);clearInterval(D.iv);D.g?.remove();D=null}
document.addEventListener('pointermove',x=>{if(!D||x.pointerId!==D.pid)return;const m=Math.hypot(x.clientX-D.x,x.clientY-D.y);if(!D.on){if(x.pointerType==='mouse'){if(m>5)levantar();else return}else{if(m>8)limpiar();return}}D.x=x.clientX;D.y=x.clientY;seguir()});
document.addEventListener('touchmove',x=>{if(D?.on)x.preventDefault()},{passive:false});
document.addEventListener('contextmenu',x=>{if(D)x.preventDefault()});
document.addEventListener('pointercancel',()=>{const s=D?.on;limpiar();if(s)pintar()});
document.addEventListener('pointerup',x=>{if(!D||x.pointerId!==D.pid)return;if(!D.on)return limpiar();trag=true;setTimeout(()=>trag=false,60);const z=D.c,c=de('tarjetas',D.id),l=z?$$('.t',z).map(t=>t.dataset.t):[],i=l.indexOf(c.id);limpiar();if(!z||i<0)return pintar();
  const p=de('tarjetas',l[i-1])?.pos,n=de('tarjetas',l[i+1])?.pos,t=tb();
  hacer(()=>{c.pos=p==null?(n==null?c.pos:n-1):n==null?p+1:(p+n)/2;if(z.dataset.col){mover(c,z.dataset.col);const f=filas(t).find(f=>f.id===z.dataset.fila);if(f&&!f.es(c)){f.pone(c);ev(t.id,`pasó «${c.titulo}» a ${f.nombre}`,c.id)}}else aSprint(c,z.dataset.sprint)},'Tarjeta movida')});
const obs=new ResizeObserver(dibBD);obs.observe($('#app'));
{const inv=/^#unirse=([a-f0-9]{32})$/.exec(location.hash);if(inv){poner('tempo-inv',inv[1]);history.replaceState(null,'',location.pathname)}}
const mail=/access_token=|error_code=/.test(location.hash)?new URLSearchParams(location.hash.slice(1)):null;if(mail)history.replaceState(null,'',location.pathname);
(async()=>{let m='';if(mail?.get('access_token')){try{await Nube.deCorreo(mail);if(mail.get('type')==='recovery')nuevaClave='correo'}catch{m='No pude abrir el enlace. Pedí otro.'}}else if(mail){m='El enlace venció o ya se usó. Pedí otro.';olvido=!Nube.sesion}
  cargar();pintar();if(m)avisar(m);if(nube)llegar()})();
setInterval(()=>{if(S&&nube&&!document.hidden)sincro();if(pendiente)repintar()},window.TEMPO_CADA||10000);
document.addEventListener('visibilitychange',()=>{if(document.hidden)frenar();else{sincro();oir()}});addEventListener('online',()=>sincro());addEventListener('hashchange',()=>{if(/^#unirse=/.test(location.hash))location.reload()})}
