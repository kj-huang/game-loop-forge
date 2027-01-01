# Game Loop Forge

[English](README.md) | 繁體中文

[![listed on skills.pub](https://skills.pub/api/claim/badge?repo=kj-huang%2Fgame-loop-forge)](https://skills.pub/en/repo/kj-huang/game-loop-forge)

從「玩家為什麼想玩」出發，設計遊戲的規則與循環，並在動手製作之前先檢查、先模擬。

**[直接在瀏覽器試用](https://kj-huang.github.io/game-loop-forge/)**，不必安裝，也不必註冊（介面為英文，設計內容可以用中文填寫）。

[![操作介面的簡短錄影：替遊戲命名、產生第一版設計、並排和以環狀檢視各個循環，再看模擬 200 次遊玩後的結果](docs/playground.gif)](https://kj-huang.github.io/game-loop-forge/)

選一個起始循環，再選最多三個讓人想玩的理由，工具就會寫出第一版可以運作的規則，並列出哪裡自相矛盾、哪裡會卡住，以及哪些事只有你能決定。一份設計可以有任意多個循環，操作介面會顯示它們如何彼此供給。

> 這些「理由」來自周郁凱（Yu-kai Chou）[八角框架（Octalysis Framework）](https://yukaichou.com/)的八大核心動力。本專案不是八角框架的官方專案，也未經周郁凱審閱。他的網站註明，將框架用於商業用途需要取得授權。如果要用在收費的工作上，請先閱讀 [NOTICE.md](NOTICE.md)。

## 試試看

打開[線上版](https://kj-huang.github.io/game-loop-forge/)就能使用。在你存成檔案之前，設計只會留在你的瀏覽器裡。

只要有 [Node.js](https://nodejs.org) 22.13 以上版本，一行指令就會問你幾個問題，並寫出第一版設計，不必先下載任何東西：

```bash
npx game-loop-forge new my-game.json
```

```bash
npx game-loop-forge check my-game.json
```

這一頁的其他指令也可以這樣用：看到 `node bin/forge.js` 的地方，都可以改打 `npx game-loop-forge`。只有用到 `examples/` 裡檔案的指令，需要先下載這個專案。

如果想在自己的電腦上執行遊樂場，或修改 forge 本身，需要 [Node.js](https://nodejs.org) 22.13 以上版本。先下載這個專案（在 GitHub 上按 Code → Download ZIP 再解壓縮，或用 `git clone https://github.com/kj-huang/game-loop-forge.git`），然後在那個資料夾裡開啟終端機。不必再安裝其他套件。

```bash
npm start
```

這會在你的電腦上啟動同樣的操作介面，打開畫面上顯示的網址即可。

習慣用終端機的話，下面的指令會問你幾個問題，然後產生設計檔：

```bash
node bin/forge.js new my-game.json
```

```bash
node bin/forge.js check my-game.json
```

`play` 會模擬遊玩過程，`report` 會把設計輸出成 Markdown 文件。直接執行 `node bin/forge.js` 可以看到所有指令。

目前操作介面和指令的輸出都是英文，你的設計內容則可以用中文寫。

## 它能找出什麼問題

範例 [Lantern Keepers](examples/lantern-keepers.md)（英文）是一款提燈走進濃霧的遊戲。第一版的玩家最多只能帶 40 個餘燼，點亮最後一戶人家卻要花 44 個。每條規則單獨看都很合理，但模擬 200 次之後，工具回報：

```text
warning  The win rule "all-lit" came true in 0% of the simulated plays over 30 sessions.
```

也就是說，沒有人贏得了。在完成的範例裡，玩家最多能帶 80 個，一般玩家大約在第 22 次遊玩時獲勝。

檢查結果分成三種：

| | 意思 |
| --- | --- |
| **error（錯誤）** | 設計自相矛盾。 |
| **warning（警告）** | 照現在的寫法，很可能行不通。 |
| **question（提問）** | 從設計理論來看，這裡值得再問一句。回答「我是故意的」也完全可以。 |

警告和提問都可以選擇接受，並寫下理由，理由會跟著設計檔一起保存。[所有檢查項目與出處](docs/checks.md)（英文）。

這裡沒有「好玩分數」。工具能找出設計的漏洞，但好不好玩，只有真的找人來玩才知道。

## 用不同的玩家來測試

趕時間的人、常常忘東忘西的人、會付費的人，玩起來應該各是什麼情況？先寫進設計檔，工具就會分別扮演這幾種玩家，各玩 1,000 次，再告訴你哪些符合預期：

```bash
node bin/forge.js test examples/lantern-keepers.json
```

每個人的處境不同，適用的規則也可以不同。把每一種人寫進 `people`，就能並排比較誰能達成目標、誰會被落下：

```bash
node bin/forge.js people examples/lantern-keepers.json
```

調整某個數字之前，也可以先把幾種數值放在一起比較：

```bash
node bin/forge.js compare examples/lantern-keepers.json ember.cap 40 60 80
```

[如何描述不同的人、撰寫測試、放進自動化流程，以及搭配 AI 使用](docs/simulation.md)（英文）。

## 設計檔的樣子

一個設計就是一個 JSON 檔。`resources` 是規則會計算的東西，`actions` 是玩家做的事，`loops` 是這些事重複的順序。

```json
{
  "resources": [
    { "id": "light", "name": "燈火", "kind": "limit", "start": 10, "resets": true },
    { "id": "ember", "name": "餘燼", "kind": "spend" }
  ],
  "actions": [
    {
      "id": "walk", "name": "往前走",
      "does": "往霧裡走一步，撿起地上的餘燼。",
      "costs": { "light": 1 }, "gains": { "ember": [0, 2] },
      "choice": "循著左邊的聲音走，還是朝右邊的微光走。"
    }
  ],
  "loops": [
    { "id": "steps", "name": "一步一步", "scale": "moment", "steps": ["walk"], "repeat": 7 }
  ]
}
```

- [格式的每個欄位](docs/format.md)（英文）
- [機制卡](docs/cards.md)：常見的遊戲機制，每張都附一條可以直接修改的規則（英文）
- 完整範例（英文）：[夜市桌遊](examples/night-market.md)、[電玩遊戲](examples/lantern-keepers.md)、[閱讀 App](examples/slow-reader.md)、[全國性計畫](examples/ready-together.md)，以及[幾乎每件事都做錯的遊戲](examples/gem-rush.md)
- [九款真實遊戲的循環解析](examples/README.md#readings-of-real-games)（英文），從《世紀帝國 II》到《真・三國無雙》：說明每款遊戲的循環如何互相帶動，其中的數字只是示意，並非遊戲本身的數值

## 為整個國家設計

這個部分不一定要用。如果你的「玩家」是一個國家、地區或城市的居民，可以這樣開始：

```bash
node bin/forge.js new my-programme.json --starter join-see-shape --nation "地方名稱"
```

工具會多問你幾件事：哪些目標優先、哪些條件可能讓計畫失敗、有誰做過類似的事，以及哪些人最容易被忽略。設計檔裡也會先附上一條「自願參加」的規則。這些條件與目標來自周郁凱的 [Nationcraft Framework](https://yukaichou.com/nationcraft-framework/)。[使用方式](docs/nation.md)（英文）。

## 打造你自己的 MCP 伺服器

這個部分不一定要用。[MCP](https://modelcontextprotocol.io) 可以讓 Claude、Cursor、VS Code 等 AI 應用程式使用你電腦上的工具。只要一個指令，就能建立屬於你自己的伺服器：

```bash
node bin/forge.js mcp ../my-forge
```

接著在新資料夾裡執行：

```bash
npm install
```

```bash
npm run try
```

資料夾裡有中文說明，要貼到 AI 應用程式的設定也已經填好你電腦上的路徑。接好之後，直接說「幫我設計一款經營夜市的合作卡牌遊戲」，AI 就會和你一起產生、檢查、模擬並測試設計。

不必改動工具本身，就能把伺服器變成你要的樣子：

| 想新增 | 怎麼做 |
| --- | --- |
| 起始循環 | 把任何一個完成的設計檔放進 `my-starters/` |
| 機制卡 | 寫進 `my-cards.json` |
| 工具 | 寫在 `my-tools.js`，裡面已經有一個能用的範例 |

伺服器只在你的電腦上執行，本身不會連上網路，也只會寫入自己的 `designs/` 資料夾。工具回傳的內容會交給你所連接的 AI 應用程式。

## 和 AI 一起設計：技能與提示詞手冊

這個部分不一定要用。[提示詞手冊](docs/prompt-book.md)（英文）收錄了可以直接貼進 AI 應用程式的提示詞，依遊戲的五個部分分類：

| 部分 | 提示詞會把什麼變成數字 |
| --- | --- |
| 玩家類型 | 誰在玩、他們會做什麼和跳過什麼、為什麼玩，以及社群需要什麼 |
| 體驗 | 玩家在什麼時候遇到每一段故事、角色、美術和空間，又會遇到幾次 |
| 商業指標 | 誰付出什麼、得到什麼，讓玩家、製作者和社群都有所得 |
| 回饋機制 | 學習曲線、小中大三種勝利、回饋循環、提示和鉤子 |
| 遊戲流程與規則 | 規則、機制、模擬、找人試玩、技術和介面 |

每個部分背後都有一個技能（skill），也就是 AI 在動手幫忙之前先讀的一頁說明。五個技能都放在 [`.claude/skills/`](.claude/skills/)（英文）。在這個專案的資料夾裡開啟 Claude Code，它會自動載入；其他 AI 應用程式則可以直接把內容貼進去。技能不會增加檢查項目，也不打分數，只要求 AI 把「量出來的」、「你決定的」和「假設的」數字分開。

## 用在自動化流程

設計有 error 時，`check` 的結束代碼是 1；有測試不符合預期時，`test` 的結束代碼也是 1。`check` 加上 `--strict`，有 warning 也會算失敗。兩個指令加上 `--json`，都會輸出其他程式能讀取的格式。想在 JavaScript 裡使用，可以從 [src/index.js](src/index.js) 匯入 `forge`、`checkDesign`、`simulate`、`runTests` 和 `writeReport`。

## 八大核心動力

括號裡是設計檔使用的代號。

| | 核心動力 | 英文名稱與代號 |
| --- | --- | --- |
| 1 | 重大使命與呼召 | Epic Meaning & Calling（`meaning`） |
| 2 | 發展與成就 | Development & Accomplishment（`accomplishment`） |
| 3 | 賦予創造力與回饋 | Empowerment of Creativity & Feedback（`creativity`） |
| 4 | 所有權與占有欲 | Ownership & Possession（`ownership`） |
| 5 | 社會影響力與同理心 | Social Influence & Relatedness（`social`） |
| 6 | 稀缺性與迫切 | Scarcity & Impatience（`scarcity`） |
| 7 | 不確定性與好奇心 | Unpredictability & Curiosity（`unpredictability`） |
| 8 | 損失與避免 | Loss & Avoidance（`avoidance`） |

中文名稱參考周郁凱《遊戲化實戰全書》（商業周刊出版）的譯法，意思以英文為準。想深入了解，可以讀這本書。

## 理論依據

核心動力用來說明動機。循環與經濟的檢查則來自其他研究與著作，包括 Adams 與 Dormans 談遊戲經濟、Daniel Cook 談循環、Salen 與 Zimmerman 談規則。至於「玩家為什麼會回來」的檢查，依據的是 B.J. Fogg 的行為模型與 Nir Eyal 的鉤癮模型（Hook Model），並從模擬結果計算模型中的各個環節。技能與提示詞手冊另外借用了幾個關於玩家與練習的概念，同一頁也有列出。學界目前仍認為八角框架缺少實證驗證，所以這個工具只用它來提問，不用它來打分數。[出處、限制，以及哪些是本專案自己的判斷](docs/theory.md)（英文）。

## 參與貢獻

不會寫程式，也能直接在瀏覽器裡新增機制卡、範例或翻譯。作法請見[你的第一個 Pull Request](docs/first-pull-request.zh-TW.md)，也可以從 [good first issue](https://github.com/kj-huang/game-loop-forge/issues?q=is%3Aissue%20is%3Aopen%20label%3A%22good%20first%20issue%22)（英文）開始。要修改程式碼，請看 [CONTRIBUTING.md](CONTRIBUTING.md)（英文）。

感謝[每一位貢獻者](https://github.com/kj-huang/game-loop-forge/graphs/contributors)。如果這個工具對你有幫助，歡迎按顆星星，讓更多人看到它。

本專案的程式碼與文字採用 [MIT 授權](LICENSE)。這份授權不包含八角框架與 Nationcraft Framework，詳見 [NOTICE.md](NOTICE.md)。
