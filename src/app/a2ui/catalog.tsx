import * as React from "react";
import { z } from "zod";
import { Catalog } from "@a2ui/web_core";
import {
  basicCatalog, BASIC_FUNCTIONS, CardApi, ColumnApi, RowApi, TextApi, ButtonApi,
  TextFieldApi, DividerApi, CheckBoxApi, TabsApi, ModalApi, ChoicePickerApi, SliderApi, ListApi,
} from "@a2ui/web_core/catalogs/basic/v1";
import { CommonSchemas } from "@a2ui/web_core/v1_0";
import { createComponentImplementation, type ReactComponentImplementation } from "@a2ui/react";
import {
  Badge, Banner, Button, Card, CardContent, Checkbox, Dialog, DialogContent, DialogDescription, DialogTitle,
  EmptyState, Heading, Input, Label, Progress, RadioGroup, RadioGroupItem, Separator, Slider, Spinner, Stat,
  Stepper, Tabs, TabsContent, TabsList, TabsTrigger, Text,
} from "../components/ui";

/**
 * The Cosmos A2UI catalog.
 *
 * It keeps the A2UI "basic" component APIs (so any agent that already speaks the basic
 * catalog works unchanged) but renders them with Cosmos components, and adds Cosmos-only
 * components (Heading, Banner, Stat) whose schemas make accessibility requirements explicit.
 */
export const COSMOS_CATALOG_ID = "https://raw.githubusercontent.com/specialkartik1993/Cosmosdesignsystem/main/public/a2ui/cosmos-catalog.json";

const justify: Record<string, string> = {
  start: "justify-start", center: "justify-center", end: "justify-end", spaceBetween: "justify-between",
  spaceAround: "justify-around", spaceEvenly: "justify-evenly", stretch: "justify-stretch",
};
const align: Record<string, string> = { start: "items-start", center: "items-center", end: "items-end", stretch: "items-stretch" };

const flex = (dir: "row" | "col") =>
  ({ props, buildChild }: any) => (
    <div
      className={["flex gap-3", dir === "row" ? "flex-row" : "flex-col", justify[props.justify ?? "start"], align[props.align ?? "stretch"]].join(" ")}
      style={props.weight ? { flexGrow: props.weight } : undefined}
    >
      {(props.children ?? []).map((id: string) => <React.Fragment key={id}>{buildChild(id)}</React.Fragment>)}
    </div>
  );

const CosmosColumn = createComponentImplementation(ColumnApi, flex("col") as any);
const CosmosRow = createComponentImplementation(RowApi, flex("row") as any);

const CosmosCard = createComponentImplementation(CardApi, (({ props, buildChild }: any) => (
  <Card><CardContent className="pt-6">{props.child ? buildChild(props.child) : null}</CardContent></Card>
)) as any);

const CosmosText = createComponentImplementation(TextApi, (({ props }: any) => (
  <Text variant={props.variant === "caption" ? "caption" : "body"}>{props.text}</Text>
)) as any);

const CosmosDivider = createComponentImplementation(DividerApi, (({ props }: any) => (
  <Separator orientation={props.axis === "vertical" ? "vertical" : "horizontal"} />
)) as any);

const CosmosButton = createComponentImplementation(ButtonApi, (({ props, buildChild }: any) => (
  <Button
    variant={props.variant === "primary" ? "default" : props.variant === "borderless" ? "ghost" : "outline"}
    onClick={props.action}
    disabled={props.isValid === false}
    // A Text child must take the button's colour and size, not its own body style.
    className="[&_p]:[color:inherit] [&_p]:[font-size:inherit] [&_p]:[line-height:inherit]"
  >
    {props.child ? buildChild(props.child) : null}
  </Button>
)) as any);

const CosmosTextField = createComponentImplementation(TextFieldApi, (({ props, accessibilityRef }: any) => {
  const id = React.useId();
  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={id}>{props.label}</Label>
      <Input
        id={id}
        ref={accessibilityRef}
        type={props.variant === "obscured" ? "password" : props.variant === "number" ? "number" : "text"}
        placeholder={props.placeholder}
        value={props.value ?? ""}
        onChange={(e) => props.setValue?.(e.target.value)}
      />
      {props.validationErrors?.map((m: string) => <p key={m} role="alert" className="text-sm text-destructive">{m}</p>)}
    </div>
  );
}) as any);

const CosmosCheckBox = createComponentImplementation(CheckBoxApi, (({ props }: any) => {
  const id = React.useId();
  return (
    <div className="flex items-center gap-2">
      <Checkbox id={id} checked={!!props.value} onCheckedChange={(v) => props.setValue?.(v === true)} />
      <Label htmlFor={id}>{props.label}</Label>
    </div>
  );
}) as any);

