import { execSync } from "node:child_process";

import type { Tool } from "ollama";

const runShellTool = {
  definition: {
    type: "function",
    function: {
      name: "run_shell",
      description: "Run a read-only shell command (e.g., ls, git status, pwd).",
      parameters: {
        type: "object",
        properties: {
          command: {
            type: "string",
            description: "The shell command to execute",
          },
        },
        required: ["command"],
      },
    },
  } satisfies Tool,
  handler: ({ command }: { command: string }) => {
    try {
      return execSync(command, { encoding: "utf-8", timeout: 5000 });
    } catch (err: any) {
      return `Command failed: ${err.stderr || err.message}`;
    }
  },
};

export default runShellTool;
