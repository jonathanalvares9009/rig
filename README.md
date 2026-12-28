# rig

A lightweight local LLM agent harness for Ollama, built in TypeScript with `commander`.

## Prerequisites

- **Node.js** 18+
- **Ollama** running locally on `http://localhost:11434`

## 1. Install & Configure Ollama

### Install

**macOS (recommended)**
Download the desktop app from [ollama.com/download/mac](https://ollama.com/download/mac) or install via Homebrew:

```bash
brew install --cask ollama-app
```

**macOS / Linux (CLI script)**
```bash
curl -fsSL [https://ollama.com/install.sh](https://ollama.com/install.sh) | sh
```

Verify the installation:

```bash
ollama --version
curl http://localhost:11434 # Expected: Ollama is running
```

### Pull a Model

`rig` defaults to `qwen3.5:9b`, which supports native tool calling and thinking mode.

```bash
ollama pull qwen3.5:9b
```

Check your installed models:

```bash
ollama list
```

*(If you are tight on memory, `qwen3.5:4b` is a lighter alternative.)*

### Configure Context Length (`num_ctx`)

Ollama automatically picks a default context window based on available VRAM (< 24 GiB defaults to **4K**, 24–48 GiB to **32K**, ≥ 48 GiB to **256K**). `rig` passes `num_ctx` directly per request using Ollama's native `/api/chat` API, so you can control it via the `--ctx` flag.

If you also want to set a higher global default in Ollama itself:

- **Desktop App:** Open **Settings** → adjust the **Context length** slider, then restart Ollama.
- **CLI / Headless Server:**
  ```bash
  OLLAMA_CONTEXT_LENGTH=8192 ollama serve
  ```

You can verify what context size and GPU/CPU split Ollama actually loaded while `rig` is running:

```bash
ollama ps
```

> **Tip:** Larger context windows increase unified memory/VRAM usage significantly. On 16–18 GB machines, `8192` (`8k`) is a comfortable starting point for `qwen3.5:9b`.

## 2. Setup `rig`

```bash
npm install
```

### Development

Run directly with `tsx` (pass flags after `--`):

```bash
npm run dev
npm run dev -- chat --model qwen3.5:9b --ctx 8192 --no-think
```

### Build & Install Globally

```bash
npm run build
npm link
```

Once linked, you can launch `rig` from anywhere:

```bash
rig
```

## 3. CLI Options

```text
Usage: rig chat [options]

Start an interactive REPL session

Options:
  -m, --model <name>   Ollama model to use (default: "qwen3.5:9b")
  -c, --ctx <tokens>   Context window size (num_ctx) (default: "8192")
  --no-think           Disable model thinking mode
  -h, --help           Display help for command
```

Type `exit` or press `Ctrl+C` inside the REPL to quit.

## 4. Project Structure

```text
rig/
├── src/
│   ├── index.ts          # CLI entrypoint (commander)
│   ├── repl.ts           # Interactive terminal loop
│   ├── agent.ts          # Ollama chat loop, streaming & tool execution
│   └── tools/
│       ├── index.ts      # Tool registry
│       ├── readFile.ts   # read_file tool (schema + handler)
│       └── runShell.ts   # run_shell tool (schema + handler)
├── eslint.config.mjs
├── package.json
└── tsconfig.json
```

## 5. Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Run `rig` locally via `tsx` |
| `npm run build` | Compile TypeScript to `dist/` |
| `npm start` | Run the compiled CLI (`node dist/index.js`) |
| `npm run lint` | Run ESLint (including import sorting) |
| `npm run lint -- --fix` | Auto-fix lint issues and sort imports |

## Troubleshooting

- **`connection refused` on `localhost:11434`:** Make sure the Ollama desktop app is open or run `ollama serve` in a separate terminal.
- **Model not found:** Run `ollama pull qwen3.5:9b` (or match the tag passed to `--model`).
- **Out of memory / slow generation:** Lower `--ctx` (e.g., `--ctx 4096`), close heavy apps, or switch to a smaller model like `qwen3.5:4b`.