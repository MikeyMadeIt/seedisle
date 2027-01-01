// Runtime-generated apple-touch / PWA icon PNG (seed-sprout island mark).
import {encodePNG} from './og.js';
const hex=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16),255];
export function drawIcon(S=180){
 const buf=Buffer.alloc(S*S*4),u=S/16;
 const rect=(x,y,w,h,c)=>{for(let j=Math.round(y*u);j<Math.round((y+h)*u);j++)
  for(let i=Math.round(x*u);i<Math.round((x+w)*u);i++){
   if(i<0||j<0||i>=S||j>=S)continue;const k=(j*S+i)*4;
   buf[k]=c[0];buf[k+1]=c[1];buf[k+2]=c[2];buf[k+3]=255}};
 rect(0,0,16,16,hex('#0d3a5c'));
 rect(0,12,16,4,hex('#14507e'));rect(2,13,4,1,hex('#7fc7e8'));rect(10,14,4,1,hex('#7fc7e8'));
 rect(3,10,10,3,hex('#e8d29a'));rect(4,9,8,2,hex('#58b368'));
 rect(7,6,2,4,hex('#5d3d27'));rect(4,2,8,5,hex('#2e7d46'));rect(5,1,6,3,hex('#9bd65e'));
 rect(11,8,2,2,hex('#c94f42'));rect(11,7,2,1,hex('#7a322b'));
 return encodePNG(S,S,buf);
}
export default function handler(req,res){
 const size=Math.min(512,Math.max(48,parseInt(req.query?.size||'180',10)||180));
 res.setHeader('Content-Type','image/png');
 res.setHeader('Cache-Control','public, max-age=86400, s-maxage=86400');
 res.status(200).send(drawIcon(size));
}
