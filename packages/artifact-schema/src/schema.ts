import { z } from 'zod';

/** Allowed artifact types — the single generic artifact is differentiated by `type` (Principle III). */
export const ARTIFACT_TYPES = [
  'skill',
  'prompt',
  'workflow',
  'mcp',
  'template',
  'policy',
  'playbook',
  'agent',
] as const;

/** Allowed lifecycle states (Principle VI / governance). */
export const LIFECYCLE_STATUSES = [
  'draft',
  'experimental',
  'in-review',
  'approved',
  'recommended',
  'deprecated',
  'archived',
] as const;

/** Allowed visibility values. Only `internal` is used in Phase 1; others reserved. */
export const VISIBILITIES = ['internal', 'public', 'restricted'] as const;

/** Reverse-DNS `org.slug` identity (Principle IV) — lowercase, repository-independent. */
export const ARTIFACT_ID_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*\.[a-z0-9]+(-[a-z0-9]+)*$/;
const SEMVER_PATTERN = /^\d+\.\d+\.\d+$/;
const TAG_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/;
/** GitHub `owner/repo` — what `/plugin marketplace add` takes (1.2.0). */
export const GITHUB_REPO_PATTERN = /^[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?\/[A-Za-z0-9._-]+$/;
/** Claude plugin and marketplace names are kebab-case (Claude Code plugin marketplace spec). */
export const CLAUDE_PLUGIN_NAME_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/;

/** The manifest schema version this package validates and defaults to. */
export const MANIFEST_SCHEMA_VERSION = '1.2.0';

/** The `artifact.yaml` manifest contract (schema version 1.2.0). See docs/artifact-manifest.md. */
export const artifactManifestSchema = z
  .object({
    id: z
      .string()
      .regex(
        ARTIFACT_ID_PATTERN,
        'must be a reverse-DNS org.slug id, lowercase (e.g. "digdir.security-review")',
      ),
    type: z.enum(ARTIFACT_TYPES),
    name: z.string().min(1),
    version: z
      .string()
      .regex(SEMVER_PATTERN, 'must be a semantic version MAJOR.MINOR.PATCH (e.g. "1.0.0")'),
    description: z.string().min(1),
    owner: z
      .object({
        team: z.string().min(1),
        contact: z.email(),
      })
      .strict(),
    source: z
      .object({
        provider: z.enum(['github']),
        repository: z.string().min(1),
        path: z.string().min(1),
      })
      .strict(),
    install: z
      .object({
        // 1.2.0: a Claude plugin marketplace entry. All three parts are needed to write the install
        // steps: `marketplace` for «Add marketplace» / `/plugin marketplace add`, `marketplaceName`
        // (the `name` in that repo's .claude-plugin/marketplace.json) and `plugin` (the plugin
        // entry's `name`) for `/plugin install <plugin>@<marketplaceName>`.
        claude: z
          .object({
            marketplace: z
              .string()
              .regex(GITHUB_REPO_PATTERN, 'must be a GitHub repository "owner/repo" (e.g. "Altinn/team-kitt")'),
            marketplaceName: z
              .string()
              .regex(
                CLAUDE_PLUGIN_NAME_PATTERN,
                'must be the marketplace "name" from .claude-plugin/marketplace.json, lowercase kebab-case (e.g. "kitt-skills")',
              ),
            plugin: z
              .string()
              .regex(
                CLAUDE_PLUGIN_NAME_PATTERN,
                'must be the plugin "name" in the marketplace, lowercase kebab-case (e.g. "digdir-pptx")',
              ),
          })
          .strict()
          .optional(),
        apm: z
          .object({
            package: z.string().min(1),
          })
          .strict()
          .optional(),
      })
      .strict()
      .optional(),
    tags: z.array(z.string().regex(TAG_PATTERN)).optional(),
    visibility: z.enum(VISIBILITIES),
    lifecycle: z
      .object({
        status: z.enum(LIFECYCLE_STATUSES),
      })
      .strict(),
    schemaVersion: z.string().regex(SEMVER_PATTERN).default(MANIFEST_SCHEMA_VERSION),
  })
  .strict();

export type ArtifactManifest = z.infer<typeof artifactManifestSchema>;
