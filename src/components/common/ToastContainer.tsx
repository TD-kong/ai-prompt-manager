import { X } from 'lucide-react';
import type { Toast } from '../../hooks/useToast';
export default function ToastContainer({toasts,dismiss}:{toasts:Toast[];dismiss:(id:number)=>void}){
 return <div className="fixed right-3 top-3 z-[100] flex w-[min(92vw,360px)] flex-col gap-2" aria-live="polite">{toasts.map(t=><div key={t.id} role="status" className={`flex items-center justify-between rounded-xl px-4 py-3 text-sm text-white shadow-lg ${t.kind==='error'?'bg-rose-600':t.kind==='success'?'bg-emerald-600':'bg-slate-800'}`}><span>{t.message}</span><button className="ml-3 grid min-h-11 min-w-11 place-items-center" aria-label="通知を閉じる" onClick={()=>dismiss(t.id)}><X size={18}/></button></div>)}</div>;
}