const fs = require('node:fs');
const js = require('esbuild').buildSync({
  entryPoints: ['src/library/catalog.tsx'],
  bundle: true,
  write: false,
  minify: true,
  define: { 'process.env.NODE_ENV': '"production"' },
}).outputFiles[0].text;
fs.mkdirSync('out', { recursive: true });
fs.writeFileSync(
  'out/library.html',
  `<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>مكتبة الحركة | العلم في حكاية</title>
<style>
*{box-sizing:border-box}body{margin:0 auto;padding:3vw;max-width:1450px;color:#f7f0db;background:#080f1d;font:18px system-ui}
header,main,.controls,button{display:flex;align-items:center;gap:16px}header{margin-bottom:28px;color:#71e7cc}strong{font-size:23px;color:#ffca72}
main{align-items:start;gap:3vw}section{flex:1;min-width:0}aside{width:330px}nav{display:grid;gap:10px;overflow-y:auto;max-height:72vh}
.footage{display:grid;gap:12px}.footage>*{min-width:0}.footage video{height:auto;max-height:280px}aside>*,video,audio{width:100%}audio{margin:12px 0}input[type=file]{max-width:100%}video{height:100%;display:block}aside>select,aside>input{margin-bottom:10px}
.row{display:flex;align-items:center;gap:16px;flex-wrap:wrap}h2{margin:14px 0}
summary{cursor:pointer;color:#ffcc84}details{margin-top:22px}button:disabled{opacity:.5}
input:not([type=range]){background:#14273e;color:white;border:1px solid #366180;border-radius:10px;font:inherit;padding:10px}
.stage,.thumb{aspect-ratio:16/9;overflow:hidden;border-radius:12px}.thumb{width:105px}
button,select,pre{background:#111e31;border:1px solid #22354c;color:inherit;padding:10px;border-radius:10px;text-align:start;font:inherit}
button,select{cursor:pointer}button:hover,button[aria-pressed=true]{border-color:#68eed1;background:#142e40}
small{display:block;color:#a5b7cd;margin-top:4px}input{flex:1;accent-color:#68eed1;min-width:45px}output{width:54px}
.controls{margin-top:12px;font-size:15px}pre{font:15px monospace;color:#ffcc84;overflow:auto;user-select:all}a{color:#68eed1}
@media(max-width:820px){main{display:block}aside{margin-top:24px;width:100%}.controls{gap:6px}}
</style><div id="root"></div><script>${js.replaceAll('</script', '<\\/script')}</script></html>`,
);
