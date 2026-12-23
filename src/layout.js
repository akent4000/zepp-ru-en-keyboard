export const ROWS={EN:['qwertyuiop','asdfghjkl','zxcvbnm'],RU:['йцукенгшщзхъ','фывапролджэ','ячсмитьбю'],NUM:['1234567890','!?.,:;@#&','-+/*=()%'],SYM:['[]{}<>_~|^', '\\"\'`$\u20ac\xa3\xb0\u2116', '\xd7\xf7\xb1\u2013\u2014\u2026\xab\xbb']}
const round=Math.round
// Bip Max has a legacy 390×450 compatibility canvas unless pike is enabled.
// Match the real target ID even if the DataWidget reports the legacy geometry.
export function screenForDevice(info){
 const source=Number(info.deviceSource)
 if(source===11206915)return {width:432,height:514}
 if([9765120,9765121,10158337].includes(source))return {width:390,height:450}
 return {width:info.width,height:info.height}
}
const bounds=(cx,cy,w,h)=>({x:round(cx-w/2),y:round(cy-h/2),w:round(w),h:round(h)})
export function keyboardLayout(w,h,mode='EN'){
 const rows=ROWS[mode]||ROWS.EN, ry=y=>y*h/514
 const rowHeight=round(80*h/514)
 function cells(values,cy,pitch){
  const count=values.length,left=(w-count*pitch)/2
  return Array.from(values,(key,i)=>{
   const x=round(left+i*pitch),right=round(left+(i+1)*pitch)
   return {key,x,y:round(ry(cy)-rowHeight/2),w:right-x,h:rowHeight}
  })
 }
 const first=cells(rows[0],190,w/rows[0].length)
 const second=cells(rows[1],280,mode==='EN'?w*46/432:mode==='RU'?w/12:w*.10)
 const third=cells('^'+rows[2],368,mode==='EN'?w*46/432:mode==='RU'?w*40/432:w*.10)
 const shift=third.shift(),bottomH=round(66*h/514),bottomW=round(86*w/432),spaceW=round(102*w/432)
 return {keys:[first,second,third],shift,
  draft:{x:round(w*.065),y:round(ry(57)),w:round(w*.72),h:round(ry(66))},
  erase:bounds(w*.875,ry(90),round(w*.13),round(ry(58))),
  mode:bounds(w*59/432,ry(458),round(62*w/432),bottomH),
  language:bounds(w*135/432,ry(458),bottomW,bottomH),
  space:bounds(w*231/432,ry(458),spaceW,bottomH),
  action:bounds(w*328/432,ry(458),bottomW,bottomH)}
}
export function letterSize(w,rect,key){
 const wide=/[mwшщъыжюМWШЩЪЫЖЮ]/u.test(key)
 return Math.min(round(w*43/432),Math.floor((rect.w-2)/(key.length>1?key.length*.68:wide?.92:.74)))
}
export const iconPath=(name,r,state='up')=>'keys/'+name+'-'+r.w+'x'+r.h+'-'+state+'.png'