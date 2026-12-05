export interface Prompt {
  id: string; user_id: string | null; title: string; content: string; system_prompt: string;
  category: string; tags: string[]; memo: string; is_favorite: boolean; use_count: number;
  created_at: string; updated_at: string;
}
export type PromptDraft = Omit<Prompt, 'id'|'user_id'|'created_at'|'updated_at'|'use_count'|'is_favorite'> & {
  id?: string; is_favorite?: boolean; use_count?: number;
};
export interface ExportPayloadV1 { schemaVersion: 1; appName: 'ai-prompt-manager'; exportedAt: string; prompts: Prompt[]; }
export type SyncStatus = 'local'|'syncing'|'synced'|'offline'|'error';
export interface FilterState { query:string; favoritesOnly:boolean; category:string; tags:string[]; tagMode:'and'|'or'; sort:'updated'|'created'|'used'|'title'; view:'cards'|'compact'; }
