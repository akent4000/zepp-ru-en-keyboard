import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {keyboardLayout,ROWS,letterSize,iconPath,screenForDevice} from '../src/layout.js'
import {createController} from '../src/controller.js'
import {createKeyboardView} from '../src/renderer.js'
const hits=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y
test('Bip Max always uses its full native 432×514 canvas and declares Pike support',async()=>{
 const manifest=JSON.parse(await readFile(new URL('../app.json',import.meta.url),'utf8'))
 assert.equal(manifest.app._pikeCompatibled,1)
 assert.deepEqual(screenForDevice({deviceSource:11206915,width:390,height:450}),{width:432,height:514})
 assert.deepEqual(screenForDevice({deviceSource:9765120,width:390,height:450}),{width:390,height:450})
 const g=keyboardLayout(432,514,'EN')
 assert.equal(g.keys[0].at(-1).x+g.keys[0].at(-1).w,432)
 assert.equal(g.language.y+g.language.h/2,458)
})
for(const [target,w,h] of [['bip6',390,450],['bip-max',432,514]])test('full-width keys and icons fit '+target,async()=>{
 for(const mode of ['EN','RU','NUM','SYM']){
  const g=keyboardLayout(w,h,mode)
  assert.deepEqual(g.keys.map(r=>r.map(k=>k.key).join('')),ROWS[mode])
  const rects=[...g.keys.flat(),g.shift,g.mode,g.language,g.space,g.action,g.erase,g.draft]
  for(const r of rects)assert.ok(r.x>=0&&r.y>=0&&r.x+r.w<=w&&r.y+r.h<=h&&r.w>25&&r.h>35,JSON.stringify(r))
  for(let i=0;i<rects.length;i++)for(let j=i+1;j<rects.length;j++)assert.ok(!hits(rects[i],rects[j]),JSON.stringify([rects[i],rects[j]]))
  if(mode==='EN'&&w===432){assert.equal(g.keys[0][0].x,0);assert.equal(g.keys[0][9].x+g.keys[0][9].w,432);assert.equal(g.keys[0][0].y+g.keys[0][0].h/2,190);assert.equal(g.keys[1][0].y+g.keys[1][0].h/2,280);assert.equal(g.keys[2][0].y+g.keys[2][0].h/2,368);assert.ok(letterSize(w,g.keys[0][0],'q')>=40)}
  for(const [r,name] of [...(mode==='NUM'||mode==='SYM'?[]:[[g.shift,'shift'],[g.shift,'shift-on']]),[g.language,'globe'],[g.space,'space'],[g.space,'space-dim'],[g.action,'back'],[g.action,'send'],[g.erase,'erase']])for(const s of ['up','down']){
   const png=await readFile(new URL('../assets/'+target+'/'+iconPath(name,r,s),import.meta.url))
   assert.equal(png.readUInt32BE(16),r.w);assert.equal(png.readUInt32BE(20),r.h)
  }
 }
})
function fake(){
 let input='',actions=[]
 const api={getTextContext:()=>input,inputText:t=>{input+=t},backspace:()=>{input=Array.from(input).slice(0,-1).join('')},sendFnKey:k=>actions.push(k),ENTER:2,CANCEL:5,SELECT:4}
 return {api,actions}
}
test('system controller toggles RU/EN, shift, punctuation, backspace, cancel and confirm',()=>{
 const {api,actions}=fake(),c=createController(api)
 c.action();assert.deepEqual(actions,[5]);c.type('q');c.toggleLanguage();c.toggleShift();c.type('й');c.type('ц');c.space();c.symbols();c.type('2');c.erase();c.type('?');c.action()
 assert.equal(api.getTextContext(),'qЙц ?');assert.deepEqual(actions,[5,2])
 c.selectKeyboard();assert.deepEqual(actions,[5,2,4]);assert.equal(c.mode,'NUM')
})
for(const [width,height] of [[390,450],[432,514]])test('real renderer draws reference rows, action changes without redrawing letters',()=>{
 const {api,actions}=fake(),active=[]
 const ui={widget:{FILL_RECT:'bg',BUTTON:'button',TEXT:'text'},prop:{TEXT:'text'},align:{LEFT:1,CENTER_V:1},text_style:{ELLIPSIS:1},createWidget(type,p){const o={type,...p,setProperty(n,v){this[n]=v}};active.push(o);return o},deleteWidget(o){active.splice(active.indexOf(o),1)}}
 const view=createKeyboardView(ui,api,{width,height});view.draw()
 const glyph=k=>active.find(n=>n.text===k),image=k=>active.find(n=>n.normal_src?.startsWith('keys/'+k+'-'))
 const q=glyph('q');assert.ok(q);assert.ok(image('back'));assert.ok(!image('send'))
 q.click_func();assert.equal(glyph('q'),q);assert.ok(image('erase'));assert.ok(image('send'))
 image('globe').click_func();assert.ok(glyph('й'));assert.equal(glyph('ё'),undefined)
 glyph('123').click_func()
 for(const n of '1234567890')glyph(n).click_func()
 glyph('?').click_func()
 glyph('#+=').click_func()
 for(const n of '[]{}<>_~|^')glyph(n).click_func()
 glyph('\u0410\u0411\u0412').click_func();assert.equal(view.controller.mode,'RU')
 image('shift').longpress_func();assert.equal(view.controller.mode,'NUM')
 image('globe').click_func();assert.equal(view.controller.mode,'NUM')
 glyph('ABC').click_func();assert.ok(glyph('q'))
 image('send').click_func();assert.deepEqual(actions,[2]);assert.equal(api.getTextContext(),'q1234567890?[]{}<>_~|^')
 view.destroy();assert.equal(active.length,0)
})