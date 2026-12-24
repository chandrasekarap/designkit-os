import {figmaTokens,COMPONENTS,componentCSS,componentHTML,componentReact} from './exports.mjs';
import {hex,contrast,perceptualPalette,readableInk,defaultProject,normalizeProject,getPalettes,getSemantic,semanticChecks,contrastStatus,typeScale,spacingScale,gridMetrics,advancedTokens,advancedCSS,interchangeTokens,serializeProject,parseProject,FONT_STACKS,SHADOWS,COLOR_NAMES,SEMANTIC_KEYS} from './core.mjs';
const $=id=>document.getElementById(id);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const title=v=>v.split('-').map(x=>x[0].toUpperCase()+x.slice(1)).join(' ');
const routes=[['overview','Overview','▦'],['colors','Color system','◉'],['type','Typography','Aa'],['layout','Layout & spacing','▤'],['components','Component studio','◇'],['accessibility','Accessibility','◐'],['export','Token export','⇩'],['code','Component code','{}']];
const areas={overview:'Workspace',colors:'Foundations',type:'Foundations',layout:'Foundations',components:'Validate',accessibility:'Validate',export:'Deliver',code:'Deliver'};
const KEY='designkit-os-v2';
const id=()=>globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+Math.random().toString(36).slice(2);
function getStored(){try{const data=JSON.parse(localStorage.getItem(KEY)||'null');if(data?.version!==2||!Array.isArray(data.projects))return null;const projects=data.projects.filter(x=>typeof x.id==='string'&&x.project).slice(0,30).map(x=>({id:x.id,project:normalizeProject(x.project)}));if(projects.length)return {version:2,projects,active:projects.some(x=>x.id===data.active)?data.active:projects[0].id,uiTheme:data.uiTheme==='dark'?'dark':'light'};}catch{}return null;}
let store=getStored()||{version:2,projects:[{id:id(),project:defaultProject('Studio design system')}],active:null,uiTheme:'light'};if(!store.active)store.active=store.projects[0].id;
let gridMode='desktop',exportFormat='css',codeFormat='html',codeComponent='all',dialogMode='new',toastTimer;
let page=routes.some(x=>x[0]===location.hash.slice(1))?location.hash.slice(1):'overview';
const project=()=>store.projects.find(x=>x.id===store.active).project;
function save(){try{localStorage.setItem(KEY,JSON.stringify(store));$('save-indicator').textContent='Saved locally';}catch{$('save-indicator').textContent='Not saved · export backup';}}
function toast(s){$('toast').textContent=s;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').textContent='',3500);}
function setTheme(){document.documentElement.dataset.uiTheme=store.uiTheme;$('ui-theme').setAttribute('aria-pressed',String(store.uiTheme==='dark'));}
function nav(){let prev='';$('nav').innerHTML=routes.map(([key,label,icon])=>{const group=areas[key];let head=group!==prev?'<div class="nav-group">'+group+'</div>':'';prev=group;return head+'<a class="nav-link" href="#'+key+'" '+(page===key?'aria-current="page"':'')+'><span class="nav-icon" aria-hidden="true">'+icon+'</span>'+label+'</a>';}).join('');$('crumb-title').textContent=routes.find(x=>x[0]===page)[1];$('project-list').innerHTML=store.projects.map(x=>'<option value="'+esc(x.id)+'" '+(x.id===store.active?'selected':'')+'>'+esc(x.project.name)+'</option>').join('');}
function openPage(next){if(routes.some(x=>x[0]===next)){if(location.hash.slice(1)!==next)location.hash=next;else {page=next;render();window.scrollTo(0,0);}}}
const btn=(text,action,extra='',style='secondary')=>'<button class="btn '+style+'" data-action="'+action+'" '+extra+'>'+text+'</button>';
const go=(text,route)=>'<button class="text-btn" data-go="'+route+'">'+text+' ↗</button>';
const head=(name,desc,actions='')=>'<div class="page-head"><div><h1>'+name+'</h1><p>'+desc+'</p></div><div class="actions">'+actions+'</div></div>';
const card=(name,desc,body,extra='',cls='')=>'<section class="card '+cls+'"><div class="card-head"><div><h2>'+name+'</h2>'+(desc?'<p>'+desc+'</p>':'')+'</div>'+extra+'</div>'+body+'</section>';
const field=(name,control)=>'<label class="field"><span>'+name+'</span>'+control+'</label>';
const num=(key,value,min,max,step=1)=>'<input type="number" data-key="'+key+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+value+'">';
const select=(key,value,opts)=>'<select data-key="'+key+'">'+opts.map(([v,n])=>'<option value="'+esc(v)+'" '+(String(value)===String(v)?'selected':'')+'>'+esc(n)+'</option>').join('')+'</select>';
const color=(key,value,label)=>'<div class="field"><label>'+esc(label)+'</label><div class="color-input"><input type="color" data-key="'+esc(key)+'" aria-label="'+esc(label)+' color picker" value="'+value+'"><input type="text" data-key="'+esc(key)+'" aria-label="'+esc(label)+' hex" value="'+value+'" maxlength="7" spellcheck="false"></div></div>';
const segments=(name,opts,current)=>'<div class="segmented" role="group" aria-label="'+esc(name)+'">'+opts.map(([k,t])=>'<button type="button" data-action="segment" data-segment="'+esc(name)+'" data-value="'+esc(k)+'" aria-pressed="'+(current===k)+'">'+t+'</button>').join('')+'</div>';
const modeSwitch=p=>segments('mode',[['light','Light'],['dark','Dark']],p.mode);
const pass=(v)=>'<span class="chip '+(v?'pass':'fail')+'">'+(v?'Pass':'Fail')+'</span>';
const dot=c=>'<i class="color-dot" style="background:'+c+'"></i>';
const footer='<footer class="workspace-footer"><span>DesignKit OS 3.0 · MIT licensed · Local-first</span><a href="https://github.com/chandrasekarap/designkit-os/issues" target="_blank" rel="noopener">Report an issue ↗</a></footer>';
function overview(p){const pal=getPalettes(p),s=getSemantic(p),checks=semanticChecks(p),score=checks.filter(x=>x.aa).length;
const stats=[['colors','Color tokens','55','5 palette families'],['type','Type styles','8','Modular scale'],['layout','Layout presets','3','Mobile, tablet, desktop'],['accessibility','Contrast checks',score+'/'+checks.length,'AA normal text · '+p.mode]];
const statHTML=stats.map(([route,label,val,sub])=>'<button class="card stat-card" data-go="'+route+'" style="text-align:left;color:inherit"><span class="arrow">↗</span><div class="stat-label">'+label+'</div><div class="stat-value">'+val+'</div><div class="stat-detail">'+sub+'</div></button>').join('');
const projects=store.projects.map(x=>'<div class="project-row"><div><strong>'+esc(x.project.name)+'</strong><div class="small muted">'+dot(x.project.brand)+(x.id===store.active?'Current workspace':'Saved workspace')+'</div></div>'+ (x.id===store.active?'<span class="chip">Active</span>':'<button class="text-btn" data-action="open-project" data-id="'+esc(x.id)+'">Open</button>')+'</div>').join('');
return head(esc(p.name),'Design system foundations, components and accessibility in one workspace.',btn('Rename','rename')+btn('Duplicate','duplicate')+btn('Export','export-now','','primary'))+
'<section class="overview-hero"><div><h2>Make your tokens work together.</h2><p>Set a palette, define semantic roles and preview your system before sharing it with engineering.</p><div class="actions" style="margin-top:19px">'+btn('Edit color system','go-colors','','primary')+btn('Preview components','go-components')+'</div></div><div><div class="mini-palette">'+[100,300,500,700,900].map(k=>'<div style="background:'+pal.brand[k]+';color:'+readableInk(pal.brand[k])+'">'+k+'</div>').join('')+'</div><div class="mono small muted" style="margin-top:10px">Brand / '+p.brand+'</div></div></section>'+
'<div class="grid four">'+statHTML+'</div><div class="section-top"><h2>System at a glance</h2>'+modeSwitch(p)+'</div><div class="grid">'+
card('Semantic colors','Current '+p.mode+' theme','<div class="inline-token-list">'+['background','surface','text','primary','success','warning','danger'].map(k=>'<div><span class="inline-color" style="background:'+s[k]+'"></span> <span class="small">'+title(k)+'</span></div>').join('')+'</div>',go('Edit','colors'))+
card('Typography','Base '+p.base+'px · ratio '+p.ratio,'<div style="font-family:'+esc(FONT_STACKS[p.font])+'"><div style="font-size:34px;line-height:1.2;font-weight:700">Aa</div><p style="font-size:'+p.base+'px;margin-top:8px">Clear, consistent hierarchy.</p></div>',go('Edit','type'))+
card('Saved projects','Stored in this browser.',projects+'<div class="actions" style="margin-top:13px">'+btn('New project','new')+btn('Import project','import')+(store.projects.length>1?btn('Delete current','delete','','danger'):'')+'</div>', '', 'full')+'</div>';}
function colors(p){const pal=getPalettes(p),s=getSemantic(p);
const palettes=COLOR_NAMES.map(k=>card(title(k)+' palette','', '<div class="swatches">'+Object.entries(pal[k]).map(([step,c])=>'<button class="swatch" data-copy="'+c+'" aria-label="Copy '+k+' '+step+' '+c+'"><span class="swatch-color" style="background:'+c+';color:'+readableInk(c)+'">'+step+'</span><span class="swatch-hex">'+c+'</span></button>').join('')+'</div>',color(k,p[k],title(k)+' base'),'palette-card')).join('');
const semantic='<div class="semantic-grid">'+SEMANTIC_KEYS.map(k=>'<div class="semantic-item"><div class="sample-color" style="background:'+s[k]+'"></div>'+color('semantic.'+p.mode+'.'+k,s[k],title(k))+'</div>').join('')+'</div>';
return head('Color system','Create primitive palettes, then assign practical roles for light and dark themes.',segments('method',[['oklch','Perceptual'],['rgb','RGB']],p.method))+'<div class="stack">'+palettes+card('Semantic roles','Override generated values for this theme. Change the mode to edit its counterpart.',semantic+'<div class="actions" style="margin-top:15px">'+btn('Reset '+p.mode+' overrides','reset-semantic')+go('Check contrast','accessibility')+'</div>',modeSwitch(p))+'</div><p class="notice">Perceptual mode uses OKLCH lightness steps and reduces chroma to stay in sRGB. The original color is preserved at step 500.</p>';}
function typePage(p){const scale=typeScale(p.base,p.ratio),font=esc(FONT_STACKS[p.font]);
return head('Typography','Define a modular type scale and choose a font stack.')+'<div class="grid">'+card('Type settings','Tune base size, ratio and family.','<div class="controls">'+field('Base size (px)',num('base',p.base,10,32))+field('Scale ratio',select('ratio',p.ratio,[[1.125,'1.125 · Major second'],[1.2,'1.2 · Minor third'],[1.25,'1.25 · Major third'],[1.333,'1.333 · Perfect fourth'],[1.5,'1.5 · Perfect fifth']]))+field('Font family',select('font',p.font,[['sans','System sans'],['serif','System serif'],['mono','System mono']]))+'</div><p class="notice">Weight tokens: 400, 500, 600, 700. Line-height tokens: 1.2, 1.5, 1.75.</p>','','full')+card('Type scale','Eight semantic size stops, ready to export.',Object.entries(scale).map(([k,v])=>'<div class="type-row"><strong class="mono small">'+k+'</strong><span class="muted mono small">'+v+' px</span><span class="sample" style="font-size:'+v+'px;font-family:'+font+'">The quick brown fox</span></div>').join(''),go('Export','export'),'full')+'</div>';}
function layoutPage(p){const g=p.grid[gridMode],m=gridMetrics(g),scale=spacingScale(p.unit),r=advancedTokens(p).radius;
const gridControls='<div class="controls">'+['width','columns','gutter','margin'].map(k=>field(title(k)+(k==='columns'?'':' (px)'),num('grid.'+gridMode+'.'+k,g[k],k==='width'?240:k==='columns'?1:0,k==='width'?2560:k==='columns'?24:k==='gutter'?64:160))).join('')+'</div>';
const frame='<div class="grid-visual" style="max-width:'+(g.width+26)+'px;margin:auto"><div class="grid-frame" style="grid-template-columns:repeat('+g.columns+',minmax(0,1fr));column-gap:'+(g.gutter/g.width*100)+'%;padding-inline:'+(g.margin/g.width*100)+'%">'+Array.from({length:g.columns},(_,i)=>'<div class="grid-column">'+(g.columns<=12?i+1:'')+'</div>').join('')+'</div></div>';
const metrics='<div class="metrics"><div class="metric"><small>Container</small><strong>'+m.content+' px</strong></div><div class="metric"><small>Column width</small><strong>'+m.column+' px</strong></div><div class="metric"><small>Gutter</small><strong>'+g.gutter+' px</strong></div></div>';
return head('Layout & spacing','Design responsive columns, consistent spacing, radii and shadows.')+'<div class="grid">'+card('Responsive grid','Preview the proportional grid and its measured dimensions.',gridControls+frame+metrics,segments('grid',[['mobile','Mobile'],['tablet','Tablet'],['desktop','Desktop']],gridMode),'full')+
card('Spacing scale','Set a base unit to generate ten spacing tokens.', '<div class="controls">'+field('Base unit (px)',num('unit',p.unit,2,16))+'</div>'+Object.entries(scale).map(([k,v])=>'<div class="scale-bar-row"><strong class="mono small">'+k+'</strong><span class="mono small muted">'+v+' px</span><div class="scale-bar" style="width:'+v+'px"></div></div>').join(''))+
card('Radius & shadow','Choose consistent corner and elevation styles.','<div class="controls">'+field('Base radius (px)',num('radius',p.radius,0,32))+field('Shadow style',select('shadow',p.shadow,[['none','None'],['soft','Soft'],['medium','Medium'],['strong','Strong']]))+'</div><div class="radius-samples">'+Object.entries(r).map(([k,v])=>'<div><div class="shape" style="border-radius:'+v+'px"></div><strong>'+k+'</strong><div class="muted mono">'+v+'px</div></div>').join('')+'</div><div style="margin:27px 9px 15px;padding:24px;border-radius:'+p.radius+'px;box-shadow:'+SHADOWS[p.shadow]+';border:1px solid var(--line);background:var(--panel)">Elevation preview</div>')+'</div>';}
function components(p){const s=getSemantic(p),radius=p.radius,font=esc(FONT_STACKS[p.font]),base='border-radius:'+radius+'px;font-family:'+font+';font-size:'+p.base+'px;';
const primary='background:'+s.primary+';color:'+s['on-primary']+';border-color:'+s.primary+';'+base;
const secondary='background:'+s.surface+';color:'+s.text+';border-color:'+s.border+';'+base;
const group=(name,inside)=>'<div class="comp-group" style="border-color:'+s.border+'"><h3>'+name+'</h3>'+inside+'</div>';
return head('Component studio','Preview UI specimens using your actual semantic colors, spacing, type and radius.',modeSwitch(p))+
'<div class="grid">'+card('Live preview','These specimens update immediately with your token choices.','<div class="component-canvas" style="background:'+s.background+';color:'+s.text+';font-family:'+font+';font-size:'+p.base+'px;">'+
group('Buttons','<div class="comp-buttons"><button class="comp-btn" data-action="demo" style="'+primary+'">Primary action</button><button class="comp-btn" data-action="demo" style="'+secondary+'">Secondary</button><button class="comp-btn" disabled style="'+secondary+'">Disabled</button></div>')+
group('Form control','<label>Email address<input class="comp-input" type="email" placeholder="name@example.com" style="'+secondary+'"></label>')+
group('Card','<article class="comp-card" style="background:'+s.surface+';border-color:'+s.border+';border-radius:'+radius+'px;box-shadow:'+SHADOWS[p.shadow]+'"><p style="color:'+s['text-muted']+'">PROJECT OVERVIEW</p><h2>Design a better experience.</h2><p style="color:'+s['text-muted']+'">A reusable card with your surface, text and action tokens.</p><div><button data-action="demo" class="comp-btn" style="'+primary+'">Continue</button></div></article>')+
group('Status badges','<div class="comp-badges">'+['success','warning','danger'].map(k=>'<span class="comp-badge" style="color:'+s[k]+';border-color:'+s[k]+';background:'+s.surface+'">'+title(k)+'</span>').join('')+'</div>')+
group('Alert','<div class="comp-alert" style="background:'+s.surface+';border-color:'+s.warning+';border-radius:'+radius+'px"><strong style="color:'+s.warning+'">Review needed</strong><span>Confirm the details before proceeding.</span></div>')+'</div>', '', 'full')+
card('Token bindings','Component color roles for '+p.mode+' theme.','<div class="table-wrap"><table class="data-table"><thead><tr><th>Role</th><th>Value</th></tr></thead><tbody>'+SEMANTIC_KEYS.map(k=>'<tr><td>'+title(k)+'</td><td class="mono">'+dot(s[k])+s[k]+'</td></tr>').join('')+'</tbody></table></div>',go('Edit','colors'))+
card('Component guidance','Starter code for your product.','<p>Export standalone HTML or React components with scoped CSS. Review behavior, states and accessibility before using in production.</p><div class="actions" style="margin-top:16px">'+btn('Export components','go-code','','primary')+btn('Check accessibility','go-accessibility')+'</div>')+'</div>';}
const checksList=[['System status','Does the interface clearly show what is happening?'],['Real-world language','Are labels familiar to intended users?'],['User control','Can people undo, cancel or exit actions?'],['Consistency','Do similar patterns behave consistently?'],['Error prevention','Are avoidable errors prevented?'],['Recognition','Are options visible rather than dependent on memory?'],['Efficiency','Can experienced users complete common tasks easily?'],['Visual clarity','Is unnecessary content removed?'],['Error recovery','Do messages explain a problem and its fix?'],['Help and guidance','Is contextual help available when needed?']];
function accessibility(p){const c=contrastStatus(p.foreground,p.background),rows=semanticChecks(p);
return head('Accessibility','Evaluate text contrast and review core usability principles.')+'<div class="grid">'+card('Contrast checker','Compare any two opaque sRGB colors.','<div class="controls">'+color('foreground',p.foreground,'Foreground')+color('background',p.background,'Background')+'</div><div class="contrast-preview" style="background:'+p.background+';color:'+p.foreground+'"><span>Readability preview</span><strong>Design for everyone.</strong><p>Good contrast helps more people use your product.</p></div><div class="ratio-value">'+c.ratio.toFixed(2)+':1</div>'+[['AA normal text',c.aa],['AA large text',c.aaLarge],['AAA normal text',c.aaa],['AAA large text',c.aaaLarge]].map(([n,v])=>'<div class="rating-row"><span>'+n+'</span>'+pass(v)+'</div>').join('')+'<p class="notice">WCAG text thresholds only. This does not measure overall conformance.</p>',btn('Swap','swap'))+
card('Semantic contrast','Normal text AA checks for your '+p.mode+' theme.','<div class="table-wrap"><table class="data-table"><thead><tr><th>Pair</th><th>Ratio</th><th>AA</th></tr></thead><tbody>'+rows.map(x=>'<tr><td>'+dot(x.fg)+dot(x.bg)+esc(x.label)+'</td><td class="mono">'+x.ratio.toFixed(2)+':1</td><td>'+pass(x.aa)+'</td></tr>').join('')+'</tbody></table></div><p class="notice">Use role overrides to resolve failing pairs.</p>',modeSwitch(p))+
card('UX review checklist','Manual review prompts to discuss with your team.','<div class="progress-track" aria-label="'+p.checks.length+' checks complete"><div style="width:'+(10*p.checks.length)+'%"></div></div>'+checksList.map(([n,q],i)=>'<label class="check"><input type="checkbox" data-check="'+i+'" '+(p.checks.includes(i)?'checked':'')+'><span><strong>'+n+'</strong><small>'+q+'</small></span></label>').join('')+'<div class="actions" style="margin-top:10px">'+btn('Reset checklist','reset-checks')+'</div>','<span class="chip">'+p.checks.length+' / 10</span>','full')+'</div>';}
function output(p){if(exportFormat==='css')return advancedCSS(p);if(exportFormat==='interchange')return JSON.stringify(interchangeTokens(p),null,2)+'\n';if(exportFormat==='project')return serializeProject(p);if(exportFormat==='figma')return JSON.stringify(figmaTokens(p),null,2)+'\n';return JSON.stringify(advancedTokens(p),null,2)+'\n';}
function exportPage(p){return head('Token export','Ship your foundations to development or back up the entire project.')+'<div class="grid">'+card('Export preview','Choose a format. Exports reflect the project right now.','<div class="controls">'+field('Export format',select('exportFormat',exportFormat,[['css','CSS custom properties'],['json','Grouped JSON'],['interchange','Typed token JSON'],['figma','Figma JSON'],['project','DesignKit OS project backup']]))+btn('Copy','copy-export')+btn('Download','download','','primary')+'</div><pre id="generated-code" class="codeblock" tabindex="0" aria-label="Generated token code">'+esc(output(p))+'</pre><p class="notice">CSS includes both color themes. Typed token JSON contains typed color, dimension and font-weight values; it is a subset intended for adaptation, not a guarantee of compatibility with every design tool.</p>','','full')+
card('Figma token importer','Bring your foundations into Figma Design.','<p>Import 55 primitive colors, 20 semantic colors, numeric tokens and optional editable type styles. The plugin creates separate light and dark collections to support single-mode plans.</p><div class="actions" style="margin-top:15px">'+btn('Export Figma JSON','figma-download','','primary')+'<a class="btn secondary" href="https://github.com/chandrasekarap/designkit-os/tree/main/figma-plugin" target="_blank" rel="noopener">Plugin setup ↗</a></div>')+
card('Workspace backup','Keep projects portable across browsers and devices.','<p>Export a project backup to preserve editable settings, semantic overrides and checklist state. Import a version 2 project backup as a new workspace.</p><div class="actions" style="margin-top:15px">'+btn('Download backup','backup')+btn('Import backup','import')+'</div>')+
card('Integration notes','Use your tokens in web apps.','<p>Paste CSS into your stylesheet. Add <code>data-theme="dark"</code> to the root element for the dark semantic theme. The grouped JSON export includes layout presets, spacing, typography, colors and role values.</p>')+'</div>';}
function codeOutput(p){return codeFormat==='react'?componentReact(codeComponent):componentHTML(p,codeComponent);}
function codePage(p){
  const controls='<div class="controls">'+field('Component',select('codeComponent',codeComponent,COMPONENTS))+field('Format',select('codeFormat',codeFormat,[['html','Standalone HTML'],['react','React JSX']]))+btn('Copy code','copy-code')+btn('Download code','download-code','','primary')+(codeFormat==='react'?btn('Download CSS','download-css'):'')+'</div>';
  const tip=codeFormat==='react'?'Save the CSS as designkit-components.css next to the JSX module. Render the components inside a .dk-root container with data-theme set to light or dark.':'The HTML includes all required CSS. Open it in a browser or extract its markup and styles.';
  return head('Component code','Turn your current tokens into reusable, framework-friendly starter components.',modeSwitch(p))+'<div class="grid">'+
    card('Export settings','Select your component and target format.',controls+'<p class="notice">'+tip+'</p>','','full')+
    card('Live preview','Uses current project colors, type, spacing and theme.','<iframe title="Exported component preview" class="code-preview" data-component="'+codeComponent+'" sandbox="" srcdoc="'+esc(componentHTML(p,codeComponent))+'"></iframe>','','full')+
    card('Generated code',codeFormat==='react'?'JSX module · CSS download required':'Self-contained HTML document','<pre id="component-code" class="codeblock" tabindex="0" aria-label="Generated component code">'+esc(codeOutput(p))+'</pre><p class="notice">These are starter specimens. Connect actions to application logic and review accessibility, interactive states and form validation before production use.</p>','','full')+'</div>';
}
const views={overview,colors,type:typePage,layout:layoutPage,components,accessibility,export:exportPage,code:codePage};
function render(){nav();const p=project();$('screen').innerHTML='<div class="content">'+views[page](p)+footer+'</div>';}
function commit(){save();render();}
function addProject(p){if(store.projects.length>=30){toast('You can save up to 30 projects. Export a backup before removing one.');return false;}const item={id:id(),project:normalizeProject(p)};store.projects.push(item);store.active=item.id;gridMode='desktop';commit();openPage('overview');return true;}
function showDialog(type){dialogMode=type;$('dialog-title').textContent=type==='rename'?'Rename project':'Create a project';$('project-name').value=type==='rename'?project().name:'';$('project-dialog').showModal();$('project-name').focus();}
function download(value,extension,suffix='tokens',filename=null){const blob=new Blob([value],{type:({'css':'text/css','html':'text/html','jsx':'text/javascript','json':'application/json'})[extension]||'text/plain'}),url=URL.createObjectURL(blob),link=document.createElement('a');const name=project().name.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'designkit';link.href=url;link.download=filename||name+'-'+suffix+'.'+extension;document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1500);toast('Download requested');}
async function copy(v){try{await navigator.clipboard.writeText(v);toast('Copied to clipboard');}catch{toast('Clipboard unavailable. Select the value and copy it manually.');}}
$('project-list').addEventListener('change',e=>{store.active=e.target.value;gridMode='desktop';commit();});
$('new-project').addEventListener('click',()=>showDialog('new'));
$('ui-theme').addEventListener('click',()=>{store.uiTheme=store.uiTheme==='light'?'dark':'light';setTheme();save();});
$('cancel-dialog').addEventListener('click',()=>$('project-dialog').close());
$('project-form').addEventListener('submit',e=>{e.preventDefault();const name=$('project-name').value.trim();if(!name)return;if(dialogMode==='rename'){project().name=name;commit();}else if(!addProject(defaultProject(name)))return;$('project-dialog').close();toast(dialogMode==='rename'?'Project renamed':'Project created');});
$('import-file').addEventListener('change',async e=>{const file=e.target.files[0];if(file)try{if(file.size>200000)throw Error('Project file is too large.');const p=parseProject(await file.text());if(addProject(p))toast('Project imported');}catch(err){toast(err.message);}e.target.value='';});
document.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.go){openPage(b.dataset.go);return;}
  if(b.dataset.copy){copy(b.dataset.copy);return;}
  const p=project(),action=b.dataset.action;
  switch(action){
    case 'segment':{const {segment,value}=b.dataset;if(segment==='grid'){gridMode=value;render();}else if(segment==='mode'||segment==='method'){p[segment]=value;commit();}break;}
    case 'new':showDialog('new');break;
    case 'rename':showDialog('rename');break;
    case 'duplicate':if(addProject({...p,name:(p.name.slice(0,57)+' copy')}))toast('Project duplicated');break;
    case 'delete':if(store.projects.length>1&&window.confirm('Delete this local project? This cannot be undone unless you exported a backup.')){store.projects=store.projects.filter(x=>x.id!==store.active);store.active=store.projects[0].id;commit();toast('Project deleted');}break;
    case 'open-project':store.active=b.dataset.id;commit();break;
    case 'import':$('import-file').click();break;
    case 'reset-semantic':p.semantic[p.mode]={};commit();toast('Theme overrides cleared');break;
    case 'swap':[p.foreground,p.background]=[p.background,p.foreground];commit();break;
    case 'reset-checks':p.checks=[];commit();break;
    case 'copy-export':copy(output(p));break;
    case 'copy-code':copy(codeOutput(p));break;
    case 'download-code':download(codeOutput(p),codeFormat==='react'?'jsx':'html','components');break;
    case 'download-css':download(componentCSS(p),'css','components','designkit-components.css');break;
    case 'figma-download':download(JSON.stringify(figmaTokens(p),null,2)+'\n','json','figma');break;
    case 'go-code':openPage('code');break;
    case 'download':download(output(p),exportFormat==='css'?'css':'json',exportFormat==='project'?'project':exportFormat==='figma'?'figma':'tokens');break;
    case 'backup':download(serializeProject(p),'json','project');break;
    case 'demo':toast('Component preview action');break;
    case 'go-colors':openPage('colors');break;
    case 'go-components':openPage('components');break;
    case 'go-accessibility':openPage('accessibility');break;
    case 'export-now':openPage('export');break;
  }
});
document.addEventListener('change',e=>{const item=e.target,key=item.dataset.key,p=project();
  if(item.dataset.check!==undefined){const i=Number(item.dataset.check);p.checks=item.checked?[...new Set([...p.checks,i])]:p.checks.filter(n=>n!==i);commit();$('screen').querySelector('[data-check="'+i+'"]')?.focus();return;}
  if(!key)return;
  if(key==='exportFormat'){exportFormat=item.value;render();return;}
  if(key==='codeFormat'){codeFormat=item.value;render();return;}
  if(key==='codeComponent'){codeComponent=item.value;render();return;}
  const focusTarget=()=>Array.from($('screen').querySelectorAll('[data-key]')).find(el=>el.dataset.key===key&&el.type===item.type)?.focus({preventScroll:true});
  try{
    if(key.startsWith('semantic.')){const [,mode,k]=key.split('.');p.semantic[mode][k]=hex(item.value);}
    else if(key.startsWith('grid.')){const [,mode,k]=key.split('.'),v=item.valueAsNumber;if(!Number.isInteger(v)||v<Number(item.min)||v>Number(item.max))throw Error('Enter a grid value in the allowed range.');const g={...p.grid[mode],[k]:v};gridMetrics(g);p.grid[mode]=g;}
    else if(COLOR_NAMES.includes(key)||['foreground','background'].includes(key))p[key]=hex(item.value);
    else if(['base','ratio','unit','radius'].includes(key)){const v=Number(item.value);if(item.value===''||!Number.isFinite(v)||(item.type==='number'&&(v<Number(item.min)||v>Number(item.max))))throw Error('Enter a value in the allowed range.');p[key]=v;}
    else if(['font','shadow'].includes(key))p[key]=item.value;
    commit();focusTarget();
  }catch(err){item.setAttribute('aria-invalid','true');toast(err.message);}
});
window.addEventListener('hashchange',()=>{const next=location.hash.slice(1);if(routes.some(x=>x[0]===next)){page=next;render();window.scrollTo(0,0);$('main').focus({preventScroll:true});}});
setTheme();save();render();
