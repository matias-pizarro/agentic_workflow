**Medium — CDN verification remains open.** Both entry points pin Mermaid 12.3.0’s single-file build with identical SHA-384 hashes and anonymous CORS. Saved headless Chrome output shows that both pages draw an SVG with the correct hash and retain readable source with a changed hash. The harness served npm’s bytes through a local HTTPS stand-in. Verify the real jsDelivr response against the npm hash and open a diagram page from `file://` on a host that can reach the CDN. [tools/md-html:101](/agents/projects/agentic-workflow/sessions/mpizarro/sandbox-host-1-1/work/worktrees/aw/fix/257-mermaid-integrity/tools/md-html:101), [tools/mermaid.html:30](/agents/projects/agentic-workflow/sessions/mpizarro/sandbox-host-1-1/work/worktrees/aw/fix/257-mermaid-integrity/tools/mermaid.html:30)

**Low — The template claims rendering succeeded when only source is visible.** Remove “Rendered by Mermaid” or use wording that describes the dependency without claiming success. [tools/mermaid.html:29](/agents/projects/agentic-workflow/sessions/mpizarro/sandbox-host-1-1/work/worktrees/aw/fix/257-mermaid-integrity/tools/mermaid.html:29)

Script order supports `startOnLoad`, dark-mode selection is preserved, and `md-html` still omits Mermaid on pages without diagrams. No naming or overbuild findings.

```acceptance-report
{
  "criteriaSatisfied": [
    {
      "id": "criterion-1",
      "status": "satisfied",
      "evidence": "Reviewed both entry points, inspected all four saved Chrome DOM outputs, and documented the remaining CDN verification gap."
    }
  ],
  "changedFiles": [],
  "testsAddedOrUpdated": [],
  "commandsRun": [
    {
      "command": "git diff --check bc696d2 63ec205",
      "result": "passed",
      "summary": "No whitespace errors."
    },
    {
      "command": "rg checks of saved Chrome DOMs and integrity attributes",
      "result": "passed",
      "summary": "Both correct-hash pages contained SVGs, both wrong-hash pages retained source, and the hashes matched."
    }
  ],
  "validationOutput": [
    "Generated page and standalone template each rendered with the correct hash and showed source with the changed hash in the saved harness results."
  ],
  "residualRisks": [
    "The real CDN bytes and file-origin CORS behavior remain unverified.",
    "Future edits to either standalone script tag can cause the hashes to diverge."
  ],
  "noStagedFiles": true,
  "diffSummary": "The reviewed commit replaces Mermaid's module imports with matching integrity-pinned classic scripts in both entry points.",
  "reviewFindings": [
    "Medium: tools/md-html:101 and tools/mermaid.html:30 — verify the real CDN response and file-origin loading.",
    "Low: tools/mermaid.html:29 — the rendering note still appears when the page shows only source."
  ],
  "manualNotes": "Read-only review. Confirmed script order, dark-mode configuration, and the diagram-only script gate by inspection. Browser evidence came from saved harness output."
}
```