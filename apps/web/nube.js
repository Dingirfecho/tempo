'use strict';
// Sesión y llamadas a Supabase. La clave es la pública: los datos los protegen las funciones de supabase/tempo.sql.
const Nube=(()=>{
  const URL_BASE=window.TEMPO_URL||'https://ybjquedtwkalgtrhovml.supabase.co',CLAVE='sb_publishable_UJtiMmqutYpKaQ0w-MyezQ_RPg1yKlZ',K='tempo-sesion';
  let ses=null;try{ses=JSON.parse(localStorage.getItem(K))}catch{}
  const guardar=()=>{try{ses?localStorage.setItem(K,JSON.stringify(ses)):localStorage.removeItem(K)}catch{}};
  async function pedir(ruta,cuerpo,tk){let r;
    try{r=await fetch(URL_BASE+ruta,{method:'POST',body:JSON.stringify(cuerpo||{}),signal:AbortSignal.timeout(20000),headers:{apikey:CLAVE,'Content-Type':'application/json',...(tk&&{Authorization:'Bearer '+tk})}})}catch{throw Object.assign(new Error('red'),{red:true})}
    const d=await r.json().catch(()=>null);
    if(!r.ok)throw Object.assign(new Error(d?.message||d?.msg||String(r.status)),{red:r.status>=500||r.status===429,estado:r.status,codigo:d?.error_code||d?.code});
    return d}
  const abrir=d=>{ses={a:d.access_token,r:d.refresh_token,v:Date.now()+(d.expires_in||3600)*1000,id:d.user.id,email:d.user.email};guardar()};
  let ren=null;
  async function token(){if(!ses)throw Object.assign(new Error('sin_sesion'),{estado:401});
    if(ses.v-Date.now()<60000){ren??=pedir('/auth/v1/token?grant_type=refresh_token',{refresh_token:ses.r}).then(abrir,e=>{if(!e.red){ses=null;guardar()}throw e}).finally(()=>ren=null);await ren}
    return ses.a}
  return{get sesion(){return ses},
    async crear(email,password){const d=await pedir('/auth/v1/signup',{email,password,data:{app:'tempo'}});if(!d.access_token)throw new Error('confirmar');abrir(d)},
    async entrar(email,password){abrir(await pedir('/auth/v1/token?grant_type=password',{email,password}))},
    async salir(){const t=await token().catch(()=>null);ses=null;guardar();if(t)await pedir('/auth/v1/logout?scope=local',{},t).catch(()=>{})},
    olvidar(){ses=null;guardar()},
    rpc:async(f,a)=>pedir('/rest/v1/rpc/tempo_'+f,a,await token())}
})();
