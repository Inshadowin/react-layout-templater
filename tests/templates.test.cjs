const assert = require('node:assert/strict');
const test = require('node:test');
const {
  createBookFile,
  hydrateTemplate,
  isBookFile,
  parseBookFile,
  parseTemplateFile,
  serializeTemplate,
} = require('../dist/functions/templates.js');

const component = () => null;

test('template files keep layout data and component aliases, not runtime components', () => {
  const template = serializeTemplate('Home', [
    {
      i: 'hero-1',
      x: 0,
      y: 1,
      w: 8,
      h: 3,
      componentAlias: 'Hero',
      Component: component,
      props: { title: 'Welcome' },
    },
  ]);

  const restored = parseTemplateFile(JSON.stringify(template));
  assert.equal(restored.name, 'Home');
  assert.equal(restored.items[0].componentAlias, 'Hero');
  assert.deepEqual(restored.items[0].props, { title: 'Welcome' });
  assert.equal('Component' in restored.items[0], false);
});

test('template loading requires registered aliases', () => {
  const template = parseTemplateFile(
    JSON.stringify({
      format: 'react-layout-templater/template',
      version: 1,
      name: 'Page',
      items: [
        {
          i: 'one',
          x: 0,
          y: 0,
          w: 2,
          h: 2,
          componentAlias: 'Missing',
        },
      ],
    })
  );

  assert.throws(
    () => hydrateTemplate(template, []),
    /No component is registered for alias "Missing"/
  );
});

test('book files validate their nested page templates', () => {
  const template = serializeTemplate('Home', [
    {
      i: 'hero-1',
      x: 0,
      y: 0,
      w: 2,
      h: 2,
      componentAlias: 'Hero',
    },
  ]);
  const book = createBookFile('Website', [
    { id: 'home', name: 'Home', template },
  ]);

  assert.equal(isBookFile(parseBookFile(JSON.stringify(book))), true);
  assert.throws(() => parseBookFile('{"format":"react-layout-templater/book"}'));
});

test('saving a template fails when a board item has no alias', () => {
  assert.throws(
    () =>
      serializeTemplate('Broken', [
        { i: 'one', x: 0, y: 0, w: 2, h: 2, Component: component },
      ]),
    /has no component alias/
  );
});

test('saving rejects non-JSON component props instead of silently dropping them', () => {
  assert.throws(
    () =>
      serializeTemplate('Page', [
        {
          i: 'one',
          x: 0,
          y: 0,
          w: 2,
          h: 2,
          componentAlias: 'Hero',
          props: { onClick() {} },
        },
      ]),
    /cannot be saved as JSON/
  );
});
