import * as React from "react";
import { MessageProcessor } from "@a2ui/web_core";
import { A2uiSurface } from "@a2ui/react";
import { cosmosCatalog } from "./catalog";

/**
 * Hook that owns an A2UI MessageProcessor for the Cosmos catalog.
 *
 *   const { feed, reset, surfaces } = useA2ui(onAction);
 *   feed(messages);                      // as they arrive from the agent
 *   <CosmosSurfaces surfaces={surfaces} />
 */
export function useA2ui(onAction?: (action: unknown) => void) {
  const actionRef = React.useRef(onAction);
  actionRef.current = onAction;
  const make = React.useCallback(
    () => new MessageProcessor([cosmosCatalog as any], ((a: unknown) => actionRef.current?.(a)) as any),
    [],
  );
  const [processor, setProcessor] = React.useState(make);
  // Always the current processor, so callbacks captured before a reset() still feed the new one.
  const processorRef = React.useRef(processor);
  processorRef.current = processor;
  const [, bump] = React.useState(0);
  const [processingErrors, setErrors] = React.useState<string[]>([]);

  React.useEffect(() => {
    const sync = () => bump((n) => n + 1);
    const a = processor.onSurfaceCreated(sync);
    const b = processor.onSurfaceDeleted(sync);
    return () => { a.unsubscribe(); b.unsubscribe(); };
  }, [processor]);

  const feed = React.useCallback((messages: unknown[]) => {
    try {
      processorRef.current.processMessages(messages as any);
    } catch (e) {
      setErrors((prev) => [...prev, e instanceof Error ? e.message : String(e)]);
    }
    bump((n) => n + 1);
  }, []);

  /** Starts a fresh surface group. Optionally loads `messages` into it straight away. */
  const reset = React.useCallback((messages?: unknown[]) => {
    setErrors([]);
    const next = make();
    processorRef.current = next;
    setProcessor(next);
    if (messages?.length) {
      try { next.processMessages(messages as any); } catch (e) { setErrors([e instanceof Error ? e.message : String(e)]); }
    }
  }, [make]);

  return { feed, reset, processingErrors, surfaces: Array.from(processor.model.surfacesMap.values()) };
}

export function CosmosSurfaces({ surfaces }: { surfaces: ReturnType<typeof useA2ui>["surfaces"] }) {
  return <>{surfaces.map((s) => <A2uiSurface key={s.id} surface={s as any} />)}</>;
}
