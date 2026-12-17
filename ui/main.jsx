import {Atlas} from './Orbit';
import {contactDraft} from './contact.js';
import {noteHash, parseNoteHash} from './NoteLinks.js';
import {useModal} from './useModal';
import {closePanel} from './panelMotion';
import React, {useEffect, useRef, useState} from 'react';
import {createRoot} from 'react-dom/client';
import {MotionConfig, motion, useScroll, useTransform, useReducedMotion} from 'framer-motion';
import Lenis from 'lenis';
import {navigateToSection} from './navigation';
import 'lenis/dist/lenis.css';
import './main.css';
import HeroArt from './HeroArt';
import {About, Experience, Skills} from './Labs';
import Projects, {projects} from './Projects';
import Notes from './Notes';
import {notes, searchNotes} from './notes-data';

import './orbit.css';
const Amulya = React.lazy(()=>import('./Amulya').catch(()=>({default:()=> <a href={location.href}>Retry loading surprise</a>})));

const profile = {
  email: 'tullurinani26@gmail.com', phone: '+91 76758 51745',
  github: 'https://github.com/tullurinani', linkedin: 'https://www.linkedin.com/in/nanitulluri/',
  whatsapp: 'https://wa.me/917675851745', resume: './assets/Nani-Tulluri-Resume.pdf'
};
const sections = [['About','about'],['IAM lab','atlas'],['Practice labs','experience'],['Skills','skills'],['Projects','projects'],['Learning notes','notes'],['Contact','contact']];
const glyphs = {
  sun: <><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/></>,
  moon: <path d="M20 15a9 9 0 0 1-11-12 9 9 0 1 0 11 12Z"/>,
  arrow: <path d="M5 12h14m-6-6 6 6-6 6"/>, external: <path d="M6 18 18 6M6 6h12v12"/>,
  search: <><circle cx="10" cy="10" r="6.5"/><path d="m15 15 5 5"/></>,
  layers:<><path d="m3 8 9-5 9 5-9 5zM3 12l9 5 9-5M3 16l9 5 9-5"/></>,
  menu:<path d="M3 6h18M3 12h18M3 18h18"/>,
  pin:<><path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2"/></>,
  shield:<><path d="m12 2 8 3v6c0 5-4 8-8 11-4-3-8-6-8-11V5z"/><path d="m8 12 3 3 5-6"/></>,
  copy:<><rect x="8" y="8" width="12" height="13" rx="2"/><path d="M15 5V3H3v13h2"/></>
};
function Icon({name}){return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{glyphs[name]}</svg>}
function Socials(){return <div className="socials">{[['LinkedIn',profile.linkedin],['GitHub',profile.github],['Email','mailto:'+profile.email],['WhatsApp',profile.whatsapp]].map(([label,url])=><a key={label} href={url}>{label}<Icon name="external"/></a>)}</div>}

function Contact({copy,notify}){
  async function draft(e){
    e.preventDefault();
    for (const field of ['name','message']) {
      const control = e.currentTarget.elements.namedItem(field);
      if (!control.value.trim()) {
        control.setCustomValidity(field === 'name' ? 'Enter your name.' : 'Enter a message.');
        control.reportValidity();
        return;
      }
    }
    const {text, href} = contactDraft(profile.email, Object.fromEntries(new FormData(e.currentTarget)));
    if (e.nativeEvent.submitter?.value === 'copy') {
      try {
        await navigator.clipboard.writeText(text);
        notify('Draft copied. Paste it into your email app.');
      } catch {
        notify('Clipboard unavailable. Select the text in the form to copy it.');
      }
      return;
    }
    window.location.href=href;
    notify('Email draft requested. Send it from your email app.');
  }
  return <section className="section wrap" id="contact"><p className="eyeline">Contact</p><div className="contact-layout"><div><h2>Let’s connect.</h2><p className="bodytext">Have a question about my IAM labs or a role in identity security? I’d love to hear from you.</p><div className="dock">{[['Email',profile.email,'mailto:'+profile.email],['Phone',profile.phone,'tel:+917675851745']].map(([label,value,href])=><div key={label}><a href={href}>{value}</a><button aria-label={'Copy '+label} onClick={()=>copy(value)}><Icon name="copy"/></button></div>)}</div><Socials/></div>
    <motion.form onInput={e=>e.target.setCustomValidity?.('')} onSubmit={draft} initial={false} className="contact-form">
      <label>Your name<input name="name" autoComplete="name" maxLength={90} required/></label>
      <label>Email address<input name="email" type="email" autoComplete="email" maxLength={254} required/></label>
      <label>Message<textarea name="message" rows="3" maxLength={1600} required/></label>
      <button className="primary" type="submit">Open email draft <Icon name="arrow"/></button>
      <button className="secondary" type="submit" value="copy">Copy email draft</button>
      <small>Open your email app or copy the draft. You choose when to send it.</small>
    </motion.form></div></section>
}

