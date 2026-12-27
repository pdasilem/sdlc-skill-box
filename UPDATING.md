# Updating the pack

1. Update the GitHub forks from upstream: in each fork, fetch `upstream` and fast-forward `main` (`git fetch upstream && git checkout main && git merge --ff-only upstream/main && git push origin main`).
2. Rebase the Atlas branch: `git checkout atlas && git rebase main`, resolve conflicts so both the upstream change and the Atlas edit survive, then force-push `atlas` with lease.
3. Move the pins: `node scripts/pin.mjs`. With `SDLCSB_SRC_POCOCK` and `SDLCSB_SRC_OSMANI` set to local clones it pins their local `atlas` heads, otherwise it asks the forks. Push `atlas` of each fork before committing the new pins, CI fetches the pinned commits from the forks.
4. Rebuild: `node scripts/build.mjs`. `--out <dir>` builds into another folder and `--manifest <file>` reads another manifest (`pin.mjs` takes `--manifest` too); `SDLCSB_TMP` sets where source checkouts are unpacked, the system temp folder by default.
5. Read `build-report.md`: (a) upstream changes in the files the pack uses, (b) references to skills the pack does not ship, fix them with a rewrite, an overlay edit or a dropped entry, (c) assembled skills whose sources changed, reconcile each one in `src/overlay/skills/<name>/`, then rebuild.
6. Run `npm test`, `node scripts/build.mjs --check` and `node scripts/check-manifests.mjs`.
7. Bump `version` in `src/manifest.json` by semver: new skill or flow is minor, text fix is patch, rename or removal is major (minor before 1.0.0). Rebuild so the manifests carry it.
8. Add a section for the version to `CHANGELOG.md`.
9. Commit `src/`, `skills/`, `agents/`, the manifests, `docs/` and `CHANGELOG.md`, then tag `X.Y.Z`, with no `v` prefix. Pushing the tag is done by the repository owner; the release workflow publishes the GitHub release.
