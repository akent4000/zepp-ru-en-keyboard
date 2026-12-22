import * as ui from '@zos/ui'
import {getDeviceInfo} from '@zos/device'
import {screenForDevice} from '../src/layout.js'
Page({
 build(){this.size=screenForDevice(getDeviceInfo());this.nodes=[];this.drawGuide()},
 drawGuide(){
  for(const item of this.nodes||[])ui.deleteWidget(item)
  this.nodes=[]
  const {width:w,height:h}=this.size
  try{ui.setStatusBarVisible?.(false)}catch(_){}
  const add=(type,p)=>{const n=ui.createWidget(type,p);this.nodes.push(n);return n}
  add(ui.widget.FILL_RECT,{x:0,y:0,w,h,color:0})
  const label=(y,text,size=28)=>add(ui.widget.TEXT,{x:24,y,w:w-48,h:Math.round(h*.23),text,text_size:Math.round(size*w/432),color:0xffffff,align_h:ui.align.CENTER_H,align_v:ui.align.CENTER_V,text_style:ui.text_style.WRAP})
  const button=(y,text,fn)=>add(ui.widget.BUTTON,{x:28,y,w:w-56,h:Math.round(h*.115),radius:12,text,text_size:Math.round(w*.061),color:0xffffff,normal_color:0x222222,press_color:0x444444,click_func:fn})
  let enabled=false,selected=false
  try{enabled=ui.keyboard?.isEnabled?.()===true;selected=ui.keyboard?.isSelected?.()===true}catch(_){}
  label(Math.round(h*.06),'RU / EN Keyboard',37)
  label(Math.round(h*.25),!enabled?'Настройки → Предпочтения → Клавиатура. Включите RU EN Keyboard.':!selected?'Откройте клавиатуру и выберите RU EN Keyboard через глобус.':'Клавиатура готова. Глобус — RU / EN. Удержание Shift — цифры.')
  button(Math.round(h*.55),'Настройки',()=>{try{ui.keyboard?.gotoSettings?.()}catch(_){}})
  button(Math.round(h*.70),'Проверить ввод',()=>this.tryKeyboard())
 },
 tryKeyboard(){
  if(!ui.createKeyboard||ui.inputType?.JSKB==null)return
  try{this.input=ui.createKeyboard({inputType:ui.inputType.JSKB,text:'',onComplete:()=>this.closeInput(),onCancel:()=>this.closeInput()})}catch(_){}
 },
 closeInput(){try{ui.deleteKeyboard?.()}catch(_){}this.input=null;this.drawGuide()},
 onResume(){if(this.size&&!this.input)this.drawGuide()},
 onDestroy(){if(this.input)try{ui.deleteKeyboard?.()}catch(_){}}
})