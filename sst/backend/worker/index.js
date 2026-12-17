const home='https://sst-workspace.safegrackle5.chatgpt.site', origin='https://nani26.shop'
const date=t=>new Date(t+19800000).toISOString().slice(0,10), dayms=86400000, stamp=(d,h='00:00')=>Date.parse(d+'T'+h+':00+05:30'),add=(d,n)=>date(stamp(d)+n*dayms),dow=d=>new Date(d).getUTCDay()
const J=JSON.stringify,P=JSON.parse, key=()=>crypto.randomUUID().replaceAll('-',''),hash=async s=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s))),n=>n.toString(16).padStart(2,'0')).join('')
function check(ok,msg='Permission denied'){if(!ok)throw new Error(msg,{cause:403})}
function hours(e,now){return e.reduce((a,t,i)=>i%2?a:a+((e[i+1]??now)-t),0)/3600000}
const defaults={address:'Hyderabad',contact:'',accent:'#00794e',company:'SecureSpunk Technologies',start:'11:00',end:'20:00',breaks:'13:30–14:30, 18:30–19:00',weekend:'0,6',grace:10,target:7.5,minimum:4,expiry:90,cap:5,second:'No',sandwich:'No',allocation:'Casual:12,Sick:10,Earned:15,Privilege:5,Maternity:182,Paternity:10,Bereavement:3,Marriage:5,Optional:2',prefix:'SST'}
export default {async fetch(req,env){
const url=new URL(req.url),o=req.headers.get('origin'),heads={'cache-control':'no-store','x-robots-tag':'noindex, nofollow','x-content-type-options':'nosniff','referrer-policy':'no-referrer','access-control-allow-headers':'authorization,content-type','access-control-allow-methods':'POST, OPTIONS','vary':'Origin'}
if([home,origin].includes(o))heads['access-control-allow-origin']=o
const send=(v,status=200)=>Response.json(v,{status,headers:heads})
if(req.method==='OPTIONS')return new Response(null,{headers:heads})
if(req.method==='GET')return new Response(page,{headers:{...heads,'content-type':'text/html;charset=utf-8','content-security-policy':"default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; connect-src 'self' "+home+"; frame-ancestors 'none'; base-uri 'none'"}})
try{
check(req.method==='POST'&&url.pathname==='/api'&&(!o||heads['access-control-allow-origin'])&&req.headers.get('content-type')==='application/json')
check(Number(req.headers.get('content-length'))<1600000,'File too large')
const db=env.DB,q=(s,...a)=>db.prepare(s).bind(...a),all=async(...a)=>(await q(...a).all()).results,one=(...a)=>q(...a).first()
const {action,id,kind,data:b={},code,revision,reason}=await req.json(),now=Date.now(),today=date(now),log=(u,a,r='')=>q('INSERT INTO audit(actor,action,ref,at) VALUES(?,?,?,?)',u,a,String(r),now)
let c=await one('SELECT * FROM company')
if(!c){
check(action==='login'&&env.OWNER_HASH&&typeof code==='string'&&await hash(code)===env.OWNER_HASH,'Invalid access key')
await db.batch([q('INSERT INTO company(id,settings) VALUES(1,?)',J(defaults)),q('INSERT INTO staff VALUES(1,?,?,?,?,NULL,1,?,?)','Workspace Owner','Management','Administrator','Admin',J({status:'Confirmed',joined:today}),env.OWNER_HASH)])
c=await one('SELECT * FROM company')
}
let cfg=P(c.settings)
if(action==='login'){
let ip=await hash(req.headers.get('cf-connecting-ip')||'local')
let limit=await one('INSERT INTO attempts VALUES(?,1,?) ON CONFLICT(ip) DO UPDATE SET n=CASE WHEN expires<? THEN 1 ELSE n+1 END, expires=CASE WHEN expires<? THEN excluded.expires ELSE expires END RETURNING n',ip,now+600000,now,now)
check(limit.n<=40,'Too many attempts. Try again in ten minutes.')
let a=await one('SELECT id FROM staff WHERE keyhash=? AND active=1',await hash(code))
check(a,'Invalid or inactive access key')
let token=key();await db.batch([q('DELETE FROM sessions WHERE expires<?',now),q('INSERT INTO sessions VALUES(?,?,?)',await hash(token),a.id,now+28800000),log(a.id,'Login')])
return send({token})
}
let token=await hash(req.headers.get('authorization')||''),session=await one('SELECT person FROM sessions JOIN staff ON staff.id=person WHERE hash=? AND expires>? AND active=1',token,now)
if(!session)return send({error:'Sign in again'},401)
let u=session.person
if(action==='logout'){await db.batch([q('DELETE FROM sessions WHERE person=?',u),log(u,'Logout all')]);return send({})}
let people=await all('SELECT id,name,dept,title,manager,role,profile,active FROM staff'),by=i=>people.find(p=>p.id===i),me=by(u),hr=['HR','Admin'].includes(me.role),finance=['Finance','Admin'].includes(me.role),team=new Set([u])
if(['Manager','Lead','HR','Admin'].includes(me.role))for(let i=0;i<people.length;i++)people.forEach(p=>{if(hr||team.has(p.manager))team.add(p.id)})
let rows=(await all("SELECT * FROM records WHERE status!='Archived' ORDER BY id DESC")).map(r=>({...r,data:P(r.data)})),r=rows.find(t=>t.id===id),mine=i=>rows.filter(t=>t.person===i),holiday=d=>rows.some(t=>t.kind==='Holidays'&&t.day===d&&t.status==='Published'),off=d=>cfg.weekend.includes(String(dow(d)))||holiday(d)
let shifts=(await all('SELECT * FROM shifts WHERE person IN (SELECT value FROM json_each(?)) ORDER BY day DESC',J([...team]))).map(t=>({...t,events:P(t.events)}))
const admin=me.role==='Admin',editing=action==='edit'
const allowed=t=>admin||(t.person===u&&(t.kind!=='Payroll'||finance||t.status!=='Draft'))||(
t.kind==='Updates'&&t.status==='Draft'?false:
['Helpdesk','Assets','Lifecycle'].includes(t.kind)?hr:
t.kind==='Payroll'?finance:t.kind==='Documents'?hr:['Notices','Holidays'].includes(t.kind)?(!t.data.department||t.data.department===me.dept)&&t.day<=today||hr||t.kind==='Holidays':team.has(t.person))
const balance=i=>{
let a=Object.fromEntries((P(by(i).profile).quotas||cfg.allocation).split(',').map(x=>x.split(':').map((v,j)=>j?Number(v):v))),credits=mine(i).filter(t=>t.kind==='Comp off'&&t.status==='Credited').map(t=>({...t.data})).sort((a,b)=>a.expires.localeCompare(b.expires))
for(let t of mine(i).reverse())if(t.kind==='Leave'&&t.status==='Approved'){
let {type,days}=t.data
if(type==='Comp off'){for(let z of credits)if(z.expires>=t.day){let n=Math.min(z.days,days);days-=n;z.days-=n}}
else if(type in a&&t.day.slice(0,4)===today.slice(0,4))a[type]-=days
}
a['Comp off']=credits.filter(t=>t.expires>=today).reduce((n,t)=>n+t.days,0);return a}
if(action==='read'){
let visible=rows.filter(allowed),ids=new Set(visible.map(t=>t.id)),notes=(await all('SELECT * FROM notes ORDER BY id DESC')).filter(n=>ids.has(n.record)),seen=(await all('SELECT * FROM receipts WHERE reader=?',u))
return send({revision:c.rev,changes:admin?await all('SELECT * FROM changes ORDER BY id DESC LIMIT 200'):[],seen,notes,today,now,u,cfg,balances:balance(u),people:people.map(p=>({...p,profile:hr||p.id===u?P(p.profile):{}})),shifts,rows:rows.filter(allowed).map(t=>{delete t.data.path;return t}),audit:await all('SELECT * FROM audit '+(hr?'':'WHERE actor=?')+' ORDER BY id DESC LIMIT 150',...hr?[]:[u])})}
if(action==='download'){
check(r?.kind==='Documents'&&allowed(r));let obj=await env.BUCKET.get(r.data.path);check(obj,'File unavailable');await log(u,'Download',id).run()
return send({content:await obj.text()})}
check(J(b).length<1450000&&Object.values(b).every(v=>['number','string'].includes(typeof v)&&String(v).length<=(action==='upload'?1400000:2500)),'Invalid fields')
check(typeof action==='string'&&action.length<35&&(!kind||typeof kind==='string'&&kind.length<=32)&&(!id||Number.isSafeInteger(id)))
let ops=[q('INSERT INTO revisions VALUES(?)',c.rev),q('UPDATE company SET rev=rev+1'),log(u,action+' '+(kind||(['review','edit','archive','cancel'].includes(action)?r?.kind:'')||''),id||b.person||'')],result={}
let day=b.day||today,person=Number(b.person||(editing?r?.person:u))
const tracked=editing||['archive','adjust','settings','reset'].includes(action)||action==='staff'&&id
if(tracked){
check(revision===c.rev,'Data has changed. Refresh before editing.')
check(typeof reason==='string'&&reason.trim().length>=3&&reason.length<=400,'Enter a reason for this change')
let prior=action==='settings'?cfg:action==='adjust'?shifts.find(t=>t.person===person&&t.day===day):['staff','reset'].includes(action)?by(id):r
if(prior?.kind==='Documents')prior={...prior,data:{...prior.data,path:undefined}}
ops.push(q('INSERT INTO changes(actor,target,reason,before_json,at) VALUES(?,?,?,?,?)',u,action+' '+(r?.kind&&['archive','edit'].includes(action)?r.kind:'')+' #'+(id||person)+(action==='adjust'?' '+day:''),reason.trim(),J(prior||{}),now))
}
if(editing||action==='archive'){
check(admin&&r&&r.status!=='Locked'&&(!editing||kind===r.kind),'Only admins can change unlocked records')
check(!['Correction','Comp off'].includes(r.kind)||!['Credited','Approved'].includes(r.status),'Use attendance corrections for finalized shifts. Earned credits are protected.')
check(!['Leave','Updates','Comp off','Correction','Helpdesk','Documents'].includes(r.kind)||!editing||person===r.person,'Cannot transfer confidential history')
}

check(by(person)&&/^\d{4}-\d\d-\d\d$/.test(day)&&date(stamp(day))===day,'Check employee and date')
let insert=(k,s,data=b,i=person)=>ops.push(q('INSERT INTO records(kind,person,day,status,data,updated) VALUES(?,?,?,?,?,?)',k,i,day,s,J(data),now))
let change=(s,data=r.data)=>ops.push(q('UPDATE records SET status=?,data=?,updated=? WHERE id=?',s,J(data),now,id))
let locked=(i,d)=>mine(i).some(t=>t.kind==='Payroll'&&t.status==='Locked'&&t.day.slice(0,7)===d.slice(0,7))
let saveShift=(i,d,e,m)=>{check(!locked(i,d),'Payroll locked');ops.push(q('INSERT OR REPLACE INTO shifts VALUES(?,?,?,?)',i,d,J(e),m))}
let verify=(i,t,d,days)=>{if(!['Loss of pay','Remote'].includes(t)){
check(balance(i)[t]>=days,'Insufficient balance')
if(t==='Comp off')check(balance(i)[t]-mine(i).filter(x=>x.kind==='Comp off'&&x.status==='Credited'&&x.data.expires>=today&&x.data.expires<d).reduce((n,x)=>n+x.data.days,0)>=days,'Credit expires before leave')}}
const validQuotas=v=>typeof v==='string'&&v.split(',').every(x=>/^[A-Za-z ]+:\d{1,3}$/.test(x)&&!['Comp off','Remote','Loss of pay','constructor'].includes(x.split(':')[0]))
if(action==='archive'){
check(!['Leave','Payroll'].includes(r.kind)||!locked(r.person,r.day),'Payroll locked')
change('Archived')
}else if(action==='adjust'){
check(admin&&day<=today&&['Office','Remote','On duty'].includes(b.mode))
let e=b.times.split(',').map(h=>stamp(day,h.trim()))
check(e.length>=2&&e.length%2===0&&e.every((t,i)=>t<=now&&date(t)===day&&(!i||t>e[i-1])),'Enter ordered, completed punch pairs in IST')
saveShift(person,day,e,b.mode+' ✓')
}else if(action==='comment'){
check(r&&allowed(r)&&b.message?.trim()&&['Performance','Lifecycle','Updates','Helpdesk','Assets','Leave','Correction','Comp off'].includes(r.kind))
ops.push(q('INSERT INTO notes(record,author,body,at) VALUES(?,?,?,?)',id,u,b.message,now),q('UPDATE records SET updated=? WHERE id=?',now,id))
}else if(action==='seen'){
check(r&&allowed(r));ops.push(q('INSERT OR REPLACE INTO receipts VALUES(?,?,?)',id,u,now))
}else if(action==='punch'){
let a=shifts.find(t=>t.person===u&&t.day===today),e=a?.events||[]
check(!a?b.event==='In'&&['Office','Remote','On duty'].includes(b.mode):!a.mode.endsWith('✓')&&(e.length%2?['Break','Out'].includes(b.event):b.event==='Resume'),'Invalid attendance sequence')
saveShift(u,today,[...e,now],(a?.mode||b.mode)+(b.event==='Out'?' ✓':''));ops.push(log(u,b.event,today))
}else if(action==='settings'){
check(hr);let v={...cfg};for(let k of Object.keys(cfg))if(k in b)v[k]=typeof cfg[k]==='number'?Number(b[k]):b[k]
check(/^#[0-9a-f]{6}$/i.test(v.accent)&&/^[0-6](,[0-6])*$/.test(v.weekend)&&validQuotas(v.allocation)&&v.company.trim()&&v.prefix.trim(),'Check company settings')
check(stamp(today,v.start)<stamp(today,v.end)&&v.minimum>0&&v.target>0&&v.expiry>0&&v.cap>=0&&v.grace>=0&&v.allocation.split(',').every(x=>/^[A-Za-z ]+:\d+$/.test(x)),'Check shift and leave quotas')
ops.push(q('UPDATE company SET settings=?',J(v)))
}else if(action==='staff'){
check(hr&&b.name&&b.dept&&person!==0)
let m=+b.manager||null,role=b.role||'Employee'
check(['Employee','Manager','Lead','HR','Finance','Admin'].includes(role)&& (me.role==='Admin'||(['Employee','Manager','Lead'].includes(role)&&(!id||['Employee','Manager','Lead'].includes(by(id)?.role)))))
check(!m||['Manager','Lead','Admin','HR'].includes(by(m)?.role),'Select a reporting manager')
check(!id||by(id))
check(!id||id!==u||admin&&role==='Admin'&&b.active==='Yes','Cannot remove your own administrator access')
check(!b.quotas||validQuotas(b.quotas),'Use Type:days separated by commas')
check(!b.email||!people.some(p=>p.id!==id&&P(p.profile).email?.toLowerCase()===b.email.trim().toLowerCase()),'Email already in use')
check(!b.employeeID||!people.some(p=>p.id!==id&&(P(p.profile).employeeID||cfg.prefix+String(p.id).padStart(3,'0'))===b.employeeID),'Employee ID already in use')
check(!id||!people.some(p=>p.manager===id)||b.active==='Yes'&&['Admin','Manager','HR','Lead'].includes(role),'Reassign reporting employees first')

for(let x=m;x;x=by(x).manager)check(by(x)&&x!==id,'Invalid reporting hierarchy')
let profile=J({...(id?P(by(id).profile):{}),employeeID:b.employeeID||cfg.prefix+String(id||Math.max(...people.map(x=>x.id))+1).padStart(3,'0'),quotas:b.quotas||'',personalEmail:b.personalEmail,experience:b.experience,address:b.address,email:b.email,joined:b.joined,location:b.location,status:b.status,birthday:b.birthday,skills:b.skills,team:b.team,employment:b.employment,phone:b.phone,education:b.education,certifications:b.certifications,emergency:b.emergency})
if(id&&['Manager','Lead'].includes(by(id)?.role)&&!['Manager','Lead'].includes(role))check(!people.some(p=>p.manager===id),'Reassign reports first')
if(!id){check(b.active!=='No','New accounts must start active');result.key=key();ops.push(q('INSERT INTO staff(name,dept,title,manager,role,profile,keyhash) VALUES(?,?,?,?,?,?,?)',b.name,b.dept,b.title,m,role,profile,await hash(result.key)))}
else{ops.push(q('UPDATE staff SET name=?,dept=?,title=?,manager=?,role=?,profile=?,active=? WHERE id=?',b.name,b.dept,b.title,m,role,profile,b.active==='Yes'?1:0,id),...(id===u?[]:[q('DELETE FROM sessions WHERE person=?',id)]))}
}else if(action==='reset'){
check(me.role==='Admin'&&by(id)&&id!==u,'Cannot replace your own key');result.key=key();ops.push(q('UPDATE staff SET keyhash=? WHERE id=?',await hash(result.key),id),q('DELETE FROM sessions WHERE person=?',id))
}else if(action==='upload'){
check(person===u||hr);let path=key(),{content,title,category,expiry}=b
check(/\.(pdf|txt|png)$/i.test(title)&&content.length<=1398104&&/^[a-zA-Z0-9+/]+=*$/.test(content),'Use PDF, PNG or TXT up to 1 MB')
let raw=atob(content);check(raw.length<=1048576&&(/\.pdf$/i.test(title)?raw.startsWith('%PDF-'):/\.png$/i.test(title)?raw.startsWith('\x89PNG'):!raw.includes('\0')),'File type mismatch')
await env.BUCKET.put(path,content);insert('Documents','Private',{path,title,category,expiry})
}else if(editing&&kind==='Documents'){
check(b.title&&b.category&&b.title.split('.').pop().toLowerCase()===r.data.title.split('.').pop().toLowerCase(),'Keep the original file extension')
change(r.status,{...r.data,title:b.title,category:b.category,expiry:b.expiry||''})
}else if(action==='create'||editing){
let subject=admin?person:u
check(!editing||by(person).active,'Choose an active employee')
if(editing){
check(!['Leave','Payroll'].includes(kind)||!locked(r.person,r.day),'Payroll locked')
rows=rows.filter(t=>t.id!==id)
insert=(k,status,data=b,i=person)=>ops.push(q('UPDATE records SET person=?,day=?,data=?,status=?,updated=? WHERE id=?',i,day,J(data),['Leave','Comp off','Correction','Updates','Payroll'].includes(k)?status:r.status,now,id))
}

check(!['Leave','Comp off','Correction','Updates','Holidays','Notices','Helpdesk'].includes(kind)||person===subject)
check(!('path' in b)&&!('sample' in b))
if(kind==='Leave'){
check(!locked(subject,day),'Payroll locked')

let d=b.end;check(typeof d==='string'&&/^\d{4}-\d\d-\d\d$/.test(d)&&date(stamp(d))===d,'Check end date');check(person===subject&&(day>=today||editing)&&d>=day&&stamp(d)-stamp(day)<366*dayms&&d.slice(0,4)===today.slice(0,4)&&b.reason,'Select dates in this policy year')
check(!mine(subject).some(t=>t.kind===kind&&['Approved','Pending','HR review'].includes(t.status)&&t.day<=d&&t.data.end>=day),'Leave overlaps another request')
let n=0;for(let x=day;x<=d;x=add(x,1))if(!off(x)||cfg.sandwich==='Yes')n++
check(n&&(!(b.half==='Yes')||day===d),'No eligible days or invalid half day')
b.days=b.half==='Yes'?.5:n;verify(subject,b.type,d,b.days);insert(kind,'Pending')
}else if(kind==='Comp off'){
check(person===subject&&off(day)&&[.5,1].includes(+b.days)&&!mine(subject).some(t=>t.kind===kind&&t.day===day&&!['Rejected','Cancelled'].includes(t.status)),'Choose an unused holiday or weekly off')
insert(kind,'Pending',{days:+b.days,reason:b.reason})
}else if(kind==='Correction'){
check(person===subject&&day<=today&&stamp(day,b.start)<stamp(day,b.end)&&stamp(day,b.end)<=now&&b.reason,'Invalid correction');insert(kind,'Pending')
}else if(kind==='Updates'){check(person===subject&&+b.hours>0&&+b.hours<=24&&b.work,'Check hours and work');insert(kind,b.draft==='Yes'?'Draft':'Pending')}
else if(kind==='Helpdesk'){check(person===subject);insert(kind,'Open')}
else if(kind==='Payroll'){
check(finance&&!mine(person).some(t=>t.kind===kind&&t.day.slice(0,7)===day.slice(0,7)),'Duplicate month or payroll access denied')
let n=0;for(let [j,k] of ['Basic','HRA','Allowance','Bonus','Reimbursement','PF','ESI','Tax','TDS','LOP','Other'].entries()){check(Number.isFinite(+b[k])&&+b[k]>=0,'Enter nonnegative amounts');n+=(j<5?1:-1)*+b[k]}b.Net=Math.round(n*100)/100;insert(kind,'Draft')
}else if(['Notices','Holidays','Assets','Lifecycle'].includes(kind)){check(hr);insert(kind,kind==='Assets'?'Assigned':kind==='Lifecycle'?'Open':'Published')}
else if(kind==='Performance'){check(team.has(person));insert(kind,'Open')}
else check(false)
}else if(action==='cancel'){
check(r?.person===u&&['Leave','Correction','Comp off'].includes(r.kind)&&(['Pending','HR review'].includes(r.status)||r.kind==='Leave'&&r.status==='Approved'&&r.day>today));change('Cancelled')
}else if(action==='review'){
check(r&&allowed(r));let {kind:k,status:s,person:i,day:d,data:z}=r,yes=b.decision==='Approve',comment=b.comment||''
check(yes||comment.trim(),'Give a reason')
let next=yes?'Approved':'Rejected',data={...z,review:comment,reviewer:me.name}
if(k==='Payroll'){check(finance&&yes&&['Draft','Approved'].includes(s));next=s==='Draft'?'Approved':'Locked'}
else if(['Assets','Lifecycle','Holidays','Notices'].includes(k)){check(hr&&yes);next=k==='Assets'?'Returned':k==='Lifecycle'?'Complete':'Withdrawn'}
else if(['Helpdesk','Performance'].includes(k)){check((hr||team.has(i)&&i!==u)&&yes);next='Closed'}
else if(k==='Updates'&&s==='Draft'){check(i===u&&yes);next='Pending'}
else{
check(i!==u&&team.has(i)&&['Pending','Authorized','HR review'].includes(s)&&(s==='Pending'||hr))
if(yes){
if(k==='Leave'){check(!locked(i,d),'Payroll locked');verify(i,z.type,z.end||d,z.days);if(cfg.second==='Yes'&&!hr)next='HR review'}
else if(k==='Comp off'){
if(s==='Pending')next='Authorized'
else{let a=shifts.find(x=>x.person===i&&x.day===d);check(a?.mode.endsWith('✓')&&hours(a.events,now)>=cfg.minimum*z.days&&balance(i)['Comp off']+z.days<=cfg.cap,'Verify completed hours and credit cap');next='Credited';data.expires=add(today,+cfg.expiry)}}
else if(k==='Correction'){saveShift(i,d,[stamp(d,z.start),stamp(d,z.end)],'Corrected ✓')}
else check(k==='Updates')
}}
change(next,data);ops.push(log(u,next,id),q('INSERT INTO notes(record,author,body,at) VALUES(?,?,?,?)',id,u,next+' '+comment,now))
}else check(false)
await db.batch(ops);return send(result)
}catch(e){if(e.cause===403)return send({error:e.message},403);console.error(e.name,String(e.message).slice(0,100));return send({error:'Request failed. Refresh and check the fields.'},409)}
}}
