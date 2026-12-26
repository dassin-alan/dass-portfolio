// LOCAL / SIMULATED. No browser, network, user data, build or real system clock.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const { JSDOM } = createRequire(new URL('../../town/package.json', import.meta.url))('jsdom');
const { chapterExperimentHTML, mountExperiments, heroArtHTML } =
  await import('../../src/experiments.mjs');

function boot(id = 'p1') {
  const dom = new JSDOM('<main class="dw-reader"></main>', { pretendToBeVisual: true });
  const w = dom.window, doc = w.document, root = doc.querySelector('main');
  root.innerHTML = chapterExperimentHTML(id, 1) + chapterExperimentHTML(id, 3);
  const awards = [], pending = new Map();
  let now = 0, seq = 0, observer, disconnected = false;
  globalThis.requestAnimationFrame = fn => { pending.set(++seq, fn); return seq; };
  globalThis.cancelAnimationFrame = id => pending.delete(id);
  globalThis.IntersectionObserver = class {
    constructor(fn) { observer = fn; }
    observe() {}
    disconnect() { disconnected = true; }
  };
  function advance(ms) {
    for (let dt = 0; dt < ms; dt += 20) {
      now += 20;
      for (const [id, fn] of [...pending]) { pending.delete(id); fn(now); }
    }
  }
  const q = sel => root.querySelector(sel);
  const el = name => q('[data-dw-' + name + ']');
  const click = name => el(name).click();
  const key = (key, target = el('time')) => target.dispatchEvent(new w.KeyboardEvent('keydown', { key, bubbles: true }));
  const seek = t => { el('time').value = t; el('time').dispatchEvent(new w.Event('input')); };
  const dispose = mountExperiments(root, id, a => awards.push(a));
  function end() {
    dispose();
    if (id === 'p1') assert.equal(disconnected, true);
    assert.equal(pending.size, 0);
    w.close();
  }
  return { root, doc, q, w, el, click, key, seek, awards, end, dispose, advance, pending,
    screen: visible => observer([{ isIntersecting: visible }]) };
}

test('all seven article ids retain art and demo routes', () => {
  for (const id of ['p0', 'p1', 'p3', 'p4', 'p5', 'p6', 'p7']) {
    assert.ok(heroArtHTML(id).includes('svg'));
    assert.ok(Array.from({ length: 8 }, (_, i) => chapterExperimentHTML(id, i)).join('').includes('data-demo="' + id + '"'));
  }
  assert.ok(chapterExperimentHTML('p6', 3).includes('data-demo-extra="p6-turn2"'));
});

test('144 frames, 24 fps, exact subtitle edges, same-frame versions, unchanged keyboard text input', () => {
  const { el, click, key, seek, end, doc } = boot();
  assert.equal(el('tc').textContent, '00:04:00');
  const car = () => el('car').getAttribute('transform');
  const atFour = car();
  click('ver="b"');
  assert.equal(car(), atFour);
  assert.ok(el('sub').hidden);
  click('ver="a"');
  assert.ok(!el('sub').hidden);
  key('Home');
  assert.ok(el('step="-1"').disabled);
  const seen = new Set();
  for (let i = 0; i < 144; i++) {
    seen.add(car());
    assert.equal(el('sub').hidden, i < 84 || i >= 123);
    key('ArrowRight');
  }
  assert.equal(seen.size, 144);
  assert.equal(el('tc').textContent, '00:05:23');
  assert.ok(el('step="1"').disabled);
  click('step="-1"');
  assert.equal(el('tc').textContent, '00:05:22');
  click('ver="b"');
  seek(4.5);
  assert.equal(el('tc').textContent, '00:04:12');
  assert.ok(!el('sub').hidden);
  key('ArrowLeft', el('note'));
  assert.equal(el('tc').textContent, '00:04:12');
  key('ArrowLeft');
  assert.ok(el('sub').hidden);
  doc.body.classList.add('low-motion');
  click('jump');
  assert.equal(el('cabin').getAttribute('transform'), 'rotate(0, 0, 22)');
  end();
});

