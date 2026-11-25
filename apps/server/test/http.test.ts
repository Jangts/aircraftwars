import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {createApp} from '../src/app.js';
import {GameStore} from '../src/store.js';

test('HTTP OAuth to Bearer API uses website identity, preserves contracts and rejects forged uid',async()=>{
 const upstream=createServer(async(req,res)=>{res.setHeader('Content-Type','application/json');if(req.url==='/api/oauth/token'){let text='';for await(const part of req)text+=part;assert.equal(req.headers['content-type'],'application/x-www-form-urlencoded');const input=new URLSearchParams(text);assert.ok(!input.has('client_secret'));res.end(JSON.stringify({access_token:input.get('code'),expires_in:900,token_type:'Bearer',scope:'profile'}));return;}if(req.url==='/api/oauth/userinfo'){const token=req.headers.authorization?.replace('Bearer ','');res.end(JSON.stringify({sub:token,name:token,picture:''}));return;}res.end('{}');});
 await new Promise<void>(r=>upstream.listen(0,'127.0.0.1',r));const port=(upstream.address() as {port:number}).port,store=new GameStore(':memory:');
 const app=createApp(store,{site:`http://127.0.0.1:${port}`,clientId:'game',callback:'http://localhost:3180/auth/callback',secret:'isolated http test signing secret 1234'}),server=app.listen(0,'127.0.0.1');
 await new Promise<void>(r=>server.once('listening',r));const origin=`http://127.0.0.1:${(server.address() as {port:number}).port}`;
 const post=async(path:string,body:object,token?:string,headers:Record<string,string>={})=>fetch(origin+path,{method:'POST',headers:{'Content-Type':'application/json',...(token?{Authorization:`Bearer ${token}`}:{ }),...headers},body:JSON.stringify(body)});
 async function login(who:string){const p=await(await post('/auth/start',{})).json();const r=await post('/auth/exchange',{code:who,state:p.state,issuer:p.issuer});assert.equal(r.status,200);return (await r.json()).accessToken;}
 try{
  assert.equal((await post('/api/login',{})).status,401);
  const a=await login('A'),b=await login('B');
  const info=await(await post('/api/login',{},a)).json();assert.equal(info.data.nickname,'A');assert.ok(!('capabilities' in info.data));
  const sign=await(await post('/api/sign',{uid:info.data.uid,type:'SignOnly'},b)).json();assert.equal(sign.code,200);
  assert.equal((await(await post('/api/balance',{},a)).json()).data.coinAmount.gold,0);
  assert.equal((await(await post('/api/balance',{},b)).json()).data.coinAmount.gold,10000);
  const aircraft=await(await post('/api/aircraft_info',{},b)).json();assert.equal(aircraft.data[0].attack,5);
  const upgrade=await(await post('/api/upgrade_aircraft',{attribute_type:'attack',aircraft_type:1},b)).json();assert.equal(upgrade.data.attack_level,2);
  const run=await(await post('/api/run/start',{},b)).json();
  const claim={...run.data,checkpoint:1,score:400,gold:500,token:5};
  const settle=await(await post('/api/setaccountinfo',claim,b)).json();assert.equal(settle.code,200);
  assert.equal((await(await post('/api/rank',{},b)).json()).data.tops[0].score,400);
  assert.equal((await post('/api/rank',{type:'friends'},b)).status,400);
  assert.equal((await post('/api/order/create',{},b)).status,404);
  assert.equal((await post('/api/balance',{},b,{Origin:'https://evil.example'})).status,403);
  assert.equal((await post('/api/logout',{},b)).status,200);assert.equal((await post('/api/login',{},b)).status,401);
 }finally{server.closeAllConnections();upstream.closeAllConnections();await Promise.all([new Promise<void>(r=>server.close(()=>r())),new Promise<void>(r=>upstream.close(()=>r()))]);store.close();}
});
