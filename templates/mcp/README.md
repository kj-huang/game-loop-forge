# {{name}}

[繁體中文](README.zh-TW.md)

A game design server of your own. Your AI app starts it on this computer, and it opens no network connection. Your designs are plain files in `designs/`. What a tool returns goes to your AI app, and the app's own privacy terms apply from there.

## Start

```bash
npm install
```

```bash
npm run try
```

The second command lists the tools. If you see the list, the server works.

## Connect it to your AI app

**Claude Code**

```bash
claude mcp add --scope user {{name}} -- node {{shellPath}}
```

**Claude Desktop** (Settings → Developer → Edit Config) and **Cursor** (`.cursor/mcp.json`)

```json
{
  "mcpServers": {
    "{{name}}": { "command": "node", "args": [{{jsonPath}}] }
  }
}
```

**VS Code** (`.vscode/mcp.json`)

```json
{
  "servers": {
    "{{name}}": { "type": "stdio", "command": "node", "args": [{{jsonPath}}] }
  }
}
```

If the app cannot find `node`, write its full path instead. On this computer that is `{{node}}`.

Then ask for something like: *"Help me design a cooperative card game about running a night market."*

## Make it yours

| To add | Edit | Restart needed |
| --- | --- | --- |
| A starter loop | Put any finished design in `my-starters/` | No |
| A mechanic card | `my-cards.json` | No |
| A tool | `my-tools.js` | Yes |

To keep designs in another folder, set the environment variable `DESIGNS_FOLDER`.

`server.js`, `store.js`, `forge-tools.js`, `try.js` and the two READMEs come from Game Loop Forge. To get the latest version of them, run `npm run refresh`. It replaces these files and leaves everything else alone.
