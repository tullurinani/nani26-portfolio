import {useModal} from './useModal';
import {closePanel} from './panelMotion';
import React, { useRef, useState } from 'react';
import './projects.css';

const repo = 'https://github.com/tullurinani/nani26-portfolio';
export const projects = [
  {
    name: 'AI Resume Screening & Interview Evaluation', label: 'Application development', motif: 'document',
    intro: 'From a résumé upload to a skill-based interview and a staff review.',
    tools: ['Python', 'Django', 'SQLite / MySQL', 'PDF / DOCX'],
    url: './projects/resume-analyzer/', resource: 'Overview',
    source: 'https://github.com/tullurinani/Resume-Analyzer',
    nodes: [
      ['Upload', 'Candidates submit a PDF or DOCX résumé through the Django application.'],
      ['Parse', 'Document parsers extract text and identify skills for the interview prompts.'],
      ['Interview', 'Rule-based prompts guide the interview. Candidates can submit a video response.'],
      ['Review', 'Staff review the submission and record an evaluation in the database.']
    ]
  },
  {
    name: 'Saviynt EIC — IAM Practice Lab', label: 'Identity governance', motif: 'identity',
    intro: 'Following an identity change through imports, access rules and governance checks.',
    tools: ['Saviynt EIC', 'IGA', 'SoD', 'JML'],
    url: './docs/learning/saviynt-rules-engineering.md', resource: 'Notes',
    link: repo + '/blob/main/docs/learning/saviynt-rules-engineering.md',
    nodes: [
      ['Import', 'An authoritative source supplies identity attributes for the identity warehouse.'],
      ['Evaluate', 'A joiner, mover or leaver event prompts rule evaluation against the updated attributes.'],
      ['Govern', 'Requested access is evaluated against the applicable approval and segregation-of-duties policies.'],
      ['Reconcile', 'Imported target-account data allows the reviewer to compare expected access with actual access.']
    ]
  },
  {
    name: 'SailPoint IdentityIQ & Active Directory Lab', label: 'Directory integration', motif: 'directory',
    intro: 'Mapping directory accounts and database records back to individual identities.',
    tools: ['IdentityIQ', 'LDAP', 'JDBC'],
    url: './docs/learning/sailpoint-application-onboarding.md', resource: 'Notes',
    link: repo + '/blob/main/docs/learning/sailpoint-application-onboarding.md',
    nodes: [
      ['Connect', 'The local IdentityIQ lab connects to directory, JDBC and delimited sources.'],
      ['Map', 'Account schemas identify the account key, identity attributes and entitlements.'],
      ['Aggregate', 'Aggregation reads source records and correlation links accounts to identities.'],
      ['Validate', 'Sample accounts are checked for missing attributes, unmatched identities and incorrect mappings.']
    ]
  },
  {
    name: 'Paddy Crop Disease Detection', label: 'Machine learning', motif: 'crop',
    intro: 'A rice-leaf image classifier with a training pipeline and a Streamlit upload interface.',
    tools: ['TensorFlow / Keras', 'MobileNetV2', 'Streamlit', 'Python'],
    url: './projects/paddy-crop-disease-detection/', resource: 'Overview',
    source: repo + '/tree/main/projects/paddy-crop-disease-detection',
    nodes: [
      ['Dataset', 'A labelled rice-leaf dataset must be supplied in class-specific directories.'],
      ['Train', 'Training produces a MobileNetV2 model and class-name metadata. Weights are required for inference.'],
      ['Upload', 'The Streamlit interface accepts a rice-leaf image and preprocesses it to the model input shape.'],
      ['Rank', 'With a trained model installed, inference ranks the disease classes by predicted probability.']
    ]
  },
  {
    name: 'Driver Drowsiness Detection', label: 'Computer vision', motif: 'eye',
    intro: 'A webcam prototype that tracks eye visibility and alerts on sustained changes.',
    tools: ['Python', 'OpenCV', 'Haar cascades', 'Tkinter'],
    url: './projects/driver-drowsiness-detection/web/', resource: 'Demo page',
    overview: './projects/driver-drowsiness-detection/',
    source: repo + '/tree/main/projects/driver-drowsiness-detection',
    nodes: [
      ['Capture', 'The Python desktop prototype reads video frames from a webcam.'],
      ['Detect', 'OpenCV Haar cascades locate a face and look for visible eyes inside the face region.'],
      ['Measure', 'A timer tracks sustained eye non-detection across frames.'],
      ['Alert', 'The desktop interface signals a possible event. The separate browser demo uses MediaPipe facial landmarks.']
    ]
  },
  {
    name: 'JSON API Lab', label: 'REST integration', motif: 'document',
    intro: 'Practice creating, reading and updating a task in Postman. Compare the response codes for a valid request, a missing token and an invalid JSON field.',
    tools: ['Node.js', 'SQLite', 'JSON', 'Postman'],
    url: repo + '/tree/main/projects/json-api-lab#readme', resource: 'Lab guide',
    nodes: [
      ['Prepare', 'Import the collection from the lab guide. Use fictional tasks and keep the generated token private.'],
      ['Create', 'Send a title and a Boolean completed value. The collection saves the ID returned with 201 Created.'],
      ['Update', 'Send a PATCH request with only the changed field. Read the task again to confirm the change.'],
      ['Delete', 'Delete the task, check for an empty 204 response and verify that reading it now returns 404.']
    ]
  }
];

