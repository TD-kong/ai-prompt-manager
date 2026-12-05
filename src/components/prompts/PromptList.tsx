import { useMemo,useState } from 'react';
import type { FilterState,Prompt } from '../../types/prompt';
import PromptCard from './PromptCard';
import PromptCompactRow from './PromptCompactRow';
import { extractVariables } from '../../utils/variableParser';
export default function PromptList({prompts,filter,onOpen,onEdit,onFavorite,onDelete,onSamples}:{prompts:Prompt[];filter:FilterState;onOpen:(p:Prompt)=>void;onEdit:(p:Prompt)=>void;onFavorite:(p:Prompt)=>void;onDelete:(p:Prompt)=>void;onSamples:()=>void}){
 const [limit,setLimit]=useState(50);
 const filtered=useMemo(()=>prompts.filter(p=>{
  const q=filter.query.trim().toLowerCase(),hay=[p.title,p.content,p.memo,...p.tags].join(' ').toLowerCase();
  return (!q||hay.includes(q))&&(!filter.favoritesOnly||p.is_favorite)&&(!filter.category||p.category===filter.category)&&(!filter.tags.length||(filter.tagMode==='and'?filter.tags.every(t=>p.tags.includes(t)):filter.tags.some(t=>p.tags.includes(t))));
 }).sort((a,b)=>filter.sort==='created'?b.created_at.localeCompare(a.created_at):filter.sort==='used'?b.use_count-a.use_count:filter.sort==='title'?a.title.localeCompare(b.title,'ja'):b.updated_at.localeCompare(a.updated_at)),[prompts,filter]);
 const shown=filtered.slice(0,limit);
 if(!filtered.length)return <div className="rounded-2xl border border-dashed border-slate-300 px-5 py-14 text-center dark:border-slate-700"><div className="text-lg font-semibold">プロンプトが見つかりません</div><p className="mt-2 text-sm text-slate-500">検索条件を変更するか、サンプルを追加してください。</p>{prompts.length===0&&<button onClick={onSamples} className="mt-5 min-h-11 rounded-xl bg-indigo-600 px-5 text-sm font-semibold text-white">サンプル3件を追加</button>}</div>;
 return <><div className={filter.view==='cards'?'grid gap-3 sm:grid-cols-2':'divide-y divide-slate-100 dark:divide-slate-800'}>{shown.map(p=>filter.view==='cards'?<PromptCard key={p.id} prompt={p} onOpen={()=>onOpen(p)} onEdit={()=>onEdit(p)} onFavorite={()=>onFavorite(p)} onDelete={()=>onDelete(p)}/>:<PromptCompactRow key={p.id} prompt={p} onOpen={()=>onOpen(p)} onEdit={()=>onEdit(p)} onFavorite={()=>onFavorite(p)} onDelete={()=>onDelete(p)}/>)}</div>{filtered.length>limit&&<button onClick={()=>setLimit(x=>x+50)} className="mt-5 min-h-11 w-full rounded-xl border border-slate-300 dark:border-slate-700">さらに表示（残り{filtered.length-limit}件）</button>}<div className="mt-3 text-center text-xs text-slate-400">{Math.min(limit,filtered.length)} / {filtered.length}件 ・ 変数を含むプロンプト {filtered.filter(p=>extractVariables(p.content,p.system_prompt).length>0).length}件</div></>;
}