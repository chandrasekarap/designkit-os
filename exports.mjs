import {advancedTokens,advancedCSS,normalizeProject} from './core.mjs';

export function figmaTokens(project) {
  const p=normalizeProject(project), t=advancedTokens(p);
  return {format:'designkit-os-figma',version:1,name:p.name,colors:t.color,semantic:t.semantic,
    numbers:{'font-size':t.typography.fontSize,'line-height':t.typography.lineHeight,'font-weight':t.typography.fontWeight,spacing:t.spacing,radius:t.radius,
      ...Object.fromEntries(Object.entries(t.grid).map(([k,v])=>['grid-'+k,v]))},
    typography:{family:p.font,sizes:t.typography.fontSize}};
}

export const COMPONENTS=[['all','All components'],['button','Button'],['input','Input'],['card','Card'],['badge','Badge'],['alert','Alert']];
const samples={
button:'<div class="dk-row"><button class="dk-button" type="button">Primary action</button><button class="dk-button dk-secondary" type="button">Secondary</button><button class="dk-button" type="button" disabled>Disabled</button></div>',
input:'<label class="dk-field">Email address<input class="dk-input" type="email" name="email" autocomplete="email" placeholder="name@example.com"></label>',
card:'<article class="dk-card"><h2>Project overview</h2><p>A reusable card with your design system tokens.</p><button class="dk-button" type="button">Continue</button></article>',
badge:'<div class="dk-row"><span class="dk-badge dk-success">Success</span><span class="dk-badge dk-warning">Warning</span><span class="dk-badge dk-danger">Danger</span></div>',
alert:'<div class="dk-alert" role="status"><strong>Review needed</strong><p>Confirm the details before proceeding.</p></div>'
};
const react={
button:`export function Button({children,variant="primary",...props}) {
  return <button type="button" {...props} className={"dk-button"+(variant==="secondary"?" dk-secondary":"")}>{children}</button>;
}`,
input:`export function Input({label,...props}) {
  return <label className="dk-field">{label}<input {...props} className="dk-input" /></label>;
}`,
card:`export function Card({title,children}) {
  return <article className="dk-card"><h2>{title}</h2>{children}</article>;
}`,
badge:`export function Badge({children,tone="success"}) {
  const status=["success","warning","danger"].includes(tone)?tone:"success";
  return <span className={"dk-badge dk-"+status}>{children}</span>;
}`,
alert:`export function Alert({title,children}) {
  return <div className="dk-alert" role="status"><strong>{title}</strong><p>{children}</p></div>;
}`
};
const styles=`
.dk-root { color:var(--semantic-text); background:var(--semantic-background); font-family:var(--font-family); font-size:var(--font-size-base); line-height:var(--line-height-normal); padding:var(--spacing-6); }
.dk-root *, .dk-root *::before, .dk-root *::after { box-sizing:border-box; }
.dk-root .dk-row { display:flex; gap:var(--spacing-3); align-items:center; flex-wrap:wrap; }
.dk-root .dk-button, .dk-root .dk-input { font:inherit; border:1px solid var(--semantic-border); border-radius:var(--radius-md); padding:var(--spacing-3) var(--spacing-4); min-height:44px; }
.dk-root .dk-button { background:var(--semantic-primary); color:var(--semantic-on-primary); border-color:var(--semantic-primary); cursor:pointer; font-weight:var(--font-weight-semibold); }
.dk-root .dk-button:not(:disabled):hover { filter:brightness(.92); }
.dk-root .dk-button.dk-secondary, .dk-root .dk-input { background:var(--semantic-surface); color:var(--semantic-text); border-color:var(--semantic-border); }
.dk-root .dk-button:disabled { opacity:.55; cursor:not-allowed; }
.dk-root .dk-button:focus-visible, .dk-root .dk-input:focus-visible { outline:2px solid var(--semantic-text); outline-offset:3px; }
.dk-root .dk-field { display:grid; gap:var(--spacing-2); max-width:26rem; font-weight:var(--font-weight-medium); }
.dk-root .dk-input { width:100%; min-width:0; }
.dk-root .dk-input::placeholder { color:var(--semantic-text-muted); }
.dk-root .dk-card, .dk-root .dk-alert { border:1px solid var(--semantic-border); border-radius:var(--radius-md); padding:var(--spacing-5); background:var(--semantic-surface); }
.dk-root .dk-card { max-width:30rem; box-shadow:var(--shadow); }
.dk-root .dk-card h2 { font-size:var(--font-size-xl); line-height:var(--line-height-tight); margin:0; }
.dk-root .dk-card p { color:var(--semantic-text-muted); }
.dk-root .dk-badge { display:inline-flex; border:1px solid currentColor; padding:var(--spacing-1) var(--spacing-2); border-radius:var(--radius-full); background:var(--semantic-surface); font-size:var(--font-size-sm); font-weight:var(--font-weight-medium); }
.dk-root .dk-success { color:var(--semantic-success); }
.dk-root .dk-warning { color:var(--semantic-warning); }
.dk-root .dk-danger { color:var(--semantic-danger); }
.dk-root .dk-alert { max-width:30rem; border-inline-start:4px solid var(--semantic-warning); }
.dk-root .dk-alert strong { color:var(--semantic-warning); }
.dk-root .dk-alert p { margin:var(--spacing-1) 0 0; }
.dk-root[data-components="all"] { display:grid; grid-template-columns:repeat(auto-fit,minmax(min(100%,24rem),1fr)); gap:var(--spacing-6); align-items:start; }
.dk-root .dk-section { min-width:0; }
.dk-root:not([data-components="all"]) .dk-section + .dk-section { margin-top:var(--spacing-6); }
`;
export function componentCSS(project) {
  return advancedCSS(project).replace(/^:root \{/m,'.dk-root {').replace(/^\[data-theme="dark"\] \{/m,'.dk-root[data-theme="dark"] {')+styles;
}
export function componentMarkup(project,kind='all') {
  if(kind!=='all'&&!Object.hasOwn(samples,kind))throw Error('Unknown component.');
  const keys=kind==='all'?Object.keys(samples):[kind];
  return '<div class="dk-root" data-theme="'+normalizeProject(project).mode+'" data-components="'+kind+'">\n'+keys.map(k=>'  <div class="dk-section">'+samples[k]+'</div>').join('\n')+'\n</div>';
}
export function componentHTML(project,kind='all') {
  return '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>DesignKit components</title>\n<style>\nbody { margin:0; }\n'+componentCSS(project)+'</style>\n</head>\n<body>\n'+componentMarkup(project,kind)+'\n</body>\n</html>\n';
}
export function componentReact(kind='all') {
  if(kind!=='all'&&!Object.hasOwn(react,kind))throw Error('Unknown component.');
  const keys=kind==='all'?Object.keys(react):[kind];
  return 'import React from "react";\nimport "./designkit-components.css";\n\n// Render inside <div className="dk-root" data-theme="light">.\n// Set data-theme="dark" to switch semantic tokens.\n\n'+keys.map(k=>react[k]).join('\n\n')+'\n';
}