function Architecture({ project, close }) {
  const dialog = useRef(null);
  const [selected, setSelected] = useState(0);
  useModal(dialog);
  const dismiss=()=>closePanel(dialog.current,close);
  return <dialog ref={dialog} className="prj-dialog" aria-labelledby="architecture-name" onCancel={e=>{e.preventDefault();dismiss()}}
    onClick={e => { if (e.target === dialog.current) dismiss(); }}>
    <div className="prj-dialog-inner" data-lenis-prevent>
      <div className="prj-dialog-bar"><span className="prj-label">Project architecture</span><button aria-label="Close architecture" autoFocus onClick={dismiss}>×</button></div>
      <h3 id="architecture-name">{project.name}</h3>
      <p>{project.intro}</p>
      <ol className="prj-flow" aria-label="Architecture stages">{project.nodes.map(([name], i) =>
        <li key={name}><button aria-pressed={selected === i} onClick={() => setSelected(i)}>{name}</button></li>)}</ol>
      <div className="prj-stage" role="status" aria-atomic="true"><strong>{project.nodes[selected][0]}</strong><p>{project.nodes[selected][1]}</p></div>
      <a href={project.link || project.url}>{project.resource === 'Lab guide' ? 'Open Postman lab guide' : project.resource === 'Notes' ? 'Read lab notes' : project.resource === 'Demo page' ? 'Open browser demo' : 'Read project overview'} ↗</a>
      {project.overview && <a href={project.overview}>Setup and tests ↗</a>}
      {project.source && <a href={project.source}>Source code ↗</a>}
    </div>
  </dialog>;
}

function Card({ project, open }) {
  return <article className="prj-card">
    <div className="prj-card-head"><span aria-hidden="true" className={'prj-icon ' + project.motif}><i/><i/><i/></span>
      <span className="prj-status">{project.resource}</span></div>
    <span className="prj-label">{project.label}</span>
    <h3>{project.name}</h3>
    <p>{project.intro}</p>
    <ul className="prj-tags" aria-label="Technology stack">{project.tools.map(tool => <li key={tool}>{tool}</li>)}</ul>
    <div className="prj-actions"><button aria-haspopup="dialog" onClick={open} aria-label={'View architecture for ' + project.name}>Architecture <span aria-hidden="true">→</span></button>
      {project.overview && <a href={project.overview} aria-label={'Setup and tests for ' + project.name}>Setup and tests ↗</a>}
      <a href={project.link || project.url} aria-label={'Open ' + project.resource + ' for ' + project.name}>{project.resource} ↗</a></div>
  </article>;
}

export default function Projects({active, setActive}) {
  return <section id="projects" className="section wrap" aria-labelledby="projects-heading">
    <div className="prj-heading"><h2 id="projects-heading">Selected projects</h2></div>
    <div className="prj-grid">{projects.map(project => <Card key={project.name} project={project} open={() => setActive(project)} />)}</div>
    {active && <Architecture project={active} close={() => setActive(null)} />}
  </section>;
}
