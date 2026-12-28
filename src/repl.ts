import ollama, { Message } from "ollama";
import * as readline from "node:readline/promises";

export interface ReplOptions {
  model: string;
  numCtx: number;
  think: boolean;
}

export async function startRepl({ model, numCtx, think }: ReplOptions) {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  const messages: Message[] = [
    {
      role: "system",
      content: "You are rig, a concise local coding assistant. You help users write, debug, and understand code efficiently. You need to understand what language the user is working in based on the directory you are invoked in.",
    },
  ];

  console.log(`\nrig ready — model: ${model} | num_ctx: ${numCtx} | think: ${think}`);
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
      const stream = await ollama.chat({
        model,
        messages,
        think,
        stream: true,
        options: {
          num_ctx: numCtx,
        },
      });

      let assistantContent = "";
      let assistantThinking = "";
      let startedThinking = false;
      let startedContent = false;

      for await (const chunk of stream) {
        if (chunk.message.thinking) {
          if (!startedThinking) {
            process.stdout.write("\x1b[90m[thinking] ");
            startedThinking = true;
          }
          process.stdout.write(chunk.message.thinking);
          assistantThinking += chunk.message.thinking;
        }

        if (chunk.message.content) {
          if (startedThinking && !startedContent) {
            process.stdout.write("\x1b[0m\n");
          }
          if (!startedContent) {
            process.stdout.write("rig > ");
            startedContent = true;
          }
          process.stdout.write(chunk.message.content);
          assistantContent += chunk.message.content;
        }
      }

      if (startedThinking && !startedContent) {
        process.stdout.write("\x1b[0m");
      }
      process.stdout.write("\n\n");

      messages.push({
        role: "assistant",
        content: assistantContent,
        ...(assistantThinking ? { thinking: assistantThinking } : {}),
      });
    } catch (err: any) {
      console.error(`\n[error] ${err?.message ?? err}\n`);
      // Remove the failed user message so the next turn stays clean
      messages.pop();
    }
  }

  rl.close();
  console.log("bye!");
}