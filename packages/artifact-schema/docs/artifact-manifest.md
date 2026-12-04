# Artifact Manifest (`artifact.yaml`)

Every artifact in `ai-artifacts` is described by an `artifact.yaml` manifest. This is the
versioned contract KI Hub relies on. The machine-readable schema lives at
[`schema/artifact.schema.json`](../schema/artifact.schema.json) (generated from the Zod source in
[`src/schema.ts`](../src/schema.ts)). **Schema version: 1.2.0.**

## Example

```yaml
id: digdir.security-review
type: skill
name: Security Review Skill
version: 1.0.0
description: Helps review architecture, infrastructure, and code from a security perspective.
owner:
  team: AI Enablement
  contact: ai-team@digdir.no
source:
  provider: github
  repository: digdir/ai-artifacts
  path: skills/security-review
install:
  claude:
    marketplace: digdir/ai-artifacts
    marketplaceName: digdir-skills
    plugin: security-review
  apm:
    package: digdir/security-review
tags:
  - security
  - review
visibility: internal
lifecycle:
  status: experimental
```

## Fields

| Field | Required | Type / allowed values | Notes |
|-------|----------|-----------------------|-------|
| `id` | ✅ | reverse-DNS `org.slug` | Lowercase, globally unique, **stable** and independent of repository/path. Pattern: `^[a-z0-9]+(-[a-z0-9]+)*\.[a-z0-9]+(-[a-z0-9]+)*$`. Governance history keys off this — never reuse or change it when moving repos. |
| `type` | ✅ | `skill` \| `prompt` \| `workflow` \| `mcp` \| `template` \| `policy` \| `playbook` \| `agent` | The single generic artifact is differentiated by this field. Must match the type directory the manifest lives under (see below). |
| `name` | ✅ | string (non-empty) | Human-readable display name. |
| `version` | ✅ | semver `MAJOR.MINOR.PATCH` | e.g. `1.0.0`. Approvals are bound to version **and** content (see [Revisions and approvals](#revisions-and-approvals)). |
| `description` | ✅ | string (non-empty) | One-line summary. |
| `owner.team` | ✅ | string | Owning team. |
| `owner.contact` | ✅ | email | Contact address. |
| `source.provider` | ✅ | `github` | Only value this phase. |
| `source.repository` | ✅ | string | e.g. `digdir/ai-artifacts`. On remote scans it must name the repository registered as the discovery source (compared as case-insensitive `owner/repo`); a mismatch makes the manifest invalid. |
| `source.path` | ✅ | string | Repository-relative directory of the artifact, e.g. `skills/security-review`, `src/skills/security-review` or `agents/_skills/tekstforfatter-docs`. Must equal the actual discovered directory exactly (no `./`, no trailing `/`); a mismatch makes the manifest invalid. |
| `install.claude.marketplace` | ⬜ | GitHub `owner/repo` | The repository holding `.claude-plugin/marketplace.json`, e.g. `Altinn/team-kitt`. The `install` block and its `claude` are optional; when `claude` is given, all three of its fields are required. |
| `install.claude.marketplaceName` | ⬜ | lowercase kebab | The marketplace's `name` in that `marketplace.json`, e.g. `kitt-skills`. |
| `install.claude.plugin` | ⬜ | lowercase kebab | The plugin's `name` in that marketplace, e.g. `digdir-pptx`. |
| `install.apm.package` | ⬜ | string | APM package id (Principle V). Optional; shown after the Claude steps when both are given. |
| `tags` | ⬜ | string[] (lowercase kebab) | Optional keywords. |
| `visibility` | ✅ | `internal` \| `public` \| `restricted` | Only `internal` is used in Phase 1; others reserved. |
| `lifecycle.status` | ✅ | `draft` \| `experimental` \| `in-review` \| `approved` \| `recommended` \| `deprecated` \| `archived` | Governance lifecycle state. |
| `schemaVersion` | ⬜ | semver | Manifest schema version targeted; defaults to `1.2.0`. |

Unknown/extra fields are rejected (the schema is strict) — this catches typos early.

## Install instructions (`install`)

The «Installasjon» box on the artifact page is built from `install`. With `install.claude` it
shows, in this order:

1. **Claude app** (claude.ai and Claude Desktop): **Plugins** in the side menu → Add → Add
   marketplace, with `<marketplace>` in its own box with a copy button → pick `<plugin>` → Add, and a
   reminder that *Code execution and file creation* must be on.
2. **Claude Code**: `/plugin marketplace add <marketplace>` and
   `/plugin install <plugin>@<marketplaceName>`, each with a copy button.
3. **APM**, when `install.apm.package` is also given: `apm install <package>`.

Without `install.claude` the box shows only the APM command, as before 1.2.0. KI Hub does not read
`marketplace.json` itself, so `marketplaceName` and `plugin` must match it exactly. Manifests that
target 1.1.0 stay valid.

## Type directories

By default discovery only looks at exactly `<root>/<type-dir>/<slug>/artifact.yaml`, where `<root>` is
the repository root unless `kihub.yaml` says otherwise (see below). Manifests at any other depth are
invisible. The manifest's `type` must match the directory it lives under — a mismatch (e.g.
`type: agent` under `skills/`) is reported as an invalid manifest and not registered:

`skills/` → `skill` · `prompts/` → `prompt` · `workflows/` → `workflow` · `mcp/` → `mcp` ·
`templates/` → `template` · `policies/` → `policy` · `playbooks/` → `playbook` · `agents/` → `agent`

A repository with its own folder names does not have to rename anything: `artifactDirs` in
`kihub.yaml` (below) says which folders hold which type, and then `type` must match the type the
folder is listed under.

## Where artifacts live (`kihub.yaml`)

A repository that keeps artifacts next to its code, or under its own folder names, commits one
`kihub.yaml` at the repository root (same Git ref as the artifacts). Nothing has to move; each
artifact folder just gets an `artifact.yaml` next to its content. Two keys, usable together:

```yaml
schemaVersion: 1
discovery:
  # Folders that contain the standard <type-dir>/<slug>/ layout
  artifactRoots:
    - .
    - src
    - services/forms
  # Folders that directly contain <slug>/artifact.yaml, per artifact type
  artifactDirs:
    skill:
      - agents/_skills
    agent:
      - custom/bots
```

- Without the file, the only root is `.` (the repository root), so existing repositories need no
  change. With it, **only** the listed roots and directories are scanned: list `.` under
  `artifactRoots` to keep root-level artifacts, and note that a file with only `artifactDirs` does
  not read the root layout.
- **`artifactRoots`**: 1–32 unique roots written as plain relative paths (`src`, not `/src`, `./src`
  or `src/`); `.` is the repository root. Inside a root: `<type-dir>/<slug>/artifact.yaml`.
- **`artifactDirs`**: keys are the singular manifest types (`skill`, `prompt`, `workflow`, `mcp`,
  `template`, `policy`, `playbook`, `agent`), values are non-empty lists of directories (same path
  rules as roots, but `.` is not allowed), at most 32 entries in total. Inside a listed directory:
  `<slug>/artifact.yaml`, exactly one level, never deeper.
- At least one of the two keys is required. The file is strict: only these keys, `schemaVersion` must
  be `1`.
- Every listed root and directory must exist at the ref. An invalid `kihub.yaml`, a missing
  directory, the same directory listed for two types (or read as another type by a root layout), or
  an artifact folder nested inside another one (when found through `artifactDirs`) fails the whole
  scan before anything in the catalog changes.

Example: skills in `agents/_skills/<slug>/SKILL.md` stay where they are; each gets

```yaml
# agents/_skills/tekstforfatter-docs/artifact.yaml
id: digdir.tekstforfatter-docs
type: skill
# …
source:
  provider: github
  repository: Altinn/altinn-studio
  path: agents/_skills/tekstforfatter-docs
```

Full rules: [`documentation/artifact-discovery.md`](../../../documentation/artifact-discovery.md).

## Revisions and approvals

Every scan records a content digest of all files in the artifact directory (sorted relative paths +
Git blob ids, so the bytes themselves are never stored). Reviews and approvals snapshot the artifact's
`version` and digest at decision time. If either changes afterwards — including a file edit without a
version bump — the approval is shown as applying to an older revision and the artifact needs a new
review and approval before it shows as Approved or Recommended again. History is kept, keyed by `id`.

## Agent card (`agent-card.json`) — agents only

An agent MAY ship an [A2A (Agent2Agent) v1.0 Agent Card](https://a2a-protocol.org/) as a sibling
file: `agents/<slug>/agent-card.json`. KI Hub fetches it during discovery, validates it, stores a
verbatim snapshot with the artifact, and renders it on the agent's detail page (skills,
capabilities, interfaces, authentication schemes).

- The card is **optional enrichment**: a missing or invalid card never blocks registration of a
  valid agent — validation problems are reported to the editors in the discovery run instead,
  and no (stale) card is kept.
- Validation is **tolerant**, unlike the manifest: only `name` (non-empty string) is required;
  known A2A fields (`description`, `version`, `provider`, `supportedInterfaces`, `capabilities`,
  `defaultInputModes`/`defaultOutputModes`, `skills` — each skill needs a `name` —
  `securitySchemes`, `security`) are type-checked when present; unknown fields are preserved.
  Maximum size 256 KB.
- The manifest remains the sole registration contract — the card never creates, identifies, or
  governs an artifact. Card files next to non-agent artifacts are ignored.
- Validate locally with `validateAgentCard` from `@kihub/artifact-schema`.

## Validating a manifest

```bash
# From the kihub repo:
pnpm --filter @kihub/artifact-schema validate path/to/artifact.yaml
```

Exit code `0` = all valid, `1` = one or more invalid (with per-field errors), `2` = usage error.

The validator checks the manifest on its own. Location checks — `type` vs. type directory,
`source.path` vs. the actual directory, and `source.repository` vs. the registered source — run
during discovery.
