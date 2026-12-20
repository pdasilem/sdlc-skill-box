const PREFIXES = /(?<![\w.-])(?:mattpocock-skills|agent-skills):(?=[a-z])/g;

const NAME = "[a-z0-9][a-z0-9-]*";

const REFERENCE = new RegExp(
  [
    "(?<link>\\]\\()(?<linkDir>(?:[^)\\s]*\\/)?)(?<linkName>" + NAME + ")(?<linkTail>\\/SKILL\\.md[^)\\s]*\\))",
    "(?<tickOpen>`)(?<tickSlash>\\/?)(?<tickName>" + NAME + ")(?=[\\s`])(?<tickRest>[^`\\n]*`)",
    "(?<![\\w/.:~\\\\-])(?<slash>\\/)(?<slashName>" + NAME + ")(?![\\w/-])(?!\\.\\w)",
    "(?<theHead>(?<![\\w/.:~\\\\-])(?:[Tt]he )?)(?<theName>" + NAME + ")(?<theTail> skill\\b)",
  ].join("|"),
  "g",
);

const URL_SCHEME = /^[a-z][a-z0-9+.-]*:\/\//i;

export function stripPluginPrefixes(text) {
  return text.replace(PREFIXES, "");
}

export function mapReferences(text, mapName) {
  return text.replace(REFERENCE, (...args) => {
    const g = args[args.length - 1];
    if (g.link !== undefined) {
      if (URL_SCHEME.test(g.linkDir)) return args[0];
      return g.link + g.linkDir + mapName(g.linkName, false) + g.linkTail;
    }
    if (g.tickOpen !== undefined) {
      return g.tickOpen + g.tickSlash + mapName(g.tickName, g.tickSlash === "/") + g.tickRest;
    }
    if (g.slash !== undefined) return g.slash + mapName(g.slashName, true);
    return g.theHead + mapName(g.theName, false) + g.theTail;
  });
}

export function applyRewrites(text, rewrites, commandRewrites = {}) {
  const lookup = (name, isSlash) => {
    if (isSlash && Object.hasOwn(commandRewrites, name)) return commandRewrites[name];
    return Object.hasOwn(rewrites, name) ? rewrites[name] : name;
  };
  return mapReferences(stripPluginPrefixes(text), lookup);
}

const VERSION_PLACEHOLDER = /\{\{sdlcsb-version\}\}/g;

export function fillVersion(text, version) {
  return text.replace(VERSION_PLACEHOLDER, version);
}

export function scanUnshipped(files, allNames, shipped) {
  const found = new Map();
  for (const file of files) {
    const lines = file.text.split("\n");
    lines.forEach((line, index) => {
      mapReferences(line, (name) => {
        if (allNames.has(name) && !shipped.has(name)) {
          const where = file.path + ":" + (index + 1);
          const list = found.get(name) ?? [];
          if (!list.includes(where)) list.push(where);
          found.set(name, list);
        }
        return name;
      });
    });
  }
  return found;
}
