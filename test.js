const assert = require('assert'), fs = require('fs'), mammoth = require('mammoth'), {toDocx} = require('./docx-export');
const t = (text,x={}) => ({text,size:16,font:'Arial',color:'000000',...x});
const png = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8DwHwAFBQIAX8jx0gAAAABJRU5ErkJggg==';
(async () => {
  const buf = await toDocx({page:{margin:25,orientation:'landscape',header:'Head',footer:'Foot',numbers:true},blocks:[
    {type:'p',heading:1,runs:[t('Title')]},{type:'p',list:'number',level:0,instance:1,runs:[t('Item',{bold:true})]},
    {type:'table',rows:[[[{type:'p',runs:[t('Cell')]}]]]},{type:'break'},{type:'p',runs:[{image:png,w:50,h:50}]}]});
  fs.writeFileSync('sample.docx',buf);
  const html = (await mammoth.convertToHtml({buffer:buf})).value;
  for (const s of ['<h1>','Title','<ol>','<strong>Item','<table>','Cell','<img']) assert(html.includes(s),s);
  console.log('DOCX round trip OK');
})().catch(e => { console.error(e); process.exit(1); });
