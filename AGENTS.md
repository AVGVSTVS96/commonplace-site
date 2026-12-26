# commonplace-site

The site, brand and launch video for [commonplace](https://github.com/AVGVSTVS96/commonplace), a personal data archive template. Live at https://commonplace-eight-sable.vercel.app.

## Commands

```sh
bun run check                # lint, format and types must pass
bun run fix                  # autofix lint and format
bun run demo ../commonplace  # run a trusted public checkout on synthetic data
bun --filter site dev        # the site
bun --filter site shots      # screenshots, og.png and apple-touch-icon.png
```

## Map

| Folder   | Job                                                                              |
| -------- | -------------------------------------------------------------------------------- |
| `site/`  | the page (Vite); Vercel builds it from `site/` on every push to main             |
| `demo/`  | writes `demo/out/` and the terminals in `site/index.html` from real CLI output    |
| `copy/`  | messaging, site copy and launch post: the source of truth for words              |
| `brand/` | logo, fonts and shots; `bun --filter commonplace-brand logo` regenerates the logo |
| `video/` | the launch video, rendered with headless Chrome                                  |

The demo runs the specified working copy and two public sample exports in a temporary directory. Use a clean checkout of the matching release for publication. Running it checks `demo/commonplace.config.ts` and `demo/sources/chrome.ts`.

## Rules

| Rule                                                       | Enforced by                     |
| ---------------------------------------------------------- | ------------------------------- |
| No comments, no `any`, no unchecked assertions             | oxlint (`oxlint.config.ts`)     |
| Terminal output on the page is real CLI output             | `bun run demo <checkout>`        |
| Site copy follows `copy/MESSAGING.md`                      | update MESSAGING.md first       |

- opentype.js stays on 1.x: 2.x draws these fonts wrong.
- Every name, number and account in `demo/fixture.ts` is made up; keep it that way.
