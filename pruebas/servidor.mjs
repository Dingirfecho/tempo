// Sirve la web e imita las pocas rutas de Supabase que usa Tempo, contra un Postgres propio (base.sql + tempo.sql).
import http from 'http';import fs from 'fs';import path from 'path';import {createRequire} from 'module';
const pg=createRequire((process.env.PG_DIR||process.cwd())+'/')('pg');
const db=new pg.Pool({host:'127.0.0.1',port:+(process.env.PGPORT||5544),user:'postgres',max:8});
const raiz=path.resolve(import.meta.dirname,'../apps/web'),ses=new Map(),T={js:'text/javascript',css:'text/css',html:'text/html',woff2:'font/woff2'};let corte=false,correo='';const bl=new Map();
http.createServer(async(q,r)=>{const u=new URL(q.url,'http://x'),B=q.method==='GET'?null:await new Promise(k=>{const l=[];q.on('data',d=>l.push(d));q.on('end',()=>k(Buffer.concat(l)))}),fin=(c,d)=>{r.writeHead(c,{'Content-Type':'application/json'});r.end(d===undefined?'':JSON.stringify(d))};
  const quien=async()=>(await db.query('select id,email from auth.users where id=$1',[ses.get((q.headers.authorization||'').replace('Bearer ',''))])).rows[0];
  if(q.method==='GET'&&u.pathname==='/auth/v1/user'){const x=await quien();return x?fin(200,x):fin(401,{msg:'x'})}
  if(q.method==='GET'&&u.pathname==='/correo')return fin(200,correo);
  if(q.method==='GET'){if(u.pathname==='/corte'){corte=u.searchParams.has('si');return fin(200,corte)}const o=bl.get(u.pathname.split('/sign/tempo/')[1]);if(o){r.writeHead(200,{'Content-Type':o.t,'Content-Length':o.b.length});return r.end(o.b)}const f=path.join(raiz,u.pathname==='/'?'index.html':u.pathname);if(!f.startsWith(raiz)||!fs.existsSync(f))return fin(404);let b=fs.readFileSync(f);if(f.endsWith('index.html'))b=String(b).replace('<script src="nube.js','<script>TEMPO_URL=location.origin;TEMPO_CADA=700</script><script src="nube.js');r.writeHead(200,{'Content-Type':T[f.split('.').pop()]||'text/plain'});return r.end(b)}
  if(corte)return fin(503,{message:'corte'});
  if(u.pathname.startsWith('/storage/')){const c=await db.connect();try{await c.query('begin');await c.query('set local role authenticated');await c.query("select set_config('request.uid',$1,true)",[ses.get((q.headers.authorization||'').replace('Bearer ',''))||'']);let d;
    if(q.method==='DELETE'){const l=JSON.parse(B).prefixes;d=(await c.query("delete from storage.objects where bucket_id='tempo' and name=any($1) returning name",[l])).rows;d.forEach(x=>bl.delete(x.name))}
    else if(u.pathname.endsWith('/sign/tempo')){d=[];for(const n of JSON.parse(B).paths){const v=(await c.query('select 1 from storage.objects where name=$1',[n])).rowCount;d.push({path:n,signedURL:v?'/object/sign/tempo/'+n+'?token=x':null,error:v?null:'x'})}}
    else if(u.pathname.includes('/sign/')){const n=u.pathname.split('/sign/tempo/')[1];if(!(await c.query("select 1 from storage.objects where name=$1",[n])).rowCount)throw Object.assign(new Error('Object not found'),{code:'404'});d={signedURL:'/object/sign/tempo/'+n+'?token=x'}}
    else{const n=u.pathname.split('/object/tempo/')[1];await c.query("insert into storage.objects values('tempo',$1)",[n]);bl.set(n,{b:B,t:q.headers['content-type']});d={Key:n}}
    await c.query('commit');return fin(200,d)}catch(e){await c.query('rollback');return fin(400,{message:e.message})}finally{c.release()}}
  let b=JSON.parse(String(B)||'{}');
  const da=u=>{const t=Math.random().toString(36);ses.set(t,u.id);return{access_token:t,refresh_token:'r'+t,expires_in:3600,user:u}};
  try{
    if(u.pathname==='/auth/v1/signup'){const x=await db.query('insert into auth.users(email,clave) values($1,$2) on conflict do nothing returning id,email',[b.email,b.password]);return x.rowCount?fin(200,da(x.rows[0])):fin(422,{error_code:'user_already_exists',msg:'x'})}
    if(u.pathname==='/auth/v1/token'){const x=await db.query('select id,email from auth.users where email=$1 and clave=$2',[b.email,b.password]);return x.rowCount?fin(200,da(x.rows[0])):fin(400,{error_code:'invalid_credentials',msg:'x'})}
    if(u.pathname==='/auth/v1/recover'){const x=(await db.query('select id,email from auth.users where email=$1',[b.email])).rows[0];if(x){const s=da(x);correo=`${u.searchParams.get('redirect_to')}#access_token=${s.access_token}&expires_in=3600&refresh_token=${s.refresh_token}&token_type=bearer&type=recovery`}return fin(200,{})}
    if(u.pathname==='/auth/v1/user'){const x=await quien();if(!x)return fin(401,{});await db.query('update auth.users set clave=$1 where id=$2',[b.password,x.id]);return fin(200,x)}
    if(u.pathname==='/auth/v1/logout')return fin(204);
    if(u.pathname==='/ia'){global.ia=b;return fin(200,global.pedidoIA||null)}
    if(u.pathname==='/functions/v1/tempo-voz'){const c=await db.connect();try{await c.query('begin');await c.query('set local role authenticated');await c.query("select set_config('request.uid',$1,true)",[ses.get((q.headers.authorization||'').replace('Bearer ',''))||'']);await c.query('select public.tempo_voz_turno()');await c.query('commit')}catch(e){await c.query('rollback');return fin(403,{message:e.message})}finally{c.release()}global.pedidoIA=b;return global.ia?.error?fin(global.ia.error,{message:'voz_no_pude'}):fin(200,global.ia)}
    if(u.pathname==='/dueno'){await db.query('insert into public.tempo_voz_dueno select id from auth.users where email=$1',[b.email]);return fin(200)}
    const f=/^\/rest\/v1\/rpc\/(tempo_[a-z_]+)$/.exec(u.pathname)?.[1];if(!f)return fin(404,{});
    const uid=ses.get((q.headers.authorization||'').replace('Bearer ','')),c=await db.connect(),k=Object.keys(b);
    try{await c.query('begin');await c.query(`set local role ${uid?'authenticated':'anon'}`);await c.query("select set_config('request.uid',$1,true)",[uid||'']);
      const x=await c.query(`select public.${f}(${k.map((n,i)=>`${n.replace(/\W/g,'')}=>$${i+1}`).join(',')}) as v`,k.map(n=>b[n]&&typeof b[n]==='object'?JSON.stringify(b[n]):b[n]));await c.query('commit');fin(200,typeof x.rows[0].v==='string'&&/^\d+$/.test(x.rows[0].v)?+x.rows[0].v:x.rows[0].v)
    }catch(e){await c.query('rollback');fin(e.code==='42501'?403:400,{code:e.code,message:e.message})}finally{c.release()}
  }catch(e){fin(500,{message:e.message})}
}).listen(8124,()=>console.log('listo'));
