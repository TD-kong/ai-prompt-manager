import { supabase } from '../lib/supabaseClient';
import type { Prompt, PromptDraft } from '../types/prompt';
import { safeGet, safeSet } from '../utils/storageSafe';
const KEY='prompts';
const timeout=async<T>(promise:PromiseLike<T>):Promise<T>=>Promise.race([Promise.resolve(promise),new Promise<T>((_,reject)=>setTimeout(()=>reject(new Error('通信がタイムアウトしました。')),10000))]);
export async function listPrompts(userId?:string|null):Promise<Prompt[]>{
 if(!supabase||!userId)return safeGet<Prompt[]>(KEY,[]);
 const {data,error}=await timeout(supabase.from('prompts').select('*').order('updated_at',{ascending:false}));if(error)throw error;
 const cloud=(data||[]) as Prompt[], local=safeGet<Prompt[]>(KEY,[]), map=new Map<string,Prompt>();
 [...local,...cloud].forEach(p=>{const old=map.get(p.id);if(!old||p.updated_at>old.updated_at)map.set(p.id,p);});
 const merged=[...map.values()];safeSet(KEY,merged);return merged;
}
export async function savePrompt(draft:PromptDraft,userId?:string|null):Promise<Prompt>{
 const now=new Date().toISOString(),local=safeGet<Prompt[]>(KEY,[]);
 const p:Prompt={id:draft.id||crypto.randomUUID(),user_id:userId||null,title:draft.title,content:draft.content,system_prompt:draft.system_prompt,category:draft.category,tags:draft.tags,memo:draft.memo,is_favorite:!!draft.is_favorite,use_count:draft.use_count||0,created_at:local.find(x=>x.id===draft.id)?.created_at||now,updated_at:now};
 if(supabase&&userId){const {data,error}=await timeout(supabase.from('prompts').upsert({...p,user_id:userId}).select().single());if(error)throw error;return data as Prompt;}
 safeSet(KEY,[p,...local.filter(x=>x.id!==p.id)]);return p;
}
export async function deletePrompt(id:string,userId?:string|null):Promise<void>{
 if(supabase&&userId){const {error}=await timeout(supabase.from('prompts').delete().eq('id',id));if(error)throw error;}
 safeSet(KEY,safeGet<Prompt[]>(KEY,[]).filter(p=>p.id!==id));
}
export async function replaceLocal(prompts:Prompt[]):Promise<void>{safeSet(KEY,prompts);}
export async function incrementUse(id:string,userId?:string|null):Promise<void>{
 const list=safeGet<Prompt[]>(KEY,[]),p=list.find(x=>x.id===id);
 if(p){p.use_count++;p.updated_at=new Date().toISOString();safeSet(KEY,list);}
 if(supabase&&userId){const {data}=await supabase.from('prompts').select('use_count').eq('id',id).maybeSingle();if(data)await supabase.from('prompts').update({use_count:data.use_count+1}).eq('id',id);}
}
export async function toggleFavorite(id:string,value:boolean,userId?:string|null):Promise<void>{
 const list=safeGet<Prompt[]>(KEY,[]),p=list.find(x=>x.id===id);if(p){p.is_favorite=value;p.updated_at=new Date().toISOString();safeSet(KEY,list);}
 if(supabase&&userId){const {error}=await supabase.from('prompts').update({is_favorite:value}).eq('id',id);if(error)throw error;}
}
