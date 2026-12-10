import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import ts from 'typescript';

const egg = readFileSync(new URL('../public/easteregg.html', import.meta.url), 'utf8');
const deck = readFileSync(new URL('../public/decks/holodeck-anywhere/index.html', import.meta.url), 'utf8');

// These demos are shipped as self-contained documents. Execute their actual inline
// functions against resource fakes so the suite never loads WebGL, audio or a CDN.
function inlineFunctions(html: string, names: string[]) {
  const bodies = new Map<string, string>();
  for (const [, script] of html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)) {
    const source = ts.createSourceFile('inline.js', script, ts.ScriptTarget.Latest, true, ts.ScriptKind.JS);
    function visit(node: ts.Node) {
      if (ts.isFunctionDeclaration(node) && node.name && names.includes(node.name.text)) {
        bodies.set(node.name.text, node.getText(source));
      }
      ts.forEachChild(node, visit);
    }
    visit(source);
  }
  assert.equal(bodies.size, names.length);
  return [...bodies.values()].join('\n');
}

test('both theater URLs serve identical code and rebuilding releases instance, geometry and material', () => {
  assert.equal(readFileSync(new URL('../public/easteregg/index.html', import.meta.url), 'utf8'), egg);
  const calls: string[] = [];
  const context = {
    world: { remove: () => calls.push('remove') }, sightlineCfg: { showHeads: false },
    headHitMesh: {
      dispose: () => calls.push('instance'),
      geometry: { dispose: () => calls.push('geometry') }, material: { dispose: () => calls.push('material') },
    },
  };
  runInNewContext(inlineFunctions(egg, ['rebuildHeadHitMesh']) + '\nrebuildHeadHitMesh(); rebuildHeadHitMesh()', context);
  assert.deepEqual(calls, ['remove', 'instance', 'geometry', 'material']);
  assert.equal(context.headHitMesh, null);
});

test('each preshow fade stops all five looping sources, even when restarted during the fade', () => {
  const stops: number[] = [];
  const pending: (() => void)[] = [];
  let disconnects = 0;
  const source = () => ({ connect() {}, start() {}, stop(time: number) { stops.push(time); }, frequency: {} });
  const context = {
    bed: null, master: {}, tuningNodes: [], audio: () => true, osc() {},
    AC: {
      sampleRate: 1, currentTime: 10,
      createGain: () => ({ gain: { linearRampToValueAtTime() {} }, connect() {}, disconnect() { disconnects++; } }),
      createBuffer: () => ({ getChannelData: () => new Float32Array(2) }),
      createBufferSource: source, createOscillator: source, createBiquadFilter: source,
    },
    setTimeout: (callback: () => void) => pending.push(callback),
  };
  runInNewContext(inlineFunctions(egg, ['startBed', 'stopBed']) + '\nstartBed(); stopBed(); startBed()', context);
  pending.shift()!();
  assert.equal(context.tuningNodes.length, 5);
  runInNewContext('stopBed()', context);
  pending.shift()!();
  assert.deepEqual(stops, Array(10).fill(11.8));
  assert.equal(disconnects, 2);
});

test('OSC monitor inserts address and arguments as text nodes', () => {
  const spans: { className?: string; textContent?: string }[] = [];
  const text = '<sample>';
  runInNewContext(inlineFunctions(egg, ['osc']) + '\nosc("/example", value)', {
    value: text, oscEl: { prepend() {}, children: [] },
    document: { createElement(tag: string) {
      if (tag === 'span') { const el = {}; spans.push(el); return el; }
      return { append() {}, set innerHTML(_html: string) { assert.fail('Monitor used HTML interpolation'); } };
    } },
  });
  assert.deepEqual(spans.map(s => s.textContent), ['/example', text]);
});

test('leaving the bonus slide cancels delayed initialization and ignores stale module loads', async () => {
  let active = true;
  let timer: (() => Promise<void>) | undefined;
  let loaded!: () => void;
  let scenes = 0;
  const context = {
    running: false, startTimer: undefined, bon: { classList: { contains: () => active } },
    clearTimeout: () => { timer = undefined; }, setTimeout: (fn: () => Promise<void>) => { timer = fn; },
    loadThree: () => new Promise(resolve => { loaded = () => resolve({ Scene: class { constructor() { scenes++; } } }); }),
    console: { warn() { assert.fail('inactive slide attempted to construct the renderer'); } },
  };
  const code = inlineFunctions(deck, ['syncBonusSlide', 'init']).replace("import('three')", 'loadThree()');
  runInNewContext(code + '\nsyncBonusSlide()', context);
  assert.ok(timer);
  active = false;
  runInNewContext('syncBonusSlide()', context);
  assert.equal(timer, undefined);
  active = true;
  runInNewContext('syncBonusSlide()', context);
  const pending = runInNewContext('init()', context) as Promise<void>;
  active = false;
  runInNewContext('syncBonusSlide()', context);
  loaded();
  await pending;
  assert.equal(scenes, 0);
});
