import {DatabaseSync} from 'node:sqlite'
import {readFileSync} from 'node:fs'
import {strict as assert} from 'node:assert'
import app from './worker/index.js'
import {createHash} from 'node:crypto'
const db=new DatabaseSync(':memory:'),files=new Map()
db.exec(readFileSync('drizzle/0000_people.sql','utf8'))
db.exec(readFileSync('drizzle/0001_activity.sql','utf8'))
const env={KEY_HASHES:JSON.stringify(Array.from({length:15},(_,i)=>createHash('sha256').update(String(i+1)).digest('hex'))),BUCKET:{put:(p,v)=>files.set(p,v),get:p=>({text:()=>files.get(p)})},DB:{prepare:s=>({bind:(...a)=>({first:()=>db.prepare(s).get(...a),all:()=>({results:db.prepare(s).all(...a)}),run:()=>db.prepare(s).run(...a)})}),batch:ops=>{db.exec('BEGIN');try{ops.forEach(x=>x.run());db.exec('COMMIT')}catch(e){db.exec('ROLLBACK');throw e}}}}
let tokens={},count=0
async function call(i,action='read',kind,data,id,fail=false){
let res=await app.fetch(new Request('https://example.org/api',{method:'POST',headers:{authorization:tokens[i]||'', 'content-type':'application/json'},body:JSON.stringify({action,kind,data,id,code:String(i)})}),env),v=await res.json()
assert.equal(res.ok,!fail,[action,kind,v.error].join(' '));count++;return v}
for(let i of [7,3,2,5,15,1,8])tokens[i]=(await call(i,'login')).token
let a=await call(7),d=a.today,find=async(i,k)=>(await call(i)).rows.find(t=>t.kind===k).id
assert(!a.rows.some(t=>t.kind==='Payroll'&&t.person!==7))
assert(!(await call(2)).rows.some(t=>t.kind==='Payroll'&&t.person===7))
await call(8,'download',null,{},await find(7,'Documents'),true)
await call(7,'punch',null,{event:'In',mode:'Office'})
await call(7,'punch',null,{event:'In',mode:'Office'},null,true)
for(let event of ['Break','Resume','Out'])await call(7,'punch',null,{event})
let l=await find(7,'Leave'),approve=(i,id,fail)=>call(i,'review',null,{decision:'Approve'},id,fail)
await approve(8,l,true);await approve(3,l);assert.equal((await call(7)).balances.Casual,11)
await call(7,'cancel',null,{},l);assert.equal((await call(7)).balances.Casual,12)
let day=a.rows.find(t=>t.id===l).day
for(let type of ['Sick','Comp off']){
let data={type,day,end:day,reason:'test'}
await call(7,'create','Leave',data);await call(7,'create','Leave',data,null,true)
let id=await find(7,'Leave')
if(type==='Sick')await call(5,'review',null,{decision:'Reject',comment:'test'},id)
else await approve(3,id)}
assert.equal((await call(7)).balances['Comp off'],0)
let weekend=new Date(Date.parse(d)-14*86400000);weekend.setUTCDate(weekend.getUTCDate()-weekend.getUTCDay());day=weekend.toISOString().slice(0,10)
await call(7,'create','Comp off',{day,days:1,reason:'release'});let comp=await find(7,'Comp off');await approve(5,comp);await approve(2,comp,true)
await call(7,'create','Correction',{day,start:'10:00',end:'17:00',reason:'missed'});await approve(5,await find(7,'Correction'));await approve(2,comp);assert.equal((await call(7)).balances['Comp off'],1)
let b={name:'Demo',dept:'Test',title:'Test',role:'Employee',manager:5}
await call(7,'staff',null,b,null,true);await call(2,'staff',null,b);await call(2,'staff',null,{...b,active:'No'},16)
assert.equal((await call(2)).people[15].active,0)
await call(7,'upload',null,{title:'Sample.txt',content:btoa('Hi'),category:'test'})
assert.equal((await call(7,'download',null,{},await find(7,'Documents'))).content,btoa('Hi'))
await call(7,'create','Notices',{title:'no'},null,true)
let ticket=await find(7,'Helpdesk')
await call(3,'comment',null,{message:'test'},ticket,true)
await call(2,'comment',null,{message:'test'},ticket)
await call(7,'seen',null,{},ticket)
assert((await call(7)).notes.some(n=>n.record===ticket))
assert(!(await call(3)).notes.some(n=>n.record===ticket))
await call(7,'logout');await call(7,'read',null,{},null,true)
console.log(count,'requests verified')
