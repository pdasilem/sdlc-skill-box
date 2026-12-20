const REPOSITORY = "https://github.com/pdasilem/sdlc-skill-box";
const AUTHOR = { name: "pdasilem", url: "https://github.com/pdasilem" };
const DESCRIPTION = "Spec-driven SDLC skill box: one skill per job, flows for code and desk work, and language reviewer agents.";
const KEYWORDS = ["sdlc", "skills", "workflow", "tdd", "code-review", "spec-driven"];

export const GENERATED_FILES = [
  ".claude-plugin/plugin.json",
  ".claude-plugin/marketplace.json",
  ".codex-plugin/plugin.json",
  ".agents/plugins/marketplace.json",
  "gemini-extension.json",
];

export function generateManifests(version) {
  const base = {
    name: "sdlcsb",
    version,
    description: DESCRIPTION,
    author: AUTHOR,
    homepage: REPOSITORY,
    repository: REPOSITORY,
    license: "MIT",
    keywords: KEYWORDS,
  };
  const files = {};
  files[".claude-plugin/plugin.json"] = base;
  files[".claude-plugin/marketplace.json"] = {
    name: "sdlc-skill-box",
    description: DESCRIPTION,
    owner: { name: AUTHOR.name },
    plugins: [{ name: "sdlcsb", source: "./", description: DESCRIPTION, version }],
  };
  files[".codex-plugin/plugin.json"] = {
    ...base,
    skills: "./skills/",
    interface: {
      displayName: "SDLC Skill Box",
      shortDescription: "Spec-driven SDLC skills",
      longDescription: DESCRIPTION,
      developerName: AUTHOR.name,
      category: "Developer Tools",
      capabilities: [],
    },
  };
  files[".agents/plugins/marketplace.json"] = {
    name: "sdlc-skill-box",
    interface: { displayName: "SDLC Skill Box" },
    plugins: [
      {
        name: "sdlcsb",
        source: { source: "local", path: "./" },
        policy: { installation: "AVAILABLE", authentication: "ON_INSTALL" },
        category: "Developer Tools",
      },
    ],
  };
  files["gemini-extension.json"] = { name: "sdlcsb", version, description: DESCRIPTION };
  return Object.fromEntries(
    Object.entries(files).map(([file, json]) => [file, JSON.stringify(json, null, 2) + "\n"]),
  );
}
