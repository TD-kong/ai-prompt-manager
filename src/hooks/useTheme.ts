import { useEffect,useState } from 'react';
import { safeGet,safeSet } from '../utils/storageSafe';
export type Theme='light'|'dark'|'system';
export function useTheme(){
 const [theme,setThemeState]=useState<Theme>(()=>safeGet<Theme>('theme','system'));
 const setTheme=(v:Theme)=>{setThemeState(v);safeSet('theme',v);};
 useEffect(()=>{const apply=()=>{const dark=theme==='dark'||(theme==='system'&&matchMedia('(prefers-color-scheme: dark)').matches);document.documentElement.classList.toggle('dark',dark);};apply();const mq=matchMedia('(prefers-color-scheme: dark)');mq.addEventListener('change',apply);return()=>mq.removeEventListener('change',apply);},[theme]);
 return {theme,setTheme};
}