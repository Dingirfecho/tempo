// Sirve la web e imita las pocas rutas de Supabase que usa Tempo, contra un Postgres propio (base.sql + tempo.sql).
import http from 'http';import fs from 'fs';import path from 'path';import {createRequire} from 'module';
const pg=createRequire((process.env.PG_DIR||process.cwd())+'/')('pg');
const db=new pg.Pool({host:'127.0.0.1',port:+(process.env.PGPORT||5544),user:'postgres',max:8});
const raiz=path.resolve(import.meta.dirname,'../apps/web'),ses=new Map(),T={js:'text/javascript',css:'text/css',html:'text/html',woff2:'font/woff2'};let corte=false;
http.createServer(async(q,r)=>{const u=new URL(q.url,'http://x'),fin=(c,d)=>{r.writeHead(c,{'Content-Type':'application/json'});r.end(d===undefined?'':JSON.stringify(d))};
  if(q.method==='GET'){if(u.pathname==='/corte'){corte=u.searchParams.has('si');return fin(200,corte)}const f=path.join(raiz,u.pathname==='/'?'index.html':u.pathname);if(!f.startsWith(raiz)||!fs.existsSync(f))return fin(404);let b=fs.readFileSync(f);if(f.endsWith('index.html'))b=String(b).replace('<script src="nube.js">','<script>TEMPO_URL=location.origin;TEMPO_CADA=700</script><script src="nube.js">');r.writeHead(200,{'Content-Type':T[f.split('.').pop()]||'text/plain'});return r.end(b)}
  let b='';for await(const x of q)b+=x;b=JSON.parse(b||'{}');if(corte)return fin(503,{message:'corte'});
  const da=u=>{const t=Math.random().toString(36);ses.set(t,u.id);return{access_token:t,refresh_token:'r'+t,expires_in:3600,user:u}};
  try{
    if(u.pathname==='/auth/v1/signup'){const x=await db.query('insert into auth.users(email,clave) values($1,$2) on conflict do nothing returning id,email',[b.email,b.password]);return x.rowCount?fin(200,da(x.rows[0])):fin(422,{error_code:'user_already_exists',msg:'x'})}
    if(u.pathname==='/auth/v1/token'){const x=await db.query('select id,email from auth.users where email=$1 and clave=$2',[b.email,b.password]);return x.rowCount?fin(200,da(x.rows[0])):fin(400,{error_code:'invalid_credentials',msg:'x'})}
    if(u.pathname==='/auth/v1/logout')return fin(204);
    const f=/^\/rest\/v1\/rpc\/(tempo_[a-z_]+)$/.exec(u.pathname)?.[1];if(!f)return fin(404,{});
    const uid=ses.get((q.headers.authorization||'').replace('Bearer ','')),c=await db.connect(),k=Object.keys(b);
    try{await c.query('begin');await c.query(`set local role ${uid?'authenticated':'anon'}`);await c.query("select set_config('request.uid',$1,true)",[uid||'']);
      const x=await c.query(`select public.${f}(${k.map((n,i)=>`${n.replace(/\W/g,'')}=>$${i+1}`).join(',')}) as v`,k.map(n=>b[n]&&typeof b[n]==='object'?JSON.stringify(b[n]):b[n]));await c.query('commit');fin(200,typeof x.rows[0].v==='string'&&/^\d+$/.test(x.rows[0].v)?+x.rows[0].v:x.rows[0].v)
    }catch(e){await c.query('rollback');fin(e.code==='42501'?403:400,{code:e.code,message:e.message})}finally{c.release()}
  }catch(e){fin(500,{message:e.message})}
}).listen(8124,()=>console.log('listo'));
