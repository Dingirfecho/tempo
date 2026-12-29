'use strict';
// Entiende pedidos en castellano ("mové la propuesta a en curso"). No toca nada: devuelve qué hay que hacer.
const Voz=(()=>{
  const plano=s=>String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/%/g,' por ciento ').replace(/[^a-z0-9ñ ]+/g,' ').replace(/\s+/g,' ').trim();
  const VACIAS=new Set('el la los las lo un una unos unas de del y e o a al en con para por que mi tu su se tarjeta tarea llamada titulada dice'.split(' '));
  const NUM={cero:0,uno:1,una:1,dos:2,tres:3,cuatro:4,cinco:5,seis:6,siete:7,ocho:8,nueve:9,diez:10,once:11,doce:12,trece:13,catorce:14,quince:15,dieciseis:16,diecisiete:17,dieciocho:18,diecinueve:19,veinte:20,veintiuno:21,veintidos:22,veintitres:23,veinticuatro:24,veinticinco:25,veintiseis:26,veintisiete:27,veintiocho:28,veintinueve:29,treinta:30,cuarenta:40,cincuenta:50,sesenta:60,setenta:70,ochenta:80,noventa:90,cien:100,ciento:100};
  const cifras=n=>n.replace(/\b(treinta|cuarenta|cincuenta|sesenta|setenta|ochenta|noventa) y (uno|dos|tres|cuatro|cinco|seis|siete|ocho|nueve)\b/g,(_,a,b)=>NUM[a]+NUM[b]).replace(/\b(cero|uno|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|once|doce|trece|catorce|quince|dieci\w+|veint\w+|treinta|cuarenta|cincuenta|sesenta|setenta|ochenta|noventa|cien)\b/g,x=>NUM[x]??x);
  function dist(a,b){if(Math.abs(a.length-b.length)>2)return 9;let p=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){const q=[i];for(let j=1;j<=b.length;j++)q[j]=Math.min(p[j]+1,q[j-1]+1,p[j-1]+(a[i-1]!==b[j-1]));p=q}return p[b.length]}
  const igual=(a,b)=>a===b?1:a.length>3&&b.length>3?(a.startsWith(b)||b.startsWith(a))&&Math.abs(a.length-b.length)<4?.8:dist(a,b)<=(Math.min(a.length,b.length)>7?2:1)?.8:0:0;
  const fichas=(s,todo)=>{const l=cifras(plano(s)).split(' ').filter(Boolean),u=l.filter(x=>!VACIAS.has(x));return u.length&&!todo?u:l};
  function parecido(dicho,nombre){const a=fichas(dicho),b=fichas(nombre);if(!a.length||!b.length)return 0;const m=(x,y)=>x.reduce((s,i)=>s+Math.max(0,...y.map(j=>igual(i,j))),0)/x.length;const p=m(a,b),r=m(b,a);return p<.6?0:p*.65+r*.35}
  function buscar(dicho,lista){const l=lista.map(o=>({o,v:parecido(dicho,o.nombre)})).filter(x=>x.v>=.5).sort((a,b)=>b.v-a.v);return{l:l.filter(x=>x.v>=l[0].v-.06).slice(0,4).map(x=>x.o),v:l[0]?.v||0}}
  const ESTA=/^(la |el )?(tarjeta |tarea )?(esta|esa|la misma|ella|abierta|actual)?( tarjeta| tarea)?$/;
  function cual(dicho,c){const d=plano(dicho);if((ESTA.test(d)||!d)&&c.actual)return{l:[c.actual],v:1};return buscar(d.replace(/^(la |el )?(tarjeta|tarea) (de |que dice |llamada )?/,''),c.tarjetas)}
  // Prueba todos los cortes "X a Y" y se queda con el que mejor calza de los dos lados.
  function partir(n,re,lugares,c){let m,mejor=null;const g=new RegExp(re,'g');while((m=g.exec(n))){const x=n.slice(0,m.index),y=n.slice(m.index+m[0].length);g.lastIndex=m.index+1;const D=lugares(y);if(!D)continue;const t=cual(x,c),v=t.v+D.v;if(!mejor||v>mejor.v)mejor={v,t,d:D.o,x}}return mejor}
  const lugar=c=>y=>{const d=y.replace(/^(la |el )?(columna|estado|lista|carril) (de )?/,'');if(/^(el |al )?(backlog|pendientes del backlog)$/.test(d))return{o:{tipo:'sprint',cual:'backlog'},v:1.1};if(/^(el |al )?(proximo|siguiente) sprint$/.test(d))return{o:{tipo:'sprint',cual:'proximo'},v:1.1};if(/^(el |al |este )?sprint( actual| activo)?$/.test(d))return{o:{tipo:'sprint',cual:'activo'},v:1.1};
    const b=[['columna',c.columnas],['sprint',c.sprints],['carril',c.carriles]].map(([tipo,l],i)=>({tipo,...buscar(d,l),i})).filter(x=>x.l.length).sort((p,q)=>q.v-p.v||p.i-q.i)[0];return b&&b.v>=.6?{o:{tipo:b.tipo,nombre:b.l[0].nombre},v:b.v}:null};
  const tar=(t,x,r)=>t.l.length===1?{...r,tarjeta:t.l[0].id}:t.l.length?{...r,opciones:t.l.map(o=>o.id)}:{falta:'tarjeta',dicho:x};
  const PONER='(?:pongas|poneme|pone|poner|pon|ponele|ponle|lleva|llevar|subi|subir|sube|baja|bajar|marca|marcar|deja|dejar|actualiza|actualizar)',MOVER='(?:move|mover|moveme|muevas|mueva|pases|pasame|lleves|llevame|mandes|mueve|movela|muevela|pasa|pasar|pasala|lleva|llevar|manda|mandar|pone|poner|pon|arrastra)';
  // Quita tildes sin mover posiciones, para recortar el título tal como se dijo.
  const chato=s=>[...s].map(x=>x.normalize('NFD')[0].toLowerCase()).join('');
  const COSA='(?:tarjeta|tarea|pedido|ticket|pendiente|ficha)s?',CUANTAS='(?:una|un|otra|otro|unas|unos|otras|otros|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|\\d{1,2})';
  const CREAR=new RegExp(`^(?:(?:esto|quiero|quisiera|queria|necesito|necesitamos|podes|podrias|puedes|me|nos|ahora|bueno|entonces|tambien|despues|y|por favor|che|tempo|hola|ok|dale|a ver|a|que|vamos|hay)[ ,]+)*(?:(?!cree )(?:cre|gener|agreg|arm|anot|sum|carg|registr)[a-z]*|hace[a-z]*|haga[a-z]*|nuevas?|necesito|quiero)(?: me| nos)?((?: (?:${CUANTAS}|nuevas?|las|estas|siguientes))*) ${COSA}\\b(?:[ ,]+(?:digo |o sea )?${CUANTAS} ${COSA}\\b)*(?: nuevas?)?`),PONGO=new RegExp(`^(?:pone|poner|poneme|pon|mete|meter|meteme)(?: me)?( ${CUANTAS})(?: nuevas?)? ${COSA}\\b`);
  const ORDEN='(?:primer[ao]?|segund[ao]|tercer[ao]?|cuart[ao]|quint[ao]|sext[ao]|ultim[ao]|otr[ao])';
  const RELLENO=/^(?:[\s,.:;«»"]+|(?:que (?:sea|diga|dice|se llame|es|va a ser)|sea|seria|es|en|para|de|sobre|llamad[ao]s?|titulad[ao]s?|que se llame[n]?|con (?:el )?titulo)(?=[\s,:]))/;
  function una(txt,c){let t=txt,m;while(m=RELLENO.exec(chato(t)))t=t.slice(m[0].length);t=t.replace(/[\s,.;:»"]+$/,'');let destino=null;const pal=t.split(/\s+/);
    for(let i=pal.length-2;i>0;i--)if(/^(en|a|al)$/i.test(pal[i])){const l=lugar(c)(plano(pal.slice(i+1).join(' ')));if(l&&l.v>=.8){destino=l.o;t=pal.slice(0,i).join(' ');break}}
    return t?{titulo:t[0].toUpperCase()+t.slice(1),destino}:null}
  function crear(crudo,c){const q=chato(crudo);let m=/^(?:anotame|anota|recordame|recordarme|acordate de|agendame)\s+(?!una? |dos |tres )/.exec(q);
    if(m){const u=una(crudo.slice(m[0].length).replace(/^que\s+/i,''),c);return u&&{que:'crear',l:[u]}}
    m=CREAR.exec(q)||PONGO.exec(q);if(!m)return null;
    const cab=m[0],resto=crudo.slice(cab.length),nn=[...cifras(cab).matchAll(/\b\d{1,2}\b/g)].map(x=>+x[0]).filter(x=>x>1).at(-1)||0,muchas=nn>1||/(tarjetas|tareas|pedidos|tickets|pendientes|fichas)\b/.test(cab);
    const g=new RegExp(`(?:^|[\\s,.;:]+)(?:(?:y|e|despues|luego|tambien|ademas)[\\s,]+)*(?:(?:la|el|una|un) )?(?:${ORDEN}(?: ${COSA})?(?=[\\s,:]+(?:que|en|para|de|es|sea|seria|con|llamad|titulad|[a-z]+[aei]r(?:me|nos|le|les|lo|la)?\\b)|[,:])|una?(?: ${COSA})?(?=[ ,]+(?:que (?:sea|diga|se llame|es)|para|de|llamad|titulad|es)\\b))`,'g');
    const r=chato(resto),cortes=[...r.matchAll(g)].filter(x=>x[0].trim());
    if(!muchas&&!cortes.length){const u=una(resto,c);return u?{que:'crear',l:[u]}:{falta:'seguir'}}
    let p;if(cortes.length){p=[resto.slice(0,cortes[0].index),...cortes.map((x,i)=>resto.slice(x.index+x[0].length,cortes[i+1]?.index))]}
    else{p=resto.split(/\s*[,;.]\s*(?:y\s+)?/);if(p.filter(x=>x.trim()).length<(nn||2))p=resto.split(/\s*[,;.]\s*(?:y\s+)?|\s+y\s+/i)}
    const l=p.map(x=>una(x,c)).filter(Boolean);if(!l.length||nn&&l.length<nn)return{falta:'seguir'};if(nn&&l.length>nn&&!cortes.length)return{falta:'partir'};return{que:'crear',l}}
  function entender(texto,c){const d=chato(texto.trim()),m=/^(?:(?:quiero|quisiera|queria|necesito|podes|podrias|puedes|me|nos|ahora|bueno|entonces|tambien|despues|esto|y)(?: que)?[ ,]+)+/.exec(d);
    const a=interpretar(texto,c);if(a&&!a.falta||!m)return a;const b=interpretar(texto.trim().slice(m[0].length),c);return b&&b.que!=='hecha'?b:a}
  function interpretar(texto,c){
    const crudo=String(texto).trim(),n=cifras(plano(crudo)).replace(/^(che|hola|ok|okey|bueno|dale|a ver|tempo|eh|por favor)\s+/g,'').replace(/^(che|tempo|por favor)\s+/,'').replace(/\s+por favor$/,'').replace(/^(move|mover|pasa|pone|pon|lleva|manda|abri|archiva|marca|asigna|deja|subi|baja)(?:l[ao]|r[l][ao])\b/,'$1 esta');let m;
    if(!n)return null;
    if(c.eligiendo){const k=/^(?:la |el )?(?:numero |opcion )?(primera|primero|1|segunda|segundo|2|tercera|tercero|3|cuarta|cuarto|4|ultima)$/.exec(n);if(k){const i={primera:0,primero:0,1:0,segunda:1,segundo:1,2:1,tercera:2,tercero:2,3:2,cuarta:3,cuarto:3,4:3,ultima:c.eligiendo-1}[k[1]];return i<c.eligiendo?{que:'elegir',i}:null}if(/^(ninguna|cancela|cancelar|no|nada)$/.test(n))return{que:'elegir',i:-1}}
    if(/^(deshace|deshacer|deshacelo|desha|volve atras|volver atras|cancela eso|eso no)( eso| lo ultimo| el ultimo cambio)?$/.test(n))return{que:'deshacer'};
    if(/^(deja|para|basta|dejar|parar) de escuchar(me)?$|^(apaga|apagar|cerra|cerrar) (la voz|el microfono|el micro)$|^(callate|listo gracias)$/.test(n))return{que:'apagar'};
    if(/^(ayuda|que puedo decir|que puedo pedirte|que podes hacer|que sabes hacer)$/.test(n))return{que:'ayuda'};
    if(/^(que tengo( para hacer| pendiente)?( hoy)?|leeme (mis tarjetas|lo mio)|cuales son mis tarjetas)$/.test(n))return{que:'mias'};
    if(m=/^(?:abri|abrir|abre|anda|ir|ve|mostra|mostrame|mostrar|muestra|vamos|volve) (?:a |al |el |la |las |los )*(tablero|backlog|sprints|metricas|actividad|archivo|ajustes|mi trabajo)$/.exec(n))return{que:'vista',v:{sprints:'plan',backlog:'plan','mi trabajo':'mio'}[m[1]]||m[1]};
    if(m=/^(?:abri|abrir|abre|anda|ir|mostra|mostrame|muestra) (?:a |al |el )*tablero (?:de )?(.+)$/.exec(n)){const b=buscar(m[1],c.tableros);if(b.l.length)return{que:'tablero',id:b.l[0].id}}
    if(/^(cerra|cerrar|cierra)( la| esta)?( tarjeta| ventana)?$/.test(n))return{que:'cerrar'};
    const nueva=crear(crudo,c);if(nueva)return nueva;
    if((m=/^(?:comenta|comentar|comentale|agrega un comentario|deja un comentario|escribi)(?: en| a)? (.+?) (?:que|diciendo que|diciendo|que diga) (.+)$/.exec(n))){const q=crudo.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').lastIndexOf(m[2].split(' ')[0]),w=crudo.trim().split(/\s+/),k=m[2].split(' ').length,t=q>=0&&k<=w.length?w.slice(-k).join(' '):m[2];return tar(cual(m[1],c),m[1],{que:'comentar',texto:t[0].toUpperCase()+t.slice(1)})}
    if(m=/^(?:prioridad (alta|media|baja) (?:a|para|en) (.+))$/.exec(n))return tar(cual(m[2],c),m[2],{que:'prioridad',v:m[1]});
    if(m=new RegExp(`^${PONER} (?:la prioridad de )?(.*?) ?(?:en|con|a|como)? prioridad (alta|media|baja)$`).exec(n))return tar(cual(m[1],c),m[1],{que:'prioridad',v:m[2]});
    if(m=new RegExp(`^${PONER} (?:prioridad )(alta|media|baja) (?:a|en) (.+)$`).exec(n))return tar(cual(m[2],c),m[2],{que:'prioridad',v:m[1]});
    if((m=new RegExp(`^(?:${PONER} |)(?:el )?(?:avance (?:de |a |en )?)?(.*?) ?(?:al|a|en|con|un)? ?(\\d{1,3})(?: por ciento)(?: de avance)?$`).exec(n))||(m=new RegExp(`^(?:${PONER} )?(?:el )?avance (?:de |a |en )?(.*?) ?(?:al|a|en)? (\\d{1,3})$`).exec(n))){if(+m[2]<=100)return tar(cual(m[1].replace(/ (al|a|en|con)$/,''),c),m[1],{que:'avance',v:+m[2]})}
    if(m=new RegExp(`^(?:${PONER} |dale )(.*?) ?(?:en|con|a)? (\\d{1,2}) puntos?$`).exec(n))return tar(cual(m[1],c),m[1],{que:'puntos',v:+m[2]});
    const LISTA='(?:hecha|hecho|terminada|terminado|lista|listo|completa|completada|finalizada)';
    if((m=new RegExp(`^(?:marca|marcar|da|dar|pone|poner|deja)(?: por)? (.*?) ?(?:como|por)? ?${LISTA}$`).exec(n))||(m=new RegExp(`^(?:termine|terminamos|termina|terminar|completa|completar|finaliza|finalizar)(?: con)? (.+)$`).exec(n))||(m=new RegExp(`^(.+?) (?:ya )?(?:esta|quedo) ${LISTA}$`).exec(n)))return tar(cual(m[1],c),m[1],{que:'hecha'});
    const pers=y=>{if(/^(mi|mi mismo|yo)$/.test(y))return{o:{id:c.yo},v:1.1};const b=buscar(y,c.personas);return b.l.length?{o:b.l[0],v:b.v}:null};
    if(m=/^(?:asigna|asignar|asignale|asignalo|asigname|dale|da|pasale)\s+(.+)$/.exec(n)){if(/^asigname/.test(n))return tar(cual(m[1],c),m[1],{que:'asignar',p:c.yo});
      const a=/^a (\S+(?: \S+)?) (.+)$/.exec(m[1]);if(a){for(const q of[a[1].split(' ')[0],a[1]]){const p=pers(q),resto=m[1].slice(2+q.length).trim();if(p&&resto){const t=cual(resto,c);if(t.l.length)return tar(t,resto,{que:'asignar',p:p.o.id})}}}
      const r=partir(m[1],' (?:a|para) ',pers,c);if(r)return tar(r.t,r.x,{que:'asignar',p:r.d.id})}
    if(m=/^(?:saca|sacar|quita|quitar) a (.+?) de (.+)$/.exec(n)){const p=pers(m[1]);if(p)return tar(cual(m[2],c),m[2],{que:'desasignar',p:p.o.id})}
    if(m=/^(?:archiva|archivar|archivame)\s*(.*)$/.exec(n))return tar(cual(m[1],c),m[1],{que:'archivar'});
    if(m=new RegExp(`^${MOVER} (.+)$`).exec(n)){const r=partir(' '+m[1],' (?:a|al|en|para|hasta|hacia) ',lugar(c),c);if(r)return tar(r.t,r.x,{que:'mover',destino:r.d});return{falta:'destino',dicho:m[1]}}
    if(m=/^(?:busca|buscar|buscame|filtra|filtrar)(?: por)?\s+(.+)$/.exec(n))return{que:'buscar',v:crudo.replace(/[.\s]+$/,'').split(/\s+/).slice(-m[1].split(' ').length).join(' ')};
    if(/^(mostra|mostrame|ver) todo$|^(saca|sacar|limpia|limpiar|borra) (el filtro|los filtros|la busqueda)$/.test(n))return{que:'buscar',v:''};
    if(m=/^(?:abri|abrir|abre|mostra|mostrame|mostrar|muestra|ver)\s*(.*)$/.exec(n))return tar(cual(m[1],c),m[1],{que:'abrir'});
    return null}
  return{entender}
})();
if(typeof module!=='undefined')module.exports=Voz;
