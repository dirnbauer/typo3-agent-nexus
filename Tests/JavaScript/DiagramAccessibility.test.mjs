import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { test } from 'node:test';
import { accessibleDiagram, webconsultingTheme } from '../../Build/render-diagrams.mjs';

const diagrams = new URL('../../Resources/Public/Diagrams/', import.meta.url);
const root = '<svg viewBox="0 0 920 1006" data-reader-fit="width-first" role="img" aria-labelledby="archify-diagram-title archify-diagram-description">';

test('the diagram root becomes a named group, so its focusable rows stay reachable', () => {
  const html = `<body>${root}<g tabindex="0"></g><svg role="img"></svg></svg></body>`;
  const result = accessibleDiagram(html);
  assert.match(result, /data-reader-fit="width-first" role="group" aria-labelledby="archify-diagram-title archify-diagram-description"/);
  // Only the diagram root changes; a nested icon keeps its own role.
  assert.match(result, /<svg role="img"><\/svg>/);
  assert.equal(accessibleDiagram(result), result);
});

test('a changed Archify output stops the build instead of passing silently', () => {
  assert.throws(() => accessibleDiagram('<svg role="img"></svg>'), /expected one Archify diagram root/);
  assert.throws(() => accessibleDiagram(`${root}${root}`), /found 2/);
  assert.throws(() => accessibleDiagram('<svg data-reader-fit="width-first"></svg>'), /neither role/);
});

for (const file of readdirSync(diagrams).filter((name) => name.endsWith('.html'))) {
  test(`${file}: the Classic theme uses the webconsulting palette in both modes`, () => {
    const html = readFileSync(new URL(file, diagrams), 'utf8');
    assert.ok(webconsultingTheme(html) === html);
    assert.doesNotMatch(html, /radial-gradient\(circle at 1px 1px/);
    assert.match(html, /\.diagram-container \{\s*background: var\(--panel\);/);
    assert.match(html, /--arrow-emphasis: #145e74;/);
    assert.match(html, /--arrow-emphasis: #74d4ef;/);
  });
  test(`${file}: no focusable element sits inside an image`, () => {
    const html = readFileSync(new URL(file, diagrams), 'utf8');
    const svgRoot = html.match(/<svg\b[^>]*\bdata-reader-fit="[^"]*"[^>]*>/)?.[0] ?? '';
    assert.match(svgRoot, /\srole="group"/);
    assert.match(svgRoot, /\saria-labelledby="archify-diagram-title archify-diagram-description"/);
  });
}
