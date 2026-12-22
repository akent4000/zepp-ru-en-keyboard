# RU EN Keyboard for Zepp OS

Standalone offline system keyboard for Amazfit Bip Max (432×514) and Bip 6 (390×450), API 4.2+. The manifest enables Pike full-screen compatibility for Bip Max. Registers DataWidget ability type 2 for English and Russian. Reference layout: three wide rows, black background, Shift / globe / space / Back or Confirm. RU includes Ъ and excludes Ё. Tap globe for RU/EN; hold globe for system keyboard selection; tap Shift for uppercase, hold Shift for numbers and symbols. The backspace appears when text exists. No network, BLE, storage, analytics or input logs.

## Build
Node.js 20+, signed-in Zeus CLI. Run npm ci, npm run assets, npm test, npm run build, then npm run preview:max (or preview:bip6). Development app ID 20003; register official ID before store submission.

## Activate
Install with Zepp developer mode. Settings → Preferences → Keyboard → enable RU EN Keyboard; select it in the keyboard selector. Apps can launch the enabled keyboard with createKeyboard({inputType: inputType.JSKB, text: '', onComplete, onCancel}). See https://docs.zepp.com/docs/guides/keyboard/quick-start/.