# Floor guard: reference implementation

Every numbered dimension in `CONSTRAINTS.md` maps to a de facto tool (Step 4). The **floor** does not: it is a diff-scoped check for the five moves in Step 6, and without a shipped reference every agent invents its own, so two runs (or a Python repo and a Go one) produce two different guards. That is the exact non-determinism this skill exists to remove.

This is the reference. Adapt the patterns to your stack; keep the contract identical.

## Contract

- **Input:** the diff between the merge base and the working tree (added *and* removed lines, plus untracked files). A guard that reads only `git diff` misses new files and staged-but-uncommitted work.
- **Detects the five Step 6 moves:** a weakened threshold in `CONSTRAINTS.md`, a test made easier (`.skip`, a deleted test file, an assertion removed from a test that stayed), a silenced checker (a new suppression comment), unfinished work (a stub or empty `catch`), a new Exceptions row.
- **Exit codes:** `0` clean, `1` at least one floor violation (block the change), `2` the guard could not run (no merge base, not a git repo, or `--vault` given but its git, a single tracked `CONSTRAINTS` note, or a vault commit as old as the merge base is missing). Never let a `2` read as a `0`.
- **Reports the rule and the location, never the matched secret value.** Redaction is not optional (Step 4).
- **Tightening is silent, loosening is loud:** only surfaces moves that lower the bar.

## Reference (Node, ~stack-agnostic patterns)

