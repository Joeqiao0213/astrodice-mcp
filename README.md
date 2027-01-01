# AstroDice MCP

[![LobeHub MCP](https://lobehub.com/badge/mcp-full/joeqiao0213-astrodice-mcp)](https://lobehub.com/mcp/joeqiao0213-astrodice-mcp)
[![skills.sh](https://skills.sh/b/joeqiao0213/astrodice-mcp)](https://skills.sh/joeqiao0213/astrodice-mcp)
[![Skillget](https://img.shields.io/badge/skillget.dev-listing-blue)](https://skillget.dev/listings/joeqiao0213-astrodice-mcp)
[![SkillsLLM](https://img.shields.io/badge/skillsllm.com-skill-blue)](https://skillsllm.com/skill/astrodice-mcp)

A free, local, offline [Model Context Protocol](https://modelcontextprotocol.io) server that rolls astrology dice — a **planet**, a **zodiac sign**, and a **house** — and returns original, short English symbolic interpretations. Every result links back to [astrodice.ai](https://astrodice.ai/) for the full interactive 3D dice experience.

- **Runs 100% locally** — no network requests, no API key, no data collection.
- **MIT licensed** — free to use and adapt.
- One-command install: `npx -y astrodice-mcp`.
- **Version:** 0.1.2
- **Source:** https://github.com/Joeqiao0213/astrodice-mcp
- **npm:** https://www.npmjs.com/package/astrodice-mcp
- **Guide:** https://astrodice.ai/mcp — install steps, client configs and the 5-tool reference.
- **Official MCP Registry:** `io.github.Joeqiao0213/astrodice-mcp` — https://registry.modelcontextprotocol.io/v0/servers?search=io.github.Joeqiao0213%2Fastrodice-mcp
- **LobeHub:** https://lobehub.com/mcp/joeqiao0213-astrodice-mcp
- **Agent Skill:** [`skills/astrodice-mcp/SKILL.md`](skills/astrodice-mcp/SKILL.md)
- **Sibling project:** [Moira MCP](https://mymoira.com/mcp) — Hellenistic astrology for MCP clients, separate brand and codebase

## Tools

| Tool | What it does |
| --- | --- |
| `roll_astrology_dice` | Roll the three dice (planet + sign + house), with an optional `question` and a reproducible `seed`. |
| `lookup_zodiac_sign` | Find the sun sign for a `month`/`day`, with date range, element, mode, and keywords. |
| `explain_dice_combo` | Explain a specific `planet`-in-`sign`-in-`house` combination in 2–4 sentences. |
| `get_daily_reflection` | A deterministic daily reflection prompt for any `date` (defaults to today, UTC). |
| `about_astrodice` | Overview, tool list, example prompts, privacy, and disclaimer. |

### Example prompts

- "Roll the astrology dice for my question about whether to change jobs."
- "What is my sun sign if I was born on March 21?"
- "Explain Venus in Libra in the 7th house."
- "Give me today's astrology reflection."

## Installation

Requires Node.js 20 or later.

### Claude Desktop

Add to your Claude Desktop config (usually `~/Library/Application Support/Claude/claude_desktop_config.json` on macOS, or `%APPDATA%\Claude\claude_desktop_config.json` on Windows):

```json
{
  "mcpServers": {
    "astrodice": {
      "command": "npx",
      "args": ["-y", "astrodice-mcp"]
    }
  }
}
```

### Claude Code

```bash
claude mcp add astrodice -- npx -y astrodice-mcp
```

Or add to `.mcp.json`:

```json
{
  "mcpServers": {
    "astrodice": {
      "command": "npx",
      "args": ["-y", "astrodice-mcp"]
    }
  }
}
```

### Cursor

Add to `.cursor/mcp.json`:

```json
{
  "mcpServers": {
    "astrodice": {
      "command": "npx",
      "args": ["-y", "astrodice-mcp"]
    }
  }
}
```

### Cline

In Cline's MCP Servers settings, add a new server with command `npx` and args `-y astrodice-mcp`.

> Prefer a pinned tarball? Install the one attached to the [v0.1.2 GitHub Release](https://github.com/Joeqiao0213/astrodice-mcp/releases/tag/v0.1.2):
> `npm install https://github.com/Joeqiao0213/astrodice-mcp/releases/download/v0.1.2/astrodice-mcp-0.1.2.tgz`
> then use `npx astrodice-mcp`.

## Agent Skill

This repository also ships an [Agent Skill](skills/astrodice-mcp/SKILL.md) at `skills/astrodice-mcp/SKILL.md`. It teaches an AI coding agent when and how to use the AstroDice tools, without configuring the MCP server first. Install it via [skills.sh](https://skills.sh/):

```bash
npx skills add Joeqiao0213/astrodice-mcp --skill astrodice-mcp
```

The skill follows the standard `SKILL.md` format and can be installed to compatible agents including Claude Code, Codex, Cursor, Gemini CLI, OpenClaw and CodeBuddy (run `npx skills add --help` for the full list and `--agent` / `--global` options). To call the tools themselves, use the MCP installation above.

## Development

```bash
npm install       # install dependencies
npm run build     # compile TypeScript to dist/
npm test          # unit tests + real MCP client end-to-end test
npm pack          # build a publishable tarball
```

- Source: `src/` (TypeScript, ESM).
- Tests: `tests/astrology.test.mjs` (unit) and `tests/mcp-e2e.mjs` (spawns the built server and drives it with the official MCP SDK `Client`).

## Related

- **[Moira MCP](https://mymoira.com/mcp)** — an independent MCP server by the same author for Hellenistic astrology: natal charts with Alcabitius houses, transits, sky positions, moon phases and annual profections (`npx -y moira-mcp`, 6 local tools, no API key). AstroDice and Moira are separate brands and codebases; AstroDice MCP does not depend on Moira MCP, and either can be installed on its own.

## Privacy

AstroDice MCP runs entirely on your machine. It does not store, transmit, or log any input, and it makes no network requests at runtime.

## Disclaimer

Astrology content is for entertainment and self-reflection only. It is not medical, financial, psychological, or legal advice, and it does not predict specific events.

## License

MIT — see [LICENSE](LICENSE).

---

[AstroDice](https://astrodice.ai/) is a trademark of its owner. This project is the official AstroDice MCP server. You may not use the AstroDice name or logo to endorse a modified third-party fork; astrology content herein is provided for entertainment and self-reflection.
