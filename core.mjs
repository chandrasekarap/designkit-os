export function hex(value) { const s=String(value).trim().replace(/^#/,""); if(!/^(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(s)) throw new Error("Use a 3- or 6-digit hex color."); return "#"+(s.length===3?[...s].map(c=>c+c).join(""):s).toUpperCase(); }

export function rgb(value) { return hex(value).slice(1).match(/.{2}/g).map(c=>parseInt(c,16)); }

export function mix(a,b,t) { if(!Number.isFinite(t)||t<0||t>1) throw new Error("Mix amount must be 0–1."); const x=rgb(a), y=rgb(b); return "#"+x.map((v,i)=>Math.round(v+(y[i]-v)*t).toString(16).padStart(2,"0")).join("").toUpperCase(); }

export function luminance(value) { return rgb(value).map(n=>{const c=n/255;return c<=0.04045?c/12.92:((c+0.055)/1.055)**2.4;}).reduce((v,c,i)=>v+c*[0.2126,0.7152,0.0722][i],0); }

export function contrast(a,b) { const l=[luminance(a),luminance(b)].sort((x,y)=>y-x); return (l[0]+0.05)/(l[1]+0.05); }

export function palette(base) { const c=hex(base);return Object.fromEntries([[50,mix(c,"#FFFFFF",.94)],[100,mix(c,"#FFFFFF",.85)],[200,mix(c,"#FFFFFF",.68)],[300,mix(c,"#FFFFFF",.48)],[400,mix(c,"#FFFFFF",.25)],[500,c],[600,mix(c,"#000000",.12)],[700,mix(c,"#000000",.28)],[800,mix(c,"#000000",.43)],[900,mix(c,"#000000",.6)],[950,mix(c,"#000000",.75)]]); }

export function typeScale(base,ratio) { if(!Number.isFinite(base)||base<10||base>32||!Number.isFinite(ratio)||ratio<1.05||ratio>1.8) throw new Error("Choose a base of 10–32 px and ratio of 1.05–1.8."); return Object.fromEntries(["xs","sm","base","lg","xl","2xl","3xl","4xl"].map((n,i)=>[n,Math.round(base*ratio**(i-2)*100)/100])); }

export function spacingScale(unit) { if(!Number.isFinite(unit)||unit<2||unit>16) throw new Error("Choose a spacing unit of 2–16 px."); return Object.fromEntries([1,2,3,4,5,6,8,10,12,16].map(n=>[n,Math.round(n*unit*100)/100])); }

export function tokenSet(base,size,ratio,unit) { return {color:palette(base),fontSize:typeScale(size,ratio),spacing:spacingScale(unit)}; }

export function cssTokens(set) { return ":root {\n"+Object.entries(set).flatMap(([group,items])=>Object.entries(items).map(([key,value])=>"  --"+(group==="fontSize"?"font-size":group)+"-"+key+": "+value+(typeof value==="number"?"px":"")+";")).join("\n")+"\n}\n"; }


// All color transforms use D65 sRGB and OKLab. Chroma is reduced to fit sRGB.
const linear = c => c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
const gamma = c => c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1/2.4) - 0.055;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export function toOKLCH(value) {
  const [r,g,b] = rgb(value).map(c=>linear(c/255));
  const l = Math.cbrt(.4122214708*r+.5363325363*g+.0514459929*b);
  const m = Math.cbrt(.2119034982*r+.6806995451*g+.1073969566*b);
  const s = Math.cbrt(.0883024619*r+.2817188376*g+.6299787005*b);
  const L=.2104542553*l+.793617785*m-.0040720468*s;
  const a=1.9779984951*l-2.428592205*m+.4505937099*s;
  const bb=.0259040371*l+.7827717662*m-.808675766*s;
  return [L, Math.hypot(a,bb), (Math.atan2(bb,a)*180/Math.PI+360)%360];
}
function oklchLinear(L,C,h) {
  const a=C*Math.cos(h*Math.PI/180),b=C*Math.sin(h*Math.PI/180);
  const l=(L+.3963377774*a+.2158037573*b)**3;
  const m=(L-.1055613458*a-.0638541728*b)**3;
  const s=(L-.0894841775*a-1.291485548*b)**3;
  return [4.0767416621*l-3.3077115913*m+.2309699292*s,
    -1.2684380046*l+2.6097574011*m-.3413193965*s,
    -.0041960863*l-.7034186147*m+1.707614701*s];
}
export function fromOKLCH(L,C,h) {
  if(![L,C,h].every(Number.isFinite)||L<0||L>1||C<0) throw Error('Invalid OKLCH coordinates');
  const inGamut=x=>x.every(v=>v>=-1e-7&&v<=1+1e-7);
  let lo=0,hi=Math.min(C,.5),out=oklchLinear(L,hi,h);
  if(!inGamut(out)){for(let i=0;i<26;i++){const mid=(lo+hi)/2;if(inGamut(oklchLinear(L,mid,h)))lo=mid;else hi=mid;}out=oklchLinear(L,lo,h);}
  return '#'+out.map(v=>Math.round(clamp(gamma(clamp(v,0,1)),0,1)*255).toString(16).padStart(2,'0')).join('').toUpperCase();
}
export const STEPS = [50,100,200,300,400,500,600,700,800,900,950];
export function perceptualPalette(base) {
  const [L,C,h]=toOKLCH(base);
  return Object.fromEntries(STEPS.map((step,i)=>{
    if(step===500)return [step,hex(base)];
    const x=(i-5)/5, target=x<0?L+(1-L)*(-x)*.94:L*(1-x*.83);
    const c=C*(1-.56*Math.abs(x));
    return [step,fromOKLCH(target,c,h)];
  }));
}
export function readableInk(color) { return contrast(color,'#FFFFFF')>=contrast(color,'#111827')?'#FFFFFF':'#111827'; }
export const DEFAULT_PROJECT = Object.freeze({
  name:'Untitled design system',brand:'#635BFF',neutral:'#64748B',success:'#16865A',warning:'#D97706',danger:'#DC3545',
  method:'oklch',base:16,ratio:1.25,font:'sans',unit:4,radius:8,shadow:'soft',
  grid:{mobile:{width:390,columns:4,gutter:16,margin:16},tablet:{width:768,columns:8,gutter:24,margin:32},desktop:{width:1440,columns:12,gutter:24,margin:80}},
  mode:'light',semantic:{light:{},dark:{}},foreground:'#182033',background:'#FFFFFF',checks:[],
});
export const COLOR_NAMES=['brand','neutral','success','warning','danger'];
export const SEMANTIC_KEYS=['background','surface','text','text-muted','border','primary','on-primary','success','warning','danger'];
const THEMES=['light','dark'];
const validInt=(v,a,b,def)=>Number.isInteger(v)&&v>=a&&v<=b?v:def;
const validNumber=(v,a,b,def)=>typeof v==='number'&&Number.isFinite(v)&&v>=a&&v<=b?v:def;
const safeHex=(v,def)=>{try{return hex(v)}catch{return def}};
export function defaultProject(name=DEFAULT_PROJECT.name) { return normalizeProject({...DEFAULT_PROJECT,name}); }
export function normalizeProject(input) {
  if(!input||typeof input!=='object'||Array.isArray(input))throw Error('A project object is required.');
  const d=DEFAULT_PROJECT, p={name:typeof input.name==='string'&&input.name.trim()?input.name.trim().slice(0,64):d.name};
  COLOR_NAMES.forEach(k=>p[k]=safeHex(input[k],d[k]));
  p.method=['rgb','oklch'].includes(input.method)?input.method:d.method;
  p.base=validNumber(input.base,10,32,d.base);p.ratio=validNumber(input.ratio,1.05,1.8,d.ratio);
  p.font=['sans','serif','mono'].includes(input.font)?input.font:d.font;
  p.unit=validNumber(input.unit,2,16,d.unit);p.radius=validInt(input.radius,0,32,d.radius);
  p.shadow=['none','soft','medium','strong'].includes(input.shadow)?input.shadow:d.shadow;
  p.mode=THEMES.includes(input.mode)?input.mode:d.mode;p.foreground=safeHex(input.foreground,d.foreground);p.background=safeHex(input.background,d.background);
  p.grid={};for(const k of Object.keys(d.grid)){const def=d.grid[k],g=input.grid?.[k]||{};let width=validInt(g.width,240,2560,def.width),columns=validInt(g.columns,1,24,def.columns),gutter=validInt(g.gutter,0,64,def.gutter),margin=validInt(g.margin,0,160,def.margin);if(width-2*margin-(columns-1)*gutter<columns){columns=def.columns;gutter=def.gutter;margin=def.margin;width=def.width;}p.grid[k]={width,columns,gutter,margin};}
  p.semantic={light:{},dark:{}};for(const mode of THEMES)for(const k of SEMANTIC_KEYS){const v=input.semantic?.[mode]?.[k];if(typeof v==='string'&&/^#[0-9a-f]{6}$/i.test(v))p.semantic[mode][k]=hex(v);}
  p.checks=Array.isArray(input.checks)?[...new Set(input.checks.filter(n=>Number.isInteger(n)&&n>=0&&n<10))]:[];
  return p;
}
export function getPalettes(p) { return Object.fromEntries(COLOR_NAMES.map(k=>[k,(p.method==='rgb'?palette:perceptualPalette)(p[k])])); }
export function getSemantic(p,mode=p.mode) {
  const t=getPalettes(p), dark=mode==='dark';
  const base=dark?{background:t.neutral[950],surface:t.neutral[900],text:t.neutral[50],'text-muted':t.neutral[200],border:t.neutral[700],primary:t.brand[300],success:t.success[300],warning:t.warning[300],danger:t.danger[300]}:
  {background:'#F8FAFC',surface:'#FFFFFF',text:t.neutral[950],'text-muted':t.neutral[700],border:t.neutral[200],primary:t.brand[600],success:t.success[700],warning:t.warning[700],danger:t.danger[700]};
  Object.assign(base,p.semantic[mode]);if(!p.semantic[mode]['on-primary'])base['on-primary']=readableInk(base.primary);
  return base;
}
export const FONT_STACKS={sans:'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',serif:'Georgia, "Times New Roman", serif',mono:'ui-monospace, SFMono-Regular, Consolas, monospace'};
export const SHADOWS={none:'none',soft:'0 2px 8px rgb(15 23 42 / 8%)',medium:'0 8px 24px rgb(15 23 42 / 14%)',strong:'0 12px 36px rgb(15 23 42 / 22%)'};
export function gridMetrics(g) { const {width,columns,gutter,margin}=g;const content=width-2*margin, column=(content-(columns-1)*gutter)/columns;if(![width,columns,gutter,margin].every(Number.isFinite)||columns<1||column<1)throw Error('Grid must leave at least 1px per column.');return {content,column:Math.round(column*100)/100}; }
export function contrastStatus(fg,bg) { const ratio=contrast(fg,bg);return {ratio,aa:ratio>=4.5,aaLarge:ratio>=3,aaa:ratio>=7,aaaLarge:ratio>=4.5}; }
export function semanticChecks(p,mode=p.mode) {const s=getSemantic(p,mode);return [['Body / background','text','background'],['Body / surface','text','surface'],['Muted / surface','text-muted','surface'],['Button label','on-primary','primary'],['Success / surface','success','surface'],['Warning / surface','warning','surface'],['Error / surface','danger','surface']].map(([label,fg,bg])=>({label,fg:s[fg],bg:s[bg],...contrastStatus(s[fg],s[bg])}));}
export function advancedTokens(p) {p=normalizeProject(p);return {color:getPalettes(p),typography:{fontFamily:FONT_STACKS[p.font],fontSize:typeScale(p.base,p.ratio),lineHeight:{tight:1.2,normal:1.5,relaxed:1.75},fontWeight:{regular:400,medium:500,semibold:600,bold:700}},spacing:spacingScale(p.unit),radius:{none:0,sm:Math.round(p.radius/2),md:p.radius,lg:p.radius*2,full:9999},shadow:SHADOWS[p.shadow],grid:p.grid,semantic:{light:getSemantic(p,'light'),dark:getSemantic(p,'dark')}};}
const dimension=value=>({$type:'dimension',$value:{value,unit:'px'}});
const tokenColor=value=>({$type:'color',$value:{colorSpace:'srgb',components:rgb(value).map(x=>x/255),alpha:1}});
const mapValues=(obj,fn)=>Object.fromEntries(Object.entries(obj).map(([k,v])=>[k,fn(v)]));
export function interchangeTokens(p) {
  const t=advancedTokens(p);
  return {color:mapValues(t.color,c=>mapValues(c,tokenColor)),fontSize:mapValues(t.typography.fontSize,dimension),spacing:mapValues(t.spacing,dimension),radius:mapValues(t.radius,dimension),fontWeight:mapValues(t.typography.fontWeight,v=>({$type:'fontWeight',$value:v})),semantic:mapValues(t.semantic,s=>mapValues(s,tokenColor))};
}
export function advancedCSS(p) {
  const t=advancedTokens(p), rows=[];
  for(const [group,colors] of Object.entries(t.color))for(const [k,v] of Object.entries(colors))rows.push('  --color-'+group+'-'+k+': '+v+';');
  rows.push('  --font-family: '+t.typography.fontFamily+';');
  for(const [name,group] of [['font-size',t.typography.fontSize],['line-height',t.typography.lineHeight],['font-weight',t.typography.fontWeight],['spacing',t.spacing],['radius',t.radius]])for(const [k,v] of Object.entries(group))rows.push('  --'+name+'-'+k+': '+v+(['font-size','spacing','radius'].includes(name)?'px':'')+';');
  rows.push('  --shadow: '+t.shadow+';');
  for(const [name,g] of Object.entries(t.grid))for(const [k,v] of Object.entries(g))rows.push('  --grid-'+name+'-'+k+': '+v+(k==='columns'?'':'px')+';');
  function semantics(s){return Object.entries(s).map(([k,v])=>'  --semantic-'+k+': '+v+';').join('\n');}
  return ':root {\n'+rows.join('\n')+'\n'+semantics(t.semantic.light)+'\n}\n\n[data-theme="dark"] {\n'+semantics(t.semantic.dark)+'\n}\n';
}
export function serializeProject(project){return JSON.stringify({format:'designkit-os-project',version:2,project:normalizeProject(project)},null,2)+'\n';}
export function parseProject(text){if(typeof text!=='string'||text.length>200000)throw Error('Project file is too large or invalid.');let data;try{data=JSON.parse(text)}catch{throw Error('Invalid JSON.');}if(data?.format!=='designkit-os-project'||data.version!==2||!data.project||typeof data.project!=='object')throw Error('Select a DesignKit OS version 2 project export.');return normalizeProject(data.project);}
