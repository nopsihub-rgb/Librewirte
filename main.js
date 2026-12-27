const {app,BrowserWindow,ipcMain,dialog} = require('electron');
const fs = require('fs/promises'), path = require('path'), mammoth = require('mammoth');
const {toDocx} = require('./docx-export');
let win;
const recovery = () => path.join(app.getPath('userData'),'recovery.lwrite');
app.whenReady().then(() => {
  win = new BrowserWindow({width:1300,height:850,autoHideMenuBar:true,webPreferences:{preload:path.join(__dirname,'preload.js')}});
  win.loadFile('index.html');
});
app.on('window-all-closed', () => app.quit());
const handle = (name, fn) => ipcMain.handle(name, async (_e, a) => {
  try { return {ok:true,value:await fn(a)}; } catch (e) { return {ok:false,error:e.message}; }
});
const ask = async (ext) => {
  const r = await dialog.showSaveDialog(win,{defaultPath:'Untitled.'+ext,filters:[{name:ext,extensions:[ext]}]});
  return r.canceled ? null : r.filePath;
};
handle('open', async () => {
  const r = await dialog.showOpenDialog(win,{filters:[{name:'Documents',extensions:['lwrite','docx']}],properties:['openFile']});
  if (r.canceled) return null;
  const f = r.filePaths[0];
  if (/\.docx$/i.test(f)) {
    const out = await mammoth.convertToHtml({path:f});
    return {path:null,doc:{html:out.value},imported:true};
  }
  return {path:f,doc:JSON.parse(await fs.readFile(f,'utf8'))};
});
handle('save', async ({path:f,doc}) => {
  f = f || await ask('lwrite');
  if (!f) return null;
  await fs.writeFile(f+'.tmp',JSON.stringify(doc)); await fs.rename(f+'.tmp',f);
  await fs.rm(recovery(),{force:true});
  return f;
});
handle('autosave', doc => fs.writeFile(recovery(),JSON.stringify(doc)));
handle('recover', async () => { try { return JSON.parse(await fs.readFile(recovery(),'utf8')); } catch (e) { if (e.code==='ENOENT') return null; throw e; } });
handle('docx', async model => { const f = await ask('docx'); if (f) await fs.writeFile(f,await toDocx(model)); return f; });
const esc = s => String(s).replace(/[&<>]/g,c => ({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
const pdfOptions = p => ({preferCSSPageSize:true,printBackground:true,displayHeaderFooter:true,
  headerTemplate:`<div style="font-size:10px;width:100%;text-align:center">${esc(p.header)}</div>`,
  footerTemplate:`<div style="font-size:10px;width:100%;text-align:center">${esc(p.footer)} ${p.numbers?'<span class="pageNumber"></span>':''}</div>`});
handle('pdf', async p => { const f = await ask('pdf'); if (f) await fs.writeFile(f,await win.webContents.printToPDF(pdfOptions(p))); return f; });
handle('print', () => new Promise((res,rej) => win.webContents.print({},(ok,why) => ok||/cancel/i.test(why) ? res() : rej(new Error(why)))));
