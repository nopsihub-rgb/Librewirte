const $ = id => document.getElementById(id), ed = $('ed');
let file = null, dirty = false, saved = null, timer;
const cmd = (c,v) => { ed.focus(); document.execCommand(c,false,v); changed(); };
const call = async (n,a) => { const r = await api.call(n,a); if (!r.ok) { alert(r.error); throw new Error(r.error); } return r.value; };
const settings = () => ({header:$('header').value,footer:$('footer').value,numbers:$('numbers').checked,margin:Math.min(60,Math.max(5,+$('margin').value||25)),orientation:$('orientation').value});
const snapshot = () => ({html:ed.innerHTML,page:settings()});
function paginate() {
  const s = settings(), land = s.orientation==='landscape', W = land?1123:794, H = land?794:1123, G = 24, m = s.margin*3.7795;
  $('ps').textContent = `@page{size:A4 ${s.orientation};margin:${s.margin}mm}`;
  $('sheet').style.width = W+'px'; ed.style.padding = m+'px';
  let page = 0, force = false, below = 0;
  for (const el of ed.children) {
    el.style.marginTop = '';
    let top = el.offsetTop;
    while (top >= (page+1)*(H+G)) page++;
    const end = page*(H+G)+H-m;
    if (force || top > end || (top+el.offsetHeight > end && top > page*(H+G)+m+1)) {
      page++; el.style.marginTop = (page*(H+G)+m-top+below)+'px';
    }
    force = el.classList.contains('pb'); below = parseFloat(getComputedStyle(el).marginBottom);
  }
  const last = ed.lastElementChild, used = last ? last.offsetTop+last.offsetHeight : 0;
  const n = Math.max(page+1, Math.ceil((used+m)/(H+G)));
  $('pages').replaceChildren(...Array.from({length:n},(_,i) => {
    const d = document.createElement('div'); d.className='page'; d.style.cssText=`top:${i*(H+G)}px;height:${H}px`;
    for (const [t,pos] of [[s.header,'top'],[[s.footer,s.numbers?i+1:''].join(' '),'bottom']]) {
      const x = document.createElement('span'); x.textContent=t; x.style[pos]=m/3+'px'; d.append(x); }
    return d; }));
  ed.style.minHeight = $('sheet').style.height = (n*(H+G)-G)+'px';
  $('count').textContent = `${n} page(s) · ${(ed.innerText.match(/\S+/g)||[]).length} words`;
  $('outline').replaceChildren(...[...ed.querySelectorAll('h1,h2,h3')].map(h => {
    const d = document.createElement('div'); d.textContent=h.textContent; d.style.paddingLeft=(h.tagName[1]*8-8)+'px'; d.onclick=()=>h.scrollIntoView(); return d; }));
}
function changed() { dirty = true; $('msg').textContent='Unsaved changes'; clearTimeout(timer); timer = setTimeout(paginate,200); }
function load(doc={},path=null) {
  const h = new DOMParser().parseFromString(doc.html||'<p><br></p>','text/html');
  h.querySelectorAll('script,iframe,object,embed,link,meta,style').forEach(e=>e.remove());
  h.querySelectorAll('*').forEach(e=>[...e.attributes].forEach(a=>{ if(a.name.startsWith('on')) e.removeAttribute(a.name); }));
  ed.innerHTML = h.body.innerHTML; file = path;
  const p = {header:'',footer:'',numbers:true,margin:25,orientation:'portrait',...doc.page};
  for (const k in p) $(k)[k==='numbers'?'checked':'value'] = p[k];
  dirty = false; paginate();
}
const hex = c => c.match(/\d+/g).slice(0,3).map(n=>(+n).toString(16).padStart(2,'0')).join('');
function runs(node,out=[],only) {
  for (const c of only||node.childNodes) {
    if (c.nodeType===3) { const s = getComputedStyle(node); let u=false, k=false;
      for (let e=node;e!==ed;e=e.parentElement) { const t=getComputedStyle(e).textDecorationLine; u=u||t.includes('underline'); k=k||t.includes('line-through'); }
      if (c.textContent) out.push({text:c.textContent.replace(/\n/g,' '),bold:+s.fontWeight>=600,italic:s.fontStyle==='italic',underline:u,strike:k,
        color:hex(s.color),size:parseFloat(s.fontSize),font:s.fontFamily.split(',')[0].replace(/["']/g,'')}); }
    else if (c.tagName==='IMG') out.push({image:c.src,w:c.offsetWidth,h:c.offsetHeight});
    else if (c.tagName==='BR') { if (c.nextSibling) out.push({br:true}); }
    else if (c.nodeType===1 && !/^(UL|OL|TABLE)$/.test(c.tagName)) runs(c,out);
  }
  return out;
}
let listId = 0;
function blocks(root,level=0,inst) {
  const out = []; let loose = null;
  for (const c of root.childNodes) {
    const t = c.tagName;
    if (c.nodeType===1 && c.classList.contains('pb')) out.push({type:'break'});
    else if (t==='UL'||t==='OL') { const id = ++listId;
      for (const li of c.children) {
        if (li.tagName!=='LI') { out.push(...blocks({childNodes:[li]},level+1)); continue; }
        out.push({type:'p',list:t==='UL'?'bullet':'number',level,instance:id,align:getComputedStyle(li).textAlign,runs:runs(li)});
        out.push(...blocks({childNodes:[...li.children].filter(x=>/^(UL|OL)$/.test(x.tagName))},level+1));
      } }
    else if (t==='TABLE') out.push({type:'table',rows:[...c.rows].map(r=>[...r.cells].map(td=>blocks(td)))});
    else if (/^(P|DIV|H[1-6])$/.test(t||'')) {
      if (c.querySelector('p,div,ul,ol,table,h1,h2,h3')) out.push(...blocks(c,level));
      else out.push({type:'p',heading:t[0]==='H'?+t[1]:0,align:getComputedStyle(c).textAlign,runs:runs(c)});
    } else {
      if (c.nodeType===3 ? !c.textContent.trim() : t==='COLGROUP') continue;
      if (!loose) { loose={type:'p',runs:[]}; out.push(loose); }
      loose.runs.push(...runs(root,[],[c]));
      continue;
    }
    loose = null;
  }
  return out.length ? out : [{type:'p',runs:[]}];
}
function find() { const q=$('find').value; return !!q && window.find(q,false,false,true) && ed.contains(getSelection().anchorNode); }
const actions = {
  new: () => { if (!dirty || confirm('Discard unsaved changes?')) load(); },
  open: async () => { if (dirty && !confirm('Discard unsaved changes?')) return; const r = await call('open');
    if (r) { load(r.doc,r.path); if (r.imported) alert('Imported from DOCX. Some formatting (colours, fonts, alignment, headers, page setup) is not carried over. Your original file is unchanged.'); } },
  save: async () => { const f = await call('save',{path:file,doc:snapshot()}); if (f) { file=f; dirty=false; $('msg').textContent='Saved '+f; } },
  docx: async () => { const f = await call('docx',{blocks:blocks(ed),page:settings()}); if (f) $('msg').textContent='Exported '+f; },
  pdf: async () => { const f = await call('pdf',settings()); if (f) $('msg').textContent='Exported '+f; },
  print: () => call('print'),
  table: () => cmd('insertHTML',`<table>${('<tr>'+'<td><br></td>'.repeat(Math.max(1,+$('cols').value))+'</tr>').repeat(Math.max(1,+$('rows').value))}</table><p><br></p>`),
  image: () => $('file').click(),
  break: () => cmd('insertHTML','<div class="pb" contenteditable="false"></div><p><br></p>'),
  find,
  replace: () => { if (getSelection().toString().toLowerCase()===$('find').value.toLowerCase() && ed.contains(getSelection().anchorNode)) cmd('insertText',$('rep').value); find(); },
  all: () => { if (!$('find').value) return; const r=document.createRange(); r.setStart(ed,0); r.collapse(true); getSelection().removeAllRanges(); getSelection().addRange(r);
    let n=0; while (n<5000 && window.find($('find').value,false,false,false) && ed.contains(getSelection().anchorNode)) { cmd('insertText',$('rep').value); n++; } $('msg').textContent=n+' replaced'; },
  dark: () => document.body.classList.toggle('dark')
};
document.querySelectorAll('button').forEach(b => { b.onmousedown = e => e.preventDefault(); b.onclick = () => b.dataset.c ? cmd(b.dataset.c) : actions[b.dataset.a](); });
let sel;
document.addEventListener('selectionchange',() => { const s=getSelection(); if (s.rangeCount && ed.contains(s.anchorNode)) sel=s.getRangeAt(0); });
const restore = () => { ed.focus(); if (sel) { getSelection().removeAllRanges(); getSelection().addRange(sel); } };
$('style').onchange = e => { restore(); cmd('formatBlock',e.target.value); };
$('font').onchange = e => { restore(); cmd('fontName',e.target.value); };
$('color').onchange = e => { restore(); cmd('foreColor',e.target.value); };
$('size').onchange = e => { restore(); cmd('fontSize',7); ed.querySelectorAll('font[size="7"]').forEach(f => { f.removeAttribute('size'); f.style.fontSize=e.target.value+'pt'; }); changed(); };
$('file').onchange = e => { const f=e.target.files[0]; if (!f) return; const r=new FileReader(); r.onload=()=>{ restore(); cmd('insertHTML',`<img src="${r.result}">`); }; r.onerror=()=>alert('Could not read image'); r.readAsDataURL(f); e.target.value=''; };
['header','footer','numbers','margin','orientation'].forEach(i => $(i).onchange = changed);
$('zoom').oninput = e => $('sheet').style.zoom = e.target.value+'%';
ed.addEventListener('input',changed);
ed.addEventListener('load',paginate,true);
ed.addEventListener('paste',e => { e.preventDefault(); cmd('insertText',e.clipboardData.getData('text/plain')); });
ed.addEventListener('drop',e => e.preventDefault());
document.addEventListener('keydown',e => { if (e.ctrlKey && ['s','o','n','p','f'].includes(e.key)) { e.preventDefault(); e.key==='f' ? $('find').focus() : actions[{s:'save',o:'open',n:'new',p:'print'}[e.key]](); } });
setInterval(() => { if (dirty) call('autosave',{...snapshot()}); },5000);
(async () => { document.execCommand('defaultParagraphSeparator',false,'p'); load(); const r = await call('recover'); if (r && confirm('Restore the auto-saved document?')) { load(r); dirty=true; } })();
