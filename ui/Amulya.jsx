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
          <video src="./assets/img/memories/clip.mp4" autoPlay playsInline muted loop preload="metadata"/>
        ) : (
          <img src={'./assets/img/memories/' + memory + '.webp'} alt="" decoding="async"/>
        )}
      </div>;
    })}
  </div>;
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
  return <dialog ref={dialog} className="love-dialog" aria-labelledby="love-title"
    onCancel={event => { event.preventDefault(); close(); }}
    onClick={event => { if (event.target === dialog.current) close(); }}>
    {yes && !effectsStopped && <><Hearts/><FallingMemories/></>}
    <div className="love-card" data-celebrating={yes || undefined}>
      <div className="love-corners" aria-hidden="true"><span>✧</span><span>✧</span><span>✧</span><span>✧</span></div>
      <div className="love-symbol" key={String(yes)} aria-hidden="true">
        <span className="love-sparkle">✦</span><Heart/><span className="love-sparkle">✦</span>
      </div>
      <h2 id="love-title" aria-live="polite" aria-label={yes ? "I Love youuu!🫠❤️" : undefined}>{yes ? <>I Love youuu!<span className="love-emojis" aria-hidden="true">🫠❤️</span></>  : no ? 'Sorry, you missed your chance!' : checkingDate ? 'When did I proposed?' : 'Are U Amulya?'}</h2>
      <div className="love-divider" aria-hidden="true">✧</div>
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
