'use strict';
// Sesión y llamadas a Supabase. La clave es la pública: los datos los protegen las funciones de supabase/tempo.sql.
const Nube=(()=>{
  const URL_BASE=window.TEMPO_URL||'https://ybjquedtwkalgtrhovml.supabase.co',CLAVE='sb_publishable_UJtiMmqutYpKaQ0w-MyezQ_RPg1yKlZ',K='tempo-sesion';
  let ses=null;try{ses=JSON.parse(localStorage.getItem(K))}catch{}
  const guardar=()=>{try{ses?localStorage.setItem(K,JSON.stringify(ses)):localStorage.removeItem(K)}catch{}};
  async function pedir(ruta,cuerpo,tk,metodo='POST',ms=20000){let r;
    try{r=await fetch(URL_BASE+ruta,{method:metodo,...(metodo!=='GET'&&{body:JSON.stringify(cuerpo||{})}),signal:AbortSignal.timeout(ms),headers:{apikey:CLAVE,'Content-Type':'application/json',...(tk&&{Authorization:'Bearer '+tk})}})}catch{throw Object.assign(new Error('red'),{red:true})}
    const d=await r.json().catch(()=>null);
    if(!r.ok)throw Object.assign(new Error(d?.message||d?.msg||String(r.status)),{red:r.status>=500||r.status===429,estado:r.status,codigo:d?.error_code||d?.code});
    return d}
  const abrir=d=>{ses={a:d.access_token,r:d.refresh_token,v:Date.now()+(d.expires_in||3600)*1000,id:d.user.id,email:d.user.email};guardar()};
  let ren=null;
  async function token(){if(!ses)throw Object.assign(new Error('sin_sesion'),{estado:401});
    if(ses.v-Date.now()<60000){ren??=pedir('/auth/v1/token?grant_type=refresh_token',{refresh_token:ses.r}).then(abrir,e=>{if(!e.red){ses=null;guardar()}throw e}).finally(()=>ren=null);await ren}
    return ses.a}
  async function arch(ruta,op){const t=await token();let r;try{r=await fetch(URL_BASE+'/storage/v1/object'+ruta,{...op,signal:AbortSignal.timeout(300000),headers:{apikey:CLAVE,Authorization:'Bearer '+t,...op.headers}})}catch{throw Object.assign(new Error('red'),{red:true})}
    const d=await r.json().catch(()=>null);if(!r.ok)throw Object.assign(new Error(d?.message||String(r.status)),{red:r.status>=500||r.status===429,estado:r.status});return d}
  const js={'Content-Type':'application/json'};
  return{get sesion(){return ses},
    async crear(email,password){const d=await pedir('/auth/v1/signup',{email,password,data:{app:'tempo'}});if(!d.access_token)throw new Error('confirmar');abrir(d)},
    async entrar(email,password){abrir(await pedir('/auth/v1/token?grant_type=password',{email,password}))},
    async salir(){const t=await token().catch(()=>null);ses=null;guardar();if(t)await pedir('/auth/v1/logout?scope=local',{},t).catch(()=>{})},
    recuperar:(email,volver)=>pedir('/auth/v1/recover?redirect_to='+encodeURIComponent(volver),{email}),
    async clave(password){await pedir('/auth/v1/user',{password},await token(),'PUT')},
    async deCorreo(q){const a=q.get('access_token'),user=await pedir('/auth/v1/user',null,a,'GET');abrir({access_token:a,refresh_token:q.get('refresh_token'),expires_in:+q.get('expires_in'),user})},
    enlaces:async l=>(await arch('/sign/tempo',{method:'POST',body:JSON.stringify({expiresIn:3600,paths:l}),headers:js})).map(x=>[x.path,x.signedURL&&URL_BASE+'/storage/v1'+x.signedURL]),
    olvidar(){ses=null;guardar()},
    subir:(ruta,b)=>arch('/tempo/'+ruta,{method:'POST',body:b,headers:{'Content-Type':b.type||'application/octet-stream'}}),
    sacar:l=>arch('/tempo',{method:'DELETE',body:JSON.stringify({prefixes:l}),headers:js}),
    enlace:async ruta=>URL_BASE+'/storage/v1'+(await arch('/sign/tempo/'+ruta,{method:'POST',body:'{"expiresIn":3600}',headers:js})).signedURL,
    voz:async d=>pedir('/functions/v1/tempo-voz',d,await token(),'POST',40000),
    rpc:async(f,a)=>pedir('/rest/v1/rpc/tempo_'+f,a,await token())}
})();
