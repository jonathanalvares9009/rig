import * as readline from "node:readline/promises";

import { Message } from "ollama";

import { executeAgentTurn } from "./agent.js";

export interface ReplOptions {
  model: string;
  numCtx: number;
  think: boolean;
  maxTurns: number;
  disableTools: boolean;
}

export async function startRepl({ model, numCtx, think, maxTurns, disableTools }: ReplOptions) {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  const messages: Message[] = [
    {
      role: "system",
      content:
        "You are rig, a concise local coding assistant. You help users write, debug, and understand code efficiently. You can make tool calls if needed.",
    },
  ];

  console.log(
    `\nrig ready — model: ${model} | num_ctx: ${numCtx} | think: ${think} | max_turns: ${maxTurns} | disable_tools: ${disableTools}`,
  );
  console.log("Type 'exit' or press Ctrl+C to quit.\n");

  while (true) {
    let input: string;
    try {
      input = await rl.question("you > ");
    } catch {
      // Handles Ctrl+C cleanly
      break;
    }

    const trimmed = input.trim();
    if (!trimmed) continue;
    if (trimmed.toLowerCase() === "exit") break;

    messages.push({ role: "user", content: trimmed });

    try {
      await executeAgentTurn(messages, model, numCtx, think, maxTurns, disableTools);
    } catch (err: any) {
      console.error(`\n[error] ${err?.message ?? err}\n`);
      // Remove the failed user message so the next turn stays clean
      messages.pop();
    }
  }

  rl.close();
  console.log("bye!");
}
