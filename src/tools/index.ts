import readFileToolCall from "./readFile.js";
import runShellToolCall from "./runShell.js";

const allTools = [readFileToolCall, runShellToolCall];

export const toolDefinitions = allTools.map((t) => t.definition);

const handlers = Object.fromEntries(
  allTools.map((t) => [t.definition.function.name, t.handler]),
);

export function executeTool(name: string, args: any): string {
  const handler = handlers[name];
  if (!handler) return `Error: Unknown tool "${name}"`;
  return String(handler(args)).slice(0, 8000);
}
