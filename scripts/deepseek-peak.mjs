import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const source = readFileSync(join(here, '../packages/deepseek-peak/client.js'), 'utf8');
let definition;
globalThis.window = {
  __ModuleLoader__: {
    load(value) {
      definition = value;
    },
  },
};
new Function('window', source)(globalThis.window);
assert.equal(definition.id, '@local/dsh-deepseek-peak');

const React = { createElement: () => null };
const module = definition.factory((name) => {
  if (name === 'react') return React;
  throw new Error(`unexpected require: ${name}`);
});
assert.deepEqual(module.inject, ['slots', 'locale', 'modelDirectories']);
assert.equal(typeof module.apply, 'function');

const helpers = module.__test;
const beijing = (year, month, day, hour, minute) =>
  Date.UTC(year, month - 1, day, hour - 8, minute);

const phaseCases = [
  ['weekday before peak', beijing(2026, 12, 18, 8, 59), 'offpeak'],
  ['weekday peak start', beijing(2026, 12, 18, 9, 0), 'peak'],
  ['weekday morning end', beijing(2026, 12, 18, 11, 59), 'peak'],
  ['weekday lunch', beijing(2026, 12, 18, 12, 0), 'offpeak'],
  ['weekday lunch end', beijing(2026, 12, 18, 13, 59), 'offpeak'],
  ['weekday afternoon start', beijing(2026, 12, 18, 14, 0), 'peak'],
  ['weekday afternoon end', beijing(2026, 12, 18, 17, 59), 'peak'],
  ['weekday evening', beijing(2026, 12, 18, 18, 0), 'offpeak'],
  ['weekend', beijing(2026, 12, 19, 10, 0), 'offpeak'],
  ['2026 New Year holiday', beijing(2026, 1, 1, 10, 0), 'offpeak'],
  ['2026 Spring Festival holiday', beijing(2026, 2, 16, 10, 0), 'offpeak'],
  ['2026 Spring Festival last day', beijing(2026, 2, 23, 10, 0), 'offpeak'],
  ['2026 Spring Festival returned', beijing(2026, 2, 24, 10, 0), 'peak'],
  ['2026 Labor Day holiday', beijing(2026, 5, 1, 10, 0), 'offpeak'],
  ['2026 National Day holiday', beijing(2026, 10, 1, 10, 0), 'offpeak'],
  ['2026 National Day returned', beijing(2026, 10, 8, 10, 0), 'peak'],
  ['2027 Spring Festival holiday', beijing(2027, 2, 8, 10, 0), 'offpeak'],
  ['2027 make-up work Sunday remains offpeak', beijing(2027, 2, 14, 10, 0), 'offpeak'],
  ['2027 Spring Festival returned', beijing(2027, 2, 15, 10, 0), 'peak'],
  ['2027 National Day holiday', beijing(2027, 10, 1, 10, 0), 'offpeak'],
  ['2027 National Day returned', beijing(2027, 10, 8, 10, 0), 'peak'],
  ['unknown later year falls back to weekday', beijing(2028, 1, 3, 10, 0), 'peak'],
];
for (const [name, timestamp, expected] of phaseCases) {
  assert.equal(helpers.peakPhaseAt(timestamp), expected, name);
}
assert.equal(helpers.isChineseHoliday('2026-10-01'), true);
assert.equal(helpers.isChineseHoliday('2027-02-08'), true);
assert.equal(helpers.isChineseHoliday('2026-12-18'), false);

assert.equal(helpers.isDeepSeekSelection({ provider: 'deepseek-account', model: 'deepseek-flash' }), true);
assert.equal(helpers.isDeepSeekSelection({ provider: 'deepseek-api-key', model: 'deepseek-chat' }), true);
assert.equal(helpers.isDeepSeekSelection({ provider: 'OpenAI', model: 'DeepSeek-Chat' }), true);
assert.equal(helpers.isDeepSeekSelection({ provider: 'xiaomi', model: 'mimo-v2.6' }), false);
assert.equal(helpers.isDeepSeekSelection(null), false);
assert.equal(helpers.isDeepSeekSelection(undefined), false);

assert.deepEqual(helpers.priceFor({ model: 'deepseek-flash' }, 'peak'), {
  cacheHit: '0.04',
  cacheMiss: '2',
  output: '8',
});
assert.deepEqual(helpers.priceFor({ model: 'deepseek-flash' }, 'offpeak'), {
  cacheHit: '0.02',
  cacheMiss: '1',
  output: '4',
});
assert.deepEqual(helpers.priceFor({ model: 'deepseek-v4-pro' }, 'peak'), {
  cacheHit: '0.30',
  cacheMiss: '9.0',
  output: '27.0',
});
assert.deepEqual(helpers.priceFor({ model: 'deepseek-v4-pro' }, 'offpeak'), {
  cacheHit: '0.15',
  cacheMiss: '4.5',
  output: '13.5',
});
assert.deepEqual(helpers.priceFor({ model: 'deepseek-v4-flash' }, 'peak'), {
  cacheHit: '0.04',
  cacheMiss: '2',
  output: '8',
});
assert.equal(helpers.priceFor({ model: 'deepseek-unknown' }, 'peak'), null);
assert.equal(helpers.priceFor(null, 'peak'), null);

let dictionaries = null;
let injectedSlot = null;
const registrations = [];
const ctx = {
  locale: {
    bind: () => (key) => key,
    register: (namespace, value) => {
      dictionaries = { namespace, value };
      return () => {};
    },
  },
  effect: (fn) => {
    const dispose = fn();
    return typeof dispose === 'function' ? dispose : () => {};
  },
  slots: {
    inject: (name, callback) => {
      injectedSlot = name;
      callback();
    },
    register: (options, component) => {
      registrations.push({ options, component });
      return () => {};
    },
  },
  get: () => undefined,
};
module.apply(ctx);
assert.equal(injectedSlot, 'conversation.composer.dock');
assert.deepEqual(registrations[0].options, {
  name: 'conversation.composer.dock',
  id: 'deepseek-peak',
  order: 2,
  locale: 'deepseek.peak',
});
assert.equal(dictionaries.namespace, 'deepseek.peak');
assert.equal(dictionaries.value.zh.peak, '高峰');
assert.equal(dictionaries.value.zh.offpeak, '平峰');

console.log('ok   deepseek peak phases, holidays, prices and DeepSeek model detection');
console.log('ok   client module registers conversation.composer.dock#deepseek-peak');
console.log('\ndeepseek-peak test passed');
