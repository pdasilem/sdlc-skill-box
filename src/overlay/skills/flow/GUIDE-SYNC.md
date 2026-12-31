# Guide sync

Run when the `### Issue tracker` section of the agent file (`CLAUDE.md` or `AGENTS.md`) names Atlas; the vault is the one named there. Skip otherwise.

Pack version: `{{sdlcsb-version}}`.

1. Find the note `sdlcsb-guide` in the vault folder `Instructions` (`find_notes` / `list_notes`, `workspace` = the vault). Its first body line, after the frontmatter, is `sdlcsb <version>`: read that line only (`read_note` with a `limit` of 200), never the whole note.
2. The note is current when it exists and its version is equal to or newer than the pack version. Stop here.
3. Otherwise write it. Take the guide in the interface language: `docs/guide.ru.md` for Russian, else `docs/guide.md`, at `../../docs/` from this skill's directory. When that file is absent (an install without `docs/`), download `https://raw.githubusercontent.com/pdasilem/sdlc-skill-box/{{sdlcsb-version}}/docs/guide.md` (`guide.ru.md` for Russian) into a temporary file with a shell command that fails on an HTTP error. Do not read the guide: it is written for people, and its text never passes through your context.
4. Create a missing note from the vault's `Note` template through `create_note` (folder `Instructions`, title `sdlcsb-guide`) with the body `sdlcsb 0.0.0` only, so that a copy that fails is repeated next time. Then copy the guide in with one shell command on the note's file (the vault path from `list_workspaces` plus the path of the note): keep the frontmatter as it is, and after it put the line `sdlcsb {{sdlcsb-version}}` and the content of the guide file. Check the result by its first body line and its size.
5. When the guide cannot be read or fetched, say so, leave the note as it is and carry on.
