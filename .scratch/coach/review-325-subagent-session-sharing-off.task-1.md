**Changes requested.** The recorded live run confirms that 0.90.0 refuses `share`, preserves existing keys and features across reruns, retains mode `0640`, and creates missing configs with `0600`. Keep the version guard. The probe confirms 0.88.0 rejects the feature name. Installing before the upgrade requires a rerun afterward.

- **High** [install.mjs](tools/extensions/install.mjs:176) uses the default agent directory and global npm package. With `PI_CODING_AGENT_DIR` or a project-local package, it can report success while the active extension still allows sharing. Resolve the active package and config, or explicitly scope success to the supported default layout.
- **Medium** [install.mjs](tools/extensions/install.mjs:196) accepts duplicate or unknown feature names that 0.90.0 rejects, then reports success. Validate before writing or reporting success. Empty files already fail without modification.
- **Medium** [install.mjs](tools/extensions/install.mjs:201) reads through a symlink, then replaces it, potentially severing managed configuration. Resolve the target before replacing it or reject symlinks explicitly. Use a unique temporary file and delete the preemptive `rmSync`, which can remove another run’s pending write.
- **Low** [install.mjs](tools/extensions/install.mjs:184) admits `0.90.0-beta` and `1.0.0` without confirming support. Empty versions get an unsupported-version message and missing versions look like absent packages. Validate the manifest and gate on confirmed releases.
- **Low** [README.md](README.md:52) and [installer header](tools/extensions/install.mjs:32) overstate the Gist guarantee. Describe the extension’s `share` option. In the probe, rename `exporting` to `findExportingChunk`.

```acceptance-report
{
  "criteriaSatisfied": [{"id":"criterion-1","status":"satisfied","evidence":"Five rated findings with fixes and recorded live evidence."}],
  "changedFiles": [],
  "testsAddedOrUpdated": [],
  "commandsRun": [
    {"command":"git diff --check a190fec 54b18d6","result":"passed"},
    {"command":"node --check and sh -n","result":"passed","summary":"Installer and both probe scripts parse."}
  ],
  "validationOutput": ["Existing live log passed. The write-producing harness was not rerun."],
  "residualRisks": ["Alternate layouts can leave sharing enabled. Invalid configs and symlink replacement can disrupt operation."],
  "noStagedFiles": true,
  "diffSummary": "Installer guard and config update, README, and live probe.",
  "reviewFindings": ["high: install.mjs:176 - Success can describe an inactive config."],
  "manualNotes": "Reviewed a190fec..54b18d6 and the supplied live log read-only."
}
```