```js
#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

const base = (() => {
  const i = process.argv.indexOf('--base');
  return i > -1 ? process.argv[i + 1] : 'origin/main';
})();

const vaultArg = (() => {
  const i = process.argv.indexOf('--vault');
  return i > -1 ? (process.argv[i + 1] ?? '') : null;
})();
const vaultDir = vaultArg ? path.resolve(vaultArg) : null;
const git = (args, { diffExit = false } = {}) => {
  try { return execFileSync('git', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }); }
  catch (e) { return diffExit && e.status === 1 && typeof e.stdout === 'string' ? e.stdout : null; }
};
const bail = (msg) => { console.error('floor-guard: ' + msg); process.exit(2); };

const top = git(['rev-parse', '--show-toplevel'])?.trim();
if (!top) bail('not inside a git work tree');
process.chdir(top);

const mergeBase = git(['merge-base', base, 'HEAD'])?.trim();
if (!mergeBase) bail('no merge base against ' + base);

let vaultNote = null, vaultDiff = '';
if (vaultArg !== null) {
  if (!vaultDir) bail('--vault needs a directory');
  const vaultGit = path.join(vaultDir, '.atlas', 'git');
  if (!existsSync(vaultGit)) bail('no vault git at ' + vaultGit);
  const vg = ['-c', 'core.quotepath=false', '--git-dir', vaultGit, '--work-tree', vaultDir];
  const notes = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    if (e.name.startsWith('.') || e.name === 'Templates') return [];
    const p = path.join(dir, e.name);
    if (e.isDirectory()) return notes(p);
    return e.name.endsWith('.md') ? [p] : [];
  });
  const titleOf = (p) => {
    const fm = /^---\r?\n([\s\S]*?)\r?\n---/.exec(readFileSync(p, 'utf8'));
    const t = fm && /^title:[ \t]*(.*?)[ \t]*$/m.exec(fm[1]);
    return t ? t[1].replace(/^(["'])(.*)\1$/, '$2') : null;
  };
  let found;
  try { found = notes(vaultDir).filter((p) => titleOf(p) === 'CONSTRAINTS'); }
  catch { bail('could not read vault ' + vaultDir); }
  if (found.length !== 1) bail(found.length ? 'more than one CONSTRAINTS note in ' + vaultDir : 'no CONSTRAINTS note in ' + vaultDir);
  vaultNote = path.relative(vaultDir, found[0]).split(path.sep).join('/');
  if (git([...vg, 'ls-files', '--error-unmatch', '--', vaultNote]) === null) bail('CONSTRAINTS note is not tracked in the vault git');
  const mergeTime = git(['log', '-1', '--format=%ct', mergeBase])?.trim();
  if (!mergeTime) bail('could not read the time of ' + mergeBase);
  const vaultBefore = git([...vg, 'rev-list', '-1', '--before=' + mergeTime, 'HEAD'])?.trim();
  if (vaultBefore === undefined) bail('could not read the vault history');
  if (!vaultBefore) bail('no vault commit as old as the merge base ' + mergeBase);
  const vaultBase = vaultBefore;
  vaultDiff = git([...vg, 'diff', '--unified=0', vaultBase, '--', vaultNote]);
  if (vaultDiff === null) bail('could not diff the vault note against ' + vaultBase);
}
const tracked = git(['diff', '--unified=0', mergeBase, '--']);
if (tracked === null) bail('could not diff against ' + mergeBase);
const untrackedFiles = git(['ls-files', '--others', '--exclude-standard']);
if (untrackedFiles === null) bail('could not list untracked files');
const untracked = untrackedFiles.split('\n').filter(Boolean).map((f) => {
  const d = git(['diff', '--no-index', '--unified=0', '/dev/null', f], { diffExit: true });
  if (d === null) bail('could not diff untracked file ' + f);
  return d;
}).join('\n');
const diff = tracked + '\n' + untracked + (vaultDiff ? '\n' + vaultDiff : '');

const added = [], removed = [], deleted = [];
const pathOf = (s) => s.replace(/^[ab]\//, '').replace(/\t$/, '');
let file = '', oldFile = '', inHeader = false, oldLine = 0, newLine = 0;
for (const line of diff.split('\n')) {
  if (line.startsWith('diff ')) inHeader = true;
  else if (line.startsWith('@@')) {
    inHeader = false;
    const m = /^@@ -(\d+)(?:,\d+)? \+(\d+)/.exec(line);
    if (m) { oldLine = Number(m[1]); newLine = Number(m[2]); }
  }
  else if (inHeader) {
    if (line.startsWith('--- ')) oldFile = pathOf(line.slice(4));
    else if (line.startsWith('+++ ')) {
      const newFile = pathOf(line.slice(4));
      file = newFile === '/dev/null' ? oldFile : newFile;
      if (newFile === '/dev/null') deleted.push(file);
    }
  }
  else if (line.startsWith('+')) added.push({ file, line: newLine++, text: line.slice(1) });
  else if (line.startsWith('-')) removed.push({ file, oldPath: oldFile, line: oldLine++, text: line.slice(1) });
  else if (line.startsWith(' ')) { oldLine++; newLine++; }
}

const findings = [];
const flag = (rule, where) => findings.push({ rule, where });
const at = (l) => `${l.file}:${l.line}`;
const atBase = (l) => `${l.oldPath}:${l.line} (removed)`;
const isTest = (f) => /\.(test|spec)\.|_test\.|test_/.test(f);
const isConstraints = (f) => /CONSTRAINTS\.md$/.test(f) || f === vaultNote;
const globToRegExp = (glob) => new RegExp('^' + glob.split('**/')
  .map((dirs) => dirs.split('**')
    .map((part) => part.split('*').map((s) => s.replace(/[.+?^${}()|[\]\\]/g, '\\$&')).join('[^/]*'))
    .join('.*'))
  .join('(?:.*/)?') + '$');
const ignoreEntries = (lines) => lines.filter((l) => l.file === '.constraintsignore').map((l) => l.text.trim()).filter(Boolean);
const addedEntries = ignoreEntries(added), removedEntries = ignoreEntries(removed);
const countOf = (list, entry) => list.filter((x) => x === entry).length;
const exempt = addedEntries
  .filter((e) => countOf(addedEntries, e) > countOf(removedEntries, e))
  .map(globToRegExp);
const isExempt = (f) => exempt.some((re) => re.test(f));

const SUPPRESSIONS = /@ts-ignore|@ts-nocheck|eslint-disable|biome-ignore|# *noqa|# *type: *ignore|istanbul ignore|nosemgrep|gitleaks:allow|Stryker disable/;
const STUBS = /throw new (Error|NotImplemented).*[Nn]ot implemented|catch\s*\(\w*\)\s*\{\s*\}|catch\s*\{\s*\}|\bTODO\b|\bpass\s*# *stub/;
const SKIPS = /\.(skip|todo)\b|\bxit\(|\bxdescribe\(|@pytest\.mark\.skip|t\.Skip\(/;

for (const l of added) {
  const { file, text } = l;
  if (SUPPRESSIONS.test(text)) flag('silenced-checker', at(l));
  if (STUBS.test(text)) flag('unfinished-work', at(l));
  if (SKIPS.test(text)) flag('test-made-easier', at(l));
  if (isConstraints(file) && /^\| *(W|E)\d+ *\|/.test(text)) flag('new-exception', at(l));
}

for (const f of deleted) if (isTest(f) && !isExempt(f)) flag('test-deleted', `${f} (file deleted)`);
for (const l of removed) {
  if (isTest(l.file) && !isExempt(l.file) && !deleted.includes(l.file) && /\b(expect|assert|should)\b/.test(l.text)) {
    flag('assertion-removed', atBase(l));
  }
}

const ruleKey = (t) => {
  const s = t.trim();
  if (s.startsWith('|')) return s.split('|').map((c) => c.trim()).filter(Boolean)[0] ?? '';
  if (/^[-*] /.test(s)) return s.slice(2).split(':')[0].trim();
  return null;
};
const isException = (t) => /^\| *(W|E)\d+ *\|/.test(t.trim());
const MIN_BEFORE = /(>=|>|≥|at least|minimum|\bmin\b|no less than|not fall|not drop)\s*$/;
const MAX_BEFORE = /(<=|<|≤|at most|maximum|\bmax\b|no more than|under|below|not grow|not exceed)\s*$/;
const MIN_AFTER = /^\s*\S*\s*(?:\|\s*)?(or more|or higher|must not fall|must not drop)/;
const MAX_AFTER = /^\s*\S*\s*(?:\|\s*)?(or less|or lower|must not grow|must not exceed)/;
const thresholds = (t) => {
  const out = [], re = /\d+(?:\.\d+)?/g;
  let m;
  while ((m = re.exec(t))) {
    const before = t.slice(Math.max(0, m.index - 24), m.index).toLowerCase();
    const after = t.slice(m.index + m[0].length, m.index + m[0].length + 40).toLowerCase();
    const dir = MIN_BEFORE.test(before) || MIN_AFTER.test(after) ? 'min'
      : MAX_BEFORE.test(before) || MAX_AFTER.test(after) ? 'max' : null;
    out.push({ n: Number(m[0]), dir });
  }
  return out;
};
const removedRules = removed.filter((l) => isConstraints(l.file) && ruleKey(l.text) !== null);
const addedRules = added.filter((l) => isConstraints(l.file) && ruleKey(l.text) !== null);
for (const r of removedRules) {
  const a = addedRules.find((x) => ruleKey(x.text) === ruleKey(r.text));
  if (!a) {
    if (!isException(r.text)) flag('rule-removed', atBase(r));
    continue;
  }
  const before = thresholds(r.text), after = thresholds(a.text);
  let verdict = null;
  for (const dir of ['min', 'max', null]) {
    const was = before.filter((x) => x.dir === dir), now = after.filter((x) => x.dir === dir);
    was.forEach((b, i) => {
      const n = now[i];
      if (verdict) return;
      if (!n) verdict = 'threshold-removed';
      else if (n.n === b.n) return;
      else if (dir === 'min' ? n.n < b.n : dir === 'max' ? n.n > b.n : true) {
        verdict = dir ? 'threshold-loosened' : 'threshold-changed';
      }
    });
  }
  if (verdict) flag(verdict, `${atBase(r)} -> ${at(a)}`);
}

if (findings.length === 0) { console.log('floor-guard: clean'); process.exit(0); }
console.error('floor-guard: ' + findings.length + ' floor violation(s):');
for (const f of findings) console.error(`  [${f.rule}] ${f.where}`);
if (findings.some((f) => f.rule === 'rule-removed')) {
  console.error('\nA rule-removed finding can also mean the rule\'s label changed: rename a rule in one commit and change its thresholds in another.');
}
if (findings.some((f) => f.rule === 'threshold-removed')) {
  console.error('\nA threshold-removed finding can also mean a number gained or lost its direction words (">= 80%" becoming "80%", or the reverse): compare the two lines before assuming a threshold was deleted.');
}
console.error('\nEach is a move that lowers the bar. Fix the code, or route it through a tracked exception.');
process.exit(1);
```

