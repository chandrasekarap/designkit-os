const { chromium }=require('playwright');
const assert=require('node:assert/strict');
const {spawn}=require('node:child_process');
(async()=>{
const server=spawn('python3',['-m','http.server','8176','--bind','127.0.0.1'],{cwd:__dirname,stdio:'ignore'});
let browser;
try{
  browser=await chromium.launch({headless:true});
  const context=await browser.newContext({viewport:{width:1440,height:1000}});
  const page=await context.newPage();const errors=[];page.setDefaultTimeout(15000);page.on('pageerror',e=>errors.push(e.message));let response;for(let i=0;i<20;i++){try{response=await page.goto('http://127.0.0.1:8176');break}catch{await new Promise(r=>setTimeout(r,100));}}assert.equal(response.status(),200);
  await page.getByRole('heading',{name:'Studio design system'}).waitFor();
  require('node:fs').mkdirSync('test-results',{recursive:true});await page.screenshot({path:'test-results/desktop.png',fullPage:true});
  const nav=async name=>{await page.getByRole('navigation',{name:'Workspace navigation'}).getByRole('link',{name,exact:true}).click();};
  await nav('Color system');await page.getByRole('heading',{name:'Color system',exact:true}).waitFor();assert.equal(await page.locator('.swatch').count(),55);
  await page.getByRole('textbox',{name:'Brand base hex',exact:true}).fill('#00866C');await page.getByRole('textbox',{name:'Brand base hex',exact:true}).press('Tab');assert.equal(await page.locator('[aria-label="Copy brand 500 #00866C"]').count(),1);
  await page.getByRole('button',{name:'Dark',exact:true}).click();await page.getByRole('textbox',{name:'Primary hex',exact:true}).fill('#AABBCC');await page.getByRole('textbox',{name:'Primary hex',exact:true}).press('Tab');
  await nav('Component studio');await page.getByRole('heading',{name:'Component studio',exact:true}).waitFor();assert.equal(await page.getByRole('button',{name:'Primary action'}).evaluate(el=>getComputedStyle(el).backgroundColor),'rgb(170, 187, 204)');
  await nav('Typography');await page.getByRole('heading',{name:'Typography',exact:true}).waitFor();await page.locator('[data-key=base]').fill('20');await page.locator('[data-key=base]').press('Tab');assert.ok(await page.locator('.type-row').filter({hasText:'base'}).innerText().then(s=>s.includes('20 px')));
  await nav('Layout & spacing');await page.getByRole('button',{name:'Mobile',exact:true}).click();assert.equal(await page.locator('.grid-column').count(),4);await page.locator('[data-key="grid.mobile.columns"]').fill('6');await page.locator('[data-key="grid.mobile.columns"]').press('Tab');assert.equal(await page.locator('.grid-column').count(),6);
  await nav('Accessibility');await page.getByRole('textbox',{name:'Foreground hex',exact:true}).fill('#777777');await page.getByRole('textbox',{name:'Foreground hex',exact:true}).press('Tab');assert.equal(await page.locator('.ratio-value').innerText(),'4.48:1');await page.getByRole('checkbox',{name:/System status/}).check();assert.ok(await page.locator('[data-check="0"]').isChecked());
  await nav('Token export');assert.ok((await page.locator('#generated-code').innerText()).includes('--color-brand-500: #00866C;'));await page.locator('[data-key=exportFormat]').selectOption('interchange');assert.ok(JSON.parse(await page.locator('#generated-code').innerText()).color.brand[500].$value);
  await page.locator('[data-key=exportFormat]').selectOption('figma');const figmaData=JSON.parse(await page.locator('#generated-code').innerText());assert.equal(figmaData.format,'designkit-os-figma');assert.equal(figmaData.semantic.dark.primary,'#AABBCC');
  const [figmaDl]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Export Figma JSON'}).click()]);assert.ok(figmaDl.suggestedFilename().endsWith('-figma.json'));
  await nav('Component code');await page.getByRole('heading',{name:'Component code',exact:true}).waitFor();
  await page.locator('[data-key=codeComponent]').selectOption('button');
  assert.equal(await page.frameLocator('.code-preview').getByRole('button',{name:'Primary action'}).evaluate(el=>getComputedStyle(el).backgroundColor),'rgb(170, 187, 204)');
  assert.match(await page.locator('#component-code').innerText(),/<!doctype html>/);
  const [htmlDl]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Download code'}).click()]);assert.ok(htmlDl.suggestedFilename().endsWith('.html'));
  await page.locator('[data-key=codeFormat]').selectOption('react');
  assert.match(await page.locator('#component-code').innerText(),/export function Button/);
  const [cssDl]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Download CSS'}).click()]);assert.equal(cssDl.suggestedFilename(),'designkit-components.css');
  await page.locator('[data-key=codeComponent]').selectOption('all');
  await page.waitForFunction(()=>document.getElementById('toast').textContent==='');
  await page.screenshot({path:'test-results/component-code.png',fullPage:true});
  await nav('Token export');await page.locator('[data-key=exportFormat]').selectOption('project');const [dl]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Download',exact:true}).click()]);assert.ok(dl.suggestedFilename().endsWith('-project.json'));
  await page.reload();assert.equal(await page.locator('#project-list option:checked').innerText(),'Studio design system');assert.ok((await page.locator('#generated-code').innerText()).includes('--color-brand-500: #00866C;'));
  await page.getByRole('button',{name:'New project',exact:true}).first().click();await page.getByLabel('Project name').fill('Atlas');await page.getByRole('button',{name:'Save project'}).click();await page.getByRole('heading',{name:'Atlas',exact:true}).waitFor();assert.equal(await page.locator('#project-list option').count(),2);
  await page.locator('#project-list').selectOption({label:'Studio design system'});await page.getByRole('heading',{name:'Studio design system',exact:true}).waitFor();
  // import an exported, valid project
  await page.locator('#import-file').setInputFiles({name:'backup.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({format:'designkit-os-project',version:2,project:{name:'Imported test',brand:'#AABBCC'}}))});await page.getByRole('heading',{name:'Imported test',exact:true}).waitFor();assert.equal(await page.locator('#project-list option').count(),3);
  await page.getByRole('button',{name:'Toggle interface theme'}).click();assert.equal(await page.locator('html').getAttribute('data-ui-theme'),'dark');
  await page.getByRole('button',{name:'Toggle interface theme'}).click();
  // verify no page-level horizontal overflow at phone widths, each primary screen
  await page.setViewportSize({width:390,height:844});for(const [name,heading] of [['Overview','Imported test'],['Color system','Color system'],['Typography','Typography'],['Layout & spacing','Layout & spacing'],['Component studio','Component studio'],['Accessibility','Accessibility'],['Token export','Token export'],['Component code','Component code']]){await nav(name);await page.getByRole('heading',{name:heading,exact:true}).waitFor();const dims=await page.evaluate(()=>({scroll:document.documentElement.scrollWidth,viewport:innerWidth}));assert.ok(dims.scroll<=dims.viewport+1,name+': '+JSON.stringify(dims));}
  await nav('Overview');await page.screenshot({path:'test-results/mobile.png',fullPage:true});
  assert.deepEqual(errors,[]);console.log('PASS: 55 swatches, custom modes, components, typography, grids, accessibility, export/download, local persistence, projects/import, dark mode, Figma and component code export, all 8 mobile screens, no JS errors.');
}finally{await browser?.close();server.kill();}
})().catch(e=>{console.error(e);process.exitCode=1});
