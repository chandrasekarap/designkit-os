import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {defaultProject} from './core.mjs';
import {figmaTokens,componentCSS,componentHTML,componentReact} from './exports.mjs';

test('Figma export contains exact primitive, theme and numeric values',()=>{
  const p=defaultProject('Atlas');p.brand='#012345';p.semantic.dark.primary='#AABBCC';p.base=20;
  const t=figmaTokens(p);
  assert.equal(t.format,'designkit-os-figma');assert.equal(t.name,'Atlas');
  assert.equal(Object.values(t.colors).reduce((n,c)=>n+Object.keys(c).length,0),55);
  assert.equal(t.colors.brand[500],'#012345');assert.equal(t.semantic.dark.primary,'#AABBCC');
  assert.equal(t.numbers['font-size'].base,20);assert.equal(t.typography.sizes.base,20);
  assert.equal(Object.values(t.numbers).reduce((n,c)=>n+Object.keys(c).length,0),42);
});
test('standalone HTML uses actual scoped tokens and chosen mode',()=>{
  const p=defaultProject();p.mode='dark';p.semantic.dark.primary='#ABCDEF';
  const html=componentHTML(p,'button');assert.match(html,/<!doctype html>/);
  assert.match(html,/class="dk-root" data-theme="dark"/);assert.match(html,/--semantic-primary: #ABCDEF;/);
  assert.match(html,/<button class="dk-button"/);assert.doesNotMatch(html,/<article class="dk-card"/);
  assert.doesNotMatch(componentCSS(p),/:root \{/);assert.match(componentCSS(p),/\.dk-root\[data-theme="dark"\]/);
  assert.throws(()=>componentHTML(p,'unknown'),/Unknown component/);
});
test('React exports actual components and matching stylesheet import',()=>{
  const code=componentReact('all');for(const name of ['Button','Input','Card','Badge','Alert'])assert.match(code,new RegExp('export function '+name));
  assert.match(code,/import "\.\/designkit-components\.css"/);
  assert.doesNotMatch(componentReact('input'),/export function Button/);
  assert.throws(()=>componentReact('invalid'),/Unknown component/);
});
const source=readFileSync(new URL('./figma-plugin/code.js',import.meta.url),'utf8');
function mock({fail=false,fonts=true}={}) {
  const collections=[],styles=[],messages=[];
  const figma={showUI(){},notify(){},ui:{postMessage:m=>messages.push(m)},
    variables:{getLocalVariableCollectionsAsync:async()=>collections.filter(c=>!c.removed),
      createVariableCollection(name){const c={name,defaultModeId:'mode',variables:[],renameMode(){},remove(){this.removed=true;}};collections.push(c);return c;},
      createVariable(name,c,type){if(fail&&c.variables.length===3)throw Error('Simulated limit');const v={name,type,setValueForMode(mode,value){this.mode=mode;this.value=value;}};c.variables.push(v);return v;}},
    getLocalTextStylesAsync:async()=>styles.filter(s=>!s.removed),
    listAvailableFontsAsync:async()=>fonts?[{fontName:{family:'Inter',style:'Regular'}}]:[],
    loadFontAsync:async()=>{},
    createTextStyle(){const style={remove(){this.removed=true;}};styles.push(style);return style;}
  };
  vm.runInNewContext(source,{figma,__html__:''});
  const importText=(text,typography=true)=>figma.ui.onmessage({type:'import',text,typography});
  return {collections,styles,messages,importText};
}
test('Figma importer creates 117 variables in four new collections and eight styles',async()=>{
  const f=mock();const p=defaultProject('Atlas');p.semantic.dark.primary='#AABBCC';
  await f.importText(JSON.stringify(figmaTokens(p)));
  assert.equal(f.messages.at(-1).ok,true);
  assert.equal(f.collections.length,4);assert.equal(f.collections.reduce((n,c)=>n+c.variables.length,0),117);
  assert.equal(f.styles.length,8);assert.equal(f.collections[2].variables.find(v=>v.name==='color/primary').value.r,170/255);
  await f.importText(JSON.stringify(figmaTokens(p)));
  assert.equal(f.collections.length,8);assert.match(f.collections[4].name,/Atlas \(2\)/);
  assert.equal(f.collections[0].removed,undefined);
});
test('Figma importer rejects malformed input before any changes',async()=>{
  const f=mock();await f.importText('{');assert.equal(f.messages.at(-1).ok,false);
  const t=figmaTokens(defaultProject());t.colors.brand[500]='bad';
  await f.importText(JSON.stringify(t));assert.equal(f.messages.at(-1).ok,false);assert.equal(f.collections.length,0);
  const u=figmaTokens(defaultProject());u.numbers.spacing[1]=-3;
  await f.importText(JSON.stringify(u));assert.equal(f.collections.length,0);
});
test('Figma importer rolls back its own creations on simulated failure',async()=>{
  const f=mock({fail:true});await f.importText(JSON.stringify(figmaTokens(defaultProject())));
  assert.equal(f.messages.at(-1).ok,false);assert.ok(f.collections.every(c=>c.removed));
});
test('missing Figma font skips text styles without failing variables',async()=>{
  const f=mock({fonts:false});await f.importText(JSON.stringify(figmaTokens(defaultProject())));
  assert.equal(f.messages.at(-1).ok,true);assert.equal(f.styles.length,0);
  assert.match(f.messages.at(-1).message,/skipped/);
});