## Adapting it

- **Patterns are the only stack-specific part.** Add your language's suppression and stub forms to the three regexes; the diff plumbing, the CONSTRAINTS.md checks, and the exit codes stay as-is.
- **Atlas mode.** When the project's `CLAUDE.md` or `AGENTS.md` `## Agent skills` block names the Atlas tracker, `CONSTRAINTS.md` does not exist: the constraints are the note titled `CONSTRAINTS` in the project's vault. Pass `--vault <dir>` with the vault's absolute path and the guard finds that note, takes the vault commit that was HEAD when the code merge base was made (`git --git-dir=<dir>/.atlas/git rev-list -1 --before=<merge-base time> HEAD`), diffs the note against the work tree with `--git-dir=<dir>/.atlas/git --work-tree=<dir>`, and applies the same rules as to `CONSTRAINTS.md`. Atlas commits after every change, so the history is already there. Without `--vault` the guard behaves exactly as above; with it, a missing or duplicated note, a missing `.atlas/git`, a note the vault git does not track, or a vault with no commit as old as the merge base exits `2`. A vault commit made in the same second as the merge base counts as already there.
- **`.constraintsignore`** (one glob per line, at the top of the repository) names the test files in which the user approved deleting tests. Only a line that the change adds to it against the merge base counts: the guard reports neither the deletion of a matching test file nor an assertion removed from it. A line already at the merge base exempts nothing, so a later approved deletion in the same file adds its line again. To extend this to another check, check each added line's file against the same entries before flagging.
- **This is a starting point, not a finished tool.** It is deliberately regex-shallow: it catches the cheap-road-to-green moves agents actually make, not a determined human hiding a change. That is the right trade for a check that runs on every diff. Once you outgrow it, move to a real runner (Escalation Path level 3).
