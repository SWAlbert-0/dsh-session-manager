# DSH Session Manager

[中文](README.md) · [MIT](LICENSE) · DeepSeek Harness desktop plugin

Find past conversations, compare disk and token usage, and restore sessions from local trash.

![Session list with sample data in a narrow dark window](docs/english.png)

## Install

1. Download and extract the repository ZIP. Locate the folder containing both `package.json` and `cordis.patch.yml`.
2. Ask DSH to use `plugin_manager` → `install_bundle` with that folder’s absolute path and the `desktop` profile. Review the result and any warnings. Refresh the client if needed.
3. Open **Sessions** in the sidebar. Back up important data and try exporting, moving and restoring a disposable session first.

Version 0.3.0 declares DSH 0.2.2-rc.5 through 0.3.0. Isolated Windows tests on 0.3.0-rc.4 verified search, export, trash, restore and empty-folder cleanup with plain and Zstandard-compressed JSONL. The stable build still needs on-device verification.

- Usage shows seven local calendar days and the top five projects and models across indexed sessions. The first scan rebuilds usage details.
- Review cleanup filters for sessions inactive for 30 days or larger than 10 MiB. It skips pinned, running, stale and unsupported entries. Nothing is deleted automatically. Select all includes off-screen matches.
- ZIP export groups Markdown files by project, up to 64 MiB uncompressed. Treat exported conversations as sensitive.
- Non-file sessions such as SQLite support inspection, archiving and export. File trash is disabled for them.

## Working with sessions

- Search titles, paths and indexed conversation text. Filter by project, age or size and sort by activity, bytes or tokens.
- Open a session, pin it, archive it or export selected conversations as Markdown or JSON. Exports can contain private text.
- Move inactive sessions to trash and restore them later. Running turns, including approval waits, block moves. File locks can also prevent a move. Permanent deletion requires typing `DELETE`.
- Empty-folder cleanup previews candidates across **all projects** regardless of filters. Confirmation triggers fresh index, mount and content checks. Only empty, unreferenced session folders are eligible. Cleanup skips links, uses non-recursive removal, records outcomes and bypasses trash.

## Local data

By default sessions live under `~/.dsh/sessions` and trash under `~/.dsh/session-trash`. The ledger and audit log live under `%APPDATA%/dsh-session-manager` on Windows. The ledger retains titles, paths and statistics after deletion. Disabling the plugin does not restore sessions. Do not attach raw logs, exports or ledger files to public issues.

Token totals depend on reported usage. Indexed bytes and on-disk bytes can differ. The latter includes unindexed data and excludes trash.

## Development

Run `node --test` and `node scripts/check-release.mjs` with Node 24. Tests use isolated fixtures. For the optional browser suite, supply React 18, React DOM 18 and playwright-core via `NODE_PATH`, set `CHROME_PATH` to Chrome and run `node scripts/check-ui.cjs`.
