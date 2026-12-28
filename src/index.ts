import { Command } from "commander";

import { startRepl } from "./repl.js";

const program = new Command();

program
  .name("rig")
  .description("A lightweight local LLM agent harness for Ollama")
  .version("0.1.0");

program
  .command("chat", { isDefault: true })
  .description("Start an interactive REPL session")
  .option("-m, --model <name>", "Ollama model to use", "qwen3.5:9b")
  .option("-c, --ctx <tokens>", "Context window size (num_ctx)", "8192")
  .option("--no-think", "Disable model thinking mode")
  .action(async (options) => {
    await startRepl({
      model: options.model,
      numCtx: Number(options.ctx),
      think: options.think,
    });
  });

program.parse();