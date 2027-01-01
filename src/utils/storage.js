const KEY='seedisle_worlds_v1';
export function loadWorlds(){try{const v=JSON.parse(localStorage.getItem(KEY)||'[]');return Array.isArray(v)?v:[]}catch{return[]}}
export function saveWorlds(w){try{localStorage.setItem(KEY,JSON.stringify(w));return true}catch{return false}}
