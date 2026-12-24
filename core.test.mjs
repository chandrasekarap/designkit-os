import {test} from "node:test";
import assert from "node:assert/strict";
import {hex,mix,contrast,palette,typeScale,spacingScale,tokenSet,cssTokens} from "./core.mjs";
test("hex normalization and validation",()=>{assert.equal(hex("#abc"),"#AABBCC");assert.throws(()=>hex("red"));});
test("WCAG contrast",()=>{assert.equal(contrast("#000","#fff"),21);assert.equal(contrast("#123456","#123456"),1);assert.ok(Math.abs(contrast("#777","#fff")-4.478)<.002);});
test("palette and color interpolation",()=>{assert.equal(palette("#635BFF")[500],"#635BFF");assert.equal(Object.keys(palette("#635BFF")).length,11);assert.equal(mix("#000","#fff",.5),"#808080");assert.throws(()=>mix("#000","#fff",2));});
test("scales and validation",()=>{assert.equal(typeScale(16,1.25).base,16);assert.equal(typeScale(16,1.25).lg,20);assert.equal(spacingScale(4)[16],64);assert.throws(()=>typeScale(0,1.25));assert.throws(()=>spacingScale(NaN));});
test("CSS export includes appropriate units",()=>{const css=cssTokens(tokenSet("#abc",16,1.25,4));assert.ok(css.includes("--color-500: #AABBCC;"));assert.ok(css.includes("--font-size-base: 16px;"));assert.ok(css.includes("--spacing-4: 16px;"));});