// ---- Cosmos-only components --------------------------------------------------------
const HeadingApi = {
  name: "Heading",
  schema: z.object({
    text: CommonSchemas.DynamicString,
    level: z.number().int().min(1).max(6).default(2).describe("Semantic heading level. Do not skip levels."),
    size: z.enum(["display", "h1", "h2", "h3", "h4", "h5", "h6"]).optional(),
  }),
};
const CosmosHeading = createComponentImplementation(HeadingApi as any, (({ props }: any) => (
  <Heading level={(props.level ?? 2) as 1} size={props.size}>{props.text}</Heading>
)) as any);

const BannerApi = {
  name: "Banner",
  schema: z.object({
    title: CommonSchemas.DynamicString.optional(),
    text: CommonSchemas.DynamicString,
    variant: z.enum(["info", "success", "warning", "danger"]).default("info"),
  }),
};
const CosmosBanner = createComponentImplementation(BannerApi as any, (({ props }: any) => (
  <Banner variant={props.variant} title={props.title}>{props.text}</Banner>
)) as any);

const StatApi = {
  name: "Stat",
  schema: z.object({
    label: CommonSchemas.DynamicString,
    value: CommonSchemas.DynamicString,
    delta: CommonSchemas.DynamicString.optional(),
    trend: z.enum(["up", "down", "neutral"]).default("neutral"),
    description: CommonSchemas.DynamicString.optional(),
    weight: z.number().optional().describe("Flex weight inside a Row or Column."),
  }),
};
const CosmosStat = createComponentImplementation(StatApi as any, (({ props }: any) => (
  <Stat label={props.label} value={props.value} delta={props.delta} trend={props.trend} description={props.description}
    style={props.weight ? { flexGrow: props.weight } : undefined} />
)) as any);

// ---- More basic-catalog components -------------------------------------------------
const CosmosList = createComponentImplementation(ListApi, (({ props, buildChild }: any) => (
  <ul className={["flex gap-3", props.direction === "horizontal" ? "flex-row" : "flex-col"].join(" ")}>
    {(props.children ?? []).map((id: string) => <li key={id}>{buildChild(id)}</li>)}
  </ul>
)) as any);

const CosmosTabs = createComponentImplementation(TabsApi, (({ props, buildChild }: any) => {
  const tabs: { title: string; child: string }[] = props.tabs ?? [];
  return (
    <Tabs defaultValue="0">
      <TabsList>
        {tabs.map((t, i) => <TabsTrigger key={i} value={String(i)}>{t.title}</TabsTrigger>)}
      </TabsList>
      {tabs.map((t, i) => <TabsContent key={i} value={String(i)}>{buildChild(t.child)}</TabsContent>)}
    </Tabs>
  );
}) as any);

const CosmosModal = createComponentImplementation(ModalApi, (({ props, buildChild }: any) => {
  const [open, setOpen] = React.useState(false);
  return (
    <>
      <span onClickCapture={() => setOpen(true)}>{props.trigger ? buildChild(props.trigger) : null}</span>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogTitle className="sr-only">Dialog</DialogTitle>
          <DialogDescription className="sr-only">Dialog content</DialogDescription>
          {props.content ? buildChild(props.content) : null}
        </DialogContent>
      </Dialog>
    </>
  );
}) as any);

const CosmosChoicePicker = createComponentImplementation(ChoicePickerApi, (({ props }: any) => {
  const selected: string[] = props.value ?? [];
  const options: { label: string; value: string }[] = props.options ?? [];
  const single = props.variant !== "multipleSelection";
  return (
    <fieldset className="flex flex-col gap-2">
      {props.label && <legend className="text-sm font-medium">{props.label}</legend>}
      {single ? (
        <RadioGroup value={selected[0] ?? ""} onValueChange={(v) => props.setValue?.([v])} aria-label={props.label ?? "Choices"}>
          {options.map((o) => (
            <div key={o.value} className="flex items-center gap-2">
              <RadioGroupItem value={o.value} id={`${o.value}-r`} />
              <Label htmlFor={`${o.value}-r`}>{o.label}</Label>
            </div>
          ))}
        </RadioGroup>
      ) : (
        options.map((o) => (
          <div key={o.value} className="flex items-center gap-2">
            <Checkbox
              id={`${o.value}-c`}
              checked={selected.includes(o.value)}
              onCheckedChange={(c) => props.setValue?.(c === true ? [...selected, o.value] : selected.filter((x) => x !== o.value))}
            />
            <Label htmlFor={`${o.value}-c`}>{o.label}</Label>
          </div>
        ))
      )}
    </fieldset>
  );
}) as any);

