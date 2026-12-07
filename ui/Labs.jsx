import React, { useEffect, useRef, useState } from 'react';
import './labs.css';

const lifecycle = [
  {stage:'Joiner', persona:'New hire', identity:'Asha', event:'employee.joined', detail:'Create an identity and grant baseline access for a new analyst.', actions:['Evaluate birthright access', 'Create directory account', 'Grant analyst role'], result:'Provisioned'},
  {stage:'Mover', persona:'Department transfer', identity:'Ravi', event:'department.changed', detail:'Review access when an analyst transfers from Finance to Operations.', actions:['Evaluate department change', 'Replace department group', 'Replace finance role with operations'], result:'Access updated'},
  {stage:'Leaver', persona:'Contractor offboarding', identity:'Mira', event:'contract.ended', detail:'Revoke application access and disable the departing contractor’s accounts.', actions:['Start offboarding rule', 'Disable directory account', 'Revoke database role'], result:'Deprovisioned'}
];
const systems = ['Saviynt EIC', 'Active Directory', 'JDBC Database'];
const experience = [
  {title:'Saviynt EIC', subtitle:'Identity governance', copy:'I study how identity data moves from the warehouse through access requests, approvals and certifications.', tags:['Identity Warehouse', 'Imports', 'Access Requests', 'SoD Rule Sets', 'Technical Rules', 'JML', 'Certifications', 'Analytics']},
  {title:'SailPoint IdentityIQ', subtitle:'Local integration lab', copy:'In my local IIQ lab, I map accounts to identities and follow access changes across database, file and directory sources.', tags:['JDBC', 'Delimited connectors', 'Identity/account mapping', 'Active Directory', 'LDAP']},
  {title:'Software development', subtitle:'Java & integrations', copy:'I use Java and SQL to understand how applications store identities, exchange data and apply access changes.', tags:['Core Java', 'OOP', 'Collections', 'SQL', 'JDBC', 'JSON', 'REST APIs']}
];
const groups = [
  ['IAM & IGA', ['Saviynt EIC','SailPoint IIQ','Identity lifecycle','Access requests','Certifications','RBAC','SoD']],
  ['Java & Programming', ['Core Java','OOP','Collections','JDBC','Servlets','Python scripting','JavaScript']],
  ['Integration & Data', ['SQL','MySQL','REST APIs','JSON','LDAP','Active Directory','Postman']],
  ['Tools & Platforms', ['Git','GitHub','Apache Tomcat','VS Code','Jupyter Notebook']]
];

function Heading({children}) {
  return <div className="lab-heading"><h2>{children}</h2></div>;
}

