import { useEffect } from 'react';
export function useCrossTabSync(onChange:()=>void,editing:boolean,onConflict:()=>void){
 useEffect(()=>{const handler=(e:StorageEvent)=>{if(e.key?.startsWith('apm-')){if(editing)onConflict();else onChange();}};window.addEventListener('storage',handler);return()=>window.removeEventListener('storage',handler);},[onChange,editing,onConflict]);
}