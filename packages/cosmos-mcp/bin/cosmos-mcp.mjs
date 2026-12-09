#!/usr/bin/env node
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { catalog, getComponent, listComponents, registry, searchComponents, validateA2ui } from "../lib/core.mjs";

const server = new McpServer({ name: "cosmos-design-system", version: "0.1.0" });
const text = (v) => ({ content: [{ type: "text", text: typeof v === "string" ? v : JSON.stringify(v, null, 2) }] });

server.tool("list_components", "List Cosmos Design System components, optionally by category (Atoms, Molecules, Organisms, Custom, Enterprise, Interactions, AI).",
  { category: z.string().optional() }, async ({ category }) => text(listComponents(category)));

server.tool("get_component", "Get exports, import path, variants, when to use and a code example for one component (by id such as 'button' or export name such as 'Button').",
  { id: z.string() }, async ({ id }) => {
    const c = getComponent(id);
    return c ? text(c) : { isError: true, ...text(`No component "${id}". Try search_components.`) };
  });

server.tool("search_components", "Find components by what you need, e.g. 'confirm destructive action' or 'show key metric'.",
  { query: z.string() }, async ({ query }) => text(searchComponents(query)));

server.tool("get_design_rules", "Rules every generated UI must follow (tokens, accessibility, composition).",
  {}, async () => text(registry.rules));

server.tool("get_a2ui_catalog", "The Cosmos A2UI v1.0 catalog: components an agent may emit as declarative JSON, with property schemas and instructions.",
  {}, async () => text(catalog));

server.tool("validate_a2ui", "Validate A2UI messages against the Cosmos catalog before showing them. Returns issues with codes you can fix and resend.",
  { messages: z.array(z.record(z.any())) }, async ({ messages }) => text(validateA2ui(messages)));

await server.connect(new StdioServerTransport());
