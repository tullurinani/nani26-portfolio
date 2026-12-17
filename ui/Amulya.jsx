import React, {useEffect, useRef, useState} from 'react';
import {useModal} from './useModal';
import './amulya.css';

function Heart() {
  return <svg viewBox="0 0 32 30" aria-hidden="true" focusable="false">
    <path fill="currentColor" d="M16 29C13 26 1 18 1 9.6 1 .7 11-2 16 5.4 21-2 31 .7 31 9.6 31 18 19 26 16 29Z"/>
  </svg>;
}

function Hearts() {
  return <div className="love-rain" aria-hidden="true">
    {Array.from({length:64}, (_,i) => {
      const x = (i * 37) % 101;
      return <i key={i} className={i%7 === 6 ? "love-rain-spark" : undefined} style={{
        '--x': x + '%', '--burst': (50-x) + 'vw',
        '--size': 10 + i*13%34 + 'px', '--turn': (i%2 ? 1 : -1)*(60+i*23%200) + 'deg',
        animationDelay: (i%5)*.40 + (i%7)*.045 + 's',
        animationDuration: 2.7 + (i%9)*.19 + 's'
      }}>{i%7 === 6 ? "✦" : <Heart/>}</i>;
    })}
  </div>;
}

const memories = [
  3329, 3335, 3330, 3334, 3326, 3331, 'clip', 3333, 3343, 3332,
  3338, 3341, 3327, 3339, 3336, 3342, 3328, 3340, 3344
];

function FallingMemories() {
  const [falling, setFalling] = useState(false);
  useEffect(() => {
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let timer;
    let endTimer;
    function start() {
      clearTimeout(timer);
      clearTimeout(endTimer);
      if (motion.matches) setFalling(false);
      else timer = window.setTimeout(() => {
        setFalling(true);
        endTimer = window.setTimeout(() => setFalling(false), 16000);
      }, 750);
    }
    start();
    motion.addEventListener('change', start);
    return () => {
      clearTimeout(timer);
      clearTimeout(endTimer);
      motion.removeEventListener('change', start);
    };
  }, []);
  if (!falling) return null;

  return <div className="love-memories" aria-hidden="true">
    {memories.map((memory, index) => {
      const lane = (index * 3) % 5;
      const side = index % 2 ? 'right' : 'left';
      return <div key={memory} className="love-memory" style={{
        [side]: (4 + lane * 10) + '%',
        '--tilt': (side === 'left' ? -1 : 1) * (7 + lane * 3) + 'deg',
        '--drift': (side === 'left' ? 1 : -1) * (12 + lane * 4) + 'px',
        animationDelay: index * .43 + 's',
        animationDuration: 5.8 + (index % 4) * .55 + 's'
      }}>
        {memory === 'clip' ? (
          <video src="./amulya/memories/clip.mp4" autoPlay playsInline muted loop preload="metadata"/>
        ) : (
          <img src={'./amulya/memories/' + memory + '.webp'} alt="" decoding="async"/>
        )}
      </div>;
    })}
  </div>;
}

function Sky(){
  return <div className="night" aria-hidden="true">
    <div className="stars">{Array.from({length:112},(_,i)=><i key={i} style={{
      left:(i*61.8%100)+'%',top:(i*i*7.33%74)+'%',animationDelay:-(i%8)/3+'s'
    }}/>)}</div>
    <div className="moon"/>
    <svg viewBox="0 0 1440 450" preserveAspectRatio="none">
      <defs>
        <linearGradient id="lake" x2="0" y2="1"><stop stopColor="#dc97b0"/><stop offset="1" stopColor="#191536"/></linearGradient>
        <g id="flower"><path d="M0 0 Q-18 30 3 100" stroke="#6787a1" strokeWidth="2" fill="none"/>
          {Array.from({length:7},(_,i)=><ellipse key={i} cy="-11" rx="6" ry="12" fill="#ffb5ce" opacity=".84" transform={'rotate('+i*360/7+')'}/>)}
          <circle r="5" fill="#ffeabd"/>
        </g>
      </defs>
      <path fill="#775488" d="M0 30L115 138 205 82 452 211 650 166 926 199 1241 74 1440 194V450H0Z"/>
      <path fill="#503d71" d="M0 50L185 195 290 160 645 278 840 245 965 258 1138 173 1230 204 1440 72V450H0Z"/>
      <path fill="url(#lake)" d="M0 278H1440V450H0Z"/>
      {Array.from({length:25},(_,i)=><path key={i} stroke="#ffe3cd" opacity=".35" strokeWidth="2" d={'M'+(1120+45*Math.sin(i))+' '+(280+i*6)+'h'+(40+i*3)}/>)}
      <path fill="#191831" d="M0 151Q80 250 365 289L240 313Q435 347 645 450H0ZM1440 195Q1350 280 1030 302L1300 317Q1210 365 882 450H1440Z"/>
      {Array.from({length:38},(_,i)=><use key={i} href="#flower" x={i%2?1440-i*10:i*10} y={365+65*Math.sin(i*12)*Math.cos(i*.4)+i*.9}/>)}
    </svg>
    <div className="wing"/><div className="wing second"/>
  </div>
}

