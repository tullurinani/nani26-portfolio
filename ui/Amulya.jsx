import React, {useRef, useState} from 'react';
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
      return <i key={i} style={{
        '--x': x + '%', '--burst': (50-x) + 'vw',
        '--size': 10 + i*13%34 + 'px', '--turn': (i%2 ? 1 : -1)*(60+i*23%200) + 'deg',
        animationDelay: (i%5)*.40 + (i%7)*.045 + 's',
        animationDuration: 2.7 + (i%9)*.19 + 's'
      }}><Heart/></i>;
    })}
  </div>;
}

function Surprise({close}) {
  const dialog = useRef(null);
  const [yes, setYes] = useState(false);
  useModal(dialog, '[data-dismiss]');
  return <dialog ref={dialog} className="love-dialog" aria-labelledby="love-title"
    onCancel={event => { event.preventDefault(); close(); }}
    onClick={event => { if (event.target === dialog.current) close(); }}>
    {yes && <Hearts/>}
    <div className="love-card" data-celebrating={yes || undefined}>
      <div className="love-symbol" key={String(yes)} aria-hidden="true">
        <span className="love-sparkle">✦</span><Heart/><span className="love-sparkle">✦</span>
      </div>
      <h2 id="love-title" aria-live="polite" aria-label={yes ? "I Love youuu!🫠❤️" : undefined}>{yes ? <>I Love youuu!<span className="love-emojis">🫠❤️</span></> : 'Are U Amulya?'}</h2>
      <div className="love-divider" aria-hidden="true">✧</div>
      <div className="love-options">
        {yes ? <button type="button" key="close" autoFocus onClick={close}>Close</button> : <>
          <button type="button" onClick={() => setYes(true)}>Yes</button>
          <button type="button" data-dismiss="" onClick={close}>No</button>
        </>}
      </div>
    </div>
  </dialog>;
}

export default function Amulya() {
  const [open, setOpen] = useState(false);
  return <>
    <button type="button" className="love-trigger" aria-haspopup="dialog" onClick={() => setOpen(true)}>
      <Heart/> Are U Amulya?
    </button>
    {open && <Surprise close={() => setOpen(false)}/>}
  </>;
}
