# Guide sync

Run when the `### Issue tracker` section of the agent file (`CLAUDE.md` or `AGENTS.md`) names Atlas; the vault is the one named there. Skip otherwise.

Pack version: `{{sdlcsb-version}}`.

1. Find the note `sdlcsb-guide` in the vault folder `Instructions` (`find_notes` / `list_notes`, `workspace` = the vault). Its first body line, after the frontmatter, is `sdlcsb <version>`.
2. The note is current when it exists and its version is equal to or newer than the pack version. Stop here.
3. Otherwise write it. Take the guide in the interface language: `docs/guide.ru.md` for Russian, else `docs/guide.md`, at `../../docs/` from this skill's directory. When that file is absent (an install without `docs/`), fetch `https://raw.githubusercontent.com/pdasilem/sdlc-skill-box/{{sdlcsb-version}}/docs/guide.md` (`guide.ru.md` for Russian) with the session's fetch tool.
4. Body of the note: first line `sdlcsb {{sdlcsb-version}}`, then the guide text. Create a missing note from the vault's `Note` template through `create_note` (folder `Instructions`, title `sdlcsb-guide`); update an existing one in place.
5. When the guide cannot be read or fetched, say so, leave the note as it is and carry on.
