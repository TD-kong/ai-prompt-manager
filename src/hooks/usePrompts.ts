import { useCallback,useEffect,useState } from 'react';
import type { Prompt,PromptDraft } from '../types/prompt';
import { listPrompts,savePrompt,deletePrompt,toggleFavorite,incrementUse } from '../services/promptService';
export function usePrompts(userId?:string|null){
 const [prompts,setPrompts]=useState<Prompt[]>([]),[loading,setLoading]=useState(true),[error,setError]=useState('');
 const refresh=useCallback(async()=>{setLoading(true);try{setPrompts(await listPrompts(userId));setError('');}catch(e){setError(e instanceof Error?e.message:'読み込みに失敗しました');}finally{setLoading(false);}},[userId]);
 useEffect(()=>{void refresh();const onVisible=()=>{if(document.visibilityState==='visible')void refresh();};document.addEventListener('visibilitychange',onVisible);return()=>document.removeEventListener('visibilitychange',onVisible);},[refresh]);
 const save=async(d:PromptDraft)=>{const p=await savePrompt(d,userId);setPrompts(old=>[p,...old.filter(x=>x.id!==p.id)]);return p;};
 const remove=async(id:string)=>{await deletePrompt(id,userId);setPrompts(old=>old.filter(x=>x.id!==id));};
 const favorite=async(id:string,value:boolean)=>{const old=prompts;setPrompts(x=>x.map(p=>p.id===id?{...p,is_favorite:value}:p));try{await toggleFavorite(id,value,userId);}catch(e){setPrompts(old);throw e;}};
 const used=async(id:string)=>{await incrementUse(id,userId);setPrompts(x=>x.map(p=>p.id===id?{...p,use_count:p.use_count+1}:p));};
 return {prompts,loading,error,refresh,save,remove,favorite,used,setPrompts};
}