import type { Prompt } from '../types/prompt';
const now=new Date().toISOString();
export const samplePrompts:Prompt[]=[
 {id:'sample-1',user_id:null,title:'ブログ記事の構成案',content:'{{テーマ}}について、{{読者層}}向けのブログ記事構成を作成してください。見出しと各章の要点を提案してください。',system_prompt:'あなたは経験豊富な編集者です。',category:'ライティング',tags:['ブログ','構成'],memo:'記事の企画段階で使用します。',is_favorite:true,use_count:0,created_at:now,updated_at:now},
 {id:'sample-2',user_id:null,title:'コードレビュー',content:'次のコードをレビューしてください。\n\n{{コード}}\n\n可読性・保守性・性能・セキュリティの観点で改善案を示してください。',system_prompt:'あなたはシニアソフトウェアエンジニアです。',category:'コーディング',tags:['レビュー','開発'],memo:'コードを貼り付けて利用します。',is_favorite:false,use_count:0,created_at:now,updated_at:now},
 {id:'sample-3',user_id:null,title:'会議メモの要約',content:'以下の会議メモを{{形式}}で要約してください。決定事項、担当者、期限、未解決事項を整理してください。\n\n{{会議メモ}}',system_prompt:'事実と推測を区別し、不明点は不明と記載してください。',category:'翻訳・要約',tags:['会議','要約'],memo:'議事録の整理に便利です。',is_favorite:false,use_count:0,created_at:now,updated_at:now}
];