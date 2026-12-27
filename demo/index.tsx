import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';

import {
  BookSaver,
  BookPages,
  TemplateEdit,
  TemplateSaver,
  TemplatesLoader,
  TemplatesViewList,
  UrlComponentLoader,
} from '../src';
import {
  createBookFile,
  createPageValues,
  serializeTemplate,
  hydrateTemplate,
} from '../src/functions/templates';
import { defaultComponentRegistry } from '../src/staticComponents';
import type {
  BoardItem,
  BookFile,
  ComponentDefinition,
  TemplateFile,
} from '../src/types';
import '../src/styles/index.css';

const Demo = () => {
  const [components, setComponents] = useState(defaultComponentRegistry);
  const [items, setItems] = useState<BoardItem[]>([]);
  const [templateName, setTemplateName] = useState('My page');
  const [templates, setTemplates] = useState<TemplateFile[]>([]);
  const [book, setBook] = useState<BookFile>(() => createBookFile('My book', []));
  const [error, setError] = useState<string | null>(null);

  const rememberTemplate = (template: TemplateFile) => {
    setTemplates(current => [
      ...current.filter(existing => existing.name !== template.name),
      template,
    ]);
  };

  const addPageFromTemplate = (template: TemplateFile) => {
    try {
      const values = createPageValues(template.items);
      const id =
        globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random()}`;
      setBook(current => ({
        ...current,
        pages: [
          ...current.pages,
          {
            id,
            name: template.name,
            template,
            values,
          },
        ],
      }));
      setError(null);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : String(cause));
    }
  };

  const addCurrentPage = () => {
    try {
      addPageFromTemplate(serializeTemplate(templateName, items));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : String(cause));
    }
  };

  const saveTemplateToList = () => {
    try {
      rememberTemplate(serializeTemplate(templateName, items));
      setError(null);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : String(cause));
    }
  };

  const loadTemplateIntoEditor = (template: TemplateFile) => {
    try {
      setItems(hydrateTemplate(template, components));
      setTemplateName(template.name);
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
        <button
          type="button"
          onClick={saveTemplateToList}
          className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          Save to template list
        </button>
        <TemplatesLoader
          components={components}
          onLoad={(loadedItems, template) => {
            setItems(loadedItems);
            setTemplateName(template.name);
            rememberTemplate(template);
            setError(null);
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
      <section
        className="flex flex-col gap-3"
        aria-labelledby="templates-title"
      >
        <h2 id="templates-title" className="text-xl font-semibold text-slate-900">
          Templates ({templates.length})
        </h2>
        <TemplatesViewList
          dataSource={templates}
          onEditTemplate={loadTemplateIntoEditor}
          onAddPage={addPageFromTemplate}
        />
      </section>
      <TemplateEdit
        boardItems={items}
        onBoardItemsChange={setItems}
        selectorItems={components}
        className="min-h-[70vh]"
      />
      <BookPages
        book={book}
        components={components}
        onBookChange={setBook}
      />
    </main>
  );
};

const container = document.getElementById('root');
if (!container) throw new Error('The demo root element was not found.');
createRoot(container).render(<Demo />);
