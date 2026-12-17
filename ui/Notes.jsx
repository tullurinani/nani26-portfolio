import {noteHash} from './NoteLinks.js';
import {useModal} from './useModal';
import {closePanel} from './panelMotion';
import React, { useMemo, useRef, useState } from "react";
import { notes, searchNotes } from "./notes-data.js";
import "./notes.css";

const featuredTags = ["Saviynt", "JML", "JDBC", "SoD", "InterviewPrep"];

function Reader({ note, close, readingList, select }) {
  const ref = useRef(null);
  useModal(ref);
  const position = readingList.indexOf(note);
  const sample = useRef(null);
  const [feedback, setFeedback] = useState('');
  const [manualLink, setManualLink] = useState('');
  const [linkStatus, setLinkStatus] = useState('');
  async function copyLink() {
    const url = new URL(location.pathname, location.origin);
    url.hash = noteHash(note.id);
    try {
      await navigator.clipboard.writeText(url.href);
      setManualLink('');
      setLinkStatus('Note link copied.');
    } catch {
      setManualLink(url.href);
      setLinkStatus('Select and copy the link below.');
    }
  }
  async function copyExample() {
    try {
      await navigator.clipboard.writeText(note.snippet);
      setFeedback('Example copied.');
    } catch {
      if (!sample.current) return;
      const range = document.createRange();
      range.selectNodeContents(sample.current);
      const selection = window.getSelection();
      selection?.removeAllRanges();
      selection?.addRange(range);
      setFeedback('Use the Copy command on the selected example.');
    }
  }
  const dismiss = () => closePanel(ref.current, close);

  return (
    <dialog className="note-reader" ref={ref} aria-labelledby="reader-title"
      data-lenis-prevent="" onCancel={event => { event.preventDefault(); dismiss(); }}
      onClick={event => {
        if (event.target !== ref.current) return;
        const bounds = ref.current.getBoundingClientRect();
        if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) dismiss();
      }}>
      <div className="reader-bar">
        <span>STUDY LIBRARY</span>
        <button type="button" autoFocus onClick={dismiss} aria-label="Close study note">Close <span aria-hidden="true">×</span></button>
      </div>
      <article>
        <div className="note-meta">{note.category} <span>·</span> {note.minutes} min read</div>
        <h2 id="reader-title">{note.title}</h2>
        <p className="reader-intro">{note.excerpt}</p>
        <div className="sample-tools note-share">
          <button type="button" onClick={copyLink}>Copy note link</button>
          <span role="status">{linkStatus}</span>
          {manualLink && <input aria-label="Study note URL" readOnly value={manualLink} onFocus={event => event.target.select()}/>}
        </div>
        <div className="reader-tags">{note.tags.map(tag => <span key={tag}>#{tag}</span>)}</div>
        {note.paragraphs.map(text => <p key={text}>{text}</p>)}
        <figure><figcaption>{note.format}</figcaption><pre><code ref={sample}>{note.snippet}</code></pre>
          <div className="sample-tools">
            <button type="button" onClick={copyExample}>Copy example</button>
            <span role="status">{feedback}</span>
          </div>
        </figure>
        <details className="review-questions">
          <summary>Practice questions ({note.questions.length})</summary>
          <ol>{note.questions.map(question => <li key={question}>{question}</li>)}</ol>
        </details>
        {position >= 0 && readingList.length > 1 && <nav className="reading-order" aria-label="Browse study notes">
          <button type="button" disabled={!position} onClick={() => select(readingList[position-1].id)}>Previous note</button>
          <span>{position + 1} of {readingList.length}</span>
          <button type="button" disabled={position === readingList.length-1} onClick={() => select(readingList[position+1].id)}>Next note</button>
        </nav>}
      </article>
    </dialog>
  );
}

export default function Notes({ openNote, setOpenNote }) {
  const search = useRef(null);
  const firstExtra = useRef(null);
  function toggleList() {
    setExpanded(!expanded);
    if (!expanded) requestAnimationFrame(() => firstExtra.current?.focus());
  }
  function resetFilters() {
    setQuery('');
    setTag('');
    search.current.focus();
  }
  const [query, setQuery] = useState("");
  const [tag, setTag] = useState("");
  const [expanded, setExpanded] = useState(false);
  const results = useMemo(() => searchNotes(query + (tag ? " #" + tag : "")), [query, tag]);
  const filtering = Boolean(query.trim() || tag);
  const visible = expanded || filtering ? results : results.slice(0, 4);
  const current = openNote == null ? null : notes.find(note => note.id === openNote);

  return (
    <section id="notes" className="section wrap notes-section" aria-labelledby="notes-heading">
      
      <h2 id="notes-heading">My study notes</h2>
      <p className="notes-lede">My field notes on identity governance, application integrations and troubleshooting.</p>
      <div className="notes-tools">
        <label className="notes-search">
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></svg>
          <input ref={search} type="search" aria-describedby="notes-search-help" aria-label="Search learning notes by keyword, tag or question" placeholder="Ask a question or search by keyword…" value={query} onChange={event => setQuery(event.target.value)} />
        </label>
        <small className="notes-help" id="notes-search-help">Try “JDBC” or combine a topic with a keyword, like “#Saviynt imports”. Search runs on this device.</small>
        <div className="notes-tags" role="group" aria-label="Filter by topic">
          <button type="button" aria-pressed={tag === ""} onClick={() => setTag("")}>All topics</button>
          {featuredTags.map(t => <button type="button" key={t} aria-pressed={tag === t} onClick={() => setTag(tag === t ? "" : t)}>#{t}</button>)}
        </div>
      </div>
      <p className="notes-result" role="status">{filtering ? results.length + " matching " + (results.length === 1 ? "note" : "notes") : visible.length + " of " + notes.length + " notes"}</p>
      {filtering && <button type="button" className="notes-clear" onClick={resetFilters}>Clear search and filters</button>}
      <div className="notes-list" id="note-results">
        {visible.map((note, index) => (
          <button ref={index === 4 ? firstExtra : null} key={note.id} className="notes-row" type="button" onClick={() => setOpenNote(note.id)}>
            <div><span className="note-meta">{note.category}</span><strong>{note.title}</strong></div>
            <span className="note-time">{note.minutes} min read</span><span className="note-arrow" aria-hidden="true">↗</span>
          </button>
        ))}
      </div>
      {!results.length && <div className="notes-empty">Try another keyword or remove a topic.</div>}
      {!filtering && <button className="notes-more" type="button" aria-expanded={expanded} aria-controls="note-results" onClick={toggleList}>{expanded ? "Show fewer notes" : "Browse all " + notes.length + " notes"} <span aria-hidden="true">{expanded ? "−" : "+"}</span></button>}
      {current && <Reader key={current.id} note={current} readingList={results.includes(current) ? results : notes} select={setOpenNote} close={() => setOpenNote(null)}/>}
    </section>
  );
}
