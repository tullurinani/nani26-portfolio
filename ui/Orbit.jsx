import React, {useRef, useState, useEffect} from 'react';

const path = [
  ['Joiner', 'Asha joins finance. HR sends a start date, a manager and a unique employee ID. Access should start on that date.', 'New hire → Pending'],
  ['Identity warehouse', 'Match Asha’s employee ID to her accounts. If two accounts match, flag them for review before assigning access.', 'HR record → Identity'],
  ['Application onboarding', 'Connect the invoice app, import accounts and permissions, and map its employee number to the HR identifier.', 'Invoice app → Catalog'],
  ['Rules engineering', 'A finance rule grants the reader role alongside her existing payment creator role. Payment approval still requires a separate request.', 'Department → Reader'],
  ['Access request system', 'Asha requests payment approval for one month. Route the justification to her manager and the application owner.', 'Request → Review'],
  ['Segregation of duties', 'Asha already creates payments. Approving them too would let her approve her own work. Block this combination and keep reader access.', 'Conflict → Blocked'],
  ['Authentication', 'At sign-in, the identity provider verifies Asha with a second factor. Signing in alone grants no payment rights.', 'MFA → Session'],
  ['Authorization', 'The invoice app checks the requested action against Asha’s permissions. Reading is allowed. Approving a payment is denied.', 'Read ✓   Approve ×'],
  ['Mover', 'Asha moves to sales. Remove finance access and evaluate the baseline sales rules against her new department.', 'Finance → Sales'],
  ['Access certification', 'The reviewer checks current assignments. Revoke any leftover finance role and verify removal in the target system.', 'Decision → Revoke'],
  ['Leaver', 'When HR marks her employment ended, disable accounts and revoke sessions. Track failed tasks until resolved.', 'Active → Disabled'],
  ['Analytics', 'Compare terminated identities with enabled accounts after the next import. Any match needs investigation.', 'Exception → Follow-up']
];

export function Atlas(){
  const [step,setStep]=useState(0);
  const [decision,decide]=useState(null);
  function select(next){
    setStep(next);
    decide(null);
  }
  const [name,detail,result]=path[step];
  return <section id="atlas" className="section wrap">
    <p className="eyeline">Interactive IAM lab · Fictional scenario</p>
    <h2>One identity, twelve decisions.</h2>
    <div className="atlas-stage">
      <div className="dial" role="group" aria-label="Choose a lifecycle step">
        <div className="globe" style={{'--axis':step*30+'deg'}} aria-hidden="true">{Array.from({length:15},(_,i)=><i key={i} style={{transform:'rotateY('+i*12+'deg)'}}/>)}</div>
        <strong aria-hidden="true">Asha</strong>
        {path.map(([title],i)=>{
          const angle=i*Math.PI/6;
          return <button key={title} style={{left:50+44*Math.sin(angle)+'%',top:50-44*Math.cos(angle)+'%'}}
            aria-label={(i+1)+' '+title} title={title} aria-pressed={i===step} onClick={()=>select(i)}>{String(i+1).padStart(2,'0')}</button>
        })}
      </div>
      <div className="decision">
        <div aria-live="polite" aria-atomic="true"><p className="eyeline">Step {step+1} / 12</p>
          <h3>{name}</h3>{step===5 ? <div className="conflict">
            <p>Asha creates payments. Can she approve the same payments?</p>
            <button aria-pressed={decision===true} onClick={()=>decide(true)}>Allow</button>
            <button aria-pressed={decision===false} onClick={()=>decide(false)}>Block</button>
            {decision!==null && <><p>{decision?'That would bypass a second reviewer.':'Correct. A different person must approve.'} {detail}</p><code>{result}</code></>}
          </div> : <><p>{detail}</p><code>{result}</code></>}
        </div>
        <div><button className="secondary" aria-label="Previous decision" onClick={()=>select((step+11)%12)}>←</button>
        <button className="primary" onClick={()=>select((step+1)%12)}>{step===11?'Start again':'Next decision'} →</button></div>
      </div>
    </div>
  </section>
}

export function Sound(){
  const [enabled,set]=useState(false);
  const audio=useRef(null);
  useEffect(()=>()=>{audio.current?.close()},[]);
  useEffect(()=>{
    if (!enabled) return;
    function ping(e){
      if (!e.target.closest('button,a')) return;
      const ctx=audio.current, osc=ctx.createOscillator(), gain=ctx.createGain(), t=ctx.currentTime;
      osc.frequency.value=e.target.closest('a')?660:495;
      gain.gain.setValueAtTime(0,t);
      gain.gain.linearRampToValueAtTime(.032,t+.01);
      gain.gain.exponentialRampToValueAtTime(.0001,t+.24);
      osc.connect(gain).connect(ctx.destination);
      osc.start();osc.stop(t+.25);
    }
    document.addEventListener('click',ping,true);
    return ()=>document.removeEventListener('click',ping,true);
  },[enabled]);
  if (!window.AudioContext) return null;
  return <button className="sound" aria-pressed={enabled} onClick={async()=>{
    try{
      audio.current??=new AudioContext();
      await audio.current.resume();
      set(!enabled);
    }catch{set(false)}
  }}><span aria-hidden="true">▂▅▇▃</span> Sound {enabled?'on':'off'}</button>
}

export function Halo(){
  return <svg className="halo" viewBox="-300 -300 600 600" aria-hidden="true">
    <defs><linearGradient id="foil" x2="1" y2="1">
      <stop stopColor="#78ffe4"/><stop offset=".48" stopColor="#3574ff" stopOpacity=".26"/><stop offset="1" stopColor="#ab93ff"/>
    </linearGradient></defs>
    <g fill="none" stroke="url(#foil)" strokeWidth=".85">
      {Array.from({length:42},(_,i)=><ellipse key={i} rx={272-i*.6} ry={140+i*1.75} transform={'rotate('+(i*2-62)+')'}/>)}
    </g>
    {Array.from({length:96},(_,i)=><circle key={i} cx={Math.cos(i*7)*(155+i*17%142)} cy={Math.sin(i*7)*(155+i*17%142)} r={i%9===0?2.6:1} fill="currentColor"/>)}
  </svg>
}
