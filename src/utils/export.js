import {renderWorld} from '../engine/renderer.js';
export function exportPNG(world,{grid=false,caption=true}={}){
 const P=world.size>=100?16:24;const c=document.createElement('canvas');c.width=world.size*P;c.height=world.size*P+(caption?P*2.2:0);
 const ctx=c.getContext('2d');renderWorld(ctx,world,P,{grid,caption,frame:30});
 const a=document.createElement('a');a.download=`seedisle-${world.seed}.png`;a.href=c.toDataURL('image/png');a.click();
 return {width:c.width,height:c.height};
}
