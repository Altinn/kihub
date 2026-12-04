import { describe, expect, it } from 'vitest';
import { validateManifest } from '../src/validate';

const VALID_YAML = `
id: digdir.security-review
type: skill
name: Security Review Skill
version: 1.0.0
description: Helps review architecture and code from a security perspective.
owner:
  team: AI Enablement
  contact: ai-team@digdir.no
source:
  provider: github
  repository: digdir/ai-artifacts
  path: skills/security-review
install:
  apm:
    package: digdir/security-review
tags:
  - security
  - review
visibility: internal
lifecycle:
  status: experimental
`;

describe('artifact manifest schema', () => {
  it('accepts a well-formed manifest and defaults schemaVersion', () => {
    const result = validateManifest(VALID_YAML);
    expect(result.valid).toBe(true);
    if (result.valid) {
      expect(result.data.id).toBe('digdir.security-review');
      expect(result.data.type).toBe('skill');
      expect(result.data.schemaVersion).toBe('1.2.0');
    }
  });

  it('rejects a non-reverse-DNS id', () => {
    const result = validateManifest({
      id: 'SecurityReview',
      type: 'skill',
      name: 'x',
      version: '1.0.0',
      description: 'x',
      owner: { team: 't', contact: 'a@b.no' },
      source: { provider: 'github', repository: 'r', path: 'p' },
      visibility: 'internal',
      lifecycle: { status: 'draft' },
    });
    expect(result.valid).toBe(false);
    if (!result.valid) expect(result.errors.some((e) => e.startsWith('id:'))).toBe(true);
  });

  it('rejects an unknown artifact type', () => {
    const result = validateManifest({
      id: 'digdir.thing',
      type: 'banana',
      name: 'x',
      version: '1.0.0',
      description: 'x',
      owner: { team: 't', contact: 'a@b.no' },
      source: { provider: 'github', repository: 'r', path: 'p' },
      visibility: 'internal',
      lifecycle: { status: 'draft' },
    });
    expect(result.valid).toBe(false);
    if (!result.valid) expect(result.errors.some((e) => e.startsWith('type:'))).toBe(true);
  });

  it('rejects a missing required field (description)', () => {
    const result = validateManifest({
      id: 'digdir.thing',
      type: 'skill',
      name: 'x',
      version: '1.0.0',
      owner: { team: 't', contact: 'a@b.no' },
      source: { provider: 'github', repository: 'r', path: 'p' },
      visibility: 'internal',
      lifecycle: { status: 'draft' },
    });
    expect(result.valid).toBe(false);
    if (!result.valid) expect(result.errors.some((e) => e.startsWith('description'))).toBe(true);
  });

  it('rejects a non-semver version', () => {
    const result = validateManifest({
      id: 'digdir.thing',
      type: 'skill',
      name: 'x',
      version: 'v1',
      description: 'x',
      owner: { team: 't', contact: 'a@b.no' },
      source: { provider: 'github', repository: 'r', path: 'p' },
      visibility: 'internal',
      lifecycle: { status: 'draft' },
    });
    expect(result.valid).toBe(false);
    if (!result.valid) expect(result.errors.some((e) => e.startsWith('version:'))).toBe(true);
  });

  it('rejects unknown extra fields (strict)', () => {
    const result = validateManifest({
      id: 'digdir.thing',
      type: 'skill',
      name: 'x',
      version: '1.0.0',
      description: 'x',
      owner: { team: 't', contact: 'a@b.no' },
      source: { provider: 'github', repository: 'r', path: 'p' },
      visibility: 'internal',
      lifecycle: { status: 'draft' },
      bogus: true,
    });
    expect(result.valid).toBe(false);
  });

  it('reports a clear error for invalid YAML', () => {
    const result = validateManifest('id: [unclosed');
    expect(result.valid).toBe(false);
    if (!result.valid) expect(result.errors[0]).toContain('YAML parse error');
  });

  it('accepts a well-formed agent manifest (015, schema 1.1.0)', () => {
    // The contract example from specs/015-multi-source-agents/contracts/manifest-v1.1.md.
    const result = validateManifest(`
id: digdir.support-agent
type: agent
name: Support Agent
version: 1.0.0
description: Svarer på interne supportspørsmål og eskalerer uløste saker.
owner:
  team: AI Enablement
  contact: ai-team@digdir.no
source:
  provider: github
  repository: digdir/ai-artifacts
  path: agents/support-agent
tags:
  - support
  - agent
visibility: internal
lifecycle:
  status: experimental
`);
    expect(result.valid).toBe(true);
    if (result.valid) {
      expect(result.data.type).toBe('agent');
      // An explicit 1.1.0 manifest stays valid; the default is now 1.2.0.
      expect(result.data.schemaVersion).toBe('1.2.0');
    }
  });

  describe('install.claude (1.2.0)', () => {
    const CLAUDE = { marketplace: 'Altinn/team-kitt', marketplaceName: 'kitt-skills', plugin: 'digdir-pptx' };
    const withInstall = (install: unknown) => ({
      id: 'digdir.digdir-pptx',
      type: 'skill',
      name: 'x',
      version: '1.0.0',
      description: 'x',
      owner: { team: 't', contact: 'a@b.no' },
      source: { provider: 'github', repository: 'Altinn/team-kitt', path: 'kitt-skills/digdir-pptx' },
      install,
      visibility: 'internal',
      lifecycle: { status: 'experimental' },
    });

    it('accepts a Claude plugin marketplace entry, alone or next to apm', () => {
      const alone = validateManifest(withInstall({ claude: CLAUDE }));
      expect(alone.valid).toBe(true);
      if (alone.valid) expect(alone.data.install?.claude).toEqual(CLAUDE);
      const both = validateManifest(
        withInstall({ claude: CLAUDE, apm: { package: 'Altinn/team-kitt/kitt-skills/digdir-pptx' } }),
      );
      expect(both.valid).toBe(true);
    });

    it.each(['marketplace', 'marketplaceName', 'plugin'])('requires %s', (key) => {
      const claude: Record<string, string> = { ...CLAUDE };
      delete claude[key];
      const result = validateManifest(withInstall({ claude }));
      expect(result.valid).toBe(false);
      if (!result.valid) expect(result.errors.some((e) => e.startsWith(`install.claude.${key}:`))).toBe(true);
    });

    it.each([
      ['marketplace', 'team-kitt'],
      ['marketplace', 'https://github.com/Altinn/team-kitt'],
      ['marketplace', 'Altinn/team-kitt; rm -rf /'],
      ['marketplaceName', 'Kitt Skills'],
      ['plugin', 'digdir-pptx@kitt-skills'],
      ['plugin', 'Digdir_PPTX'],
    ])('rejects %s = %j', (key, value) => {
      const result = validateManifest(withInstall({ claude: { ...CLAUDE, [key]: value } }));
      expect(result.valid).toBe(false);
      if (!result.valid) expect(result.errors.some((e) => e.startsWith(`install.claude.${key}:`))).toBe(true);
    });

    it('rejects unknown keys in install.claude (strict)', () => {
      const result = validateManifest(withInstall({ claude: { ...CLAUDE, version: '1.0.0' } }));
      expect(result.valid).toBe(false);
    });
  });
});