const CosmosSlider = createComponentImplementation(SliderApi, (({ props }: any) => (
  <div className="flex flex-col gap-2">
    {props.label && <Label>{props.label}</Label>}
    <Slider
      aria-label={props.label ?? "Value"}
      min={props.min ?? 0}
      max={props.max}
      step={props.steps ? (props.max - (props.min ?? 0)) / props.steps : 1}
      value={[props.value ?? 0]}
      onValueChange={(v) => props.setValue?.(v[0])}
    />
  </div>
)) as any);

// ---- More Cosmos-only components ---------------------------------------------------
const BadgeApi = {
  name: "Badge",
  schema: z.object({
    text: CommonSchemas.DynamicString,
    variant: z.enum(["default", "secondary", "outline", "success", "warning", "info", "destructive"]).default("default"),
  }),
};
const CosmosBadge = createComponentImplementation(BadgeApi as any, (({ props }: any) => (
  <Badge variant={props.variant}>{props.text}</Badge>
)) as any);

const ProgressApi = {
  name: "Progress",
  schema: z.object({
    value: CommonSchemas.DynamicNumber,
    label: CommonSchemas.DynamicString.describe("Accessible name describing what is progressing (required for screen readers)."),
  }),
};
const CosmosProgress = createComponentImplementation(ProgressApi as any, (({ props }: any) => (
  <Progress value={props.value ?? 0} aria-label={props.label} />
)) as any);

const SpinnerApi = {
  name: "Spinner",
  schema: z.object({ label: CommonSchemas.DynamicString.optional() }),
};
const CosmosSpinner = createComponentImplementation(SpinnerApi as any, (({ props }: any) => (
  <Spinner label={props.label ?? "Loading"} />
)) as any);

const StepperApi = {
  name: "Stepper",
  schema: z.object({
    steps: z.array(z.object({ title: z.string(), description: z.string().optional() })).min(2),
    current: CommonSchemas.DynamicNumber.describe("Zero-based index of the current step."),
  }),
};
const CosmosStepper = createComponentImplementation(StepperApi as any, (({ props }: any) => (
  <Stepper
    current={props.current ?? 0}
    steps={(props.steps ?? []).map((s: any, i: number) => ({ id: String(i), title: s.title, description: s.description }))}
  />
)) as any);

const EmptyStateApi = {
  name: "EmptyState",
  schema: z.object({
    title: CommonSchemas.DynamicString,
    text: CommonSchemas.DynamicString.optional(),
    action: CommonSchemas.ComponentId.optional().describe("ID of a Button shown as the next step."),
  }),
};
const CosmosEmptyState = createComponentImplementation(EmptyStateApi as any, (({ props, buildChild }: any) => (
  <EmptyState title={props.title} description={props.text} actions={props.action ? buildChild(props.action) : undefined} />
)) as any);

export const cosmosComponents: ReactComponentImplementation[] = [
  CosmosColumn, CosmosRow, CosmosCard, CosmosText, CosmosDivider, CosmosButton, CosmosTextField,
  CosmosCheckBox, CosmosHeading, CosmosBanner, CosmosStat, CosmosList, CosmosTabs, CosmosModal,
  CosmosChoicePicker, CosmosSlider, CosmosBadge, CosmosProgress, CosmosSpinner, CosmosStepper, CosmosEmptyState,
];

export const COSMOS_CATALOG_INSTRUCTIONS = `Cosmos Design System catalog. Components render with accessible, themeable Cosmos components.

Rules:
- Use Column and Row for layout and Card to group related content. Every UI needs exactly one component with id "root".
- Use Heading for titles (set \`level\` semantically; never skip levels, start at 1 for the page title) and Text for body copy.
- Every TextField and CheckBox needs a clear \`label\`. Buttons need a Text child (no icon-only buttons).
- Use Banner for messages (variant: info | success | warning | danger) and Stat for key numbers with an optional trend.
- Prefer variants over styling: Button variant is primary | default | borderless; do not invent properties.
- Put user-editable values in the data model with @path bindings, and send them back through Button action.event.context.
- Use formatString for text that mixes literals and data, e.g. formatString("Hello \${/user/name}").
`;

export const cosmosCatalog = new Catalog(
  COSMOS_CATALOG_ID,
  "1.0",
  cosmosComponents as any,
  Object.values(BASIC_FUNCTIONS ?? {}) as any,
  undefined,
  COSMOS_CATALOG_INSTRUCTIONS,
);

export { basicCatalog };
