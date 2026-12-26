import * as React from "react";
import { z } from "zod";
import { Catalog } from "@a2ui/web_core";
import {
  basicCatalog, BASIC_FUNCTIONS, CardApi, ColumnApi, RowApi, TextApi, ButtonApi,
  TextFieldApi, DividerApi, CheckBoxApi, TabsApi, ModalApi, ChoicePickerApi, SliderApi, ListApi, ImageApi, IconApi,
} from "@a2ui/web_core/catalogs/basic/v1";
import { CommonSchemas } from "@a2ui/web_core/v1_0";
import * as Lucide from "lucide-react";
import { createComponentImplementation, type ReactComponentImplementation } from "@a2ui/react";
import {
  Badge, Banner, Button, Card, CardContent, Checkbox, Dialog, DialogContent, DialogDescription, DialogTitle,
  EmptyState, Heading, Input, Label, Progress, RadioGroup, RadioGroupItem, Separator, Slider, Spinner, Stat,
  Stepper, Tabs, TabsContent, TabsList, TabsTrigger, Text,
  Accordion, AccordionContent, AccordionItem, AccordionTrigger, Avatar, AvatarFallback, AvatarImage,
  Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator,
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue, Skeleton, Switch, Table, TableBody,
  TableCell, TableHead, TableHeader, TableRow, Tag, TextLink, Textarea,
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

const CardWithVariantApi = {
  name: CardApi.name,
  schema: (CardApi.schema as any).extend({
    variant: z.enum(["default", "outline", "elevated", "filled", "ghost", "glass", "gradient"]).optional().describe("Surface style. Default is a bordered card."),
  }),
};
const CosmosCard = createComponentImplementation(CardWithVariantApi as any, (({ props, buildChild }: any) => (
  <Card variant={props.variant}><CardContent className="pt-6">{props.child ? buildChild(props.child) : null}</CardContent></Card>
)) as any);

const CosmosText = createComponentImplementation(TextApi, (({ props }: any) => (
  <Text variant={props.variant === "caption" ? "caption" : "body"}>{props.text}</Text>
)) as any);

const CosmosDivider = createComponentImplementation(DividerApi, (({ props }: any) => (
  <Separator orientation={props.axis === "vertical" ? "vertical" : "horizontal"} />
)) as any);

const ButtonWithToneApi = {
  name: ButtonApi.name,
  schema: (ButtonApi.schema as any).extend({
    tone: z.enum(["destructive", "success", "warning", "info", "dark", "gradient"]).optional().describe("Overrides `variant` with a semantic colour. Use destructive for irreversible actions."),
    size: z.enum(["sm", "default", "lg", "xl"]).optional(),
  }),
};
const CosmosButton = createComponentImplementation(ButtonWithToneApi as any, (({ props, buildChild }: any) => (
  <Button
    size={props.size}
    variant={props.tone ?? (props.variant === "primary" ? "default" : props.variant === "borderless" ? "ghost" : "outline")}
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

const TabsWithVariantApi = {
  name: TabsApi.name,
  schema: (TabsApi.schema as any).extend({
    variant: z.enum(["default", "line", "pills", "outline", "solid"]).optional().describe("Tab list style."),
  }),
};
const CosmosTabs = createComponentImplementation(TabsWithVariantApi as any, (({ props, buildChild }: any) => {
  const tabs: { title: string; child: string }[] = props.tabs ?? [];
  return (
    <Tabs defaultValue="0">
      <TabsList variant={props.variant}>
        {tabs.map((t, i) => <TabsTrigger key={i} value={String(i)}>{t.title}</TabsTrigger>)}
      </TabsList>
      {tabs.map((t, i) => <TabsContent key={i} value={String(i)}>{buildChild(t.child)}</TabsContent>)}
    </Tabs>
  );
}) as any);

const CosmosModalApi = {
  name: ModalApi.name,
  schema: (ModalApi.schema as any).extend({
    title: CommonSchemas.DynamicString.optional().describe("Dialog title. Gives the dialog its accessible name; always set it."),
  }),
};
const CosmosModal = createComponentImplementation(CosmosModalApi as any, (({ props, buildChild }: any) => {
  const [open, setOpen] = React.useState(false);
  return (
    <>
      <span onClickCapture={() => setOpen(true)}>{props.trigger ? buildChild(props.trigger) : null}</span>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogTitle className={props.title ? undefined : "sr-only"}>{props.title ?? "Dialog"}</DialogTitle>
          <DialogDescription className="sr-only">Dialog content</DialogDescription>
          {props.content ? buildChild(props.content) : null}
        </DialogContent>
      </Dialog>
    </>
  );
}) as any);

const CosmosChoicePicker = createComponentImplementation(ChoicePickerApi, (({ props }: any) => {
  const uid = React.useId();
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
              <RadioGroupItem value={o.value} id={`${uid}-${o.value}-r`} />
              <Label htmlFor={`${uid}-${o.value}-r`}>{o.label}</Label>
            </div>
          ))}
        </RadioGroup>
      ) : (
        options.map((o) => (
          <div key={o.value} className="flex items-center gap-2">
            <Checkbox
              id={`${uid}-${o.value}-c`}
              checked={selected.includes(o.value)}
              onCheckedChange={(c) => props.setValue?.(c === true ? [...selected, o.value] : selected.filter((x) => x !== o.value))}
            />
            <Label htmlFor={`${uid}-${o.value}-c`}>{o.label}</Label>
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
    variant: z.enum(["default", "secondary", "outline", "success", "warning", "info", "destructive", "muted", "success-solid", "warning-solid", "info-solid", "outline-success", "outline-warning", "outline-info", "outline-destructive", "gradient"]).default("default"),
    size: z.enum(["sm", "md", "lg", "xl"]).optional(),
  }),
};
const CosmosBadge = createComponentImplementation(BadgeApi as any, (({ props }: any) => (
  <Badge variant={props.variant} size={props.size}>{props.text}</Badge>
)) as any);

const ProgressApi = {
  name: "Progress",
  schema: z.object({
    value: CommonSchemas.DynamicNumber,
    label: CommonSchemas.DynamicString.describe("Accessible name describing what is progressing (required for screen readers)."),
    variant: z.enum(["default", "success", "warning", "destructive", "info", "gradient"]).optional().describe("Colour. Use success when complete, warning or destructive when at risk."),
    size: z.enum(["xs", "sm", "md", "lg", "xl"]).optional(),
  }),
};
const CosmosProgress = createComponentImplementation(ProgressApi as any, (({ props }: any) => (
  <Progress value={props.value ?? 0} aria-label={props.label} variant={props.variant} size={props.size} />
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

// ---- Form and content components (v1.3) --------------------------------------------
const SwitchApi = {
  name: "Switch",
  schema: z.object({
    label: CommonSchemas.DynamicString.describe("Visible label. Required."),
    value: CommonSchemas.DynamicBoolean,
  }),
};
const CosmosSwitch = createComponentImplementation(SwitchApi as any, (({ props }: any) => {
  const id = React.useId();
  return (
    <div className="flex items-center gap-2">
      <Switch id={id} checked={!!props.value} onCheckedChange={(v: boolean) => props.setValue?.(v)} />
      <Label htmlFor={id}>{props.label}</Label>
    </div>
  );
}) as any);

const TextareaApi = {
  name: "Textarea",
  schema: z.object({
    label: CommonSchemas.DynamicString.describe("Visible label. Required."),
    value: CommonSchemas.DynamicString,
    placeholder: CommonSchemas.DynamicString.optional(),
  }),
};
const CosmosTextarea = createComponentImplementation(TextareaApi as any, (({ props }: any) => {
  const id = React.useId();
  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={id}>{props.label}</Label>
      <Textarea id={id} placeholder={props.placeholder} value={props.value ?? ""} onChange={(e) => props.setValue?.(e.target.value)} />
    </div>
  );
}) as any);

const SelectApi = {
  name: "Select",
  schema: z.object({
    label: CommonSchemas.DynamicString.describe("Visible label. Required."),
    options: z.array(z.object({ label: z.string(), value: z.string() })).min(1),
    value: CommonSchemas.DynamicString,
    placeholder: CommonSchemas.DynamicString.optional(),
  }),
};
const CosmosSelect = createComponentImplementation(SelectApi as any, (({ props }: any) => {
  const id = React.useId();
  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={id}>{props.label}</Label>
      <Select value={props.value || undefined} onValueChange={(v: string) => props.setValue?.(v)}>
        <SelectTrigger id={id}><SelectValue placeholder={props.placeholder ?? "Select an option"} /></SelectTrigger>
        <SelectContent>
          {(props.options ?? []).map((o: any) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
        </SelectContent>
      </Select>
    </div>
  );
}) as any);

const AvatarApi = {
  name: "Avatar",
  schema: z.object({
    name: CommonSchemas.DynamicString.describe("Person's name. Used for the fallback initials and the accessible name."),
    src: CommonSchemas.DynamicString.optional().describe("Image URL (https:, or a data:image URL)."),
    size: z.enum(["xs", "sm", "md", "lg", "xl", "2xl"]).optional(),
    shape: z.enum(["circle", "rounded", "square"]).optional(),
  }),
};
const initials = (n: string) => n.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]!.toUpperCase()).join("");
const CosmosAvatar = createComponentImplementation(AvatarApi as any, (({ props }: any) => (
  <Avatar aria-label={props.name} role="img" size={props.size} shape={props.shape}>
    {safeImageSrc(props.src) ? <AvatarImage src={safeImageSrc(props.src)} alt="" /> : null}
    <AvatarFallback aria-hidden="true">{initials(String(props.name ?? ""))}</AvatarFallback>
  </Avatar>
)) as any);

const TagApi = {
  name: "Tag",
  schema: z.object({
    text: CommonSchemas.DynamicString,
    color: z.enum(["default", "blue", "emerald", "amber", "red", "purple", "pink", "cyan"]).default("default"),
  }),
};
const CosmosTag = createComponentImplementation(TagApi as any, (({ props }: any) => (
  <Tag label={props.text} color={props.color} />
)) as any);

/** Only https:, same-origin paths and raster data URLs may be loaded as images; anything else is dropped. */
const safeImageSrc = (u: unknown) =>
  typeof u === "string" && /^(https:\/\/|\/(?!\/)|data:image\/(png|jpe?g|gif|webp);base64,)/i.test(u) ? u : undefined;

const safeHref = (h: unknown) => (typeof h === "string" && /^(https?:|mailto:|tel:|#|\/)/i.test(h) ? h : undefined);
const LinkApi = {
  name: "Link",
  schema: z.object({
    text: CommonSchemas.DynamicString,
    href: CommonSchemas.DynamicString.describe("https:, mailto:, tel:, #anchor or a /path. Other schemes are dropped."),
    external: z.boolean().optional().describe("Open in a new tab."),
  }),
};
const CosmosLink = createComponentImplementation(LinkApi as any, (({ props }: any) => (
  <TextLink href={safeHref(props.href)} external={!!props.external}>{props.text}</TextLink>
)) as any);

const SkeletonApi = {
  name: "Skeleton",
  schema: z.object({
    lines: z.number().int().min(1).max(8).default(3),
    label: CommonSchemas.DynamicString.optional().describe("Announced to screen readers while loading."),
  }),
};
const CosmosSkeleton = createComponentImplementation(SkeletonApi as any, (({ props }: any) => (
  <div role="status" aria-label={props.label ?? "Loading"} className="flex flex-col gap-2">
    {Array.from({ length: props.lines ?? 3 }, (_, i) => <Skeleton key={i} className={i === (props.lines ?? 3) - 1 ? "h-4 w-2/3" : "h-4 w-full"} />)}
  </div>
)) as any);

const BreadcrumbApi = {
  name: "Breadcrumb",
  schema: z.object({
    items: z.array(z.object({ label: z.string(), href: z.string().optional() })).min(1).describe("Last item is the current page."),
  }),
};
const CosmosBreadcrumb = createComponentImplementation(BreadcrumbApi as any, (({ props }: any) => {
  const items: { label: string; href?: string }[] = props.items ?? [];
  return (
    <Breadcrumb>
      <BreadcrumbList>
        {items.map((it, i) => (
          <React.Fragment key={i}>
            <BreadcrumbItem>
              {i === items.length - 1 ? <BreadcrumbPage>{it.label}</BreadcrumbPage> : <BreadcrumbLink href={safeHref(it.href)}>{it.label}</BreadcrumbLink>}
            </BreadcrumbItem>
            {i < items.length - 1 && <BreadcrumbSeparator />}
          </React.Fragment>
        ))}
      </BreadcrumbList>
    </Breadcrumb>
  );
}) as any);

const AccordionApi = {
  name: "Accordion",
  schema: z.object({
    items: z.array(z.object({ title: z.string(), child: CommonSchemas.ComponentId })).min(1),
    headingLevel: z.number().int().min(2).max(6).default(2).describe("Heading level of each title. Use the level after the section heading above."),
  }),
};
const CosmosAccordion = createComponentImplementation(AccordionApi as any, (({ props, buildChild }: any) => (
  <Accordion type="single" collapsible>
    {(props.items ?? []).map((it: any, i: number) => (
      <AccordionItem key={i} value={String(i)}>
        <AccordionTrigger headingLevel={(props.headingLevel ?? 2) as 2}>{it.title}</AccordionTrigger>
        <AccordionContent>{buildChild(it.child)}</AccordionContent>
      </AccordionItem>
    ))}
  </Accordion>
)) as any);

const TableApi = {
  name: "Table",
  schema: z.object({
    caption: CommonSchemas.DynamicString.describe("Accessible description of the table. Required."),
    columns: z.array(z.string()).min(1),
    rows: z.array(z.array(z.string())).describe("Each row has one string per column."),
    variant: z.enum(["default", "striped", "bordered", "grid", "ghost"]).optional(),
    density: z.enum(["compact", "comfortable", "spacious"]).optional(),
  }),
};
const CosmosTable = createComponentImplementation(TableApi as any, (({ props }: any) => (
  <Table aria-label={props.caption} variant={props.variant} density={props.density}>
    <TableHeader>
      <TableRow>{(props.columns ?? []).map((c: string, i: number) => <TableHead key={i} scope="col">{c}</TableHead>)}</TableRow>
    </TableHeader>
    <TableBody>
      {(props.rows ?? []).map((r: string[], ri: number) => (
        <TableRow key={ri}>{r.map((cell, ci) => <TableCell key={ci}>{cell}</TableCell>)}</TableRow>
      ))}
    </TableBody>
  </Table>
)) as any);

// ---- Media components (basic catalog) ----------------------------------------------
const imageFit: Record<string, string> = { contain: "object-contain", cover: "object-cover", fill: "object-fill", none: "object-none", scaleDown: "object-scale-down" };
const imageSize: Record<string, string> = {
  icon: "size-6", avatar: "size-10 rounded-full", smallFeature: "h-24 w-24 rounded-md", mediumFeature: "h-40 w-full max-w-sm rounded-lg",
  largeFeature: "h-64 w-full rounded-xl", header: "h-48 w-full rounded-xl",
};
const ImageWithAltApi = {
  name: ImageApi.name,
  schema: (ImageApi.schema as any).extend({
    description: CommonSchemas.DynamicString.describe("Alt text describing the image. Required; use an empty string only for purely decorative images."),
  }),
};
const CosmosImage = createComponentImplementation(ImageWithAltApi as any, (({ props }: any) => {
  const src = safeImageSrc(props.url);
  if (!src) return null;
  return <img src={src} alt={props.description ?? ""} loading="lazy" className={["max-w-full", imageSize[props.variant ?? "mediumFeature"], imageFit[props.fit ?? "cover"]].join(" ")} />;
}) as any);

/** A2UI basic icon names mapped to Lucide icons. Decorative: always pair an icon with a Text label. */
const ICONS: Record<string, keyof typeof Lucide> = {
  accountCircle: "CircleUser", add: "Plus", arrowBack: "ArrowLeft", arrowForward: "ArrowRight", attachFile: "Paperclip",
  calendarToday: "CalendarDays", call: "Phone", camera: "Camera", check: "Check", close: "X", delete: "Trash2", download: "Download",
  edit: "Pencil", event: "CalendarCheck", error: "CircleAlert", fastForward: "FastForward", favorite: "Heart", favoriteOff: "HeartOff",
  folder: "Folder", help: "CircleHelp", home: "House", info: "Info", locationOn: "MapPin", lock: "Lock", lockOpen: "LockOpen",
  mail: "Mail", menu: "Menu", moreVert: "EllipsisVertical", moreHoriz: "Ellipsis", notificationsOff: "BellOff", notifications: "Bell",
  pause: "Pause", payment: "CreditCard", person: "User", phone: "Phone", photo: "Image", play: "Play", print: "Printer",
  refresh: "RefreshCw", rewind: "Rewind", search: "Search", send: "Send", settings: "Settings", share: "Share2", shoppingCart: "ShoppingCart",
  skipNext: "SkipForward", skipPrevious: "SkipBack", star: "Star", starHalf: "StarHalf", starOff: "StarOff", stop: "Square",
  upload: "Upload", visibility: "Eye", visibilityOff: "EyeOff", volumeDown: "Volume1", volumeMute: "VolumeX", volumeOff: "VolumeOff",
  volumeUp: "Volume2", warning: "TriangleAlert",
};
const CosmosIcon = createComponentImplementation(IconApi as any, (({ props }: any) => {
  const Cmp = (Lucide as any)[ICONS[props.name as string] ?? "Circle"];
  return <Cmp aria-hidden="true" className="size-5 shrink-0" />;
}) as any);

export const cosmosComponents: ReactComponentImplementation[] = [
  CosmosColumn, CosmosRow, CosmosCard, CosmosText, CosmosDivider, CosmosButton, CosmosTextField,
  CosmosCheckBox, CosmosHeading, CosmosBanner, CosmosStat, CosmosList, CosmosTabs, CosmosModal,
  CosmosChoicePicker, CosmosSlider, CosmosBadge, CosmosProgress, CosmosSpinner, CosmosStepper, CosmosEmptyState,
  CosmosSwitch, CosmosTextarea, CosmosSelect, CosmosAvatar, CosmosTag, CosmosLink, CosmosSkeleton,
  CosmosBreadcrumb, CosmosAccordion, CosmosTable, CosmosImage, CosmosIcon,
];

export const COSMOS_CATALOG_INSTRUCTIONS = `Cosmos Design System catalog. Components render with accessible, themeable Cosmos components.

Rules:
- Use Column and Row for layout and Card to group related content. Every UI needs exactly one component with id "root".
- Use Heading for titles (set \`level\` semantically; never skip levels, start at 1 for the page title) and Text for body copy.
- Every TextField and CheckBox needs a clear \`label\`. Buttons need a Text child (no icon-only buttons).
- Use Table for tabular data (always give it a caption), Accordion for optional detail, Breadcrumb for location, Select for 5+ options and ChoicePicker for fewer.
- Image needs a \`description\` (alt text). Icon is decorative: always pair it with a Text label, and never use it as the only content of a Button.
- Use \`tone\` on Button (destructive for irreversible actions, success, warning, info) and \`variant\` on Card, Tabs, Badge, Progress and Table for emphasis instead of inventing properties.
- Switch, Select, Textarea and Avatar need a visible label or name. Modal needs a \`title\`. Link href must be https:, mailto:, tel:, #anchor or a /path.
- Use Banner for messages (variant: info | success | warning | danger) and Stat for key numbers with an optional trend.
- Prefer variants over styling: Button variant is primary | default | borderless (plus \`tone\`); do not invent properties.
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
