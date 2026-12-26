export type A2uiIssue = { severity: "error" | "warning"; code: string; componentId?: string; message: string };
export function validateA2ui(messages: unknown): { ok: boolean; issues: A2uiIssue[] };
export const registry: { components: any[]; rules: unknown };
export const catalog: { components: Record<string, any> };
export function listComponents(category?: string): any[];
export function getComponent(id: string): any;
export function searchComponents(query: string): any[];
