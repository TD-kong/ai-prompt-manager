import { useCallback,useState } from 'react';
export interface Toast {id:number;message:string;kind:'success'|'error'|'info'}
export function useToast(){
 const [toasts,setToasts]=useState<Toast[]>([]);
 const show=useCallback((message:string,kind:Toast['kind']='info')=>{const id=Date.now()+Math.random();setToasts(x=>[...x,{id,message,kind}]);window.setTimeout(()=>setToasts(x=>x.filter(t=>t.id!==id)),3200);},[]);
 return {toasts,show,dismiss:(id:number)=>setToasts(x=>x.filter(t=>t.id!==id))};
}