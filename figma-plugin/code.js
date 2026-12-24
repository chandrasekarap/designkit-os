// DesignKit OS token importer. No network or existing-document modifications.
const COLOR_GROUPS=['brand','neutral','success','warning','danger'];
const COLOR_STEPS=['50','100','200','300','400','500','600','700','800','900','950'];
const ROLES=['background','surface','text','text-muted','border','primary','on-primary','success','warning','danger'];
const SIZES=['xs','sm','base','lg','xl','2xl','3xl','4xl'];
const NUMBER_GROUPS={'font-size':SIZES,'line-height':['tight','normal','relaxed'],'font-weight':['regular','medium','semibold','bold'],spacing:['1','2','3','4','5','6','8','10','12','16'],radius:['none','sm','md','lg','full'],'grid-mobile':['width','columns','gutter','margin'],'grid-tablet':['width','columns','gutter','margin'],'grid-desktop':['width','columns','gutter','margin']};
function validate(text) {
  if(typeof text!=='string'||text.length>100000)throw Error('Paste a DesignKit Figma export under 100 KB.');
  let d;try{d=JSON.parse(text)}catch{throw Error('The pasted content is not valid JSON.')}
  if(!d||d.format!=='designkit-os-figma'||d.version!==1||typeof d.name!=='string'||!d.name.trim())throw Error('Export Figma JSON from DesignKit OS 3.0 first.');
  const color=v=>{if(typeof v!=='string'||!/^#[0-9a-f]{6}$/i.test(v))throw Error('Invalid color in export.');return {r:parseInt(v.slice(1,3),16)/255,g:parseInt(v.slice(3,5),16)/255,b:parseInt(v.slice(5,7),16)/255,a:1};};
  const number=v=>{if(typeof v!=='number'||!Number.isFinite(v)||v<0||v>10000)throw Error('Invalid numeric token.');return v;};
  const colors=[],light=[],dark=[],numbers=[];
  for(const group of COLOR_GROUPS)for(const step of COLOR_STEPS)colors.push([group+'/'+step,color(d.colors?.[group]?.[step])]);
  for(const key of ROLES){light.push(['color/'+key,color(d.semantic?.light?.[key])]);dark.push(['color/'+key,color(d.semantic?.dark?.[key])]);}
  for(const [group,keys] of Object.entries(NUMBER_GROUPS))for(const key of keys)numbers.push([group+'/'+key,number(d.numbers?.[group]?.[key])]);
  const family=d.typography?.family;if(!['sans','serif','mono'].includes(family))throw Error('Invalid typography family.');
  const styles=SIZES.map(key=>{const size=number(d.typography?.sizes?.[key]);if(size<1||size>512||size!==d.numbers['font-size'][key])throw Error('Invalid typography size.');return [key,size];});
  const name=d.name.trim().replace(/[\u0000-\u001f\u007f/\\]/g,'-').slice(0,64);
  return {name,colors,light,dark,numbers,family,styles};
}

let busy=false;
figma.showUI(__html__,{width:380,height:530,themeColors:true});
figma.ui.onmessage=async msg=>{
  if(msg?.type!=='import'||busy)return;
  busy=true;
  const collections=[],styles=[];
  try {
    const d=validate(msg.text);
    const existing=await figma.variables.getLocalVariableCollectionsAsync();
    const existingStyles=await figma.getLocalTextStylesAsync();
    const taken=(prefix)=>existing.some(c=>c.name===prefix||c.name.startsWith(prefix+' / '))||existingStyles.some(s=>s.name.startsWith(prefix+'/'));
    const root='DesignKit / '+d.name;let prefix=root,i=2;while(taken(prefix)){prefix=root+' ('+i+')';i++;}
    const make=(suffix,entries,type)=>{
      const c=figma.variables.createVariableCollection(prefix+' / '+suffix);collections.push(c);
      c.renameMode(c.defaultModeId,'Value');
      for(const [name,value] of entries){const variable=figma.variables.createVariable(name,c,type);variable.setValueForMode(c.defaultModeId,value);}
    };
    make('Primitives',d.colors,'COLOR');make('Light',d.light,'COLOR');make('Dark',d.dark,'COLOR');make('Numbers',d.numbers,'FLOAT');
    let note='';
    if(msg.typography===true) {
      const fonts=await figma.listAvailableFontsAsync();
      const preferred={sans:['Inter','Arial'],serif:['Georgia','Times New Roman'],mono:['Roboto Mono','IBM Plex Mono','Courier New']}[d.family];
      const font=preferred.map(f=>fonts.find(x=>x.fontName.family===f&&x.fontName.style==='Regular')).find(Boolean);
      if(font) {
        await figma.loadFontAsync(font.fontName);
        for(const [key,size] of d.styles){const style=figma.createTextStyle();styles.push(style);style.name=prefix+'/Type/'+key;style.fontName=font.fontName;style.fontSize=size;style.lineHeight={unit:'PERCENT',value:150};}
        note=' Text styles use '+font.fontName.family+' Regular.';
      } else note=' No matching font found; numeric typography variables were imported, but text styles were skipped.';
    }
    const count=d.colors.length+d.light.length+d.dark.length+d.numbers.length;
    figma.ui.postMessage({type:'result',ok:true,message:'Created '+count+' variables and '+styles.length+' text styles in '+prefix+'.'+note});
    figma.notify('DesignKit tokens imported.');
  } catch(e) {
    let cleanupFailed=false;
    for(const s of styles)try{s.remove()}catch{cleanupFailed=true;}
    for(const c of collections)try{c.remove()}catch{cleanupFailed=true;}
    figma.ui.postMessage({type:'result',ok:false,message:(e instanceof Error?e.message:String(e))+(cleanupFailed?' Some newly created items may need manual removal.':' No existing tokens were overwritten.')});
  } finally {busy=false;}
};
