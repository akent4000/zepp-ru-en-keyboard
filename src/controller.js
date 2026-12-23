export function createController(api,{change=()=>{},modeChange=()=>{}}={}){
 let language='EN',mode='EN',shift=false
 const text=()=>{const t=api.getTextContext();return typeof t==='string'?t:''}
 const onMode=()=>modeChange()
 return {
  get language(){return language},get mode(){return mode},get shift(){return shift},text,
  type(key){ api.inputText(shift&&mode===language?key.toUpperCase():key);if(shift&&mode===language){shift=false;onMode()}else change() },
  space(){api.inputText(' ');change()},
  erase(){if(text().length)api.backspace(1);change()},
  toggleShift(){if(mode===language)shift=!shift;else mode=mode==='NUM'?'SYM':'NUM';onMode()},
  symbols(){mode=mode===language?'NUM':language;shift=false;onMode()},
  toggleLanguage(){language=language==='EN'?'RU':'EN';if(mode!=='NUM'&&mode!=='SYM')mode=language;shift=false;onMode()},
  selectKeyboard(){if(api.SELECT!=null)api.sendFnKey(api.SELECT)},
  action(){api.sendFnKey(text().length?api.ENTER:api.CANCEL==null?5:api.CANCEL)},
  resume(){change()}
 }
}