// The tests here hold these facts of Deplo: compared with its source, where they can change.
import { readFile } from "node:fs/promises";

const SOURCE = "https://raw.githubusercontent.com/DeploCloud/deplo/canary/lib";

const read = async (path) => {
  const res = await fetch(`${SOURCE}/${path}`);
  if (!res.ok) throw new Error(`${path} of Deplo answered ${res.status}`);
  return res.text();
};
const json = async (path) => JSON.parse(await read(path));

const panel = JSON.parse(
  await readFile(new URL("../panel.json", import.meta.url), "utf8"),
);
const limits = await read("data/apps/resources.ts");
const limit = (name) =>
  Number(
    new RegExp(`${name} = ([\\d_]+);`).exec(limits)?.[1].replaceAll("_", ""),
  );
const { address } = await json("i18n/messages/en/errors/domains.json");

const now = {
  cpuMilliMax: limit("CPU_MILLI_MAX"),
  memMbMax: limit("MEM_MB_MAX"),
  unavailable: {},
  address: { internal: address.internal, unresolved: address.unresolved },
};
for (const locale of Object.keys(panel.unavailable))
  now.unavailable[locale] = (
    await json(`i18n/messages/${locale}/notify.json`)
  ).offlinePage.unavailable;

const [mine, theirs] = [panel, now].map((v) => JSON.stringify(v, null, 2));
if (mine !== theirs) {
  console.error(`panel.json is no longer what Deplo does:\n${theirs}`);
  process.exit(1);
}
console.log("panel.json is what Deplo does");
