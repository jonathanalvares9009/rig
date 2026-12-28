import * as fs from "node:fs";

import type { Tool } from "ollama";

const readFileTool = {
  definition: {
    type: "function",
    function: {
      name: "read_file",
      description: "Read the UTF-8 contents of a local file.",
      parameters: {
        type: "object",
        properties: {
          path: { type: "string", description: "File path to read" },
        },
        required: ["path"],
      },
    },
  } satisfies Tool,
  handler: ({ path }: { path: string }) => {
    try {
      return fs.readFileSync(path, "utf-8");
    } catch (err: any) {
      return `Error reading file: ${err.message}`;
    }
  },
};

export default readFileTool;
