import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const SHA = /^[0-9a-f]{40}$/;

export function git(cwd, args) {
  return execFileSync("git", args, {
    cwd,
    encoding: "utf8",
    maxBuffer: 1 << 28,
    stdio: ["ignore", "pipe", "pipe"],
  });
}

function tryGit(cwd, args) {
  try {
    return git(cwd, args);
  } catch {
    return null;
  }
}

export function resolveRefInClone(clone, ref) {
  for (const candidate of [ref, "refs/heads/" + ref, "refs/remotes/origin/" + ref, "refs/tags/" + ref]) {
    const out = tryGit(clone, ["rev-parse", "--verify", "--quiet", candidate + "^{commit}"]);
    if (out && SHA.test(out.trim())) return out.trim();
  }
  throw new Error("ref " + ref + " not found in " + clone);
}

export function resolveRefRemote(repo, ref) {
  const out = git(process.cwd(), ["ls-remote", repo, ref, ref + "^{}"]);
  const rows = out.split("\n").filter(Boolean).map((line) => line.split(/\s+/));
  const peeled = rows.find(([, name]) => name.endsWith("^{}"));
  const head = rows.find(([, name]) => name === "refs/heads/" + ref);
  const pick = peeled ?? head ?? rows[0];
  if (!pick || !SHA.test(pick[0])) throw new Error("ref " + ref + " not found in " + repo);
  return pick[0];
}

export function resolveSourceSha(def, env) {
  const clone = env[def.env];
  return clone ? resolveRefInClone(path.resolve(clone), def.ref) : resolveRefRemote(def.repo, def.ref);
}

export function materializeSource(key, def, env, tmpBase, previousSha) {
  if (!SHA.test(def.sha ?? "")) {
    throw new Error("source " + key + " has no pinned sha, run node scripts/pin.mjs");
  }
  const clone = env[def.env];
  let gitDir;
  if (clone) {
    gitDir = path.resolve(clone);
    if (tryGit(gitDir, ["cat-file", "-e", def.sha + "^{commit}"]) === null) {
      throw new Error("commit " + def.sha + " of source " + key + " is missing in " + gitDir);
    }
  } else {
    gitDir = fs.mkdtempSync(path.join(tmpBase, key + "-git-"));
    git(gitDir, ["init", "-q"]);
    git(gitDir, ["fetch", "-q", "--depth", "1", def.repo, def.sha]);
    if (previousSha && previousSha !== def.sha) tryGit(gitDir, ["fetch", "-q", "--depth", "1", def.repo, previousSha]);
  }
  const work = fs.mkdtempSync(path.join(tmpBase, key + "-tree-"));
  const tarFile = path.join(work, "source.tar");
  const tree = path.join(work, "tree");
  fs.mkdirSync(tree);
  git(gitDir, ["archive", "--format=tar", "-o", tarFile, def.sha]);
  execFileSync("tar", ["-xf", tarFile, "-C", tree]);
  fs.rmSync(tarFile);
  const hasPrevious = Boolean(previousSha) && tryGit(gitDir, ["cat-file", "-e", previousSha + "^{commit}"]) !== null;
  return { key, sha: def.sha, gitDir, tree, previousSha: previousSha ?? null, hasPrevious };
}

export function diffStat(gitDir, fromSha, toSha, paths) {
  if (paths.length === 0) return "";
  return git(gitDir, ["diff", "--stat", "--no-color", fromSha, toSha, "--", ...paths]).trim();
}

export function makeTmpBase() {
  return fs.mkdtempSync(path.join(process.env.SDLCSB_TMP ?? os.tmpdir(), "sdlcsb-"));
}
