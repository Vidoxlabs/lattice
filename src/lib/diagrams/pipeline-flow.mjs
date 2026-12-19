import { dateLabel } from '../dates.mjs';

/**
 * How this site stays current, in plain words, with what this build actually
 * did at each step. The step names are fixed; every state line is derived from
 * the build's own data, so a sync, a snapshot fallback or a new build changes
 * the words with no edit.
 *
 * @param {{ sources: { manifest: string, status: string, vivarium: string }, snapshot: { used: boolean, capturedAt: string | null }, manifest: { generatedAt?: string }, builtAt?: string | null }} pipeline
 * @param {{ freshCount: number, systemCount: number }} freshness
 * @returns {{ stages: { id: string, label: string, state: string }[] }}
 */
export function renderPipelineFlow(pipeline, freshness) {
  const { freshCount, systemCount } = freshness;
  const collected = dateLabel(pipeline.manifest.generatedAt);
  const built = dateLabel(pipeline.builtAt ?? null, { withTime: true });
  const captured = dateLabel(pipeline.snapshot.capturedAt);
  const stages = [
    {
      id: 'system-docs',
      label: 'Each part writes its own documentation',
      state: freshCount === systemCount
        ? `The hub has the latest documentation for all ${systemCount} parts.`
        : `The hub has the latest documentation for ${freshCount} of ${systemCount} parts.`
    },
    {
      id: 'docs-sync',
      label: 'The documentation hub collects it and fingerprints every file',
      state: pipeline.sources.manifest === 'docs'
        ? `Last collected ${collected || 'at an unrecorded time'}.`
        : `This build used the saved copy of the hub’s index${captured ? `, captured ${captured}` : ''}.`
    },
    {
      id: 'rebuild',
      label: 'This site rebuilds every day, and whenever its own code changes',
      // The snapshot flag is set when either the hub's index or only the
      // repository status fell back, so each source is read on its own.
      state: pipeline.sources.manifest === 'snapshot'
        ? `Built ${built || 'at an unrecorded time'} from a saved copy${captured ? ` captured ${captured}` : ''}, because the hub could not be read.`
        : pipeline.sources.status === 'snapshot'
          ? `Built ${built || 'at an unrecorded time'} from the hub’s current documentation. Repository status came from a saved copy${captured ? ` captured ${captured}` : ''}.`
          : `Built ${built || 'at an unrecorded time'} from the hub’s current documentation.`
    },
    {
      id: 'render',
      label: 'Every page is checked before it is published',
      state: 'A page whose fingerprint does not match, or that fails the public-safety scan, becomes a labelled link to the original.'
    },
    {
      id: 'live',
      label: 'Repository status refreshes while you read',
      state: 'Pages that show status re-read each repository’s latest commit, checks and last push every five minutes.'
    }
  ];
  return { stages };
}
