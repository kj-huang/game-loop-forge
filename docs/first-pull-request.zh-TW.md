# 你的第一個 Pull Request

[English](first-pull-request.md) | 繁體中文

不會寫程式、不安裝任何東西，也能為這個專案出一份力。只需要 GitHub 帳號和瀏覽器。Pull Request（PR）是「修改建議」：在有人看過並同意之前，專案不會有任何改變，所以不必擔心弄壞什麼。

不知道從哪裡開始？標示為 [good first issue 的項目](https://github.com/kj-huang/game-loop-forge/issues?q=is%3Aissue%20is%3Aopen%20label%3A%22good%20first%20issue%22)都不大，也附有說明（英文）。想做哪一項，先在底下留言，免得和別人重複。

卡片和範例的內容請用英文寫。如果用中文寫比較順手，也可以直接寫中文，英文的部分我們會幫忙。

## 新增一張機制卡

一張卡片介紹一種常見的遊戲機制，並附上一條可以直接拿來改的規則。可以先[看幾張](cards.md)（英文），了解寫法。

1. 打開 [data/cards.json](https://github.com/kj-huang/game-loop-forge/blob/main/data/cards.json)，點鉛筆圖示。第一次會出現 **Fork this repository** 按鈕，點下去，GitHub 就會替你複製一份專案，稱為 fork。
2. 找到 `drive` 和你的卡片相同的那一區，複製一整張卡片（從 `{` 到 `},`），貼在該區最後一張的正上方。
3. 修改內容：

| 欄位 | 要填什麼 |
| --- | --- |
| `id` | 簡短的英文代號，用小寫字母和連字號，例如 `shared-total`。不能和其他卡片重複。 |
| `name` | 顯示給人看的名稱。 |
| `drive` | 最主要的核心動力：`meaning`、`accomplishment`、`creativity`、`ownership`、`social`、`scarcity`、`unpredictability` 或 `avoidance`。 |
| `also` | 同時涉及的其他動力。沒有的話，整個欄位都不用寫。 |
| `phases` | 適合的階段：`discovery`、`onboarding`、`scaffolding` 或 `endgame`，可以填一個以上。 |
| `what` | 用一句話說明會發生什麼事。 |
| `ruleType` | `setup`、`turn`、`limit`、`score` 或 `care`。 |
| `rule` | 規則本身，寫成可以直接唸給玩家聽的句子。 |

有幾張卡片多了一個 `pressure` 欄位。只有當你的卡片靠催促玩家（`"pressure": "time"`），或是讓沒來玩的人有所損失（`"pressure": "absence"`）來發揮作用時，才需要它。如果你複製的卡片有這個欄位，而你的卡片並非如此，請把它刪掉。

接著請看[送出](#送出)。

## 新增一個範例

範例是一份完成的設計。歡迎放自己的遊戲，也可以寫不屬於任何人的傳統遊戲，例如捉迷藏或播棋。

1. 打開[線上版](https://kj-huang.github.io/game-loop-forge/)，選擇和你的遊戲最接近的起始循環，產生一份設計。
2. 改成你要的樣子。**Loops** 分頁可以修改循環和其中的步驟，**Actions and resources** 分頁可以修改玩家做的事和數量，**Rules** 分頁可以修改一句話介紹和規則。其餘部分請到 **File** 分頁直接編輯文字，各部分的說明請見[設計檔格式](format.md)（英文）。改名或刪除某樣東西之後，畫面會列出所有還在使用它的地方，照著清單逐一修改即可。
3. 逐一回答畫面上的提問，直到出現「Nothing to fix」。如果某件事是刻意這樣設計的，可以按 **This is on purpose**，寫下理由，再按 **Accept**。
4. 把整份設計再讀一遍。「Nothing to fix」只代表各部分彼此吻合，起始循環原本的名稱和規則可能還留在裡面。靠近檔案結尾的 `journey` 也要看一下，因為只有 File 分頁會顯示這個部分。
5. 複製 **File** 分頁框裡的全部內容。
6. 在 GitHub 上[建立新檔案](https://github.com/kj-huang/game-loop-forge/new/main/examples)。如果出現 **Fork this repository**，請先點它。檔案以遊戲命名，例如 `hide-and-seek.json`，然後貼上。

畫面上還有錯誤時，修改的內容不會自動保留。關閉或重新整理頁面之前，請先按 **Save the design** 存成檔案，之後再用 **Open a design** 打開。

接著請看[送出](#送出)。

## 提議一個起始循環

起始循環是讓別人接著往下做的設計，所以必須和任兩種核心動力都能搭配。最簡單的方法是先把你的設計加為範例，並在 PR 裡註明它可以當作起始循環，其餘的我們會幫忙。

如果你有 [Node.js](https://nodejs.org)，也可以全部[在自己的電腦上](#在自己的電腦上修改)完成：在 `data/archetypes.json` 複製一個起始循環來修改，再執行 `npm test`。測試會告訴你，這個循環搭配哪兩種動力時還行不通，以及原因。

## 翻譯

1. 打開 [README.md](https://github.com/kj-huang/game-loop-forge/blob/main/README.md)，用內文上方的 **Copy raw file** 按鈕複製全文。
2. [建立新檔案](https://github.com/kj-huang/game-loop-forge/new/main)。如果出現 **Fork this repository**，請先點它。檔名加上語言代碼，例如 `README.ja.md`，然後貼上。
3. 翻譯內文，指令、代號和連結保持原樣。核心動力如果在你的語言裡已經有通行的譯名，請沿用。

其他 README 裡的連結由我們來加。接著請看[送出](#送出)。

## 送出

1. 點 **Commit changes**，用幾個字說明你加了什麼，例如「Add a card for quiet teamwork」。
2. 點 **Propose changes**，再點 **Create pull request**。
3. 在文字框裡回答幾個簡單的問題，然後再點一次 **Create pull request**，才算送出。

接著我們會查看內容，通常會提出一個問題或建議。第一次送 PR 時，自動測試也要由維護者啟動。

**測試可能會變紅，沒有關係。** 測試會在四種環境執行，所以一個小地方就會出現四個紅色標記，名稱像是「test (ubuntu-latest, 24)」。新增卡片或範例之後，原因幾乎都是「generated pages are up to date」，點開其中一項就看得到。有些頁面是由程式產生的，需要重新產生一次，這一步我們會替你做。如果你有 Node.js，執行 `npm run docs` 就會更新。

**如果紅色的項目多出很多，通常是逗號或引號出了問題。** 在詳細記錄靠近開頭的地方找 `SyntaxError`，它會指出檔案的行號，錯誤就在那一行或上一行附近。文字裡如果要用引號，請用單引號，或把雙引號寫成 `\"`。

**想修改已經送出的內容，** 打開你的 PR，點 **Files changed**，再點檔案旁邊的三個點和 **Edit file**。在那裡 commit 之後，PR 會自動更新。也可以請我們代勞。

## 在自己的電腦上修改

新增起始循環或修改程式碼時需要這樣做。請先安裝 [Git](https://git-scm.com) 和 [Node.js](https://nodejs.org) 22.13 以上版本。

1. [Fork 這個專案](https://github.com/kj-huang/game-loop-forge/fork)，在 GitHub 上建立你自己的一份。
2. 下載你的那一份，並把網址裡的 `YOUR-NAME` 換成你的 GitHub 帳號：

```bash
git clone https://github.com/YOUR-NAME/game-loop-forge.git
```

```bash
cd game-loop-forge
```

```bash
npm install
```

3. 開一個分支，專門放這次的修改：

```bash
git switch -c my-change
```

4. 完成修改，然後執行 `npm test`。
5. 送到你自己的那一份：

```bash
git add --all
```

```bash
git commit -m "Say what you changed"
```

```bash
git push -u origin my-change
```

6. 在 GitHub 打開你的那一份，點 **Compare & pull request**，回答幾個簡單的問題，再點 **Create pull request**。

## 請用自己的話寫

請不要複製別人的文字、清單或圖片，周郁凱的網站和書籍也不例外。[原因與判斷方式](../CONTRIBUTING.md#writing-about-other-peoples-work)（英文）。你加入的內容會和專案其他部分一樣，採用 [MIT 授權](../LICENSE)。

卡住了嗎？直接在 issue 或 PR 裡發問，中文、英文都可以。還沒做完的內容也歡迎送出。
