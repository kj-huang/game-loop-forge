# {{name}}

[English](README.md)

這是你自己的遊戲設計伺服器。AI 應用程式會在這台電腦上啟動它，它本身不會連上網路。設計檔都是 `designs/` 裡的一般檔案。工具回傳的內容會交給你的 AI 應用程式，之後就適用該應用程式的隱私權條款。

## 開始使用

```bash
npm install
```

```bash
npm run try
```

第二個指令會列出所有工具。看得到清單，就表示伺服器正常。

## 接上你的 AI 應用程式

**Claude Code**

```bash
claude mcp add --scope user {{name}} -- node {{shellPath}}
```

**Claude Desktop**（Settings → Developer → Edit Config）與 **Cursor**（`.cursor/mcp.json`）

```json
{
  "mcpServers": {
    "{{name}}": { "command": "node", "args": [{{jsonPath}}] }
  }
}
```

**VS Code**（`.vscode/mcp.json`）

```json
{
  "servers": {
    "{{name}}": { "type": "stdio", "command": "node", "args": [{{jsonPath}}] }
  }
}
```

如果應用程式找不到 `node`，請改填完整路徑。在這台電腦上是 `{{node}}`。

接著就可以說：「幫我設計一款經營夜市的合作卡牌遊戲。」

## 改成你自己的

| 想新增 | 要改的地方 | 需要重新啟動嗎 |
| --- | --- | --- |
| 起始循環 | 把任何一個完成的設計檔放進 `my-starters/` | 不用 |
| 機制卡 | `my-cards.json` | 不用 |
| 工具 | `my-tools.js` | 要 |

想把設計檔放在別的資料夾，請設定環境變數 `DESIGNS_FOLDER`。

`server.js`、`store.js`、`forge-tools.js`、`try.js` 和兩份 README 來自 Game Loop Forge。想換成最新版，請執行 `npm run refresh`。只有這幾個檔案會被換掉，其他檔案都不會動。
