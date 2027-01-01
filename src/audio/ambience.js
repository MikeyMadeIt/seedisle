// Procedural WebAudio ambience + SFX. No audio files, never autoplays:
// start() must be called from a user gesture. Ocean/wind/rain = filtered
// noise with slow LFOs; forest = soft chirps; SFX = tiny pixel blips.
let ctx=null,master=null,ambGain=null,nodes={},chirpTimer=null,prefs={volume:0.7,ambient:true,sfx:true};

function noiseBuffer(){const b=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate);
 const d=b.getChannelData(0);let last=0;
 for(let i=0;i<d.length;i++){const w=Math.random()*2-1;last=(last+0.02*w)/1.02;d[i]=last*3.2}return b}
function layer(freq,type,q,gain,lfoRate,lfoDepth){
 const src=ctx.createBufferSource();src.buffer=noiseBuffer();src.loop=true;
 const f=ctx.createBiquadFilter();f.type=type;f.frequency.value=freq;f.Q.value=q;
 const g=ctx.createGain();g.gain.value=0;
 const lfo=ctx.createOscillator();lfo.frequency.value=lfoRate;
 const lg=ctx.createGain();lg.gain.value=lfoDepth;lfo.connect(lg);lg.connect(f.frequency);
 src.connect(f);f.connect(g);g.connect(ambGain);src.start();lfo.start();
 return{g,base:gain};
}
export const ambience={
 get running(){return !!ctx},
 setPrefs(p){prefs={...prefs,...p};if(master)master.gain.value=prefs.volume*0.9;
  if(ambGain)ambGain.gain.value=prefs.ambient?1:0},
 start(p){if(p)prefs={...prefs,...p};
  if(ctx){ctx.resume();return true}
  try{ctx=new (window.AudioContext||window.webkitAudioContext)()}catch{return false}
  master=ctx.createGain();master.gain.value=prefs.volume*0.9;master.connect(ctx.destination);
  ambGain=ctx.createGain();ambGain.gain.value=prefs.ambient?1:0;ambGain.connect(master);
  nodes={
   ocean:layer(420,'lowpass',0.6,0.20,0.07,190),
   wind:layer(900,'bandpass',0.8,0.05,0.05,420),
   rain:layer(2600,'highpass',0.4,0.0,0.3,500),
   leaves:layer(3400,'bandpass',0.7,0.0,0.11,900),
  };
  this.setScene('forest','clear');
  const chirp=()=>{if(!ctx)return;
   if(prefs.ambient&&nodes.leaves.base>0.01)this.tone(2400+Math.random()*1400,0.09,'sine',0.018,900);
   chirpTimer=setTimeout(chirp,2600+Math.random()*5200)};
  chirpTimer=setTimeout(chirp,1800);
  return true},
 setScene(biome,weather){if(!ctx)return;
  const t=ctx.currentTime;
  const set=(k,v)=>{nodes[k].base=v;nodes[k].g.gain.linearRampToValueAtTime(v,t+1.2)};
  set('ocean',biome==='volcanic'?0.05:0.20);
  set('wind',biome==='desert'||biome==='snow'?0.11:0.045);
  set('rain',weather==='rain'?0.16:weather==='snow'?0.03:0);
  set('leaves',['forest','tropical','plains'].includes(biome)&&weather!=='rain'?0.035:0);
 },
 tone(freq,dur,type='square',gain=0.05,slide=0){if(!ctx||!prefs.sfx)return;
  const o=ctx.createOscillator(),g=ctx.createGain();o.type=type;o.frequency.value=freq;
  if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(60,freq+slide),ctx.currentTime+dur);
  g.gain.setValueAtTime(gain,ctx.currentTime);
  g.gain.exponentialRampToValueAtTime(0.0001,ctx.currentTime+dur);
  o.connect(g);g.connect(master);o.start();o.stop(ctx.currentTime+dur+0.02)},
 sfx(name){if(!ctx||!prefs.sfx)return;
  if(name==='discovery')[660,880,1320].forEach((f,i)=>setTimeout(()=>this.tone(f,0.16,'square',0.045),i*95));
  else if(name==='save')this.tone(880,0.1,'square',0.04,220);
  else if(name==='place')this.tone(330,0.07,'square',0.035,-80);
  else if(name==='step')this.tone(150+Math.random()*40,0.045,'triangle',0.016);
  else if(name==='interact')this.tone(740,0.09,'square',0.035,160);
  else if(name==='generate'){this.tone(440,0.12,'square',0.04,440);setTimeout(()=>this.tone(880,0.14,'square',0.035),110)}
 },
};
