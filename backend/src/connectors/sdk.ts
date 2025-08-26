export type ExecCtx = { fetch: typeof fetch; secrets: Record<string,string>; saveState?: (k:string,v:any)=>Promise<void> };
export type Op = (ctx: ExecCtx, input: any, config: any) => Promise<any>;

export interface ConnectorManifest {
  key: string; name: string; version: string;
  ops: Record<string, { type: 'trigger'|'action', op: Op, sample?: any }>;
}

export const registry: Record<string, ConnectorManifest> = {};
export const register = (m: ConnectorManifest) => {
    console.log(`[Connector SDK] Registering connector: ${m.key}`);
    registry[m.key] = m;
};
export const getOp = (key: string, op: string) => registry[key].ops[op];
