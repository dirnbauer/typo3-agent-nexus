/**
 * Render Build/Diagrams/*.json to interactive Archify sequence diagrams.
 *
 * Dev-only (`npm run diagrams`); the generated HTML files are committed under
 * Resources/Public/Diagrams, so neither editors nor CI ever need node, Archify
 * or a browser. The protocol info plugin shows each file in an iframe in
 * Archify's embed mode; see Build/Diagrams/README.md for the source format.
 *
 * Archify (https://github.com/tt-a1i/archify, MIT) is not an npm package. The
 * pinned commit below is cloned into Build/.archify on first use (gitignored);
 * set ARCHIFY_DIR to use an existing checkout of the same commit instead.
 *
 * Every document must pass Archify's `showcase` quality profile: 9 artifact
 * checks, no composition errors, no warnings. `deliver` then renders the
 * exact validated bytes, and accessibleDiagram() turns the root <svg> from an
 * image into a named group (its rows and controls are focusable).
 * Build/diagrams.lock.json records the Archify commit
 * and the hashes of each source, of this script and of each generated file;
 * Build/check-diagrams.mjs verifies them without node modules or a browser.
 */

import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, join } from 'node:path';

const ROOT = new URL('..', import.meta.url).pathname;
const SRC = join(ROOT, 'Build/Diagrams');
const OUT = join(ROOT, 'Resources/Public/Diagrams');
const MANIFEST = join(ROOT, 'Build/diagrams.lock.json');

export const ARCHIFY = {
  repository: 'https://github.com/tt-a1i/archify.git',
  commit: '208acba8d412335185b2056fedf54b3405df43fb',
};

// Archify 3.2 showcase labels and wrapped notes need more vertical room.
// Together with PHASE_GAP, 42 px clears the two-line AP2 mandate note.
const TOP = 165;
const STEP = 42;
const PHASE_GAP = 14;

const sha = (value) => createHash('sha256').update(value).digest('hex');

