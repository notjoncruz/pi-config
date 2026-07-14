import { execFileSync } from "node:child_process";
import { mkdir, rm, symlink } from "node:fs/promises";
import { join } from "node:path";
import process from "node:process";

const globalRoot = execFileSync("npm", ["root", "--global"], { encoding: "utf8" }).trim();
const codingAgent = join(globalRoot, "@earendil-works", "pi-coding-agent");
const bundledPeers = join(codingAgent, "node_modules", "@earendil-works");
const targetRoot = join(import.meta.dirname, "..", "node_modules", "@earendil-works");
const peers = new Map([
  ["pi-coding-agent", codingAgent],
  ["pi-tui", join(bundledPeers, "pi-tui")],
]);

await mkdir(targetRoot, { recursive: true });

for (const [name, source] of peers) {
  const target = join(targetRoot, name);
  await rm(target, { force: true, recursive: true });
  await symlink(source, target, process.platform === "win32" ? "junction" : "dir");
}
