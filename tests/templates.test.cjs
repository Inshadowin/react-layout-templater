const assert = require('node:assert/strict');
const test = require('node:test');
const {
  createBookFile,
  createPageValues,
  hydrateTemplate,
  isBookFile,
  parseBookFile,
  parseTemplateFile,
  serializeTemplate,
} = require('../dist/functions/templates.js');
const { createUrlComponent } = require('../dist/functions/urlComponents.js');
const { processDrop } = require('../dist/main/TemplateEdit.js');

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
      props: { title: 'Welcome', value: 'Typed value' },
    },
  ]);

  const restored = parseTemplateFile(JSON.stringify(template));
  assert.equal(restored.name, 'Home');
  assert.equal(restored.items[0].componentAlias, 'Hero');
  assert.deepEqual(restored.items[0].props, {
    title: 'Welcome',
    value: 'Typed value',
  });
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
    {
      id: 'home',
      name: 'Home',
      template,
      values: { 'hero-1': { value: 'Entered page data' } },
    },
  ]);

  const restored = parseBookFile(JSON.stringify(book));
  assert.equal(isBookFile(restored), true);
  assert.equal(
    restored.pages[0].values['hero-1'].value,
    'Entered page data'
  );
  assert.throws(() => parseBookFile('{"format":"react-layout-templater/book"}'));
});

test('book page values are initialized from component props', () => {
  assert.deepEqual(
    createPageValues([
      {
        i: 'input-1',
        x: 0,
        y: 0,
        w: 4,
        h: 2,
        props: { value: 'Page answer' },
      },
    ]),
    { 'input-1': { value: 'Page answer' } }
  );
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

test('saving omits undefined optional layout fields', () => {
  const template = serializeTemplate('Page', [
    {
      i: 'one',
      x: 0,
      y: 0,
      w: 2,
      h: 2,
      minW: undefined,
      componentAlias: 'Hero',
    },
  ]);

  assert.equal('minW' in template.items[0], false);
});

test('saving omits non-finite optional layout bounds from the grid runtime', () => {
  const template = serializeTemplate('Page', [
    {
      i: 'one',
      x: 0,
      y: 0,
      w: 2,
      h: 2,
      minW: Infinity,
      maxW: Infinity,
      componentAlias: 'Hero',
    },
  ]);

  assert.equal('minW' in template.items[0], false);
  assert.equal('maxW' in template.items[0], false);
});

test('URL component registration preserves its alias and rejects unsafe schemes', () => {
  const component = createUrlComponent(
    'RemoteCard',
    'https://example.com/components/card.js'
  );

  assert.equal(component.id, 'RemoteCard');
  assert.equal(component.alias, 'RemoteCard');
  assert.throws(
    () => createUrlComponent('Unsafe', 'javascript:alert(1)'),
    /must use HTTP or HTTPS/
  );
});

test('fast drops resolve the selector id from dataTransfer', () => {
  let boardItems;
  const event = Object.assign(new Event('drop'), {
    dataTransfer: {
      getData: type =>
        type === 'application/x-react-layout-templater-component'
          ? 'WideCard'
          : '',
    },
  });
  processDrop(
    event,
    null,
    [
      {
        id: 'WideCard',
        Component: component,
        layoutDefaults: { w: 10, h: 5 },
      },
    ],
    update => {
      boardItems = update([]);
    },
    () => 'new-card',
    { i: '__dropping-elem__', x: 3, y: 4, w: 4, h: 2 }
  );

  assert.equal(boardItems[0].i, 'new-card');
  assert.equal(boardItems[0].x, 3);
  assert.equal(boardItems[0].y, 4);
  assert.equal(boardItems[0].w, 10);
  assert.equal(boardItems[0].h, 5);
  assert.equal(boardItems[0].componentAlias, 'WideCard');
});
