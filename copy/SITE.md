# commonplace site copy

[Messaging](MESSAGING.md) sets the voice. [The page](../site/index.html) contains the current wording. Keep the social card in [og.html](../site/og.html) and the README in the public commonplace repo aligned with it.

## What a reader can try

**A private archive your agents can search.**

“What was that cardamom recipe I saved for Dad’s birthday? What did I want to change?”

Two exports point to the same recipe. Google Takeout records an August 5 visit. Raindrop records an August 10 bookmark with the note “For Dad's birthday. Double the orange zest.”

**Try the example** goes to the same Git and Bun commands as the README. They build in `examples/` inside a subshell. A second block starts a personal archive after the reader supplies an export. Link to the README for source setup and connecting an agent.

## What the larger example adds

- The timeline adds fictional searches, a video, prompts and texts. The prompt about scaling the batter and the text about coffee establish the head count.
- The agent checks the Raindrop note against a later message. Dad asked for blueberries instead of syrup. The note alone cannot answer that part.
- A custom Chrome source finds a later visit in a fictional browser profile. The built-in Takeout reader gets visits from My Activity JSON files.
- Distinguish archived prompts from optional session search. Show that it requires a provider in the config and, for MCP, `--sessions` on each client. Link to the README for setup.

## Reproducing the terminals

Run `bun run demo ../commonplace` with an explicit, trusted public checkout. For release, use a clean checkout at the corresponding tag or commit. The command copies code and two named files from `examples/raw/` into a temporary workspace. It reads working files, including uncommitted changes.

The first build uses only those two exports. [fixture.ts](../demo/fixture.ts) adds the fictional activity for the rest of the page. Only the example Chrome source fetches anything, from a synthetic profile under a temporary home. The harness checks its sync log and runs each displayed search against the actual CLI.

Edit the fixture or [commands](../demo/run.ts), then regenerate [the plain output](../demo/out/) and the marked HTML blocks. The dialogue is illustrative. Keep every answer supported by the visible records.
