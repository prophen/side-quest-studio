---
name: check-logbook-read-failure
description: Audit Side Quest Studio's logbook status and writing preservation when a successful save is followed by a failed storage read. Use when changing or verifying the logbook save, refresh, or error-announcement flow.
---

# Check the logbook after a failed read

Audit one concrete failure sequence in Side Quest Studio. Report observed behavior;
do not fix app code unless the user separately requests a fix. A successful
reproduction of a defect is a completed audit with a **FAIL** requirement verdict.

## Inputs and scope

Require a repository root, an exact Git commit to test, and an ignored local
output directory. Resolve a supplied Git ref to its full SHA before proceeding.
Read the repository's current `AGENTS.md` and `package.json`. The supported app
is Vite, vanilla JavaScript, and Playwright Chromium. Its logbook UI is in
`src/logbook-ui.js`, shared storage in `src/storage.js`, and markup in `index.html`.

The requirement is: after a successful write and failed immediate read, preserve
the writing and keep the read error visible and announced in the open editor
flow. Accurately distinguish a completed write from a failed refresh. A success
message alone is insufficient; an error only inside a closed dialog is invisible.

Use synthetic text, a new browser context per case, and local storage only. Do
not use real browser profiles, private writing, or remote production pages.
This audit grants no permission to push, publish, merge, change review dispositions,
or alter shared application or test files.

## Procedure

1. Record `git status --short` and `git rev-parse HEAD` in the supplied repository.
   Confirm the target commit exists with `git cat-file -e COMMIT^{commit}`. Create
   a new run subdirectory under the supplied ignored output directory; check it
   with `git check-ignore`. Do not overwrite a prior run. Save the resolved SHA.
2. Extract `git archive COMMIT` into that run's `app` directory. This isolates
   the tested version from uncommitted changes without switching branches. Run
   `npm ci` from the archive to install its committed lockfile, including its
   self-hosted fonts. Do not copy or symlink the working checkout's `node_modules`:
   matching lockfile text does not verify what is actually installed. Record the
   Node/npm versions, archived lockfile hash, install command, and exit code.
   Follow current installation permissions. If the archived lockfile is missing,
   installation fails, or permission is unavailable, stop with **INCOMPLETE**;
   ask for the missing environment/setup without substituting dependencies or
   producing a requirement verdict. Preserve the archived manifest and lockfile.
3. Inspect the archived save/read flow and existing tests. Identify the logbook
   storage key, controls, editor error/state, library error, and live regions;
   verify selectors rather than assuming they still exist. Identify where the
   write finishes and the follow-up read begins. Map error elements to their
   containing dialogs and check the live-region attributes in the markup.
4. In the archive only, create a temporary Playwright check and config. Use
   Chromium, reduced motion, one worker, an available localhost port, and
   `reuseExistingServer: false`. Let Playwright start and stop its own Vite
   server. Record the exact command and working directory (repository-relative
   or a placeholder in shareable evidence). Run from the archive, not the main
   checkout. Attach page-error and failed-resource listeners; unexpected app or
   resource failures make the result incomplete until understood.
5. Run a healthy-save control in a fresh context: open the log editor, enter
   synthetic text, save, and wait for the handler to finish (Save enabled again).
   Verify the entry is stored, editor text is preserved, the library remains
   closed, and the editor reports a normal successful save.
6. Run the failure case in a separate fresh context. After opening and filling
   the editor, instrument storage without changing app source. Preserve the
   original `getItem` and `setItem`. For the logbook key on `localStorage` only,
   allow the save's reads and actual write to finish. Immediately after that
   write, read back and capture the stored entry with the original getter, then
   arm a failure on the follow-up logbook read. Other keys and session storage
   must keep working. Record event order and read/write/failure counts. Do not
   throw before the write or merely corrupt data before saving: those exercise
   different requirements. Stop as inconclusive if no write or no post-write
   read failure was observed.
7. Wait for save completion. Collect editor text, captured persisted text, open
   dialog state, Save state, visible editor error/state, hidden library error,
   and final text/attributes of the relevant live regions. Check actual
   visibility, not just `textContent`. Verify both copies of the synthetic text
   match exactly. Evaluate separately whether the open editor exposes the read
   failure and whether the final announcement retains it. Acknowledging the
   completed write alongside the error is allowed. Do not require one exact
   English string. Inspect DOM live-region state; do not claim actual screen
   reader speech unless separately tested with assistive technology.
8. Save the probe source/config, command, exit code, raw observations, and a
   concise report under the run directory. Report control outcome, injection
   validity, writing preservation, visible-error outcome, and announcement
   outcome separately. If a harness asserts the known defective behavior, label
   that as diagnostic success, not requirement success. Give the requirement
   verdict **PASS**, **FAIL**, or **INCOMPLETE**, with concrete evidence.
9. Confirm the original working-tree status is unchanged and the owned Vite
   server stopped. Keep all runtime paths/handles in ignored local evidence;
   use `PROJECT_ROOT` and repository-relative paths in shareable output.

## Stop and evidence boundaries

Stop and request the missing input if the target version, storage contract,
selectors, required dependencies, or expected behavior cannot be established.
If Chromium is unavailable, report the setup command from the project's
instructions and follow the current installation permissions. If a port is busy,
select another available port; never reuse or kill an unrelated server.

An unexpected exception, failed healthy control, missing injected read, or missing
observation produces **INCOMPLETE**, never a clean pass. A confirmed requirement
violation produces **FAIL** and does not require changing code to finish this audit.

For fixes, retain this failure scenario as a regression that asserts the required
behavior, run the repository's required checks, and use its Qodo review gate.
A Qodo result is separate evidence from this executed check. Report reviewed
scope/version and any review blocker; do not start a remote PR review merely to
run this audit, or imply that this audit clears unrelated findings.
