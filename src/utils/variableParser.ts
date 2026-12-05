const VARIABLE_RE = /\{\{\s*([^{}]+?)\s*\}\}/g;
export function extractVariables(...texts: string[]): string[] {
  const found = new Set<string>();
  for (const text of texts) for (const match of text.matchAll(VARIABLE_RE)) {
    const name = match[1].trim(); if (name) found.add(name);
  }
  return [...found];
}
export function replaceVariables(text: string, values: Record<string,string>): string {
  return text.replace(VARIABLE_RE, (_match, raw: string) => {
    const key = String(raw).trim(); return values[key]?.trim() ? values[key] : `{{${key}}}`;
  });
}
