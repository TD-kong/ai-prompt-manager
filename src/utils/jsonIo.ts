import type { ExportPayloadV1, Prompt } from '../types/prompt';
const defaults=(p:Partial<Prompt>):Prompt=>{
 const now=new Date().toISOString();
 return {id:p.id||crypto.randomUUID(),user_id:null,title:String(p.title||'無題').slice(0,120),content:String(p.content||''),system_prompt:String(p.system_prompt||''),category:String(p.category||'その他'),tags:Array.isArray(p.tags)?p.tags.filter((x):x is string=>typeof x==='string'):[],memo:String(p.memo||''),is_favorite:!!p.is_favorite,use_count:Number.isFinite(p.use_count)?Math.max(0,Number(p.use_count)):0,created_at:p.created_at||now,updated_at:p.updated_at||now};
};
export function exportPayload(prompts:Prompt[]):ExportPayloadV1{return {schemaVersion:1,appName:'ai-prompt-manager',exportedAt:new Date().toISOString(),prompts};}
export function parseImport(value:unknown):Prompt[]{
 if(!value||typeof value!=='object')throw new Error('JSONの形式が正しくありません');
 const data=value as {schemaVersion?:unknown;prompts?:unknown};
 if(data.schemaVersion!==1||!Array.isArray(data.prompts))throw new Error('対応していないJSON形式です');
 return data.prompts.filter((p):p is Partial<Prompt>=>!!p&&typeof p==='object').map(defaults);
}
export function downloadJson(payload:ExportPayloadV1,prefix='ai-prompt-manager'):void{
 const d=new Date(),stamp=[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('')+'-'+[d.getHours(),d.getMinutes(),d.getSeconds()].map(x=>String(x).padStart(2,'0')).join('');
 const url=URL.createObjectURL(new Blob([JSON.stringify(payload,null,2)],{type:'application/json'}));
 const a=document.createElement('a');a.href=url;a.download=`${prefix}-${stamp}.json`;a.click();URL.revokeObjectURL(url);
}
