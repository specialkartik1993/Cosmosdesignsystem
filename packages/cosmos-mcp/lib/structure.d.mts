export type StructureIssue = { severity: "error" | "warning"; code: string; componentId?: string; message: string };
export function childIds(c: Record<string, any>): string[];
export function collectData(messages: unknown[]): Record<string, any>;
export function checkStructure(components: Map<string, Record<string, any>>, data?: Record<string, any>): StructureIssue[];