function Gallery({onBrowse}){
  const [index,select]=useState(0);
  const [broken,fail]=useState(false);
  const start=useRef(null);
  function move(to){
    onBrowse();
    fail(false);
    select((to+memories.length)%memories.length);
  }
  return <div className="album" role="group" aria-label="Our memories" onKeyDown={e=>{
    if(e.target.tagName==='VIDEO') return;
    if(e.key==='ArrowLeft') move(index-1);
    if(e.key==='ArrowRight') move(index+1);
  }}>
    <div className="prints" onTouchStart={e=>start.current=e.touches[0].clientX}
      onTouchEnd={e=>{
        if(start.current===null) return;
        const dx=e.changedTouches[0].clientX-start.current;
        if(Math.abs(dx)>45)move(index-Math.sign(dx));
        start.current=null;
      }}>
      {[-1,1,0].map(offset=>{
        const id=(index+offset+memories.length)%memories.length;
        const src='./amulya/memories/'+memories[id];
        return <div className="print" key={id} data-offset={offset} aria-hidden={!!offset}>
          {broken&&!offset ? <span>Memory unavailable</span> : memories[id]==='clip' ?
            offset ? <span>▶</span> : <video src={src+'.mp4'} aria-label="Our video" playsInline muted controls preload="metadata" onError={()=>fail(true)}/> :
            <img src={src+'.webp'} alt={offset?'':'Our memory '+(id+1)} onError={offset?undefined:()=>fail(true)}/>}
        </div>
      })}
    </div>
    <div className="album-nav">
      <button aria-label="Previous memory" onClick={()=>move(index-1)}>←</button>
      <span aria-live="polite">{index+1} / {memories.length}</span>
      <button aria-label="Next memory" onClick={()=>move(index+1)}>→</button>
    </div>
    <div className="constellation" aria-label="Memory constellation" role="group">
      {memories.map((id,i)=><button key={id} aria-label={'Memory '+(i+1)} aria-pressed={index===i} onClick={()=>move(i)}>✦</button>)}
    </div>
  </div>
}

function Surprise({close}) {
  const dialog = useRef(null);
  const closeButton = useRef(null);
  const [answer, setAnswer] = useState(null);
  const [effectsStopped, setEffectsStopped] = useState(false);

  function stopEffects() {
    setEffectsStopped(true);
    closeButton.current?.focus({preventScroll: true});
  }
  const yes = answer === 'yes';
  const no = answer === 'no';
  const checkingDate = answer === 'date';
  const [wrongDate, setWrongDate] = useState(false);
  function verifyDate(event) {
    event.preventDefault();
    if (new FormData(event.currentTarget).get('proposalDate') === '2023-01-26') setAnswer('yes');
    else setWrongDate(true);
  }
  useModal(dialog, '[data-dismiss]');
  useEffect(() => {
    if (!no) return;
    dialog.current.focus({preventScroll: true});
    const timer = window.setTimeout(close, 2200);
    return () => window.clearTimeout(timer);
  }, [no, close]);
  return <dialog ref={dialog} className="love-dialog" data-still={effectsStopped||undefined}
    onPointerMove={e=>{
      if(e.pointerType!=='mouse'||effectsStopped)return;
      e.currentTarget.style.setProperty('--pan', (e.clientX/innerWidth-.5)*24+'px');
    }} aria-labelledby="love-title"
    onCancel={event => { event.preventDefault(); close(); }}
    onClick={event => { if (event.target === dialog.current) close(); }}>
    <Sky/>
    {yes && !effectsStopped && <><Hearts/><FallingMemories/></>}
    <div className="love-card" data-celebrating={yes || undefined}>
      <div className="love-corners" aria-hidden="true"><span>✧</span><span>✧</span><span>✧</span><span>✧</span></div>
      <div className="love-symbol" key={String(yes)} aria-hidden="true">
        <span className="love-sparkle">✦</span><Heart/><span className="love-sparkle">✦</span>
      </div>
      <h2 id="love-title" aria-live="polite" aria-label={yes ? "I Love youuu!🫠❤️" : undefined}>{yes ? <>I Love youuu!<span className="love-emojis" aria-hidden="true">🫠❤️</span></>  : no ? 'Sorry, you missed your chance!' : checkingDate ? 'When did I proposed?' : 'Are U Amulya?'}</h2>
      <div className="love-divider" aria-hidden="true">✧</div>
      {yes && <Gallery onBrowse={()=>setEffectsStopped(true)}/>}
      {checkingDate && <form className="love-date love-options" onSubmit={verifyDate}>
        <label htmlFor="love-date">Our proposal date</label>
        <input id="love-date" type="date" name="proposalDate" required autoFocus
          aria-invalid={wrongDate || undefined} aria-describedby={wrongDate ? 'love-date-error' : undefined}
          onInput={() => setWrongDate(false)}/>
        {wrongDate && <p id="love-date-error" role="alert">Only Amulya knows this one. Try again 💕</p>}
        <button type="submit">Verify date</button>
        <button type="button" data-dismiss="" onClick={close}>Cancel</button>
      </form>}
      {!no && !checkingDate && <div className="love-options">
        {yes ? <>
          <button type="button" ref={closeButton} key="close" autoFocus onClick={close}>Close</button>
          {!effectsStopped && (
            <button type="button" className="love-stop" onClick={stopEffects}>Stop animation</button>
          )}
        </> : <>
          <button type="button" onClick={() => setAnswer('date')}>Yes</button>
          <button type="button" data-dismiss="" onClick={() => setAnswer('no')}>No</button>
        </>}
      </div>}
    </div>
  </dialog>;
}

export default function Amulya() {
  const [open, setOpen] = useState(false);
  const close = React.useCallback(() => setOpen(false), []);
  return <>
    <button type="button" className="love-trigger" aria-haspopup="dialog" onClick={() => setOpen(true)}>
      <Heart/> Are U Amulya?
    </button>
    {open && <Surprise close={close}/>}
  </>;
}
