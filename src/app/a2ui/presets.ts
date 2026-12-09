import { COSMOS_CATALOG_ID } from "./catalog";

const surface = (id: string, components: unknown[], data: unknown = {}) => [
  { version: "1.0", createSurface: { surfaceId: id, catalogId: COSMOS_CATALOG_ID } },
  { version: "1.0", updateComponents: { surfaceId: id, components } },
  { version: "1.0", updateDataModel: { surfaceId: id, path: "/", value: data } },
];

export const PRESETS: Record<string, unknown[]> = {
  "Sign-up form": surface("signup", [
    { id: "root", component: "Card", child: "col" },
    { id: "col", component: "Column", children: ["h", "p", "name", "plan", "terms", "go"] },
    { id: "h", component: "Heading", text: "Create your account", level: 1, size: "h3" },
    { id: "p", component: "Text", text: "Takes less than a minute.", variant: "caption" },
    { id: "name", component: "TextField", label: "Full name", value: { "@path": "/name" } },
    { id: "plan", component: "ChoicePicker", label: "Plan", options: [{ label: "Free", value: "free" }, { label: "Pro", value: "pro" }], value: { "@path": "/plan" } },
    { id: "terms", component: "CheckBox", label: "I agree to the terms", value: { "@path": "/terms" } },
    { id: "go", component: "Button", child: "go_t", variant: "primary", action: { event: { name: "signup", context: { name: { "@path": "/name" }, plan: { "@path": "/plan" }, terms: { "@path": "/terms" } } } } },
    { id: "go_t", component: "Text", text: "Create account" },
  ], { name: "", plan: ["free"], terms: false }),
  "KPI dashboard": surface("dash", [
    { id: "root", component: "Column", children: ["h", "banner", "row", "progress", "tabs"] },
    { id: "h", component: "Heading", text: "Weekly overview", level: 1 },
    { id: "banner", component: "Banner", variant: "success", title: "All systems normal", text: "No incidents this week." },
    { id: "row", component: "Row", children: ["s1", "s2", "s3"] },
    { id: "s1", component: "Stat", label: "Revenue", value: { "@path": "/revenue" }, delta: "+12.5%", trend: "up", description: "vs last week", weight: 1 },
    { id: "s2", component: "Stat", label: "Active users", value: "8,204", delta: "+3.1%", trend: "up", weight: 1 },
    { id: "s3", component: "Stat", label: "Churn", value: "1.8%", delta: "-0.2%", trend: "down", weight: 1 },
    { id: "progress", component: "Progress", value: 72, label: "Quarterly goal progress" },
    { id: "tabs", component: "Tabs", tabs: [{ title: "Highlights", child: "t1" }, { title: "Risks", child: "t2" }] },
    { id: "t1", component: "Text", text: "Revenue growth is led by the Pro plan." },
    { id: "t2", component: "Text", text: "Support response time rose 8%." },
  ], { revenue: "$48,200" }),
  "Empty state": surface("empty", [
    { id: "root", component: "EmptyState", title: "No projects yet", text: "Create your first project to get started.", action: "btn" },
    { id: "btn", component: "Button", child: "bt", variant: "primary", action: { event: { name: "create_project" } } },
    { id: "bt", component: "Text", text: "New project" },
  ]),
  "Onboarding steps": surface("steps", [
    { id: "root", component: "Column", children: ["h", "st", "slider", "next"] },
    { id: "h", component: "Heading", text: "Set up your workspace", level: 1, size: "h3" },
    { id: "st", component: "Stepper", steps: [{ title: "Account" }, { title: "Team" }, { title: "Launch" }], current: 1 },
    { id: "slider", component: "Slider", label: "Team size", min: 1, max: 50, value: { "@path": "/size" } },
    { id: "next", component: "Button", child: "next_t", variant: "primary", action: { event: { name: "next", context: { size: { "@path": "/size" } } } } },
    { id: "next_t", component: "Text", text: "Continue" },
  ], { size: 5 }),
};
