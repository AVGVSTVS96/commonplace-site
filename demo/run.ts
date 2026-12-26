import {
  copyFileSync,
  cpSync,
  mkdirSync,
  mkdtempDisposableSync,
  readFileSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";

import { $ } from "bun";

import { fixture } from "./fixture.ts";

const here = import.meta.dir;
const repo = process.argv.at(2);

if (repo === undefined) {
  throw new Error("Pass a trusted public commonplace checkout, e.g. bun run demo ../commonplace");
}

using temp = mkdtempDisposableSync(`${tmpdir()}/commonplace-demo-`);
const code = `${temp.path}/repo`;
const data = `${temp.path}/data`;
const home = `${temp.path}/home`;

mkdirSync(home);

mkdirSync(code);

for (const file of ["src", "sources", "package.json"]) {
  cpSync(`${repo}/${file}`, `${code}/${file}`, { recursive: true });
}

for (const file of [
  "raindrop/2026-08-15/bookmarks.csv",
  "takeout/2026-08-15/My Activity/Search/MyActivity.json",
]) {
  cpSync(`${repo}/examples/raw/${file}`, `${data}/raw/${file}`);
}

copyFileSync(`${here}/commonplace.config.ts`, `${code}/commonplace.config.ts`);

const cli = async (...args: readonly string[]) => {
  const run = Bun.spawn([process.execPath, `${code}/src/cli.ts`, ...args], {
    cwd: code,
    env: { PATH: "/usr/bin:/bin", HOME: home, TZ: "UTC", COMMONPLACE_DATA: data },
    stdout: "pipe",
    stderr: "pipe",
  });

  const [out, err, exit] = await Promise.all([
    new Response(run.stdout).text(),
    new Response(run.stderr).text(),
    run.exited,
  ]);

  if (exit !== 0) {
    throw new Error(`commonplace ${args.join(" ")} exited ${exit}\n${err}${out}`);
  }

  return { out: out.trimEnd(), err };
};

interface Hit {
  readonly id: string;
  readonly what: string;
  readonly title: string | null;
  readonly text: string | null;
}

interface Ran {
  readonly command: string;
  readonly out: string;
  readonly hits: readonly Hit[];
}

const isHit = (value: unknown): value is Hit =>
  typeof value === "object" &&
  value !== null &&
  "id" in value &&
  typeof value.id === "string" &&
  "what" in value &&
  typeof value.what === "string" &&
  "title" in value &&
  (value.title === null || typeof value.title === "string") &&
  "text" in value &&
  (value.text === null || typeof value.text === "string");

const hitsOf = async (args: readonly string[]): Promise<readonly Hit[]> => {
  const { out } = await cli(...args, "--json");
  const hits: unknown = JSON.parse(out);

  if (!Array.isArray(hits) || hits.length === 0 || !hits.every(isHit)) {
    throw new Error(`commonplace ${args.join(" ")} --json expected at least one result:\n${out}`);
  }

  return hits;
};

const session = async (...commands: readonly (readonly string[])[]): Promise<readonly Ran[]> => {
  const done: Ran[] = [];

  for (const args of commands) {
    const shown = args.map((arg) => (/\s/u.test(arg) ? `"${arg}"` : arg)).join(" ");
    const { out } = await cli(...args);
    done.push({ command: `commonplace ${shown}`, out, hits: await hitsOf(args) });
  }

  return done;
};

await cli("build");

const hero = await session(["search", "cardamom"], ["timeline"]);

fixture(data, home);

await cli("build");

const why = await session(
  ["search", "birthday", "--source", "raindrop"],
  ["search", "waffles", "--source", "imessage"],
);

const ledger = await hitsOf(["timeline", "--limit", "12"]);

copyFileSync(`${here}/sources/chrome.ts`, `${code}/sources/chrome.ts`);

const config = readFileSync(`${code}/commonplace.config.ts`, "utf-8");

writeFileSync(
  `${code}/commonplace.config.ts`,
  `import chrome from "./sources/chrome.ts";\n${config.replace("sources: [", "sources: [chrome, ")}`,
);

const synced = await cli("sync");

const fetched = synced.err
  .trim()
  .split("\n")
  .map((line) => line.replace(/^\S+ /u, ""));

if (fetched.join(",") !== "fetch chrome") {
  throw new Error(`sync fetched more than chrome:\n${synced.err}`);
}

const added = await session(
  ["search", "waffles", "--source", "chrome", "--verb", "visited"],
  ["search", "waffles", "--source", "raindrop", "--verb", "saved"],
);

await $`chmod -R u+w ${data}/raw/chrome`;

const plain = (s: readonly Ran[]) =>
  s.map(({ command, out }) => `$ ${command}\n${out}`).join("\n\n");

mkdirSync(`${here}/out`, { recursive: true });

writeFileSync(`${here}/out/hero.txt`, `${plain(hero)}\n`);

writeFileSync(`${here}/out/why.txt`, `${plain(why)}\n`);

writeFileSync(`${here}/out/add-source.txt`, `${plain(added)}\n`);

const escape = (text: string) =>
  text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");

const snippet = (line: string) =>
  `<span class="d">${escape(line).replaceAll(/«(?<hit>.*?)»/gu, '<span class="hl">$<hit></span>')}</span>`;

const markup = ({ out, hits }: Ran) =>
  out.split("\n").map((line) => {
    const id = hits.find((hit) => line.includes(hit.id))?.id;

    if (id === undefined) {
      return snippet(line);
    }

    const start = line.indexOf(id);

    return `${escape(line.slice(0, start))}<span class="id">${escape(id)}</span>${escape(line.slice(start + id.length))}`;
  });

const heroLines = [
  ...hero.flatMap((ran, i) => [
    ...(i === 0 ? [] : ['<span class="line gap"></span>']),
    `<span class="line cmd"><b class="p">$</b> <span class="t">${escape(ran.command)}</span></span>`,
    ...markup(ran).map((line) => `<span class="line">${line}</span>`),
  ]),
  '<span class="line gap"></span>',
  '<span class="line cmd end"><b class="p">$</b> <span class="t"></span><span class="cur"></span></span>',
];

const agent = (says: readonly string[], ran: readonly string[]) =>
  [...says.map((line) => ["line say", line]), ...ran.map((line) => ["line", line])].map(
    ([kind, line], i) =>
      `<span class="${kind}"><i class="who">${i === 0 ? "agent" : ""}</i>${line}</span>`,
  );

const ran = (s: readonly Ran[]) =>
  s.flatMap((r) => [`<b class="p">$</b> ${escape(r.command)}`, ...markup(r)]);

const said = new Set(["sent", "received", "prompted"]);

const blocks = {
  hero: heroLines,
  ledger: ledger.map(
    (hit) =>
      `<li><b>${hit.what}</b><span>${escape(hit.title !== null && !said.has(hit.what) ? hit.title : `“${hit.text ?? ""}”`)}</span></li>`,
  ),
  why: agent([], ran(why)),
  "add-source": agent(
    [
      `I wrote <span class="id">sources/chrome.ts</span> and added it to <span class="id">commonplace.config.ts</span>.`,
      `I ran <span class="id">commonplace sync</span> and checked the recipe in both sources.`,
    ],
    ran(added),
  ),
};

const page = `${here}/../site/index.html`;
let html = readFileSync(page, "utf-8");

for (const [name, lines] of Object.entries(blocks)) {
  const block = new RegExp(`(<!-- demo:${name} -->\\n)[\\s\\S]*?(<!-- /demo:${name} -->)`, "u");

  if (!block.test(html)) {
    throw new Error(`site/index.html has no demo:${name} block`);
  }

  html = html.replace(
    block,
    (_, open: string, close: string) => `${open}${lines.join("\n")}\n${close}`,
  );
}

writeFileSync(page, html);

console.log("Updated demo/out/ and site/index.html from the sample archive.");
