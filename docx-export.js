const d = require('docx');
const tw = mm => Math.round(mm * 56.693);
const ALIGN = {left:'left',start:'left',center:'center',right:'right',end:'right',justify:'both'};
function run(r) {
  if (r.br) return new d.TextRun({break:1});
  if (r.image) {
    const m = /^data:image\/(png|jpe?g|gif);base64,(.*)$/.exec(r.image);
    if (!m) return new d.TextRun('[unsupported image]');
    return new d.ImageRun({type:m[1].replace('jpeg','jpg'),data:Buffer.from(m[2],'base64'),transformation:{width:r.w,height:r.h}});
  }
  return new d.TextRun({text:r.text,bold:r.bold,italics:r.italic,strike:r.strike,underline:r.underline?{}:undefined,
    color:r.color,font:r.font,size:Math.round(r.size*1.5)});
}
let lists = 0;
function block(b, width) {
  if (b.type === 'break') return new d.Paragraph({children:[new d.PageBreak()]});
  if (b.type === 'table') {
    const n = Math.max(...b.rows.map(r => r.length)), w = Math.floor(width / n);
    return new d.Table({columnWidths:Array(n).fill(w),width:{size:w*n,type:'dxa'},rows:b.rows.map(r => new d.TableRow({
      children:r.map(c => new d.TableCell({width:{size:w,type:'dxa'},children:c.flatMap(x => block(x,w))}))}))});
  }
  const o = {children:b.runs.map(run),alignment:ALIGN[b.align],spacing:{after:120}};
  if (b.heading) o.heading = 'Heading' + b.heading;
  if (b.list) o.numbering = {reference:b.list,level:b.level,instance:b.instance};
  return new d.Paragraph(o);
}
async function toDocx(m) {
  const {page:p} = m, land = p.orientation === 'landscape';
  const width = tw((land ? 297 : 210) - 2 * p.margin);
  const levels = bullet => [0,1,2,3,4,5].map(i => ({level:i,format:bullet?'bullet':'decimal',text:bullet?'•':`%${i+1}.`,
    style:{paragraph:{indent:{left:720*(i+1),hanging:360}}}}));
  const foot = [];
  if (p.footer) foot.push(new d.TextRun(p.footer + (p.numbers ? '   ' : '')));
  if (p.numbers) foot.push(new d.TextRun({children:[d.PageNumber.CURRENT]}));
  const doc = new d.Document({
    numbering:{config:[{reference:'bullet',levels:levels(true)},{reference:'number',levels:levels(false)}]},
    sections:[{
      properties:{page:{size:{width:11906,height:16838,orientation:p.orientation},
        margin:{top:tw(p.margin),bottom:tw(p.margin),left:tw(p.margin),right:tw(p.margin)}}},
      headers:{default:new d.Header({children:[new d.Paragraph({alignment:'center',text:p.header||''})]})},
      footers:{default:new d.Footer({children:[new d.Paragraph({alignment:'center',children:foot})]})},
      children:m.blocks.flatMap(b => block(b,width))
    }]
  });
  return d.Packer.toBuffer(doc);
}
module.exports = {toDocx};
