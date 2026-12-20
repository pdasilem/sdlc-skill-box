const BLOCK = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/;

export function getField(text, key) {
  const match = BLOCK.exec(text);
  if (!match) return null;
  const line = new RegExp("^" + key + ":[ \\t]*(.*)$", "m").exec(match[1]);
  if (!line) return null;
  return line[1].trim().replace(/^(["'])(.*)\1$/, "$2");
}

export function setName(text, name) {
  const match = BLOCK.exec(text);
  if (!match) return "---\nname: " + name + "\n---\n" + text;
  const block = match[1];
  const nameLine = /^name:[^\n]*$/m;
  const nextBlock = nameLine.test(block)
    ? block.replace(nameLine, () => "name: " + name)
    : "name: " + name + "\n" + block;
  const head = match[0].replace(block, () => nextBlock);
  return head + text.slice(match[0].length);
}

export function isUserInvoked(text) {
  return getField(text, "disable-model-invocation") === "true";
}
