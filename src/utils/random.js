export function hashSeed(str){let h=2166136261;const s=String(str);for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
export function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
export const rngFrom=seed=>mulberry32(hashSeed(seed));
export function tileHash(x,y,seed){let h=hashSeed(seed)^Math.imul(x+1,374761393)^Math.imul(y+1,668265263);h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296}
export const randomSeed=()=>String(Math.floor(Math.random()*900000)+100000);
