import { COSMOS_CATALOG_ID } from "../catalog";

/**
 * Evaluation set for the Cosmos A2UI layer.
 * Each case pairs a natural-language prompt with a hand-written reference surface.
 * The reference proves the catalog can express the prompt in a valid, accessible way,
 * and the same prompts can be sent to a live model (see eval.test.tsx) and held to the same checks.
 */
export type EvalCase = { id: string; prompt: string; components: Record<string, unknown>[]; data?: unknown };

export const EVAL_CASES: EvalCase[] = [
  {
    id: "settings",
    prompt: "A settings page with notification toggles, a language picker, a bio field and a save button.",
    components: [
      { id: "root", component: "Card", child: "col" },
      { id: "col", component: "Column", children: ["bc", "h", "n1", "n2", "lang", "bio", "terms", "save"] },
      { id: "bc", component: "Breadcrumb", items: [{ label: "Home", href: "/" }, { label: "Settings" }] },
      { id: "h", component: "Heading", text: "Settings", level: 1, size: "h3" },
      { id: "n1", component: "Switch", label: "Email notifications", value: { "@path": "/email" } },
      { id: "n2", component: "Switch", label: "Push notifications", value: { "@path": "/push" } },
      { id: "lang", component: "Select", label: "Language", options: [{ label: "English", value: "en" }, { label: "Hindi", value: "hi" }], value: { "@path": "/lang" } },
      { id: "bio", component: "Textarea", label: "Bio", value: { "@path": "/bio" } },
      { id: "terms", component: "CheckBox", label: "Share anonymous usage data", value: { "@path": "/usage" } },
      { id: "save", component: "Button", child: "save_t", variant: "primary", action: { event: { name: "save", context: { email: { "@path": "/email" }, lang: { "@path": "/lang" } } } } },
      { id: "save_t", component: "Text", text: "Save changes" },
    ],
    data: { email: true, push: false, lang: "en", bio: "", usage: false },
  },
  {
    id: "pricing",
    prompt: "A pricing comparison table with three plans and a note about annual billing.",
    components: [
      { id: "root", component: "Column", children: ["h", "t", "b"] },
      { id: "h", component: "Heading", text: "Pricing", level: 1 },
      { id: "t", component: "Table", caption: "Plan comparison", columns: ["Plan", "Price", "Seats"], rows: [["Free", "$0", "1"], ["Team", "$12", "10"], ["Business", "$40", "Unlimited"]] },
      { id: "b", component: "Banner", variant: "info", text: "Pay annually and get two months free." },
    ],
  },
  {
    id: "dashboard",
    prompt: "An ops dashboard with three KPI stats, a goal progress bar and an incident banner.",
    components: [
      { id: "root", component: "Column", children: ["h", "ban", "row", "p"] },
      { id: "h", component: "Heading", text: "Operations", level: 1 },
      { id: "ban", component: "Banner", variant: "warning", title: "Degraded", text: "Search latency is above target." },
      { id: "row", component: "Row", children: ["s1", "s2", "s3"] },
      { id: "s1", component: "Stat", label: "Uptime", value: "99.94%", trend: "neutral", weight: 1 },
      { id: "s2", component: "Stat", label: "p95 latency", value: "412 ms", delta: "+18%", trend: "down", weight: 1 },
      { id: "s3", component: "Stat", label: "Open incidents", value: "2", weight: 1 },
      { id: "p", component: "Progress", value: 64, label: "Quarterly reliability goal" },
    ],
  },
  {
    id: "faq",
    prompt: "An FAQ with three expandable questions.",
    components: [
      { id: "root", component: "Column", children: ["h", "acc"] },
      { id: "h", component: "Heading", text: "Frequently asked questions", level: 1 },
      { id: "acc", component: "Accordion", items: [{ title: "Is it free?", child: "a1" }, { title: "Can I self-host?", child: "a2" }, { title: "How do I cancel?", child: "a3" }] },
      { id: "a1", component: "Text", text: "Yes, the open-source library is free under the MIT licence." },
      { id: "a2", component: "Text", text: "Yes. Install the npm package and run it anywhere." },
      { id: "a3", component: "Text", text: "Open Billing, then choose Cancel plan." },
    ],
  },
  {
    id: "empty",
    prompt: "An empty inbox state with a call to action.",
    components: [
      { id: "root", component: "EmptyState", title: "Your inbox is empty", text: "New messages will show up here.", action: "cta" },
      { id: "cta", component: "Button", child: "cta_t", variant: "primary", action: { event: { name: "compose" } } },
      { id: "cta_t", component: "Text", text: "Write a message" },
    ],
  },
  {
    id: "checkout",
    prompt: "A three-step checkout with a stepper, card fields and a pay button.",
    components: [
      { id: "root", component: "Card", child: "col" },
      { id: "col", component: "Column", children: ["h", "st", "name", "num", "pay"] },
      { id: "h", component: "Heading", text: "Checkout", level: 1, size: "h3" },
      { id: "st", component: "Stepper", steps: [{ title: "Cart" }, { title: "Payment" }, { title: "Done" }], current: 1 },
      { id: "name", component: "TextField", label: "Name on card", value: { "@path": "/name" } },
      { id: "num", component: "TextField", label: "Card number", value: { "@path": "/num" } },
      { id: "pay", component: "Button", child: "pay_t", variant: "primary", action: { event: { name: "pay", context: { name: { "@path": "/name" } } } } },
      { id: "pay_t", component: "Text", text: "Pay now" },
    ],
    data: { name: "", num: "" },
  },
  {
    id: "profile",
    prompt: "A profile header with avatar, name, role tag and links.",
    components: [
      { id: "root", component: "Card", child: "row" },
      { id: "row", component: "Row", align: "center", children: ["av", "col"] },
      { id: "av", component: "Avatar", name: "Asha Rao" },
      { id: "col", component: "Column", children: ["h", "tag", "link"] },
      { id: "h", component: "Heading", text: "Asha Rao", level: 1, size: "h4" },
      { id: "tag", component: "Tag", text: "Design lead", color: "purple" },
      { id: "link", component: "Link", text: "asha.example.com", href: "https://asha.example.com", external: true },
    ],
  },
  {
    id: "loading",
    prompt: "A loading state for a list while data is fetched.",
    components: [
      { id: "root", component: "Column", children: ["sp", "sk"] },
      { id: "sp", component: "Spinner", label: "Loading projects" },
      { id: "sk", component: "Skeleton", lines: 4, label: "Loading project list" },
    ],
  },
  {
    id: "tabs",
    prompt: "A project page with Overview, Activity and Members tabs.",
    components: [
      { id: "root", component: "Column", children: ["h", "tabs"] },
      { id: "h", component: "Heading", text: "Apollo", level: 1 },
      { id: "tabs", component: "Tabs", tabs: [{ title: "Overview", child: "o" }, { title: "Activity", child: "a" }, { title: "Members", child: "m" }] },
      { id: "o", component: "Text", text: "A mobile redesign shipping in Q3." },
      { id: "a", component: "Text", text: "Nine commits this week." },
      { id: "m", component: "Badge", text: "4 members", variant: "secondary" },
    ],
  },
  {
    id: "survey",
    prompt: "A survey with a rating slider, a single choice question and a multi choice question.",
    components: [
      { id: "root", component: "Card", child: "col" },
      { id: "col", component: "Column", children: ["h", "sl", "one", "many", "go"] },
      { id: "h", component: "Heading", text: "Quick survey", level: 1, size: "h3" },
      { id: "sl", component: "Slider", label: "How likely are you to recommend us?", min: 0, max: 10, value: { "@path": "/score" } },
      { id: "one", component: "ChoicePicker", label: "Role", variant: "mutuallyExclusive", options: [{ label: "Designer", value: "d" }, { label: "Engineer", value: "e" }], value: { "@path": "/role" } },
      { id: "many", component: "ChoicePicker", label: "Which parts do you use?", variant: "multipleSelection", options: [{ label: "Components", value: "c" }, { label: "Tokens", value: "t" }, { label: "MCP", value: "m" }], value: { "@path": "/parts" } },
      { id: "go", component: "Button", child: "go_t", variant: "primary", action: { event: { name: "submit", context: { score: { "@path": "/score" } } } } },
      { id: "go_t", component: "Text", text: "Send answers" },
    ],
    data: { score: 7, role: ["d"], parts: [] },
  },
  {
    id: "confirm",
    prompt: "A destructive action that asks for confirmation in a dialog.",
    components: [
      { id: "root", component: "Modal", title: "Delete this project?", trigger: "t", content: "c" },
      { id: "t", component: "Button", child: "t_t", variant: "default", action: { event: { name: "request_delete" } } },
      { id: "t_t", component: "Text", text: "Delete project" },
      { id: "c", component: "Column", children: ["ct", "cb"] },
      { id: "ct", component: "Text", text: "This cannot be undone." },
      { id: "cb", component: "Button", child: "cb_t", variant: "primary", action: { event: { name: "confirm_delete" } } },
      { id: "cb_t", component: "Text", text: "Yes, delete" },
    ],
  },
  {
    id: "release",
    prompt: "A release notes list with a badge per item and a divider between sections.",
    components: [
      { id: "root", component: "Column", children: ["h", "l", "d", "l2"] },
      { id: "h", component: "Heading", text: "Release notes", level: 1 },
      { id: "l", component: "List", children: ["i1", "i2"] },
      { id: "i1", component: "Row", children: ["b1", "x1"] },
      { id: "b1", component: "Badge", text: "New", variant: "success" },
      { id: "x1", component: "Text", text: "31 components in the AI catalog" },
      { id: "i2", component: "Row", children: ["b2", "x2"] },
      { id: "b2", component: "Badge", text: "Fix", variant: "info" },
      { id: "x2", component: "Text", text: "Accordion and Calendar prop types" },
      { id: "d", component: "Divider" },
      { id: "l2", component: "Link", text: "Full changelog", href: "/changelog" },
    ],
  },
  {
    id: "account",
    prompt: "An account overview card with a logo image, the user's avatar, a storage usage bar that is nearly full, a per-plan usage table and a red button to delete the account.",
    components: [
      { id: "root", component: "Card", variant: "elevated", child: "col" },
      { id: "col", component: "Column", children: ["img", "h", "who", "bar", "tbl", "del"] },
      { id: "img", component: "Image", url: "/og-image.png", description: "Cosmos Design System logo", variant: "smallFeature", fit: "contain" },
      { id: "h", component: "Heading", text: "Account", level: 1, size: "h3" },
      { id: "who", component: "Row", align: "center", children: ["av", "ic", "nm"] },
      { id: "av", component: "Avatar", name: "Asha Rao", size: "lg", shape: "rounded" },
      { id: "ic", component: "Icon", name: "mail" },
      { id: "nm", component: "Text", text: "asha@example.com" },
      { id: "bar", component: "Progress", value: 92, label: "Storage used", variant: "warning", size: "lg" },
      { id: "tbl", component: "Table", caption: "Usage by plan", variant: "striped", density: "compact", columns: ["Plan", "Used"], rows: [["Free", "2 GB"], ["Team", "40 GB"]] },
      { id: "del", component: "Button", child: "del_t", tone: "destructive", size: "sm", action: { event: { name: "delete_account" } } },
      { id: "del_t", component: "Text", text: "Delete account" },
    ],
  },
];

export const messagesFor = (c: EvalCase) => [
  { version: "1.0", createSurface: { surfaceId: c.id, catalogId: COSMOS_CATALOG_ID } },
  { version: "1.0", updateComponents: { surfaceId: c.id, components: c.components } },
  { version: "1.0", updateDataModel: { surfaceId: c.id, path: "/", value: c.data ?? {} } },
];
