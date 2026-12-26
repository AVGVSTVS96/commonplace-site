import { Database } from "bun:sqlite";
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";

const write = (file: string, text: string) => {
  mkdirSync(path.dirname(file), { recursive: true });
  writeFileSync(file, text);
};

const jsonl = (items: readonly unknown[]) =>
  items.map((item) => `${JSON.stringify(item)}\n`).join("");

const messages = (dir: string) => {
  const handle = "+15550101";
  const chat = `iMessage;-;${handle}`;

  const texts = [
    ["2026-08-11T11:45:00.000Z", true, "birthday breakfast at my place on saturday?"],
    ["2026-08-11T12:00:00.000Z", false, "yes! i'll bring coffee for five"],
    ["2026-08-15T12:20:00.000Z", true, "dad, how were the waffles with double the zest?"],
    [
      "2026-08-15T12:21:00.000Z",
      false,
      "best waffles yet. blueberries instead of syrup next time?",
    ],
  ] as const;

  write(
    `${dir}/chats.jsonl`,
    jsonl([
      {
        guid: chat,
        name: null,
        handles: [handle],
        service: "iMessage",
        group: false,
        inferred: false,
      },
    ]),
  );
  write(
    `${dir}/messages.jsonl`,
    jsonl(
      texts.map(([ts, sent, text], i) => ({
        guid: `6B2E1F0A-3C4D-4E5F-8A9B-0C1D2E3F4A5${i}`,
        chat,
        handle: sent ? null : handle,
        from_me: sent,
        ts,
        text,
        service: "iMessage",
        attachments: false,
        associated: null,
        inferred: false,
      })),
    ),
  );
};

const prompts = (dir: string) => {
  const items = [
    ["2026-08-12T10:02:00.000Z", "scale this batter from four servings to five"],
    ["2026-08-14T09:00:00.000Z", "make a shopping list for saturday, i already have cardamom"],
    ["2026-08-16T09:12:00.000Z", "how do i freeze the extra waffles so they stay crisp?"],
  ] as const;

  write(
    `${dir}/prompts.jsonl`,
    jsonl(
      items.map(([ts, text]) => ({
        agent: "claude",
        session: "a1d4e7b2-6c9f-4e3a-8b1d-2f5c8e0a9b74",
        ts,
        cwd: "/Users/me/recipes",
        project: "recipes",
        model: null,
        text,
        channel: null,
      })),
    ),
  );
};

const takeout = (dir: string) => {
  write(
    `${dir}/My Activity/Search/MyActivity.json`,
    JSON.stringify([
      {
        title: "Searched for how to keep waffles crisp",
        titleUrl: "https://www.google.com/search?q=how+to+keep+waffles+crisp",
        time: "2026-08-13T09:15:00.000Z",
      },
      {
        title: "Searched for blueberry farms near me",
        titleUrl: "https://www.google.com/search?q=blueberry+farms+near+me",
        time: "2026-08-15T14:00:00.000Z",
      },
    ]),
  );
  write(
    `${dir}/My Activity/YouTube/MyActivity.json`,
    JSON.stringify([
      {
        title: "Watched How to grind whole cardamom pods",
        titleUrl: "https://www.youtube.com/watch?v=Qm3kT8yLp2A",
        time: "2026-08-13T19:00:00.000Z",
      },
    ]),
  );
};

const chromeTime = (iso: string) => (Date.parse(iso) + 11_644_473_600_000) * 1000;

const chromeHistory = (home: string) => {
  const profile =
    process.platform === "darwin"
      ? "Library/Application Support/Google/Chrome"
      : ".config/google-chrome";

  const file = `${home}/${profile}/Default/History`;
  mkdirSync(path.dirname(file), { recursive: true });
  const db = new Database(file, { create: true });

  const pages = [
    [
      "https://tidesandcurrents.noaa.gov/tide_predictions.html",
      "Tide Predictions - NOAA Tides & Currents",
      "2026-08-14T11:10:00.000Z",
    ],
    ["https://example.org/waffles", "Cardamom waffles", "2026-08-15T08:00:00.000Z"],
    [
      "https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-color-scheme",
      "prefers-color-scheme - CSS | MDN",
      "2026-08-16T09:20:00.000Z",
    ],
  ] as const;

  db.run(`
    CREATE TABLE urls(id INTEGER PRIMARY KEY AUTOINCREMENT,url LONGVARCHAR,title LONGVARCHAR,visit_count INTEGER DEFAULT 0 NOT NULL,typed_count INTEGER DEFAULT 0 NOT NULL,last_visit_time INTEGER NOT NULL,hidden INTEGER DEFAULT 0 NOT NULL);
    CREATE TABLE visits(id INTEGER PRIMARY KEY AUTOINCREMENT,url INTEGER NOT NULL,visit_time INTEGER NOT NULL,from_visit INTEGER,transition INTEGER DEFAULT 0 NOT NULL,visit_duration INTEGER DEFAULT 0 NOT NULL);
  `);

  for (const [i, [url, title, time]] of pages.entries()) {
    db.run(
      "INSERT INTO urls (id, url, title, visit_count, last_visit_time) VALUES (?, ?, ?, 1, ?)",
      [i + 1, url, title, chromeTime(time)],
    );
    db.run("INSERT INTO visits (id, url, visit_time) VALUES (?, ?, ?)", [
      4180 + i,
      i + 1,
      chromeTime(time),
    ]);
  }

  db.close();
};

export const fixture = (data: string, home: string) => {
  const raw = `${data}/raw`;
  messages(`${raw}/imessage/2026-08-16`);
  prompts(`${raw}/prompts/2026-08-16`);
  takeout(`${raw}/takeout/2026-08-16`);
  chromeHistory(home);
};
