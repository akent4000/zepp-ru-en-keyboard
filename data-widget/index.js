import * as ui from '@zos/ui'
import {getDeviceInfo} from '@zos/device'
import {createKeyboardView} from '../src/renderer.js'
DataWidget({
 build(){
  if(!ui.keyboard)return
  try {ui.setStatusBarVisible?.(false)}catch(_){}
  this.view=createKeyboardView(ui,ui.keyboard,getDeviceInfo());this.view.draw()
 },
 onResume(){this.view?.refresh()},
 onDestroy(){this.view?.destroy();this.view=null}
})