function normalizeSearch(value) {
  return value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim();
}

function Palette({close,openReader,openProject,copy,navigate}){
  const ref=useRef(null);
  const [query,setQuery]=useState('');
  const resultList = useRef(null);
  useEffect(() => {
    resultList.current.scrollTop = 0;
  }, [query]);
  useModal(ref, 'input');
  const actions=[...sections.map(([label,id])=>({label:'Go to '+label,fn:()=>requestAnimationFrame(()=>navigate(id))})),
    {label:'Copy email',keywords:'e-mail mail address',fn:()=>copy(profile.email)},{label:'Copy phone',keywords:'mobile number',fn:()=>copy(profile.phone)},
    {label:'Download Resume PDF',keywords:'cv',fn:()=>{const a=document.createElement('a');a.href=profile.resume;a.download='Nani-Tulluri-Resume.pdf';a.click()}}];
  const term = query.trim();
  const projectMatches = projects.filter(project => {
    const index = normalizeSearch([project.name,project.label,...project.tools].join(' '));
    return term && normalizeSearch(term).split(/\s+/).every(word => index.includes(word));
  }).map(project => ({label:project.name,project:true,fn:()=>openProject(project)}));
  const results=[...actions.filter(a=>normalizeSearch(a.label+' '+(a.keywords || '')).includes(normalizeSearch(term))),...projectMatches,...(term?searchNotes(term):notes).map(n=>({label:n.title,fn:()=>openReader(n.id),note:true}))];
  function run(item){ref.current.close();close();item.fn()}
  const dismiss=()=>closePanel(ref.current,close);
  return <dialog className="palette" ref={ref} aria-labelledby="palette-title" onCancel={e=>{e.preventDefault();dismiss()}} onClick={e=>{if(e.target===ref.current)dismiss()}}><div data-lenis-prevent><header><h2 id="palette-title">Command palette</h2><button onClick={dismiss}>Close</button></header><label className="cmd-input"><Icon name="search"/><input autoFocus placeholder="Search projects, notes or actions…" aria-label="Search commands" value={query} onChange={e=>setQuery(e.target.value)} onKeyDown={e=>{if(e.nativeEvent.isComposing)return;
    if(e.key==='Enter'&&results[0]){e.preventDefault();run(results[0]);}
    if(e.key==='ArrowDown'||e.key==='ArrowUp'){
      e.preventDefault();
      ref.current.querySelector(e.key==='ArrowDown'?'.results button':'.results button:last-child')?.focus();
    }}}/></label><span className="sr-only" role="status">{results.length} results. Use the arrow keys to browse.</span><div className="results" ref={resultList} onKeyDown={e=>{if(!['ArrowDown','ArrowUp'].includes(e.key))return;e.preventDefault();const row=e.target.closest('button');const next=e.key==='ArrowDown'?row?.nextElementSibling:row?.previousElementSibling;
    (next || ref.current.querySelector('input'))?.focus()}}>{results.map(item=><button key={item.label} onClick={()=>run(item)}><span>{item.label}</span><small>{item.note?'Note':item.project?'Project':'Action'}</small></button>)}{!results.length&&<p>No matches. Try “JDBC” or “email”.</p>}</div></div></dialog>
}

function ScrollNetwork(){
  const {scrollYProgress}=useScroll();
  const y=useTransform(scrollYProgress,[0,1],['0%','-24%']);
  const rotate=useTransform(scrollYProgress,[0,1],[-12,22]);
  const reduced=useReducedMotion();
  return <div className="ambient-net" aria-hidden="true"><motion.svg viewBox="0 0 160 470" style={reduced?{}:{y,rotate}}>
    <path d="m18 18 99 74-64 81 83 58-102 81 65 93M18 18l35 155-19 139m83-220 19 139-37 174"/>
    {[[18,18],[117,92],[53,173],[136,231],[34,312],[99,405]].map(([cx,cy])=><circle key={cy} cx={cx} cy={cy} r="3.5"/>)}
  </motion.svg></div>
}

const showSurprise = /^\/amulya(?:\/index\.html|\/)?$/.test(location.pathname);
const sectionHref = id => (showSurprise ? location.pathname + location.search : '') + '#' + id;

