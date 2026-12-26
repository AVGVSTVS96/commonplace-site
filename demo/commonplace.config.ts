import { imessage } from "./sources/imessage.ts";
import { prompts } from "./sources/prompts.ts";
import raindrop from "./sources/raindrop.ts";
import takeout from "./sources/takeout.ts";
import { defineConfig, sampleRedaction } from "./src/config.ts";

export default defineConfig({
  sources: [
    raindrop,
    takeout,
    { name: "imessage", rows: imessage().rows },
    { name: "prompts", rows: prompts().rows },
  ],
  redact: sampleRedaction,
});
