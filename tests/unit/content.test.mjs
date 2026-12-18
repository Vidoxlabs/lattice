import assert from 'node:assert/strict';
import test from 'node:test';
import { firstCommandBlock, firstParagraph } from '../../src/lib/repository-data.mjs';

test('README extraction uses prose and command evidence without markup', () => {
  const markdown = '# Example\n\n[An evidenced product](https://github.com/Vidoxlabs/vivarium) works locally.\n\n```sh\nnpm ci\nnpm test\n```\n';
  assert.equal(firstParagraph(markdown), 'An evidenced product works locally.');
  assert.equal(firstCommandBlock(markdown), 'npm ci\nnpm test');
});

test('README extraction reads a paragraph wrapped across lines whole', () => {
  const markdown = '# Example\n\n![CI](https://example.invalid/badge.svg)\n\nThe design system for the site. Provides a\ntoken matrix and preview fragments.\n\n## Structure\n';
  assert.equal(firstParagraph(markdown), 'The design system for the site. Provides a token matrix and preview fragments.');
});
