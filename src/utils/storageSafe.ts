const PREFIX='apm-';
export function safeGet<T>(key:string, fallback:T):T {
 try { const raw=localStorage.getItem(PREFIX+key); return raw ? JSON.parse(raw) as T : fallback; } catch { return fallback; }
}
export function safeSet(key:string,value:unknown):boolean {
 try { localStorage.setItem(PREFIX+key,JSON.stringify(value)); return true; }
 catch(error) {
   if(error instanceof DOMException && (error.name==='QuotaExceededError'||error.name==='NS_ERROR_DOM_QUOTA_REACHED')) {
     try { localStorage.removeItem(PREFIX+'old-cache'); localStorage.setItem(PREFIX+key,JSON.stringify(value)); return true; } catch { return false; }
   }
   return false;
 }
}
export function safeUrl(value:string):string|null {
 try { const url=new URL(value); return ['http:','https:'].includes(url.protocol)?url.toString():null; } catch { return null; }
}
