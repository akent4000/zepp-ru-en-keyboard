import {keyboardLayout,letterSize,iconPath} from './layout.js'
import {createController} from './controller.js'
export function createKeyboardView(ui,api,{width:w,height:h}){
 let widgets=[],chrome=[],memo='',draft=null,g=null,wasText=null
 const remove=nodes=>{for(const n of nodes)if(n)ui.deleteWidget(n)}
 const button=(r,text,action,longpress)=>{
  const {key,...rect}=r
  return ui.createWidget(ui.widget.BUTTON,{...rect,text,text_size:letterSize(w,rect,text),color:0xffffff,
   radius:0,normal_color:0,press_color:0x161616,click_func:action,...(longpress?{longpress_func:longpress}:{})})
 }
 const icon=(r,name,action,longpress)=>{
  const {key,...rect}=r
  return ui.createWidget(ui.widget.BUTTON,{...rect,normal_src:iconPath(name,rect),press_src:iconPath(name,rect,'down'),click_func:action,...(longpress?{longpress_func:longpress}:{})})
 }
 const controller=createController(api,{change:refresh,modeChange:draw})
 function refresh(){
  if(!g)return
  const text=controller.text(),hasText=text.length>0
  if(hasText!==wasText){
   remove(chrome);chrome=[];draft=null
   if(hasText){
    draft=ui.createWidget(ui.widget.TEXT,{...g.draft,text:'',color:0xffffff,text_size:Math.round(w*.067),
     align_h:ui.align.LEFT,align_v:ui.align.CENTER_V,text_style:ui.text_style.ELLIPSIS})
    chrome.push(draft,icon(g.erase,'erase',()=>controller.erase()))
   }
   chrome.push(icon(g.space,hasText?'space':'space-dim',()=>controller.space()),icon(g.action,hasText?'send':'back',()=>controller.action()))
   wasText=hasText;memo=''
  }
  if(draft&&text!==memo){
   const tail=Array.from(text.replace(/\s/gu,' ')).slice(-45).join('')
   draft.setProperty(ui.prop.TEXT,(tail.length<text.length?'…':'')+tail);memo=text
  }
 }
 function destroy(){remove(widgets);remove(chrome);widgets=[];chrome=[];g=null;draft=null;wasText=null;memo=''}
 function draw(){
  destroy();g=keyboardLayout(w,h,controller.mode)
  widgets.push(ui.createWidget(ui.widget.FILL_RECT,{x:0,y:0,w,h,color:0}))
  for(const row of g.keys)for(const r of row)widgets.push(button(r,controller.shift?r.key.toUpperCase():r.key,()=>controller.type(r.key)))
  if(controller.mode!==controller.language)widgets.push(button(g.shift,controller.mode==='NUM'?'#+=':'123',()=>controller.toggleShift()))
  else widgets.push(icon(g.shift,controller.shift?'shift-on':'shift',()=>controller.toggleShift(),()=>controller.symbols()))
  widgets.push(button(g.mode,controller.mode===controller.language?'123':controller.language==='RU'?'АБВ':'ABC',()=>controller.symbols()))
  widgets.push(icon(g.language,'globe',()=>controller.toggleLanguage(),()=>controller.selectKeyboard()))
  refresh()
 }
 return {draw,refresh,destroy,controller}
}