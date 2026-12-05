export default function OfflineBanner({local,online}:{local:boolean;online:boolean}){
 if(local)return <div className="border-b border-amber-200 bg-amber-50 px-4 py-2 text-center text-xs text-amber-900 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-200">ローカルデモモード（ブラウザ内保存）</div>;
 if(!online)return <div className="bg-rose-600 px-4 py-2 text-center text-xs text-white">オフラインです。接続回復後に同期してください。</div>;
 return null;
}