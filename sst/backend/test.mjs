import {DatabaseSync} from 'node:sqlite'
import {readFileSync} from 'node:fs'
import {strict as assert} from 'node:assert'
import app from './worker/index.js'
import {createHash} from 'node:crypto'
const db=new DatabaseSync(':memory:'),files=new Map()
db.exec(readFileSync('drizzle/0000_people.sql','utf8'))
db.exec(readFileSync('drizzle/0001_activity.sql','utf8'))
db.exec(readFileSync('drizzle/0002_admin.sql','utf8'))
const env={OWNER_HASH:createHash('sha256').update('1').digest('hex'),BUCKET:{put:(p,v)=>files.set(p,v),get:p=>({text:()=>files.get(p)})},DB:{prepare:s=>({bind:(...a)=>({first:()=>db.prepare(s).get(...a),all:()=>({results:db.prepare(s).all(...a)}),run:()=>db.prepare(s).run(...a)})}),batch:ops=>{db.exec('BEGIN');try{ops.forEach(x=>x.run());db.exec('COMMIT')}catch(e){db.exec('ROLLBACK');throw e}}}}
let tokens={},count=0,keys={1:'1'},revision,reason='Testing changes'
async function call(i,action='read',kind,data,id,fail=false){
let res=await app.fetch(new Request('https://example.org/api',{method:'POST',headers:{authorization:tokens[i]||'', 'content-type':'application/json'},body:JSON.stringify({action,kind,data,id,revision:revision??db.prepare('SELECT rev FROM company').get()?.rev,reason,code:keys[i]||'bad'})}),env),v=await res.json()
assert.equal(res.ok,!fail,[action,kind,v.error].join(' '));count++;return v}
Date.now=()=>Date.parse('2026-12-17T10:00:00Z')
let login=async i=>tokens[i]=(await call(i,'login')).token
await call(2,'login',null,{},null,true)
await login(1)
let state=await call(1)
assert.equal(state.people.length,1);assert.equal(state.rows.length,0)
let profile={name:'Test admin',title:'Owner',role:'Admin',active:'Yes',dept:'IT',location:'Office',email:'admin@example.invalid'}
await call(1,'staff',null,profile,1)
assert.equal((await call(1)).people[0].name,profile.name)
await call(1,'staff',null,{...profile,active:'No'},1,true)
let users={}
for(let role of ['HR','Manager','Lead','Employee','Finance','Employee']){
 let i=Object.keys(keys).length+1
 users[i]={...profile,role,name:'User '+i,email:i+'@example.invalid',manager:i===4?3:i===5?4:1}
 keys[i]=(await call(1,'staff',null,users[i])).key;await login(i)
}
let day='2026-12-16',latest=async k=>(await call(1)).rows.find(t=>t.kind===k)
await call(1,'staff',null,{...users[3],manager:4},3,true)
await call(2,'staff',null,users[6],6,true)
await call(5,'settings',null,{company:'no'},null,true)
await call(1,'settings',null,{company:'Pilot',address:'HQ'})
assert.equal((await call(5)).cfg.company,'Pilot')
await call(1,'staff',null,{...users[5],quotas:'Casual:17,Sick:6',employeeID:'HQ123'},5)
await call(5,'read',null,{},null,true);await login(5)
assert.equal((await call(5)).balances.Casual,17)
let a={day,person:5,mode:'Office',times:'10:00, 13:00, 14:00, 19:00'}
await call(5,'adjust',null,a,null,true)
await call(1,'adjust',null,{...a,times:'13:00, 10:00'},null,true)
await call(1,'adjust',null,a)
assert.equal((await call(5)).shifts[0].events.length,4)
for(let event of ['In','Break','Resume','Out'])await call(5,'punch',null,{event,mode:'Office'})
await call(5,'punch',null,{event:'In',mode:'Office'},null,true)
for(let [kind,data] of Object.entries({
Notices:{title:'News',message:'Text'},Holidays:{day:'2026-12-25',title:'Holiday'},Assets:{person:5,title:'PC'},Helpdesk:{title:'Support'},Lifecycle:{person:5,title:'Join'},Performance:{person:5,title:'Goal'},Updates:{work:'work',hours:4},Correction:{day,start:'09:00',end:'15:00',reason:'Missed'},Leave:{day:'2026-12-21',end:'2026-12-21',type:'Casual',reason:'Event'},'Comp off':{day:'2026-12-12',days:1,reason:'Release'}})){
 let i=['Notices','Holidays','Assets','Lifecycle'].includes(kind)?1:5
 await call(i,'create',kind,data);let t=await latest(kind)
 let b={...data,title:'Updated'}
 await call(5,'edit',kind,b,t.id,true)
 await call(1,'edit',kind,b,t.id)
 assert.equal((await latest(kind)).person,t.person)
 if(kind==='Notices'){
 revision=1;await call(1,'edit',kind,b,t.id,true);revision=undefined
 reason='';await call(1,'archive',null,{},t.id,true);reason='Retire this announcement'
 await call(1,'archive',null,{},t.id);assert.equal(await latest(kind),undefined)
 }
}
let l=await latest('Leave')
await call(3,'review',null,{decision:'Approve'},l.id)
assert.equal((await call(5)).balances.Casual,16)
await call(1,'edit','Leave',{...l.data,half:'Yes'},l.id)
assert.equal((await call(5)).balances.Casual,17)
await call(4,'review',null,{decision:'Approve'},l.id)
assert.equal((await call(5)).balances.Casual,16.5)
await call(1,'adjust',null,{...a,day:'2026-12-12'})
let comp=await latest('Comp off')
for(let i of [3,2])await call(i,'review',null,{decision:'Approve'},comp.id)
assert.equal((await call(5)).balances['Comp off'],1)
await call(1,'archive',null,{},comp.id,true)
await call(5,'upload',null,{title:'note.txt',category:'Test',content:btoa('test')})
let file=await latest('Documents')
await call(1,'edit','Documents',{title:'new.txt',category:'Letter'},file.id)
await call(7,'download',null,{},file.id,true)
assert.equal((await call(5,'download',null,{},file.id)).content,btoa('test'))
let pay={day,person:5,Basic:20000,HRA:3000,Allowance:0,Bonus:0,Reimbursement:0,PF:500,ESI:0,Tax:0,TDS:0,LOP:0,Other:0}
await call(6,'create','Payroll',pay)
let slip=await latest('Payroll')
await call(1,'edit','Payroll',{...pay,Bonus:1000},slip.id)
assert.equal((await latest('Payroll')).data.Net,23500)
for(let i=0;i<2;i++)await call(6,'review',null,{decision:'Approve'},slip.id)
await call(1,'edit','Payroll',pay,slip.id,true)
await call(1,'adjust',null,a,null,true)
assert(!(await call(2)).rows.some(r=>r.kind==='Payroll'))
assert.equal((await call(2)).changes.length,0)
await call(1,'staff',null,{...users[7],active:'No'},7)
await call(7,'read',null,{},null,true)
assert((await call(1)).changes.length>=15)
console.log(count,'API calls verified')
import vm from 'node:vm'
const code=readFileSync('index.html','utf8').split('<script>')[1].split('</script>')[0]
for(const i of [1,2,3,5,6]){
const elements={},el=k=>elements[k]??={value:'',innerHTML:'',showModal(){},close(){},querySelector:el}
vm.runInNewContext(code+`
S=data
for(let k of ['Home','People','Settings','Team','Audit','Reports','Attendance','Structure','Approvals','Admin',...kinds]){location.hash='#'+encodeURIComponent(k);render();assert(app.innerHTML.includes('<main>'))}
if(me.role==='Admin'){
 for(let t of S.rows){form(t.kind,t.id,true);assert(dlg.innerHTML.includes('_reason'))}
 form('People',1);assert(dlg.innerHTML.includes('Test admin'));assert(dlg.innerHTML.includes('_reason'))
 form('Settings');assert(dlg.innerHTML.includes('Pilot'))
 shiftForm(0);assert(dlg.innerHTML.includes('Punches'))
}
`,{data:await call(i),console,window:{},setInterval(){},sessionStorage:{},document:{body:{style:{setProperty(){}}},querySelector:el},location:{hash:''},assert})
}
console.log('Five role rendering checks passed')
