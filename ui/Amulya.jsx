import React, {useEffect, useRef, useState} from 'react';
import {useModal} from './useModal';
import './amulya.css';
import emojiReference from '../assets/img/amulya-emoji-reference.webp';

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

function Surprise({close}) {
  const dialog = useRef(null);
  const [answer, setAnswer] = useState(null);
  const yes = answer === 'yes';
  const no = answer === 'no';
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
    {yes && <Hearts/>}
    <div className="love-card" data-celebrating={yes || undefined}>
      <div className="love-corners" aria-hidden="true"><span>✧</span><span>✧</span><span>✧</span><span>✧</span></div>
      <div className="love-symbol" key={String(yes)} aria-hidden="true">
        <span className="love-sparkle">✦</span><Heart/><span className="love-sparkle">✦</span>
      </div>
      <h2 id="love-title" aria-live="polite" aria-label={yes ? "I Love youuu!🫠❤️" : undefined}>{yes ? <>I Love youuu!<span className="love-emojis" aria-hidden="true" style={{backgroundImage: `url("${emojiReference}")`}}>🫠❤️</span></> : no ? 'Sorry, you missed your chance!' : 'Are U Amulya?'}</h2>
      <div className="love-divider" aria-hidden="true">✧</div>
      {!no && <div className="love-options">
        {yes ? <button type="button" key="close" autoFocus onClick={close}>Close</button> : <>
          <button type="button" onClick={() => setAnswer('yes')}>Yes</button>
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
