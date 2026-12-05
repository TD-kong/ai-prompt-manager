export const formatDate = (value:string) => new Date(value).toLocaleString('ja-JP',{year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit'});
export function relativeTime(value:string):string {
 const diff=Date.now()-new Date(value).getTime(), min=Math.floor(diff/60000);
 if(min<1)return 'たった今'; if(min<60)return `${min}分前`;
 const hours=Math.floor(min/60); if(hours<24)return `${hours}時間前`;
 const days=Math.floor(hours/24); return days<30?`${days}日前`:formatDate(value);
}
