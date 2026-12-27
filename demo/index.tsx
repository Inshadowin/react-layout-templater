import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';

import {
  BookSaver,
  TemplateEdit,
  TemplateSaver,
  TemplatesLoader,
  UrlComponentLoader,
} from '../src';
import { createBookFile, serializeTemplate } from '../src/functions/templates';
import { defaultComponentRegistry } from '../src/staticComponents';
import type { BoardItem, BookFile, ComponentDefinition } from '../src/types';
import '../src/styles/index.css';

const Demo = () => {
  const [components, setComponents] = useState(defaultComponentRegistry);
  const [items, setItems] = useState<BoardItem[]>([]);
  const [templateName, setTemplateName] = useState('My page');
  const [book, setBook] = useState<BookFile>(() => createBookFile('My book', []));
  const [error, setError] = useState<string | null>(null);

  const addCurrentPage = () => {
    try {
      const template = serializeTemplate(templateName, items);
      const id = globalThis.crypto?.randomUUID?.() ?? `${Date.now()}`;
      setBook(current => ({
        ...current,
        pages: [
          ...current.pages,
          { id, name: template.name, template },
        ],
      }));
      setError(null);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : String(cause));
    }
  };

  const registerComponent = (component: ComponentDefinition) => {
    const alias = component.alias ?? component.id;
    if (components.some(item => (item.alias ?? item.id) === alias)) {
      throw new Error(`The alias "${alias}" is already registered.`);
    }
    setComponents(current => [...current, component]);
  };

  return (
    <main className="mx-auto flex max-w-7xl flex-col gap-4 p-4">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            React Layout Templater
          </h1>
          <p className="text-sm text-slate-600">
            Compose pages, save reusable templates, and collect pages into books.
          </p>
        </div>
        <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
          Template name
          <input
            value={templateName}
            onChange={event => setTemplateName(event.currentTarget.value)}
            className="rounded-md border border-slate-300 px-3 py-2"
          />
        </label>
      </header>

      <section className="flex flex-wrap items-start gap-2">
        <TemplateSaver name={templateName} items={items} />
        <TemplatesLoader
          components={components}
          onLoad={(loadedItems, template) => {
            setItems(loadedItems);
            setTemplateName(template.name);
          }}
        />
        <button
          type="button"
          onClick={addCurrentPage}
          className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          Add page to book ({book.pages.length})
        </button>
        <BookSaver book={book} onLoad={setBook} />
        {error && (
          <p className="w-full text-sm text-red-700" role="alert">
            {error}
          </p>
        )}
      </section>

      <UrlComponentLoader onRegister={registerComponent} />
      <TemplateEdit
        boardItems={items}
        onBoardItemsChange={setItems}
        selectorItems={components}
        className="min-h-[70vh]"
      />
    </main>
  );
};

const container = document.getElementById('root');
if (!container) throw new Error('The demo root element was not found.');
createRoot(container).render(<Demo />);
