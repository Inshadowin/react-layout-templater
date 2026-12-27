# React Layout Templater

Build pages by dragging components onto a grid, save the layouts as reusable
template files, and collect pages into book files.

## User guide

### Install and render the editor

Install React 18 or 19 and this package, then import the packaged Tailwind
stylesheet once in your application:

```tsx
import { useState } from 'react';
import {
  TemplateEdit,
  defaultComponentRegistry,
  type BoardItem,
} from 'react-layout-templater';
import 'react-layout-templater/dist/index.css';

export function PageBuilder() {
  const [items, setItems] = useState<BoardItem[]>([]);

  return (
    <TemplateEdit
      boardItems={items}
      onBoardItemsChange={setItems}
      selectorItems={defaultComponentRegistry}
    />
  );
}
```

Drag a component from the selector to the board, move or resize it using its
handle, and remove it with the delete button. The default component set
includes headings, paragraphs, buttons, cards, links, images, inputs, text
areas, dividers, spacers, expandable details, and a loading indicator.

### Save and load templates

Use the current board items to save a template and load it back into the editor.
The loader checks component aliases against the registry before changing the
board:

```tsx
import { useState } from 'react';
import {
  TemplateEdit,
  TemplateSaver,
  TemplatesLoader,
  defaultComponentRegistry,
  type BoardItem,
} from 'react-layout-templater';

function TemplateWorkspace() {
  const [items, setItems] = useState<BoardItem[]>([]);
  const [name, setName] = useState('Landing page');

  return (
    <>
      <input value={name} onChange={event => setName(event.target.value)} />
      <TemplateSaver name={name} items={items} />
      <TemplatesLoader
        components={defaultComponentRegistry}
        onLoad={(loadedItems, template) => {
          setItems(loadedItems);
          setName(template.name);
        }}
      />
      <TemplateEdit
        boardItems={items}
        onBoardItemsChange={setItems}
        selectorItems={defaultComponentRegistry}
      />
    </>
  );
}
```

Template files are JSON documents containing grid positions, props, and
component aliases; they do not embed executable component code.

The demo keeps an in-memory template list. Save the current layout with
**Save to template list**, or load a template file to add it to the list.
**Edit template** loads a listed layout into the editor; **Add page** adds it
to the book directly without replacing the current layout. Applications can
use `TemplatesViewList` with `onEditTemplate` and `onAddPage` for the same
actions.

### Add a URL module

URL modules must be ES modules with a default React component export. Register
the module under an alias and include that definition in both the editor's
selector and the registry used when loading files:

```tsx
import {
  createUrlComponent,
  defaultComponentRegistry,
} from 'react-layout-templater';

const remoteCard = createUrlComponent(
  'RemoteCard',
  'https://example.com/components/card.js'
);
const components = [...defaultComponentRegistry, remoteCard];
```

The module is loaded on demand with `React.lazy` and rendered inside
`Suspense`. Only register URLs from sources you trust: the module executes in
your application, and the host must allow cross-origin module requests.

### Save books

A book is a named collection of pages, each containing a template document.
Create and persist one with `createBookFile` and `BookSaver`:

```tsx
import { useState } from 'react';
import {
  BookPages,
  BookSaver,
  createBookFile,
  serializeTemplate,
  defaultComponentRegistry,
  type BoardItem,
  type BookFile,
} from 'react-layout-templater';

function BookWorkspace({ currentItems }: { currentItems: BoardItem[] }) {
  const [book, setBook] = useState<BookFile>(() =>
    createBookFile('Website', [])
  );
  const addCurrentPage = () => {
    const template = serializeTemplate(
      `Page ${book.pages.length + 1}`,
      currentItems
    );
    setBook(current => ({
      ...current,
      pages: [
        ...current.pages,
        {
          id: globalThis.crypto.randomUUID(),
          name: template.name,
          template,
        },
      ],
    }));
  };

  return (
    <>
      <button type="button" onClick={addCurrentPage}>
        Add current page
      </button>
      <BookSaver book={book} onLoad={setBook} />
      <BookPages
        book={book}
        components={defaultComponentRegistry}
        onBookChange={setBook}
      />
    </>
  );
}
```

Use `hydrateTemplate(page.template, components)` to turn a book page's saved
component aliases back into renderable board items. Each page stores its
template plus a `values` map keyed by layout-item ID. `BookPages` displays the
book's pages and lets users preview and fill their input components; those
changes are included when the book is saved. Input values edited on the canvas
are also retained as component props when a page is added to the book.

## Developer guide

- Requirements: Node.js 22.15+ and npm.
- `npm install` installs the development dependencies.
- `npm run typecheck` checks all library TypeScript and TSX source.
- `npm test` runs the type check and focused format/persistence tests.
- `npm run build` emits CommonJS JavaScript and declarations in `dist/`, then
  builds the package stylesheet at `dist/index.css`.
- `npm start` starts the webpack demo at `http://localhost:5002`.

The library is written in TypeScript. Shared structures live in
[`src/types.ts`](./src/types.ts); prefer reusing and extending those types,
type aliases over interfaces/enums, and inferred types where they remain clear.
Tailwind CSS v4 utilities are used for component styling. The shared design
tokens and base styles are in [`src/styles/index.css`](./src/styles/index.css).
Keep browser file validation in `src/functions/templates.ts` and component
loading in `src/functions/urlComponents.ts`.

## Agent guide

When changing this repository:

1. Read the current implementation and preserve the public component and file
   format behavior unless the task explicitly changes it.
2. Prefer shared types and focused helpers; keep TypeScript strict and avoid
   `any`, duplicated type definitions, and enums.
3. Use Tailwind utilities and the existing theme tokens instead of adding
   component CSS files.
4. Add focused tests for changed runtime behavior, then run `npm test` and
   `npm run build`.
5. Update the relevant user or developer docs when the public API changes.

The component and React-pattern conventions are also informed by
[Inshadowin/react-knowledge](https://github.com/Inshadowin/react-knowledge).