function App(){
  const [light,setLight]=useState(() => document.documentElement.dataset.theme !== 'dark');
  const [activeProject,setActiveProject] = useState(null);
  const [brief,setBrief]=useState(false),[menu,setMenu]=useState(false),[palette,setPalette]=useState(false),[openNote,setOpenNote]=useState(null),[toast,setToast]=useState('');
  const timer=useRef(), scrollController=useRef(null), reduced=useReducedMotion();
  // A wrapped header must leave anchored headings visible at larger text sizes.
  useEffect(() => {
    const header = document.querySelector('.topbar');
    const observer = new ResizeObserver(() => {
      document.documentElement.style.setProperty('--header-offset', (header.offsetHeight + 4) + 'px');
    });
    observer.observe(header);
    return () => observer.disconnect();
  }, []);
  const menuButton = useRef(null);
  const primaryNav = useRef(null);
  useEffect(() => {
    if (!menu) return;
    const desktop = matchMedia('(min-width: 1051px)');
    const dismiss = event => {
      if (!primaryNav.current?.contains(event.target) && !menuButton.current?.contains(event.target)) setMenu(false);
    };
    const resize = () => { if (desktop.matches) setMenu(false); };
    primaryNav.current?.querySelector('a')?.focus({preventScroll:true});
    document.addEventListener('pointerdown', dismiss);
    document.addEventListener('focusin', dismiss);
    desktop.addEventListener('change', resize);
    return () => {
      document.removeEventListener('pointerdown', dismiss);
      document.removeEventListener('focusin', dismiss);
      desktop.removeEventListener('change', resize);
    };
  }, [menu]);
  const navigate=id=>navigateToSection(id,scrollController.current);
  useEffect(() => {
    const theme = light ? 'light' : 'dark';
    document.documentElement.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]').content = light ? '#f1f7fc' : '#070e1c';
    try { localStorage.setItem('nani-theme', theme); } catch {}
  }, [light]);
  useEffect(()=>{
    const scroller = reduced ? null : new Lenis({autoRaf:true,allowNestedScroll:true,prevent:node=>node instanceof Element && !!node.closest('dialog[open]')});
    scrollController.current = scroller;
    function intercept(event) {
      if (event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target.closest?.('a[href]');
      if (!link || link.origin !== location.origin || link.pathname !== location.pathname || link.search !== location.search) return;
      const id = link?.hash.slice(1);
      if (!id || !document.getElementById(id)) return;
      event.preventDefault();
      navigateToSection(id,scroller);
    }
    document.addEventListener('click',intercept);
    return ()=>{document.removeEventListener('click',intercept);scroller?.destroy();scrollController.current=null;};
  },[reduced]);
  useEffect(()=>{const handler=e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();if(e.repeat || e.isComposing || document.querySelector('dialog[open]:not(.palette)'))return;
    if(primaryNav.current?.contains(document.activeElement))menuButton.current?.focus();
    setMenu(false);setPalette(v=>!v)}if(e.key==='Escape' && menuButton.current?.getAttribute('aria-expanded')==='true'){setMenu(false);menuButton.current.focus()}};window.addEventListener('keydown',handler);return()=>window.removeEventListener('keydown',handler)},[]);
  useEffect(() => {
    function followHash() {
      const id = parseNoteHash(location.hash);
      setOpenNote(id);
      if (id === null && location.hash.startsWith('#notes/')) {
        history.replaceState(history.state, '', sectionHref('notes'));
        navigateToSection('notes', null, false);
        notify('Study note unavailable. Search the library below.');
      }
      if (id !== null) {
        setPalette(false);
        setActiveProject(null);
        setMenu(false);
        navigateToSection('notes', null, false);
      }
    }
    followHash();
    const frame = requestAnimationFrame(() => document.getElementById(location.hash.slice(1))?.scrollIntoView());
    window.addEventListener('hashchange', followHash);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('hashchange', followHash);
    };
  }, []);
  function selectNote(id) {
    if (parseNoteHash(location.hash) !== null) history.replaceState(history.state, '', sectionHref(id === null ? 'notes' : noteHash(id).slice(1)));
    setOpenNote(id);
  }
  function notify(message){setToast(message);clearTimeout(timer.current);timer.current=setTimeout(()=>setToast(''),3400)}
  async function copy(value){try{await navigator.clipboard.writeText(value);notify('Copied '+value)}catch{notify('Copy unavailable. Select the contact text to copy it manually.')}}
  const briefButton = useRef(null);
  const returnPosition = useRef(0);
  function toggleBrief(){
    setMenu(false);
    if (!brief) returnPosition.current = window.scrollY;
    setBrief(!brief);
    requestAnimationFrame(() => {
      if (!brief) return navigateToSection('brief',scrollController.current,false);
      if (scrollController.current) scrollController.current.scrollTo(returnPosition.current,{immediate:true});
      else window.scrollTo({top:returnPosition.current,behavior:'instant'});
      briefButton.current?.focus({preventScroll:true});
    });
  }
  return <MotionConfig reducedMotion="user"><a href={sectionHref('main')} className="skip">Skip to content</a>
  <header className="topbar"><div className="wrap navrow"><a href={sectionHref('home')} className="wordmark">Nani Tulluri<span className="brand-dot">.</span></a>
    <nav id="primary-nav" ref={primaryNav} aria-label="Primary" className={menu?'opened':''}>{sections.map(([label,id])=><a href={sectionHref(id)} key={id} onClick={()=>setMenu(false)}>{label}</a>)}</nav>
    <div className="navtools"><button ref={briefButton} aria-label="Recruiter quick brief" className="brief-toggle" aria-expanded={brief} aria-controls={brief?'brief':undefined} onClick={toggleBrief}><Icon name="layers"/><span>Quick brief</span></button><button onClick={()=>setPalette(true)} aria-label="Open command palette (Control or Command K)" aria-haspopup="dialog" aria-keyshortcuts="Control+k Meta+k" title="Command palette"><Icon name="search"/></button><button aria-label={light?'Use dark theme':'Use light theme'} title={light?'Use dark theme':'Use light theme'} onClick={()=>setLight(value => !value)}><Icon name={light?'moon':'sun'}/></button><button className="hamb" ref={menuButton} aria-controls="primary-nav" aria-expanded={menu} aria-label="Toggle navigation" onClick={()=>setMenu(!menu)}><Icon name="menu"/></button></div></div></header>
  <ScrollNetwork/><main id="main">{brief&&<section className="quick wrap" id="brief"><div><p className="eyeline">Recruiter quick brief</p><h2>Nani at a glance</h2><p>Identity governance and application integration · Hyderabad</p><strong>Saviynt EIC · SailPoint IdentityIQ · Java · SQL</strong><p>{projects.length} selected projects · {notes.length} study notes · B.Tech, Data Science (2026)</p></div><div className="quick-actions"><a className="primary" download href={profile.resume}>Download Resume <Icon name="arrow"/></a><a href={'mailto:'+profile.email}>Email Nani ↗</a><button onClick={toggleBrief}>Close brief</button></div></section>}
  <section className="hero" id="home"><div className="hero-inner wrap">{showSurprise && <React.Suspense fallback={null}><Amulya/></React.Suspense>}
    <motion.div className="hero-copy" initial={reduced?false:{opacity:0,y:12}} animate={{opacity:1,y:0}} transition={{duration:.48}}>
      <p className="eyeline hero-kicker"><i className="signal"/> Identity &amp; access management</p>
      <h1>Nani<br/><span>Tulluri<span className="name-dot">.</span></span></h1>
      <p className="role">Saviynt EIC <span>/</span> SailPoint IdentityIQ</p>
      <p className="hero-lede">I’m a Trainee Software Engineer in Hyderabad. In my labs, I trace access requests from the first approval to the permissions that change on an account.</p>
      <div className="hero-actions"><a className="primary" href={sectionHref('projects')}>Explore my work <Icon name="arrow"/></a><a className="secondary" href={profile.resume} download="Nani-Tulluri-Resume.pdf">Download Resume <Icon name="arrow"/></a></div><Socials/>
    </motion.div><HeroArt light={light}/>
  </div><div className="hero-meta wrap"><div><Icon name="pin"/><span>Based in<strong>Hyderabad, India</strong></span></div><div><Icon name="shield"/><span>Core tools<strong>Java, SQL &amp; JDBC</strong></span></div><div><Icon name="layers"/><span>Education<strong>B.Tech, Data Science · 2026</strong><small>Malla Reddy Engineering College</small></span></div></div></section>
  <About/><Atlas/><Experience/><Skills/><Projects active={activeProject} setActive={setActiveProject}/><Notes openNote={openNote} setOpenNote={selectNote}/><Contact copy={copy} notify={notify}/></main>
  <footer className="site-foot wrap"><span>Nani Tulluri</span><a href={sectionHref('home')}>Back to top ↑</a></footer>
  {palette&&<Palette openProject={setActiveProject} navigate={navigate} close={()=>setPalette(false)} copy={copy} openReader={setOpenNote}/>}<div role="status" className={toast?'toast':'sr-only'}>{toast}</div>
  </MotionConfig>
}
createRoot(document.getElementById('root')).render(<App/>);
