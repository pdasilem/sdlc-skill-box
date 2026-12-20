const POLICY_KEY = /^policy:[ \t]*$/;
const ANY_POLICY_KEY = /^policy:/;
const FLAG = /^([ \t]+)allow_implicit_invocation:.*$/;

export function ensureOpenaiYaml(existing) {
  const block = ["policy:", "  allow_implicit_invocation: false"];
  if (existing === null || existing.trim() === "") return block.join("\n") + "\n";
  const lines = existing.replace(/\n+$/, "").split("\n");
  const policyAt = lines.findIndex((line) => ANY_POLICY_KEY.test(line));
  if (policyAt === -1) return [...lines, ...block].join("\n") + "\n";
  if (!POLICY_KEY.test(lines[policyAt])) {
    throw new Error("openai.yaml has an inline policy value that cannot be edited safely");
  }
  let end = policyAt + 1;
  while (end < lines.length && (lines[end].trim() === "" || /^[ \t]/.test(lines[end]))) end += 1;
  for (let i = policyAt + 1; i < end; i += 1) {
    const flag = FLAG.exec(lines[i]);
    if (flag) {
      const next = [...lines];
      next[i] = flag[1] + "allow_implicit_invocation: false";
      return next.join("\n") + "\n";
    }
  }
  const next = [...lines];
  next.splice(policyAt + 1, 0, block[1]);
  return next.join("\n") + "\n";
}
