# commonplace messaging

## The promise

**A private archive your agents can search.**

Choose which bookmarks, messages and other records to keep on your machine. Search them in the terminal or connect an agent through MCP.

Use **your personal data kit for agents** beside the lowercase wordmark. Use **a commonplace book for the age of agents** in the footer.

## Show one answer

“What was that cardamom recipe I saved for Dad’s birthday? What did I want to change?”

A Google Takeout visit and a Raindrop bookmark point to the same recipe. The visit tells you when you found it. Your bookmark includes the note “For Dad's birthday. Double the orange zest.” Show the actual searches and both dates. Make this the first thing a reader can try with the two fictional exports in the public repo.

Then add a text. The note says what you planned to change. A message after breakfast says what Dad wanted next time. Show the records behind the answer so the reader can check it. The dialogue is illustrative. The commands and their output come from the CLI.

## What readers need to know

- The template starts with readers for Google Takeout, Raindrop and the X archive. They read exports you supply. GitHub, prompts, iMessage, mail, X and Pigeon are opt-in sources.
- A coding agent can follow the `add-source` skill to write another source in your copy. The demo’s custom Chrome reader uses a fictional browser profile. The built-in Takeout reader finds visits in My Activity JSON files.
- Dated snapshots live in `data/raw/`. A build turns them into a searchable SQLite database. A search is only as current as the last successful import or fetch.
- `prompts()` archives prompts. Session search separately reads local transcripts outside archive redaction. It’s off until you choose providers in `commonplace.config.ts`. For example, `sessions: [codex]` enables only Codex. Each MCP client also needs `--sessions`.
- The local `data/` directory is ignored by Git. Keep custom code and configuration in a private copy. A connected agent can read the built archive and may send results to its model provider.
- `drop` filters messages from new iMessage snapshots. `redact` filters rows during a build. Old snapshots remain on disk. An agent with shell access may also read files directly.

## Voice

Use names, dates and short examples. Show the difference between a visit, a bookmark and a note. Keep a distinction between what a record says and what an agent infers. Avoid promises about complete history, automatic understanding, safety or data never leaving the machine.

Use the real CLI on synthetic data only. Keep the public example, the site and the README in sync. Check current behavior in the code before updating counts, commands or defaults.
