// Runtime-generated 1200x630 OG PNG (original pixel island + branding).
// Binary files can't go through the text snapshot push, so the image is
// drawn per-request with a tiny pure-JS PNG encoder (zlib is built in).
import zlib from 'node:zlib';

const CRC_TABLE=(()=>{const t=[];for(let n=0;n<256;n++){let c=n;
 for(let k=0;k<8;k++)c=c&1?0xedb88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})();
const crc32=buf=>{let c=0xffffffff;for(const b of buf)c=CRC_TABLE[(c^b)&255]^(c>>>8);return(c^0xffffffff)>>>0};
function chunk(type,data){const len=Buffer.alloc(4);len.writeUInt32BE(data.length);
 const body=Buffer.concat([Buffer.from(type),data]);
 const crc=Buffer.alloc(4);crc.writeUInt32BE(crc32(body));
 return Buffer.concat([len,body,crc])}
export function encodePNG(w,h,rgba){
 const raw=Buffer.alloc(h*(1+w*4));
 for(let y=0;y<h;y++){raw[y*(1+w*4)]=0;
  rgba.copy(raw,y*(1+w*4)+1,y*w*4,(y+1)*w*4)}
 const ihdr=Buffer.alloc(13);ihdr.writeUInt32BE(w,0);ihdr.writeUInt32BE(h,4);
 ihdr[8]=8;ihdr[9]=6;
 return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),
  chunk('IHDR',ihdr),chunk('IDAT',zlib.deflateSync(raw,{level:6})),chunk('IEND',Buffer.alloc(0))]);
}

// 5x7 bitmap font for the letters we need
const FONT={
 S:['01110','10001','10000','01110','00001','10001','01110'],
 E:['11111','10000','10000','11110','10000','10000','11111'],
 D:['11110','10001','10001','10001','10001','10001','11110'],
 I:['11111','00100','00100','00100','00100','00100','11111'],
 L:['10000','10000','10000','10000','10000','10000','11111'],
 M:['10001','11011','10101','10101','10001','10001','10001'],
 A:['01110','10001','10001','11111','10001','10001','10001'],
 W:['10001','10001','10001','10101','10101','11011','10001'],
 O:['01110','10001','10001','10001','10001','10001','01110'],
 R:['11110','10001','10001','11110','10100','10010','10001'],
 N:['10001','11001','10101','10011','10001','10001','10001'],
 P:['11110','10001','10001','11110','10000','10000','10000'],
 B:['11110','10001','10001','11110','10001','10001','11110'],
 T:['11111','00100','00100','00100','00100','00100','00100'],
 C:['01110','10001','10000','10000','10000','10001','01110'],
 Y:['10001','10001','01010','00100','00100','00100','00100'],
 U:['10001','10001','10001','10001','10001','10001','01110'],
 G:['01110','10001','10000','10111','10001','10001','01111'],
 X:['10001','01010','00100','00100','01010','10001','10001'],
 '.':['00000','00000','00000','00000','00000','01100','01100'],
 ' ':['00000','00000','00000','00000','00000','00000','00000'],
};
const hex=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16),255];

export function drawOG(){
 const W=1200,H=630,buf=Buffer.alloc(W*H*4);
 const set=(x,y,c)=>{if(x<0||y<0||x>=W||y>=H)return;const i=(y*W+x)*4;
  buf[i]=c[0];buf[i+1]=c[1];buf[i+2]=c[2];buf[i+3]=255};
 const rect=(x,y,w,h,c)=>{for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)set(i,j,c)};
 // deterministic island heightfield (right side), ocean everywhere
 let seed=20270101;const rnd=()=>{seed=(seed*1103515245+12345)%2147483648;return seed/2147483648};
 const blobs=Array.from({length:26},()=>({x:640+rnd()*520,y:90+rnd()*450,r:60+rnd()*150}));
 const cell=12;
 for(let gy=0;gy<H/cell;gy++)for(let gx=0;gx<W/cell;gx++){
  const x=gx*cell+6,y=gy*cell+6;
  let e=-0.55;
  for(const b of blobs){const d=Math.hypot(x-b.x,y-b.y)/b.r;e+=Math.max(0,1-d)*0.55}
  const n=((gx*73+gy*149)%17)/17*0.08;e+=n;
  let c;
  if(e<0.02)c=hex((gx+gy)%7===0?'#175d8a':'#14507e');
  else if(e<0.14)c=hex('#1f7fb8');
  else if(e<0.24)c=hex('#e8d29a');
  else if(e<0.62)c=hex((gx*3+gy)%5===0?'#3e9455':'#58b368');
  else if(e<0.82)c=hex('#2e7d46');
  else if(e<1.45)c=hex('#8a8d90');
  else c=hex('#dfe9ee');
  rect(gx*cell,gy*cell,cell,cell,c);
  if(e>=0.24&&e<0.82&&(gx*31+gy*57)%11===0){ // tree
   rect(gx*cell+5,gy*cell+8,2,4,hex('#5d3d27'));
   rect(gx*cell+2,gy*cell+1,8,7,hex('#1d6638'));rect(gx*cell+3,gy*cell,6,3,hex('#35a85c'))}
  if(e<0.02&&(gx*17+gy*29)%13===0)rect(gx*cell+2,gy*cell+5,5,2,hex('#7fc7e8'));
 }
 // houses cluster
 for(const[hx,hy,roof]of[[760,420,'#c94f42'],[705,465,'#3a6ea8'],[985,170,'#d98a2b']]){
  rect(hx,hy,34,26,hex('#f4ecd8'));rect(hx-4,hy-14,42,16,hex(roof));
  rect(hx+12,hy+10,10,16,hex('#5d3d27'));rect(hx+4,hy+6,7,7,hex('#ffd23f'))}
 // left panel
 rect(0,0,560,H,hex('#0a0e13'));
 for(let i=0;i<H;i+=14)rect(548,i,12,7,hex('#1b222d'));
 const text=(str,x,y,scale,c)=>{let cx=x;
  for(const ch of str.toUpperCase()){const g=FONT[ch]||FONT[' '];
   for(let r=0;r<7;r++)for(let col=0;col<5;col++)
    if(g[r][col]==='1')rect(cx+col*scale,y+r*scale,scale,scale,c);
   cx+=6*scale}};
 // sprout logo mark
 rect(64,84,72,72,hex('#0d3a5c'));rect(64,84,72,6,hex('#06090d'));rect(64,150,72,6,hex('#06090d'));
 rect(96,118,8,26,hex('#5d3d27'));rect(80,96,40,26,hex('#2e7d46'));rect(88,86,24,14,hex('#9bd65e'));
 rect(76,140,48,8,hex('#e8d29a'));
 text('SEEDISLE',64,196,11,hex('#f4ecd8'));
 text('SMALL WORLDS.',64,300,5,hex('#9bd65e'));
 text('ENDLESS',64,348,5,hex('#9bd65e'));
 text('POSSIBILITIES.',64,392,5,hex('#9bd65e'));
 text('CREATE YOUR OWN',64,462,4,hex('#a9b4ac'));
 text('LITTLE WORLD',64,496,4,hex('#a9b4ac'));
 rect(64,540,220,10,hex('#9bd65e'));
 return encodePNG(W,H,buf);
}

export default function handler(req,res){
 const png=drawOG();
 res.setHeader('Content-Type','image/png');
 res.setHeader('Cache-Control','public, max-age=86400, s-maxage=86400');
 res.status(200).send(png);
}