export function About() {
  const [selected, choose] = useState(0);
  const [run, setRun] = useState(0);
  const [step, setStep] = useState(0);
  const flow = lifecycle[selected];
  const outputRef = useRef(null);
  const eventJSON = JSON.stringify({
    identity:flow.identity, event:flow.event,
    operations:systems.slice(0,step).map((system,i) => ({system,action:flow.actions[i]}))
  }, null, 2);

  useEffect(() => {
    if (outputRef.current) outputRef.current.scrollTop = outputRef.current.scrollHeight;
  }, [step]);

  useEffect(() => {
    if (!run) return;
    const timers = systems.map((_, i) => window.setTimeout(() => setStep(i + 1), 260 + i * 480));
    return () => timers.forEach(window.clearTimeout);
  }, [run]);

  function resetSimulation() {
    choose(0);
    setRun(0);
    setStep(0);
  }

  function simulate(index) {
    choose(index);
    setStep(0);
    setRun(previous => previous + 1);
  }

  return <section className="section wrap lab-section" id="about" aria-labelledby="about-heading">
    <Heading><span id="about-heading">The identity lifecycle.</span></Heading>
    <p className="lab-lede">I’m a data science graduate in Hyderabad drawn to a practical question: when someone joins, changes teams or leaves, how does each application know what access they need?</p>
    <div className="lab-console">
      <div className="lab-console-head"><h3>IAM access simulator</h3><span className="lab-state"><i/>Local simulation</span></div>
      <div className="lab-console-grid">
        <div className="lab-controls">
          <p className="lab-caption">Choose an employee event</p>
          <div className="lab-options" role="group" aria-label="Employee personas">
            {lifecycle.map((item,i) => <button key={item.stage} type="button" aria-pressed={selected === i} onClick={() => simulate(i)}><span>{item.stage}</span>{item.persona}<b aria-hidden="true">↗</b></button>)}
          </div>
          <p className="lab-detail">{flow.detail}</p>
          <button className="lab-run" type="button" onClick={() => simulate(selected)}>{run ? 'Replay event' : 'Run simulation'} <span aria-hidden="true">→</span></button>
          <button className="lab-reset" type="button" disabled={!run} onClick={resetSimulation}>Reset simulation</button>
        </div>
        <div className="lab-output">
          <div className="lab-path" aria-label="Provisioning sequence">
            {systems.map((system,i) => <div key={system} className={'lab-node'+(step > i ? ' done':'')}><span aria-hidden="true">{step > i ? '✓' : String(i+1).padStart(2,'0')}</span><strong>{system}</strong></div>)}
          </div>
          <div className="lab-log"><div><span>EVENT LOG</span>{step === systems.length ?
            <a download={'sample-'+flow.stage.toLowerCase()+'.json'} href={'data:application/json;charset=utf-8,'+encodeURIComponent(eventJSON)}>Download JSON</a>
            : <span>JSON</span>}</div><pre ref={outputRef} tabIndex={0} aria-label="Simulated JSON event output">{eventJSON.split(/("[^"]*"(?=:))/g).map((part,i)=>i % 2 ? <span className="log-key" key={i}>{part}</span> : part)}</pre></div>
          <span className="lab-outcome" role="status">{step === systems.length ? flow.stage+' · '+flow.result+' · '+systems.length+' systems processed' : run ? 'Processing employee event…' : 'Ready to simulate'}</span>
        </div>
      </div>
    </div>
  </section>;
}

function tilt(event) {
  if (event.pointerType !== 'mouse' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const card = event.currentTarget;
  const rect = card.getBoundingClientRect();
  card.style.setProperty('--tilt-x', ((event.clientY - rect.top) / rect.height - .5) * -4+'deg');
  card.style.setProperty('--tilt-y', ((event.clientX - rect.left) / rect.width - .5) * 4+'deg');
}

export function Experience() {
  return <section id="experience" className="section wrap lab-section" aria-labelledby="experience-heading">
    <Heading><span id="experience-heading">What I’m working on.</span></Heading>
    <p className="lab-lede">I work through access rules in Saviynt, connect directories in my SailPoint lab, and use Java and SQL to check the results.</p>
    <ol className="lab-timeline">{experience.map(item => <li key={item.title}><article onPointerMove={tilt} onPointerLeave={e => {e.currentTarget.style.removeProperty('--tilt-x');e.currentTarget.style.removeProperty('--tilt-y');}}>
      <div><p className="lab-caption">{item.subtitle}</p><h3>{item.title}</h3></div>
      <div><p>{item.copy}</p><ul className="lab-tags">{item.tags.map(tag => <li key={tag}>{tag}</li>)}</ul></div>
    </article></li>)}</ol>
  </section>;
}

export function Skills() {
  const [list, setList] = useState(() =>
    window.matchMedia('(max-width: 620px), (prefers-reduced-motion: reduce)').matches
  );
  const [category, setCategory] = useState(0);
  const [offset, setOffset] = useState(0);
  const drag = useRef(null);
  const [, tags] = groups[category];
  function rotate(delta) { setOffset(previous => (previous + delta + tags.length) % tags.length); }
  function dragOrbit(event) {
    if (drag.current === null) return;
    const distance = event.clientX - drag.current;
    if (Math.abs(distance) < 36) return;
    rotate(Math.sign(distance));
    drag.current = event.clientX;
  }
  return <section id="skills" className="section wrap lab-section" aria-labelledby="skills-heading">
    <Heading><span id="skills-heading">My technical toolkit.</span></Heading>
    <div className="lab-skill-box">
      <div className="lab-console-head"><h3>Skill explorer</h3><div className="lab-segment" role="group" aria-label="Skill view">{['Orbit','List'].map((name,i) => <button key={name} type="button" aria-pressed={list===Boolean(i)} onClick={()=>setList(Boolean(i))}>{name}</button>)}</div></div>
      {list ? <div className="lab-skill-list">{groups.map(([name, items]) => <article key={name}><h4>{name}</h4><ul className="lab-tags">{items.map(item => <li key={item}>{item}</li>)}</ul></article>)}</div> :
        <div className="lab-skill-layout"><div className="lab-categories" role="group" aria-label="Skill categories">{groups.map(([name],i) => <button key={name} type="button" aria-pressed={category===i} onClick={()=>{setCategory(i);setOffset(0);}}>{name}<span aria-hidden="true">↗</span></button>)}</div>
          <div className="lab-orbit-panel">
            <div className="lab-orbit" aria-label={groups[category][0]+' skill orbit'} onPointerDown={e=>{drag.current=e.clientX;e.currentTarget.setPointerCapture(e.pointerId);}} onPointerMove={dragOrbit} onLostPointerCapture={()=>{drag.current=null;}}>
              <div className="lab-ring one"/><div className="lab-ring two"/><div className="lab-ring three"/><div className="lab-orbit-core" aria-hidden="true"/>
              <ul>{tags.map((tag,i)=>{
                const slot = (i + offset) % tags.length;
                // One centered label and two mirrored columns leave room for wrapped names.
                const rows = (tags.length - 1) / 2;
                const right = slot <= rows;
                const row = right ? slot : tags.length - slot;
                const x = slot === 0 ? 50 : right ? 80 : 20;
                const y = slot === 0 ? 11 : 33 + (row - 1) * 52 / (rows - 1);
                return <li key={tag} style={{left:x+'%',top:y+'%',transform:'translate(-50%,-50%)'}}>{tag}</li>;
              })}</ul>
            </div>
            <div className="lab-orbit-buttons"><button type="button" aria-label="Rotate skill orbit left" onClick={()=>rotate(-1)}>←</button><span>Rotate orbit</span><button type="button" aria-label="Rotate skill orbit right" onClick={()=>rotate(1)}>→</button></div>
          </div>
        </div>}
    </div>
  </section>;
}
