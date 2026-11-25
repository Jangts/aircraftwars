import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Worker} from 'node:worker_threads';
import {mkdirSync,mkdtempSync,rmSync} from 'node:fs';
import {resolve,join} from 'node:path';
import {GameStore} from '../src/store.js';

test('four SQLite writers preserve 4000 atomic balance and ledger updates',async()=>{
 const temporary=resolve('../../.tmp');mkdirSync(temporary,{recursive:true});const dir=mkdtempSync(join(temporary,'sqlite-concurrency-')),path=join(dir,'game.sqlite'),s=new GameStore(path),uid=s.user('concurrent','甲');
 try{
  const modulePath=import.meta.resolve('better-sqlite3');
  const results=await Promise.allSettled(Array.from({length:4},()=>new Promise<void>((resolve,reject)=>{
   const worker=new Worker(`const {workerData}=require('node:worker_threads');const {fileURLToPath}=require('node:url');const Database=require(fileURLToPath(workerData.modulePath));const db=new Database(workerData.path);db.pragma('busy_timeout=5000');const change=db.transaction(()=>{db.prepare('UPDATE accounts SET gold=gold+1 WHERE uid=?').run(workerData.uid);db.prepare('INSERT INTO ledger(uid,kind,currency,amount,created) VALUES(?,?,?,?,?)').run(workerData.uid,'concurrency','gold',1,Date.now());});for(let i=0;i<1000;i++)change();db.close();`,{eval:true,workerData:{path,uid,modulePath}});
   worker.once('error',reject);worker.once('exit',code=>code===0?resolve():reject(new Error('writer exited '+code)));
  })));
  for(const result of results)if(result.status==='rejected')throw result.reason;
  assert.equal(s.balance(uid).gold,4000);assert.equal((s.db.prepare('SELECT SUM(amount) AS n FROM ledger').get() as {n:number}).n,4000);
 }finally{s.close();rmSync(dir,{recursive:true,force:true});}
});
