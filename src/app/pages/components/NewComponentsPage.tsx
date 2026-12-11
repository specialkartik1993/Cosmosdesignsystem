import { useState } from 'react';
import { Trash2, Zap, Search, Download, Gauge, ShieldCheck, Sparkles, Inbox } from 'lucide-react';
import { ComponentPage, Showcase } from './ComponentPage';
import {
  Banner, Blockquote, Button, ButtonGroup, Combobox, CopyButton, DescriptionList, EmptyState, FeatureGrid, FeatureItem,
  Heading, IconButton, InlineCode, Kbd, KbdGroup, NumberInput, PageHeader, PasswordInput, PricingCard, Rating,
  SegmentedControl, Spinner, Stat, StatGroup, Stepper, Text, TextLink, Badge,
} from '../../components/ui';

export function NewComponentsPage() {
  const [view, setView] = useState('grid');
  const [country, setCountry] = useState('in');
  return (
    <ComponentPage
      title="Added in 1.2"
      description="21 components added in @cosmos-ds/react 1.2.0, plus new Button and Badge variants. Every example below is live and uses the exact code shown."
      badge="1.2"
    >
      <Showcase
        title="Button and Badge variants"
        description="New variants success, warning and soft, sizes xs and xl, and a loading state on Button. Badge adds success, warning, info, soft and three sizes."
        code={`<Button variant="success">Success</Button>
<Button variant="warning">Warning</Button>
<Button variant="soft">Soft</Button>
<Button size="xs">xs</Button> <Button size="xl">xl</Button>
<Button loading>Saving</Button>
<Badge variant="success">Live</Badge> <Badge variant="info" size="lg">Info</Badge>`}
      >
        <div className="flex flex-wrap items-center gap-3">
          <Button variant="success">Success</Button>
          <Button variant="warning">Warning</Button>
          <Button variant="soft">Soft</Button>
          <Button size="xs">xs</Button>
          <Button size="xl">xl</Button>
          <Button loading>Saving</Button>
          <Badge variant="success">Live</Badge>
          <Badge variant="warning">Beta</Badge>
          <Badge variant="info" size="lg">Info</Badge>
          <Badge variant="soft" size="sm">Soft</Badge>
        </div>
      </Showcase>

      <Showcase title="Typography, Kbd, TextLink, InlineCode" description="Heading separates the semantic level from the visual size. TextLink handles external links safely."
        code={`<Heading level={2} size="h4">Section title</Heading>
<Text variant="lead">Lead paragraph.</Text>
<Text>Press <KbdGroup><Kbd>⌘</Kbd><Kbd>K</Kbd></KbdGroup> or run <InlineCode>pnpm dev</InlineCode>.</Text>
<TextLink href="https://github.com" external>GitHub</TextLink>
<Blockquote>Design is how it works.</Blockquote>`}>
        <div className="space-y-3">
          <Heading level={3} size="h4">Section title</Heading>
          <Text variant="lead">Lead paragraph in muted colour.</Text>
          <Text>Press <KbdGroup><Kbd>⌘</Kbd><Kbd>K</Kbd></KbdGroup> or run <InlineCode>pnpm dev</InlineCode>. Read the <TextLink href="https://github.com/specialkartik1993/Cosmosdesignsystem" external>source</TextLink>.</Text>
          <Blockquote>Design is how it works.</Blockquote>
        </div>
      </Showcase>

      <Showcase title="IconButton and Spinner" description="IconButton requires a label, so an icon-only control can never be unnamed. Spinner announces its label."
        code={`<IconButton label="Delete" icon={<Trash2 />} />
<IconButton label="Search" icon={<Search />} variant="outline" size="lg" />
<Spinner size="lg" label="Loading results" />`}>
        <div className="flex items-center gap-3">
          <IconButton label="Delete" icon={<Trash2 />} />
          <IconButton label="Search" icon={<Search />} variant="outline" size="lg" />
          <Spinner size="lg" label="Loading results" />
        </div>
      </Showcase>

      <Showcase title="Stat and StatGroup" description="A KPI with a trend that screen readers announce." delay={0.05}
        code={`<StatGroup>
  <Stat label="Revenue" value="$48k" delta="+12%" trend="up" description="vs last month" />
  <Stat label="Churn" value="1.8%" delta="-0.2%" trend="down" />
</StatGroup>`}>
        <StatGroup className="lg:grid-cols-2">
          <Stat label="Revenue" value="$48k" delta="+12%" trend="up" description="vs last month" icon={<Zap className="size-4" />} />
          <Stat label="Churn" value="1.8%" delta="-0.2%" trend="down" />
        </StatGroup>
      </Showcase>

      <Showcase title="Banner" description="info, success, warning and danger. Warning and danger use role=alert." delay={0.05}
        code={`<Banner variant="warning" title="Maintenance tonight">Expect brief downtime.</Banner>
<Banner variant="danger" onDismiss={close}>Payment failed.</Banner>`}>
        <div className="space-y-2">
          <Banner variant="info" title="Heads up">A new version is available.</Banner>
          <Banner variant="success">Saved.</Banner>
          <Banner variant="warning" title="Maintenance tonight">Expect brief downtime.</Banner>
          <Banner variant="danger" onDismiss={() => {}}>Payment failed.</Banner>
        </div>
      </Showcase>

      <Showcase title="EmptyState" description="Use when there is nothing to show yet, with a next step." delay={0.05}
        code={`<EmptyState icon={<Inbox />} title="No messages" description="New messages appear here." actions={<Button>Compose</Button>} />`}>
        <EmptyState icon={<Inbox className="size-5" />} title="No messages" description="New messages appear here." actions={<Button>Compose</Button>} />
      </Showcase>

      <Showcase title="Stepper, Rating, SegmentedControl" delay={0.05}
        code={`<Stepper current={1} steps={[{id:"a",title:"Account"},{id:"b",title:"Plan"},{id:"c",title:"Done"}]} />
<Rating defaultValue={4} />
<SegmentedControl aria-label="View" options={[{value:"grid",label:"Grid"},{value:"list",label:"List"}]} />`}>
        <div className="space-y-5">
          <Stepper current={1} steps={[{ id: 'a', title: 'Account' }, { id: 'b', title: 'Plan', description: 'Choose one' }, { id: 'c', title: 'Done' }]} />
          <Rating defaultValue={4} />
          <SegmentedControl aria-label="View" value={view} onValueChange={setView} options={[{ value: 'grid', label: 'Grid' }, { value: 'list', label: 'List' }]} />
        </div>
      </Showcase>

      <Showcase title="ButtonGroup and CopyButton" delay={0.05}
        code={`<ButtonGroup><Button variant="outline">Day</Button><Button variant="outline">Week</Button><Button variant="outline">Month</Button></ButtonGroup>
<CopyButton value="npm install @cosmos-ds/react" />`}>
        <div className="flex flex-wrap items-center gap-4">
          <ButtonGroup><Button variant="outline">Day</Button><Button variant="outline">Week</Button><Button variant="outline">Month</Button></ButtonGroup>
          <span className="inline-flex items-center gap-1 rounded-md border pl-3 font-mono text-[13px]">npm install @cosmos-ds/react<CopyButton value="npm install @cosmos-ds/react" /></span>
        </div>
      </Showcase>

      <Showcase title="NumberInput, PasswordInput, Combobox" delay={0.05}
        code={`<NumberInput min={0} max={10} defaultValue={1} />
<PasswordInput aria-label="Password" />
<Combobox aria-label="Country" options={[{value:"in",label:"India"},{value:"us",label:"United States"}]} />`}>
        <div className="flex flex-wrap items-start gap-4">
          <NumberInput min={0} max={10} defaultValue={1} aria-label="Quantity" />
          <div className="w-56"><PasswordInput aria-label="Password" placeholder="Password" /></div>
          <Combobox aria-label="Country" value={country} onValueChange={setCountry} options={[{ value: 'in', label: 'India' }, { value: 'us', label: 'United States' }, { value: 'de', label: 'Germany' }, { value: 'br', label: 'Brazil' }]} />
        </div>
      </Showcase>

      <Showcase title="PageHeader and DescriptionList" delay={0.05}
        code={`<PageHeader title="Projects" description="Manage your projects" actions={<Button>New</Button>} />
<DescriptionList items={[{term:"Plan",details:"Pro"},{term:"Seats",details:"12"}]} />`}>
        <div className="space-y-4">
          <PageHeader title="Projects" description="Manage your projects" actions={<Button>New project</Button>} className="pb-0" />
          <DescriptionList items={[{ term: 'Plan', details: 'Pro' }, { term: 'Seats', details: '12' }, { term: 'Renews', details: 'Jan 15' }]} />
        </div>
      </Showcase>

      <Showcase title="PricingCard and FeatureGrid" delay={0.05}
        code={`<PricingCard name="Pro" price="$20" period="/mo" features={["Unlimited projects","Priority support"]} action={<Button className="w-full">Choose Pro</Button>} featured />
<FeatureGrid columns={3}><FeatureItem icon={<Gauge />} title="Fast" description="Tree-shakeable." /></FeatureGrid>`}>
        <div className="space-y-8">
          <div className="grid gap-4 sm:grid-cols-2">
            <PricingCard name="Starter" price="$0" period="/mo" description="For trying things out" features={['3 projects', 'Community support']} action={<Button variant="outline" className="w-full">Start free</Button>} />
            <PricingCard name="Pro" price="$20" period="/mo" description="For teams" features={['Unlimited projects', 'Priority support']} action={<Button className="w-full">Choose Pro</Button>} featured />
          </div>
          <FeatureGrid columns={3}>
            <FeatureItem icon={<Gauge className="size-5" />} title="Fast" description="One deep import per component." />
            <FeatureItem icon={<ShieldCheck className="size-5" />} title="Accessible" description="Labels, contrast and focus handled." />
            <FeatureItem icon={<Sparkles className="size-5" />} title="AI-ready" description="Registry, llms.txt, MCP and A2UI." />
          </FeatureGrid>
        </div>
      </Showcase>
    </ComponentPage>
  );
}
