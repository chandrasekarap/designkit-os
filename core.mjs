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
