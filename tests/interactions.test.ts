import test from 'node:test';
import assert from 'node:assert/strict';
import React, { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { bindLightbox } from '../src/lib/lightbox.ts';
import { bindNewsletter, sendContact } from '../src/lib/forms.ts';
import { loadSite } from './support/render.ts';

test('lightbox keyboard navigation and scroll lock are undone on close or unmount', () => {
  const target = Object.assign(new EventTarget(), { body: { style: { overflow: 'auto' } } });
  const actions: (number | string)[] = [];
  const key = (key: string) => target.dispatchEvent(Object.assign(new Event('keydown', { cancelable: true }), { key }));
  for (let mount = 0; mount < 2; mount++) {
    const cleanup = bindLightbox(target as unknown as Document, () => actions.push('close'), n => actions.push(n));
    assert.equal(target.body.style.overflow, 'hidden');
    assert.equal(key('Enter'), true);
    for (const k of ['ArrowRight', 'ArrowLeft', 'Escape']) assert.equal(key(k), false);
    cleanup();
    assert.equal(key('ArrowRight'), true);
    assert.equal(target.body.style.overflow, 'auto');
  }
  assert.deepEqual(actions, [1, -1, 'close', 1, -1, 'close']);
});

test('gallery renders an empty fallback and keyboard-operable image buttons', () => {
  const Gallery = loadSite('./src/components/ImageGallery.tsx').default;
  const render = (images: string[]) => renderToStaticMarkup(createElement(Gallery, { images, projectName: 'Test' }));
  assert.doesNotMatch(render([]), /<img/);
  assert.equal(render(['/one', '/two']).match(/<button\b/g)?.length, 2);
});

test('contact only acknowledges successful responses and keeps network and HTTP errors retryable', async () => {
  const body = new FormData();
  const post: typeof fetch = async (url, init) => {
    assert.equal(url, 'https://formspree.io/f/xpznqkdl');
    assert.equal(init?.method, 'POST');
    assert.equal(init?.body, body);
    return new Response(null, { status: 204 });
  };
  assert.equal(await sendContact(body, post), true);
  assert.equal(await sendContact(body, async () => new Response(null, { status: 422 })), false);
  assert.equal(await sendContact(body, async () => { throw new Error('offline'); }), false);
  const form = renderToStaticMarkup(createElement(loadSite('./src/components/ContactForm.tsx').default));
  assert.match(form, /type="checkbox"/);
});

test('newsletter success belongs to the provider callback and releases its global on unmount', () => {
  const previous = () => {};
  const host: { ml_webform_success_39575133?: () => void } = { ml_webform_success_39575133: previous };
  let accepted = false;
  const cleanup = bindNewsletter(host, () => { accepted = true; });
  assert.equal(accepted, false);
  host.ml_webform_success_39575133?.();
  assert.ok(accepted);
  cleanup();
  assert.equal(host.ml_webform_success_39575133, previous);
  delete host.ml_webform_success_39575133;
  bindNewsletter(host, previous)();
  assert.deepEqual(host, {});
  const html = renderToStaticMarkup(createElement(loadSite('./src/components/NewsletterSignup.tsx').default));
  assert.match(html, /type="email" required/);
  assert.equal(html.match(/name="ml-submit"/g)?.length, 1);
});

test('reduced-motion subscription follows OS changes and removes its listener', t => {
  const media = Object.assign(new EventTarget(), { matches: true });
  type Subscribe = (fn: () => void) => () => void;
  const subscriptions: { subscribe: Subscribe; snapshot: () => boolean }[] = [];
  t.mock.method(React, 'useSyncExternalStore', (subscribe: Subscribe, snapshot: () => boolean) => {
    subscriptions.push({ subscribe, snapshot });
    return snapshot();
  });
  Object.defineProperty(globalThis, 'window', { configurable: true, value: { matchMedia: () => media } });
  try {
    const Page = loadSite('./src/components/MountainViewInvite.tsx').default;
    const html = renderToStaticMarkup(createElement(Page));
    assert.match(html, /<video[^>]+controls/);
    const [motion] = subscriptions;
    let changes = 0;
    const cleanup = motion.subscribe(() => changes++);
    media.matches = false;
    media.dispatchEvent(new Event('change'));
    assert.equal(motion.snapshot(), false);
    cleanup();
    media.dispatchEvent(new Event('change'));
    assert.equal(changes, 1);
  } finally { Reflect.deleteProperty(globalThis, 'window'); }
});

test('invitation still unlocks for the mount when session storage is denied', t => {
  const set = t.mock.fn();
  t.mock.method(React, 'useSyncExternalStore', (_subscribe: unknown, snapshot: () => boolean) => snapshot());
  t.mock.method(React, 'useState', (value: unknown) => [typeof value === 'string' ? 'sample' : value, set]);
  Object.defineProperty(globalThis, 'sessionStorage', { configurable: true, get() { throw new Error('disabled'); } });
  try {
    const Gate = loadSite('./src/components/PasswordGate.tsx').default;
    const gate = Gate({ password: 'sample', children: 'Invitation' });
    gate.props.children.props.onSubmit({ preventDefault() {} });
    assert.ok(set.mock.calls.some(c => c.arguments[0] === true));
  } finally { Reflect.deleteProperty(globalThis, 'sessionStorage'); }
});

test('marquee wraps at the start of the second copy and cancels its pending frame on unmount', t => {
  const cleanups: (() => void)[] = [];
  const track = { style: { transform: '' }, children: [{ offsetLeft: 0 }, { offsetLeft: 100 }], scrollWidth: 190 };
  const refs = [{ clientWidth: 90 }, track, 0, null];
  t.mock.method(React, 'useRef', () => ({ current: refs.shift() }));
  t.mock.method(React, 'useState', (initial: unknown) => [initial, () => {}]);
  t.mock.method(React, 'useEffect', (effect: () => void | (() => void)) => {
    const cleanup = effect();
    if (cleanup) cleanups.push(cleanup);
  });
  let frame: FrameRequestCallback | undefined;
  let id = 0;
  Object.defineProperties(globalThis, {
    requestAnimationFrame: { configurable: true, value: (fn: FrameRequestCallback) => { frame = fn; return ++id; } },
    cancelAnimationFrame: { configurable: true, value: (cancelled: number) => { assert.equal(cancelled, id); frame = undefined; } },
  });
  try {
    loadSite('./src/components/PhotoMarquee.tsx').default({ images: ['/one'], duration: 0.2 });
    const now = performance.now() + 200;
    frame!(now);
    assert.equal(track.style.transform, 'translate3d(-50px, 0, 0)');
    frame!(now + 100);
    // Either end of the repeated set is visually identical.
    assert.match(track.style.transform, /^translate3d\((?:0|-100)px, 0, 0\)$/);
    cleanups.forEach(cleanup => cleanup());
    assert.equal(frame, undefined);
  } finally {
    Reflect.deleteProperty(globalThis, 'requestAnimationFrame');
    Reflect.deleteProperty(globalThis, 'cancelAnimationFrame');
  }
});

test('search focuses on mount, Enter uses the selected input result, and unmount releases the shortcut', t => {
  const win = new EventTarget();
  class Input extends EventTarget {}
  const cleanups: (() => void)[] = [];
  const pushed: string[] = [];
  const values = ['Unreal NYC', 0];
  const { AppRouterContext } = loadSite('next/dist/shared/lib/app-router-context.shared-runtime');
  t.mock.method(React, 'useState', () => [values.shift(), () => {}], { times: 2 });
  t.mock.method(React, 'useEffect', (effect: () => () => void) => cleanups.push(effect()), { times: 1 });
  Object.defineProperties(globalThis, {
    window: { configurable: true, value: win },
    HTMLInputElement: { configurable: true, value: Input },
  });
  const enter = (target: EventTarget) => {
    const event = Object.assign(new Event('keydown', { cancelable: true }), { key: 'Enter' });
    Object.defineProperty(event, 'target', { get: () => target });
    win.dispatchEvent(event);
  };
  try {
    const Search = loadSite('./src/components/SearchBar.tsx').default;
    const html = renderToStaticMarkup(createElement(AppRouterContext.Provider, {
      value: { push: (href: string) => pushed.push(href) },
    }, createElement(Search, { onClose() {} })));
    assert.match(html, /<input[^>]*autoFocus/i);
    assert.match(html, /href="\/unrealnyc"/);
    enter(new EventTarget());
    assert.deepEqual(pushed, []);
    enter(new Input());
    assert.deepEqual(pushed, ['/unrealnyc']);
    cleanups.forEach(cleanup => cleanup());
    enter(new Input());
    assert.deepEqual(pushed, ['/unrealnyc']);
  } finally {
    Reflect.deleteProperty(globalThis, 'window');
    Reflect.deleteProperty(globalThis, 'HTMLInputElement');
  }
});
