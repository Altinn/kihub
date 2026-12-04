import { CLAUDE_PLUGIN_NAME_PATTERN, GITHUB_REPO_PATTERN } from '@kihub/artifact-schema';

/**
 * 031: what the «Installasjon» box on an artifact page shows. Claude comes first because most
 * employees have Claude (Team plan) and few have APM; APM stays as the secondary option.
 * Pure (no JSX) so it is unit-testable; the page owns the markup and the Norwegian step text.
 */

/** Where the Claude app manages plugins (Customize → Plugins). */
export const CLAUDE_PLUGINS_URL = 'https://claude.ai/customize/plugins';

export interface StoredClaudeInstall {
  marketplace?: string | null;
  marketplaceName?: string | null;
  plugin?: string | null;
}

export interface ClaudeInstallView {
  /** GitHub `owner/repo` typed into «Add marketplace». */
  marketplace: string;
  /** Plugin to pick in the marketplace list. */
  plugin: string;
  /** The Claude Code slash commands, in the order they are run. */
  codeCommands: string[];
}

export interface InstallView {
  claude: ClaudeInstallView | null;
  /** `apm install …`, or null when the manifest has no APM package. */
  apmCommand: string | null;
}

/**
 * The Claude part, or null unless all three stored parts are present and well-formed. The manifest
 * schema already enforces the patterns; checking again here means a hand-edited or legacy row can
 * never put an odd string into a command someone copies into Claude Code.
 */
export function buildClaudeInstall(stored: StoredClaudeInstall | null | undefined): ClaudeInstallView | null {
  const marketplace = stored?.marketplace?.trim() ?? '';
  const marketplaceName = stored?.marketplaceName?.trim() ?? '';
  const plugin = stored?.plugin?.trim() ?? '';
  if (
    !GITHUB_REPO_PATTERN.test(marketplace) ||
    !CLAUDE_PLUGIN_NAME_PATTERN.test(marketplaceName) ||
    !CLAUDE_PLUGIN_NAME_PATTERN.test(plugin)
  ) {
    return null;
  }
  return {
    marketplace,
    plugin,
    codeCommands: [`/plugin marketplace add ${marketplace}`, `/plugin install ${plugin}@${marketplaceName}`],
  };
}

export function buildInstallView(artifact: {
  installCommand?: string | null;
  installClaude?: StoredClaudeInstall | null;
}): InstallView {
  const apmCommand = artifact.installCommand?.trim() || null;
  return { claude: buildClaudeInstall(artifact.installClaude), apmCommand };
}
