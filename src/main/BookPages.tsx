import React, { Suspense } from 'react';
import type { Dispatch, SetStateAction } from 'react';
import { hydrateTemplate } from '../functions/templates';
import type {
  BookFile,
  BookPage,
  ComponentDefinition,
  JsonValue,
} from '../types';

export type BookPagesProps = {
  book: BookFile;
  components: ComponentDefinition[];
  onBookChange: Dispatch<SetStateAction<BookFile>>;
};

type BookPagePreviewProps = {
  page: BookPage;
  components: ComponentDefinition[];
  onValueChange: (itemId: string, value: JsonValue) => void;
};

const BookPagePreview = ({
  page,
  components,
  onValueChange,
}: BookPagePreviewProps) => {
  let items;
  try {
    items = hydrateTemplate(page.template, components);
  } catch (cause) {
    return (
      <p className="text-sm text-red-700" role="alert">
        {cause instanceof Error ? cause.message : String(cause)}
      </p>
    );
  }

  if (!items.length) {
    return <p className="text-sm text-slate-500">This page has no components.</p>;
  }

  return (
    <div className="overflow-x-auto">
      <div className="grid min-w-[720px] grid-cols-[repeat(30,minmax(0,1fr))] auto-rows-[50px] gap-2">
        {items.map(item => {
          const Component = item.Component;
          if (!Component) {
            return (
              <div
                key={item.i}
                className="rounded border border-red-200 bg-red-50 p-2 text-sm text-red-700"
                role="alert"
              >
                Component "{item.componentAlias}" is unavailable.
              </div>
            );
          }

          return (
            <div
              key={item.i}
              style={{
                gridColumn: `${item.x + 1} / span ${item.w}`,
                gridRow: `${item.y + 1} / span ${item.h}`,
              }}
              className="min-w-0 overflow-auto rounded-lg border border-slate-200 bg-white p-2"
            >
              <Suspense
                fallback={
                  <p className="text-sm text-slate-500" role="status">
                    Loading component…
                  </p>
                }
              >
                <Component
                  {...item.props}
                  {...page.values?.[item.i]}
                  onValueChange={value => onValueChange(item.i, value)}
                />
              </Suspense>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const BookPages = ({ book, components, onBookChange }: BookPagesProps) => {
  const updatePageValue = (
    pageId: string,
    itemId: string,
    value: JsonValue
  ) => {
    onBookChange(current => ({
      ...current,
      pages: current.pages.map(page =>
        page.id === pageId
          ? {
              ...page,
              values: {
                ...page.values,
                [itemId]: {
                  ...page.values?.[itemId],
                    value,
                },
              },
            }
          : page
      ),
    }));
  };

  const removePage = (pageId: string) => {
    onBookChange(current => ({
      ...current,
      pages: current.pages.filter(page => page.id !== pageId),
    }));
  };

  return (
    <section className="flex flex-col gap-3" aria-labelledby="book-pages-title">
      <h2
        id="book-pages-title"
        className="text-xl font-semibold text-slate-900"
      >
        Book pages ({book.pages.length})
      </h2>
      {book.pages.map(page => (
        <article
          key={page.id}
          className="flex flex-col gap-3 rounded-panel border border-slate-200 bg-slate-50 p-4"
        >
          <header className="flex items-center justify-between gap-3">
            <h3 className="font-medium text-slate-800">{page.name}</h3>
            <button
              type="button"
              onClick={() => removePage(page.id)}
              className="rounded-md border border-slate-300 bg-white px-3 py-1 text-sm text-slate-700 hover:bg-slate-100"
            >
              Remove page
            </button>
          </header>
          <BookPagePreview
            page={page}
            components={components}
            onValueChange={(itemId, value) =>
              updatePageValue(page.id, itemId, value)
            }
          />
        </article>
      ))}
      {book.pages.length === 0 && (
        <p className="rounded-panel border border-dashed border-slate-300 bg-white p-6 text-sm text-slate-500">
          Add a page from the editor to preview and fill it here.
        </p>
      )}
    </section>
  );
};

export default React.memo(BookPages);
