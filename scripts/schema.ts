/* Writes the search-engine facts (JSON-LD) into the two main pages from src/lib, so they never disagree with
   the AI's answers. Usage: npx tsx scripts/schema.ts */
import { readFileSync, writeFileSync } from "node:fs";
import { faqSchema, personSchema, profilePageSchema, studioSchema, websiteSchema } from "../src/lib/schema";
import { FAQ, SERVICES } from "../src/lib/studio";

function write(file: string, facts: object[]) {
  const path = `public/night/${file}`;
  const page = readFileSync(path, "utf8").replace(/ *<script type="application\/ld\+json">[\s\S]*?<\/script>\r?\n/, "");
  const block = `    <script type="application/ld+json">\n${JSON.stringify(facts).replaceAll("<", "\\u003c")}\n    </script>\n`;
  writeFileSync(path, page.replace("  </head>", () => `${block}  </head>`));
}
write("index.html", [personSchema(), websiteSchema(), profilePageSchema()]);
write("atelier.html", [studioSchema(SERVICES), faqSchema(FAQ)]);
