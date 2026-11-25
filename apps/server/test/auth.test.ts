import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {createHash} from 'node:crypto';
import {GameAuth} from '../src/auth.js';
import {GameStore} from '../src/store.js';

test('authorization state is single-use, PKCE is sent, upstream revocation denies existing game JWT',async()=>{
 const store=new GameStore(':memory:');let active=true;let challenge='';
 const server=createServer(async(req,res)=>{
  res.setHeader('Content-Type','application/json');
  if(req.url==='/api/oauth/token'){
   let text='';for await(const chunk of req)text+=chunk;const b=Object.fromEntries(new URLSearchParams(text));
   assert.equal(createHash('sha256').update(b.code_verifier).digest('base64url'),challenge);
   assert.equal(b.redirect_uri,'http://localhost:3180/auth/callback');
   res.end(JSON.stringify({access_token:'upstream-secret',expires_in:900,token_type:'Bearer',scope:'profile'}));return;
  }
  if(req.url==='/api/oauth/userinfo' && active && req.headers.authorization==='Bearer upstream-secret'){res.end(JSON.stringify({sub:'website-user',name:'甲',picture:''}));return;}
  res.statusCode=401;res.end('{}');
 });
 await new Promise<void>(resolve=>server.listen(0,'127.0.0.1',resolve));
 try{
  const addr=server.address() as {port:number},auth=new GameAuth(store,{site:`http://127.0.0.1:${addr.port}`,clientId:'game',callback:'http://localhost:3180/auth/callback',secret:'a sufficiently long isolated testing secret'});
  const start=auth.start();challenge=new URL(start.url).searchParams.get('code_challenge')!;
  await assert.rejects(()=>auth.exchange('code','bad-state',`http://127.0.0.1:${addr.port}/api/oauth`));
  const result=await auth.exchange('code',start.state,start.issuer);
  const who=await auth.authenticate(result.accessToken);assert.equal(who.uid,1);
  assert.ok(!JSON.stringify(store.db.prepare('SELECT * FROM sessions').all()).includes('upstream-secret'));
  await assert.rejects(()=>auth.exchange('code',start.state,start.issuer));
  await assert.rejects(()=>auth.authenticate(result.accessToken+'x'));
  active=false;await assert.rejects(()=>auth.authenticate(result.accessToken));
 }finally{server.closeAllConnections();await new Promise<void>(resolve=>server.close(()=>resolve()));store.close();}
});
