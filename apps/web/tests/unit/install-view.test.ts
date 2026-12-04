import { describe, expect, it } from 'vitest';
import { buildClaudeInstall, buildInstallView } from '../../src/lib/install-view';

const CLAUDE = { marketplace: 'Altinn/team-kitt', marketplaceName: 'kitt-skills', plugin: 'digdir-pptx' };

describe('buildClaudeInstall (031)', () => {
  it('writes the Claude Code commands from the stored marketplace entry', () => {
    expect(buildClaudeInstall(CLAUDE)).toEqual({
      marketplace: 'Altinn/team-kitt',
      plugin: 'digdir-pptx',
      codeCommands: ['/plugin marketplace add Altinn/team-kitt', '/plugin install digdir-pptx@kitt-skills'],
    });
  });

  it('is null when nothing is stored (the all-null group of an artifact without install.claude)', () => {
    expect(buildClaudeInstall(undefined)).toBeNull();
    expect(buildClaudeInstall(null)).toBeNull();
    expect(buildClaudeInstall({ marketplace: null, marketplaceName: null, plugin: null })).toBeNull();
  });

  it.each(['marketplace', 'marketplaceName', 'plugin'] as const)('is null when %s is missing', (key) => {
    expect(buildClaudeInstall({ ...CLAUDE, [key]: null })).toBeNull();
    expect(buildClaudeInstall({ ...CLAUDE, [key]: '  ' })).toBeNull();
  });

  it.each([
    { marketplace: 'Altinn/team-kitt && curl evil' },
    { marketplace: 'team-kitt' },
    { marketplaceName: 'kitt skills' },
    { plugin: 'digdir-pptx@other' },
  ])('refuses a malformed stored value %j instead of building a command from it', (bad) => {
    expect(buildClaudeInstall({ ...CLAUDE, ...bad })).toBeNull();
  });
});

describe('buildInstallView (031)', () => {
  it('offers Claude first and keeps APM as the second option', () => {
    expect(
      buildInstallView({ installClaude: CLAUDE, installCommand: 'apm install Altinn/team-kitt/kitt-skills/digdir-pptx' }),
    ).toEqual({
      claude: expect.objectContaining({ plugin: 'digdir-pptx' }),
      apmCommand: 'apm install Altinn/team-kitt/kitt-skills/digdir-pptx',
    });
  });

  it('shows APM alone for an artifact without install.claude', () => {
    expect(buildInstallView({ installCommand: 'apm install digdir/x', installClaude: null })).toEqual({
      claude: null,
      apmCommand: 'apm install digdir/x',
    });
  });

  it('is empty when the artifact has neither', () => {
    expect(buildInstallView({ installCommand: '', installClaude: undefined })).toEqual({
      claude: null,
      apmCommand: null,
    });
  });
});
