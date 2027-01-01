import { useEffect, useState } from 'react';
import { ComponentPage, Showcase } from '../components/ComponentPage';
import {
  ApprovalCard, AttachmentChip, Button, Citation, CitationList, PromptSuggestions, Reasoning, Text, ToolCall,
} from '../../components/ui';

const sources = [
  { title: 'Web Content Accessibility Guidelines 2.2', url: 'https://www.w3.org/TR/WCAG22/', snippet: 'Text has a contrast ratio of at least 4.5:1, with exceptions for large text.' },
  { title: 'ARIA Authoring Practices Guide', url: 'https://www.w3.org/WAI/ARIA/apg/', snippet: 'Patterns and examples for building accessible widgets.' },
];

function ReasoningDemo() {
  const [run, setRun] = useState(0);
  const [streaming, setStreaming] = useState(false);
  useEffect(() => {
    if (!run) return;
    setStreaming(true);
    const t = setTimeout(() => setStreaming(false), 3000);
    return () => clearTimeout(t);
  }, [run]);
  return (
    <div className="w-full space-y-4">
      <Reasoning key={run} streaming={streaming} duration={run ? undefined : 12}>
        {'The question is about contrast, so the relevant rule is WCAG 1.4.3.\nBody text needs 4.5:1. I should check both themes before answering.'}
      </Reasoning>
      <Button size="sm" variant="outline" disabled={streaming} onClick={() => setRun((n) => n + 1)}>Simulate thinking</Button>
    </div>
  );
}

function AttachmentDemo() {
  const [failed, setFailed] = useState(true);
  const [files, setFiles] = useState(['brief.pdf', 'hero.png']);
  return (
    <div className="flex flex-wrap gap-2">
      {files.includes('brief.pdf') && <AttachmentChip name="brief.pdf" type="application/pdf" size={248_000} onRemove={() => setFiles((f) => f.filter((x) => x !== 'brief.pdf'))} />}
      <AttachmentChip name="interview-recording.mp4" status="uploading" progress={62} />
      {files.includes('hero.png') && (
        <AttachmentChip name="hero.png" type="image/png" size={1_400_000} status={failed ? 'error' : 'ready'} error="Connection lost" onRetry={() => setFailed(false)} onRemove={() => setFiles((f) => f.filter((x) => x !== 'hero.png'))} />
      )}
    </div>
  );
}

export function AgentPage() {
  const [picked, setPicked] = useState('');
  const [round, setRound] = useState(0);
  return (
    <ComponentPage title="Agent Patterns" description="Show what an agent is thinking, doing and citing, and keep a person in control of risky steps." badge="New"
      imports={['ToolCall', 'Reasoning', 'ApprovalCard', 'Citation', 'CitationList', 'PromptSuggestions', 'AttachmentChip']}>
      <Showcase title="ToolCall" description="One tool call with its status, arguments, result and timing. A failed call starts open."
        code={`<ToolCall name="search_orders" status="success" durationMs={420}
  args={{ customer: "c_81" }} result={{ count: 3 }} />
<ToolCall name="refund_order" status="running" args={{ order: "o_17" }} />
<ToolCall name="send_email" status="error" error="The mail server timed out." />`}>
        <div className="w-full space-y-2">
          <ToolCall name="search_orders" status="success" durationMs={420} args={{ customer: 'c_81', limit: 10 }} result={{ count: 3, ids: ['o_15', 'o_16', 'o_17'] }} />
          <ToolCall name="refund_order" status="running" args={{ order: 'o_17' }} />
          <ToolCall name="send_email" status="error" durationMs={30_000} error="The mail server timed out." args={{ to: 'customer' }} />
        </div>
      </Showcase>

      <Showcase title="Reasoning" description="Open while the model thinks, then collapses to how long it took. Once the reader opens or closes it, it stays that way."
        code={`<Reasoning streaming={isThinking}>{thoughts}</Reasoning>`}>
        <ReasoningDemo />
      </Showcase>

      <Showcase title="ApprovalCard" description="Asks before a risky action runs. Buttons lock while a promise is pending, and a failure keeps the card open."
        code={`<ApprovalCard
  title="Update the retry limit in production"
  description="The agent wants to change one file and deploy it."
  risk="high"
  details={[{ label: "File", value: "config/queue.ts" }, { label: "Environment", value: "Production" }]}
  diff={"-  retries: 3,\\n+  retries: 10,"}
  onApprove={deploy}
  onDeny={cancel}
/>`}>
        <div className="w-full max-w-xl space-y-3">
          <ApprovalCard
            key={round}
            title="Update the retry limit in production"
            description="The agent wants to change one file and deploy it."
            risk="high"
            details={[{ label: 'File', value: 'config/queue.ts' }, { label: 'Environment', value: 'Production' }]}
            diff={' export const queue = {\n-  retries: 3,\n+  retries: 10,\n };'}
            onApprove={() => new Promise((r) => setTimeout(r, 900))}
          />
          <Button size="sm" variant="ghost" onClick={() => setRound((n) => n + 1)}>Reset</Button>
        </div>
      </Showcase>

      <Showcase title="Citation and CitationList" description="Numbered markers preview the source on hover or focus. Only http and https links are rendered, because sources often come from a model."
        code={`<Text>Body text needs a 4.5:1 ratio<Citation index={1} source={sources[0]} />.</Text>
<CitationList sources={sources} />`}>
        <div className="w-full space-y-4">
          <Text>Body text needs a contrast ratio of at least 4.5:1<Citation index={1} source={sources[0]} />, and custom widgets should follow a documented keyboard pattern<Citation index={2} source={sources[1]} />.</Text>
          <CitationList sources={sources} />
        </div>
      </Showcase>

      <Showcase title="PromptSuggestions" description="Starter or follow-up prompts. Layouts: wrap, scroll and stack."
        code={`<PromptSuggestions suggestions={["Summarise this page", "Find risks"]} onSelect={send} />`}>
        <div className="w-full space-y-3">
          <PromptSuggestions suggestions={['Summarise this page', 'Find accessibility issues', 'Write release notes']} onSelect={setPicked} />
          <Text variant="muted" role="status">{picked ? `Sent: ${picked}` : 'Pick a prompt.'}</Text>
        </div>
      </Showcase>

      <Showcase title="AttachmentChip" description="A file in a prompt box: ready, uploading or failed, with retry and remove."
        code={`<AttachmentChip name="brief.pdf" type="application/pdf" size={248000} onRemove={remove} />
<AttachmentChip name="recording.mp4" status="uploading" progress={62} />
<AttachmentChip name="hero.png" status="error" error="Connection lost" onRetry={retry} />`}>
        <AttachmentDemo />
      </Showcase>
    </ComponentPage>
  );
}
