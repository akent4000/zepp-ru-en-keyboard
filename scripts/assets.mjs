import sharp from 'sharp'
import {mkdir} from 'node:fs/promises'
import path from 'node:path'
import {keyboardLayout,iconPath,letterSize} from '../src/layout.js'
const paths={
 globe:c=>'<g stroke="'+c+'" fill="none" stroke-width="4" stroke-linecap="round"><circle cx="0" cy="0" r="22"/><ellipse cx="0" cy="0" rx="10" ry="22"/><path d="M-20 -9H20 M-22 0H22 M-20 9H20"/></g>',
 shift:c=>'<path fill="'+c+'" d="M-13 -2L-2 -15Q0 -17 2 -15L13 -2Q15 1 11 2H5V14Q5 16 3 16H-3Q-5 16 -5 14V2H-11Q-15 1 -13 -2Z"/>',
 'shift-on':c=>'<path fill="'+c+'" d="M-13 -5L-2 -18Q0 -20 2 -18L13 -5Q15 -2 11 -1H5V9H-5V-1H-11Q-15 -2 -13 -5Z"/><rect x="-7" y="12" width="14" height="4" rx="2" fill="'+c+'"/>',
 space:c=>'<path d="M-31 -5V10H31V-5" fill="none" stroke="'+c+'" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"/>',
 'space-dim':()=>'<path d="M-31 -5V10H31V-5" fill="none" stroke="#555555" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"/>',
 back:c=>'<path d="M23 0H-23 M-8 -15L-24 0L-8 15" fill="none" stroke="'+c+'" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"/>',
 send:c=>'<path d="M-19 0L-6 13L20 -14" fill="none" stroke="'+c+'" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"/>',
 erase:c=>'<path d="M-22 0L-8 -13H21V13H-8Z M0 -5L10 5 M10 -5L0 5" fill="none" stroke="'+c+'" stroke-width="3.8" stroke-linecap="round" stroke-linejoin="round"/>'
}
const glyph=(r,name,w,c='#ffffff')=>'<g transform="translate('+(r.x+r.w/2)+' '+(r.y+r.h/2)+') scale('+w/432+')">'+paths[name](c)+'</g>'
for(const [target,w,h] of [['bip6',390,450],['bip-max',432,514]]){
 const dir=path.join('assets',target);await mkdir(path.join(dir,'keys'),{recursive:true})
 const seen=new Set()
 for(const mode of ['EN','RU','NUM']){
  const g=keyboardLayout(w,h,mode)
  const shapes=[[g.shift,'shift'],[g.shift,'shift-on'],[g.language,'globe'],[g.space,'space'],[g.space,'space-dim'],[g.action,'send'],[g.action,'back'],[g.erase,'erase']]
  for(const [r,name] of shapes)for(const state of ['up','down']){
   const file=iconPath(name,r,state);if(seen.has(file))continue;seen.add(file)
   const svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+r.w+'" height="'+r.h+'"><rect width="100%" height="100%" fill="'+(state==='down'?'#161616':'#000000')+'"/>'+glyph({...r,x:0,y:0},name,w,state==='down'?'#aaaaaa':'#ffffff')+'</svg>'
   await sharp(Buffer.from(svg)).png().toFile(path.join(dir,file))
  }
  if(target==='bip-max'&&mode!=='NUM'){
   await mkdir('docs',{recursive:true})
   const letters=g.keys.flat().map(r=>'<text x="'+(r.x+r.w/2)+'" y="'+(r.y+r.h/2+letterSize(w,r,r.key)*.30)+'" text-anchor="middle" dominant-baseline="central" font-family="Arial,sans-serif" font-weight="600" font-size="'+letterSize(w,r,r.key)+'" fill="white">'+r.key+'</text>').join('')
   const svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'"><rect width="100%" height="100%" fill="#000"/>'+letters+glyph(g.shift,'shift',w)+glyph(g.language,'globe',w)+glyph(g.space,'space-dim',w)+glyph(g.action,'back',w)+'</svg>'
   await sharp(Buffer.from(svg)).png().toFile('docs/preview-'+mode.toLowerCase()+'.png')
  }
 }
 const icon='<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128"><rect width="128" height="128" rx="26" fill="#121212"/><g fill="#fff">'+[0,1,2].flatMap(y=>Array.from({length:5},(_,x)=>'<rect x="'+(19+x*19)+'" y="'+(25+y*20)+'" width="14" height="14" rx="3"/>')).join('')+'<rect x="36" y="88" width="56" height="9" rx="4"/></g></svg>'
 await sharp(Buffer.from(icon)).png().toFile(path.join(dir,'icon.png'))
}