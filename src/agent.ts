import ollama, { Message } from "ollama";

import { executeTool, toolDefinitions } from "./tools/index.js";

export async function executeAgentTurn(
  messages: Message[],
  model: string,
  numCtx: number,
  think: boolean,
  maxTurns: number,
  disableTools: boolean,
) {
  for (let turn = 0; turn < maxTurns; turn++) {
    const stream = await ollama.chat({
      model,
      messages,
      think,
      stream: true,
      tools: toolDefinitions,
      options: {
        num_ctx: numCtx,
      },
    });

    let assistantContent = "";
    let assistantThinking = "";
    let startedThinking = false;
    let startedContent = false;
    let needsToolCalls = false;
    const toolCalls: any[] = [];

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

      if (chunk.message.tool_calls) {
        needsToolCalls = !disableTools;
        toolCalls.push(...chunk.message.tool_calls);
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

    if (needsToolCalls) {
      // Execute every requested tool call
      for (const call of toolCalls) {
        const name = call.function.name;
        const args = call.function.arguments;
        console.log(
          `\x1b[33m[Tool Call] ${name}(${JSON.stringify(args)})\x1b[0m`,
        );

        const output = executeTool(name, args);

        messages.push({
          role: "tool",
          tool_name: name,
          content: String(output).slice(0, 8000), // Truncate huge outputs so context doesn't blow up
        });
      }
    } else {
      // No tool calls were requested, so we can break out of the loop
      break;
    }
  }
}