function archifyDir() {
  const dir = process.env.ARCHIFY_DIR ?? join(ROOT, 'Build/.archify');
  if (!existsSync(join(dir, '.git'))) {
    execFileSync('git', ['clone', '--quiet', ARCHIFY.repository, dir], { stdio: 'inherit' });
  }
  const head = execFileSync('git', ['-C', dir, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
  if (head !== ARCHIFY.commit) {
    execFileSync('git', ['-C', dir, 'fetch', '--quiet', 'origin', ARCHIFY.commit], { stdio: 'inherit' });
    execFileSync('git', ['-C', dir, 'checkout', '--quiet', ARCHIFY.commit], { stdio: 'inherit' });
  }
  return join(dir, 'archify');
}

/** Turn phases and activation spans into Archify coordinates. */
export function layout(source, output) {
  const { phases, activations, ...document } = structuredClone(source);
  document.meta.output = output;
  const ids = new Set(document.messages.map((message) => message.id));
  const y = new Map();
  const segments = [];
  let cursor = TOP;
  for (const phase of phases) {
    const start = cursor;
    for (const id of phase.messages) {
      if (!ids.has(id)) throw new Error(`phase "${phase.label}" names unknown message "${id}"`);
      if (y.has(id)) throw new Error(`message "${id}" is in more than one phase`);
      y.set(id, cursor);
      cursor += STEP;
    }
    segments.push({ from: start - 15, to: cursor - STEP + 15, label: phase.label });
    cursor += PHASE_GAP;
  }
  for (const message of document.messages) {
    if (!y.has(message.id)) throw new Error(`message "${message.id}" is in no phase`);
    message.y = y.get(message.id);
  }
  // Archify draws messages in document order; keep that order equal to y.
  document.messages.sort((a, b) => a.y - b.y);
  document.segments = segments;
  document.activations = activations.map((span) => ({
    participant: span.participant,
    from: y.get(span.from) - 5,
    to: y.get(span.to) + 6,
    type: span.type,
  }));
  // Stable Archify sizes the canvas from the full timeline and wrapped notes,
  // including legend clearance, and declares width-first Reader scrolling.
  // An explicit legacy viewBox would disable that intrinsic fit contract.
  delete document.meta.viewBox;
  return document;
}

function run(archify, args) {
  try {
    return JSON.parse(execFileSync('node', [join(archify, 'bin/archify.mjs'), ...args], { cwd: archify, encoding: 'utf8' }));
  } catch (error) {
    const output = String(error.stdout ?? '');
    try {
      return JSON.parse(output);
    } catch {
      throw new Error(`archify ${args[0]} failed:\n${output}${error.stderr ?? ''}`);
    }
  }
}

/**
 * Archify marks the diagram's root <svg> as role="img", but the interactive
 * viewer puts focusable message rows, legend entries and buttons inside it.
 * An image has presentational children, so assistive technology never reaches
 * them (axe nested-interactive). A named group keeps the title and
 * description and exposes the controls. Exactly one root must match, so a
 * changed Archify output stops the build instead of passing silently.
 */
export function accessibleDiagram(html) {
  const root = /<svg\b[^>]*\bdata-reader-fit="[^"]*"[^>]*>/g;
  const roots = html.match(root) ?? [];
  if (roots.length !== 1) throw new Error(`expected one Archify diagram root <svg>, found ${roots.length}`);
  if (!/\srole="img"/.test(roots[0])) {
    if (/\srole="group"/.test(roots[0])) return html;
    throw new Error('the Archify diagram root <svg> has neither role="img" nor role="group"');
  }
  return html.replace(roots[0], roots[0].replace(/\srole="img"/, ' role="group"'));
}

/** Keep the viewer and its SVG export on the webconsulting palette.
 * Only replace Classic, leaving explicitly selected reader presets intact.
 */
export function webconsultingTheme(html) {
  function palette(dark) {
    const ink = dark ? '#eef6f9' : '#123340';
    const secondary = dark ? '#c4dce5' : '#244f5e';
    const muted = dark ? '#8cb0be' : '#456e7d';
    const petrol = dark ? '#74d4ef' : '#145e74';
    const edge = dark ? '#2ea1c2' : '#1b7a95';
    const panel = dark ? '#161d20' : '#ffffff';
    const line = dark ? '#2a4752' : '#c2dfe8';
    const soft = dark ? '#192429' : '#f2f8fa';
    const tint = dark ? '#21323a' : '#e2f1f6';
    const active = dark ? '#1d4959' : '#cde8f0';
    const vars = {
      bg: dark ? '#111618' : '#ffffff', grid: line,
      text: ink, 'text-muted': secondary, 'text-dim': muted, 'text-faint': muted,
      panel, 'panel-border': line, 'lane-fill': soft, 'lane-stroke': line,
      arrow: muted, 'arrow-emphasis': petrol, mask: panel,
      'toolbar-bg': panel, 'toolbar-border': line, 'toolbar-text': ink,
      'toolbar-hover': tint, 'toolbar-menu-bg': panel,
    };
    for (const [role, fill, stroke] of [
      ['frontend', soft, edge], ['backend', active, petrol], ['database', tint, petrol],
      ['cloud', tint, edge], ['security', active, petrol], ['messagebus', soft, petrol],
      ['external', panel, muted],
    ]) {
      vars[role + '-fill'] = fill;
      vars[role + '-stroke'] = stroke;
    }
    return Object.entries(vars).map(([name, value]) => '      --' + name + ': ' + value + ';').join('\n');
  }
  for (const theme of ['dark', 'light']) {
    const selector = '    [data-theme="' + theme + '"] {\n';
    const start = html.indexOf(selector);
    const end = html.indexOf('\n    }', start);
    if (start < 0 || end < 0 || !html.slice(start, end).includes('--toolbar-menu-bg:')) {
      throw new Error('Missing Archify Classic palette for ' + theme);
    }
    html = html.slice(0, start + selector.length) + palette(theme === 'dark') + html.slice(end);
  }
  // The viewer also reads the computed background image when exporting a diagram.
  const canvas = 'html[data-preset="classic"] .diagram-container';
  html = html.replace(/    \/\* Classic canvas: a quiet dot field[^]*?\*\/\n(?=    html\[data-preset="classic"\] \.diagram-container \{)/, '')
    .replace(/background:\s*radial-gradient\(circle at 1px 1px,[^;]+?\) 0 0 \/ (?:20px 20px|5px 5px),\s*(?:var\(--panel\)|#ffffff);/g, 'background: var(--panel);');
  if (!html.includes(canvas + ' {\n      background: var(--panel);') || html.includes('var(--canvas-dot)')) {
    throw new Error('Check the Archify Classic canvas background');
  }
  return html;
}

export function passesQuality(receipt) {
  const summary = receipt.validation ?? receipt.composition?.summary;
  return receipt.ok === true && summary?.errors === 0 && summary?.warnings === 0;
}

function diagnostics(receipt) {
  const found = [];
  const walk = (node) => {
    if (Array.isArray(node)) node.forEach(walk);
    else if (node && typeof node === 'object') {
      if (typeof node.code === 'string' && typeof node.severity === 'string') found.push(`${node.severity} ${node.code}: ${node.message ?? node.detail ?? ''}`);
      else Object.values(node).forEach(walk);
    }
  };
  walk(receipt);
  return [...new Set(found)];
}

function main() {
  const archify = archifyDir();
  const work = mkdtempSync(join(tmpdir(), 'anx-diagrams-'));
  const lock = { note: 'Written by Build/render-diagrams.mjs. Verified by Build/check-diagrams.mjs.', archify: ARCHIFY, generator: sha(readFileSync(new URL(import.meta.url))), diagrams: {} };
  // Leftovers of an interrupted earlier delivery into the public folder.
  for (const entry of readdirSync(OUT)) {
    if (entry.startsWith('.archify-delivery-')) rmSync(join(OUT, entry), { recursive: true, force: true });
  }
  try {
    for (const file of readdirSync(SRC).filter((name) => name.endsWith('.json')).sort()) {
      const key = basename(file, '.json');
      const sourceBytes = readFileSync(join(SRC, file));
      const spec = join(work, `${key}.sequence.json`);
      writeFileSync(spec, `${JSON.stringify(layout(JSON.parse(sourceBytes), `${key}.html`), null, 2)}\n`);

      const validation = run(archify, ['validate', 'sequence', spec, '--quality', 'showcase', '--json']);
      if (!passesQuality(validation)) {
        throw new Error(`${file} does not pass the showcase profile:\n  ${diagnostics(validation).join('\n  ')}`);
      }
      // `deliver` keeps a private snapshot next to its output, so it writes
      // into the work directory and only the finished HTML is copied over.
      const delivered = join(work, `${key}.html`);
      const delivery = run(archify, ['deliver', 'sequence', spec, delivered, '--quality', 'showcase', '--json']);
      if (!passesQuality(delivery)) {
        throw new Error(`${file} was not delivered:\n  ${diagnostics(delivery).join('\n  ')}`);
      }
      const output = join(OUT, `${key}.html`);
      writeFileSync(output, webconsultingTheme(accessibleDiagram(readFileSync(delivered, 'utf8'))));
      lock.diagrams[key] = { source: sha(sourceBytes), html: sha(readFileSync(output)) };
      console.log(`${key}: ${output.slice(ROOT.length)}`);
    }
  } finally {
    rmSync(work, { recursive: true, force: true });
  }
  writeFileSync(MANIFEST, `${JSON.stringify(lock, null, 2)}\n`);
}

if (import.meta.url === `file://${process.argv[1]}`) main();