test('board, selected cut, version-specific notes and safe reopening and removal', () => {
  const { el, click, key, q, end } = boot();
  assert.ok(el('stage="print"').disabled);
  click('stage="board"');
  assert.ok(el('sub').hidden);
  click('adopt');
  click('ver="b"');
  click('adopt');
  assert.equal(q('[data-demo]').dataset.dwView, 'print');
  click('ver="a"');
  click('stage="print"');
  assert.equal(el('ver-tag').textContent, '成片 B');
  click('step="-1"');
  const text = '<b>标记这里</b>';
  el('note').value = text;
  click('add-note');
  assert.equal(q('[data-dw-notes] b'), null);
  assert.ok(el('locate').textContent.includes(text));
  assert.ok(q('[data-dw-row="b"] .dw-p1-pin'));
  click('ver="a"');
  key('Home');
  click('locate');
  assert.equal(el('ver-tag').textContent, '试剪 B');
  assert.equal(el('tc').textContent, '00:03:23');
  end();
  const again = boot();
  again.click('locate');
  assert.equal(again.el('tc').textContent, '00:03:23');
  again.click('remove');
  assert.equal(again.el('locate'), null);
  assert.equal(again.q('.dw-p1-pin'), null);
  again.end();
});

test('switching, last-frame playback, a partial tail, and a complete board never unlock the stamp', () => {
  const { el, click, key, advance, awards, end } = boot();
  click('play'); advance(2400);
  assert.equal(+el('time').value, 6);
  click('ver="b"'); key('End'); click('play'); advance(500);
  click('stage="board"'); click('review'); advance(6200);
  click('ver="b"'); click('review'); advance(6200);
  assert.deepEqual(awards, []);
  click('ver="a"'); click('review'); advance(6200);
  assert.deepEqual(awards, ['film']);
  click('review'); advance(6200);
  assert.deepEqual(awards, ['film']);
  end();
});

test('hidden, scrolled away, resumed, duplicate frames and teardown', () => {
  const { doc, w, el, click, advance, pending, screen, dispose, awards, end } = boot();
  click('review'); advance(2000);
  click('play');
  const frozen = el('time').value;
  advance(4000);
  assert.equal(el('time').value, frozen);
  click('play'); advance(1500);
  screen(false);
  assert.equal(pending.size, 0);
  screen(true); click('play'); advance(3000);
  assert.match(el('watched').textContent, /A 版已看完/);
  click('ver="b"');
  assert.equal(el('play').textContent, '重播');
  click('play'); advance(2500);
  Object.defineProperty(doc, 'hidden', { value: true, configurable: true });
  doc.dispatchEvent(new w.Event('visibilitychange'));
  advance(6200);
  assert.equal(pending.size, 0);
  assert.equal(awards.length, 0);
  Object.defineProperty(doc, 'hidden', { value: false });
  click('play'); advance(4000);
  assert.deepEqual(awards, ['film']);
  click('review');
  dispose();
  click('review');
  assert.equal(pending.size, 0);
  end();
});

test('AI changes are scored per constraint and match the crate contents, with only one award', () => {
  const { click, el, awards, q, dispose, end } = boot('p6');
  const text = () => el('turn2-out').textContent;
  const box = name => q('[data-dw-crate="1"] [data-dw-box-' + name + ']').textContent;
  assert.equal(box('id'), '乙');
  click('round="2"');
  assert.equal(box('id'), '丁');
  click('turn2="stale"');
  assert.equal(box('caption'), '注乙');
  assert.ok(text().startsWith('未通过'));
  assert.equal(el('crate="1"').dataset.dwState, 'err');
  assert.ok(el('gripper').style.transform.includes('240px'));
  click('turn2="extra"');
  assert.match(text(), /对调.*副本/);
  assert.ok(el('gripper').style.transform.includes('96px'));
  assert.equal(el('checks').querySelectorAll('[data-dw-state="err"]').length, 2);
  click('turn2="asset"');
  assert.match(text(), /额外配图/);
  assert.deepEqual(awards, []);
  click('turn2="pass"');
  assert.ok(text().startsWith('通过'));
  assert.equal(box('caption'), '注丁');
  assert.equal(el('checks').querySelectorAll('[data-dw-state="ok"]').length, 4);
  click('round="1"');
  assert.equal(box('id'), '乙');
  assert.equal(el('checks').children.length, 0);
  click('turn2="pass"');
  assert.deepEqual(awards, ['ai']);
  click('build="b"'); click('vp="mobile"'); click('open-detail');
  assert.match(el('out').textContent, /初始化报错/);
  dispose(); click('turn2="extra"');
  assert.ok(text().startsWith('通过'));
  end();
});
