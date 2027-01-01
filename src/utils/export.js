import {renderWorld} from '../engine/renderer.js';
export function exportPNG(world,{grid=false,caption=true,hiRes=false,labels=false}={}){
 const P=hiRes?32:(world.size>=100?16:24);
 const c=document.createElement('canvas');c.width=world.size*P;
 c.height=world.size*P+(caption?P*2.2:0);
 const ctx=c.getContext('2d');renderWorld(ctx,world,P,{grid,caption,frame:30});
 if(labels){ctx.font=`${Math.max(13,P*0.62)}px "Silkscreen",monospace`;
  for(const d of world.discoveries||[]){
   ctx.fillStyle='rgba(16,20,27,.85)';const w=ctx.measureText(d.title).width+14;
   ctx.fillRect(d.x*P-w/2,(d.y-0.9)*P,w,P*0.85);
   ctx.fillStyle=d.found?'#9bd65e':'#f4ecd8';ctx.fillText(d.title,d.x*P-w/2+7,(d.y-0.28)*P)}}
 const a=document.createElement('a');a.download=`seedisle-${world.seed}${hiRes?'-hires':''}.png`;
 a.href=c.toDataURL('image/png');a.click();
 return {width:c.width,height:c.height};
}
