# Slow Reader

An app for adults who miss reading books. It helps them finish one, and then talk about it with someone.

**For:** Adults who used to read and stopped  
**Players:** 1 or more  
**Session:** Ten quiet minutes, on paper or on screen

## Loops

- **Ten minutes** (moment to moment): Read → Write one line (if possible) → again
- **One day** (one session): Ten minutes ×2 → Swap notes (if possible) → again
- **Fill a shelf** (long term): Finish the book → again

```mermaid
flowchart LR
  r_sitting(["Reading time today"])
  r_page(["Pages read"])
  r_note(["Notes"])
  r_book(["Books finished"])
  a_read["Read"]
  r_sitting --> a_read
  a_read --> r_page
  a_write-note["Write one line"]
  r_page -. needed .-> a_write-note
  a_write-note --> r_note
  a_swap-notes["Swap notes"]
  r_note --> a_swap-notes
  a_swap-notes --> r_page
  a_finish-book["Finish the book"]
  r_page --> a_finish-book
  a_finish-book --> r_book
  a_finish-book --> r_note
```

## Actions

### Read

Read for ten minutes. The app shows one of your open questions first and then stays silent.

- **Costs:** 1 Reading time today
- **Gives:** 6 to 12 Pages read
- **Choice:** Carry on with the book you have, or give up on it and pick one you would rather read.
- **Feedback:** The bookmark moves and the app says roughly how many sittings are left.

### Write one line

Write down one thing you noticed or want to ask.

- **Needs:** 6 Pages read
- **Gives:** 1 Notes
- **Choice:** Write an opinion, a question or a guess about what happens next. Each gets a different kind of reply.
- **Feedback:** The line appears in the margin of your shelf in your own handwriting style.

### Swap notes

Give three of your lines to one other reader of the same book and get three back.

- **Costs:** 3 Notes
- **Gives:** 5 Pages read
- **Choice:** Swap now with a stranger, or wait for the friend who is two chapters behind.
- **Feedback:** Their lines arrive next to yours, page by page, and you read the next pages to answer them.

### Finish the book

Close the book, and say in one sentence who should read it next.

- **Costs:** 250 Pages read
- **Gives:** 1 Books finished, 1 Notes
- **Choice:** Pass it to a person you name, or put it on the open shelf for anyone.
- **Feedback:** The spine appears on your shelf with your sentence on it, and the sentence is the first note for your next book.

## Rules

### Setting up

1. Ask for the last book the person loved. Suggest three short ones, all under 250 pages.

### Playing

1. **Read** for ten minutes, then **Write one line** if something stuck. Notes stay private until you **Swap notes**.

### Limits

1. The app never shows how fast anyone else reads.

### Ending

1. When **Books finished** reaches 3, the app asks whether the person still needs it.

### Looking after the player

1. When **Reading time today** is used up, the app closes the book for today. Missed days are not counted or mentioned.

## The player's journey

### Discovery

The person remembers what it was like to be lost in a book.

- **Starter gift:** The player is given one real, useful thing before they are asked for anything.

### Onboarding

They finish a chapter on the first day.

- **Early first win:** The player does something that clearly works within the first few minutes.

### Scaffolding

They look forward to the other reader's lines.

- **Many routes:** Every goal can be reached in at least two different ways.

### Endgame

They welcome someone who has just started.

- **Mentor:** Experienced players help new ones, and both get something out of it.

## Why people would play

| Core Drive | You aim for | The design shows |  |
| --- | --- | --- | --- |
| Epic Meaning & Calling | – | 1 | `█░░░░░░░░░` |
| Development & Accomplishment | 6 | 7 | `███████░░░` |
| Empowerment of Creativity & Feedback | 5 | 7 | `███████░░░` |
| Ownership & Possession | – | 7 | `███████░░░` |
| Social Influence & Relatedness | 6 | 8 | `████████░░` |
| Scarcity & Impatience | – | 2 | `██░░░░░░░░` |
| Unpredictability & Curiosity | – | 2 | `██░░░░░░░░` |
| Loss & Avoidance | – | 0 | `░░░░░░░░░░` |

The third column counts what is written in the actions and phases. It shows emphasis and does not predict whether people will enjoy the game.

## Simulated play

200 plays of up to 60 sessions each, following the loops exactly as written and never paying real money.

| Action | First done in session | Times per session |
| --- | --- | --- |
| Read | 1 | 2 |
| Write one line | 1 | 2 |
| Swap notes | 2 | 0.7 |
| Finish the book | 12 | 0.1 |

- `done` (end) comes true in 100% of plays, typically in session 36.

## Coming back

| Loop | What prompts it | First step | Sessions in which that step happens |
| --- | --- | --- | --- |
| One day | The player picks the moment themselves on the first day, such as the first coffee. The app shows the last note they wrote then, and stays quiet otherwise. | Read | 100% |
| Fill a shelf | The last page of the book. | Finish the book | 8% |

- 42% of the actions carried out have a result that is not known in advance.
- A typical player ends session 1 with more Pages read, Notes, Books finished than they began with, and keeps it.

A prompt, a step the player is able to take, an uncertain result and something kept are the parts that B.J. Fogg and Nir Eyal describe. These numbers are counted from the file and the simulated plays. They do not predict that anyone forms a habit.

---

<sub>The eight Core Drives, White Hat / Black Hat, Left Brain / Right Brain and the four phases come from the Octalysis Framework by Yu-kai Chou. The explanations here are this project's own words.</sub>
