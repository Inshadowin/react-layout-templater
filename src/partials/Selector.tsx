import React, { useMemo } from 'react';
import type { ComponentDefinition } from '../types';

export type SelectorProps = {
  className?: string;
  defaultClassName?: string;
  items: ComponentDefinition[];
  noPreview?: React.ReactNode;
  onDragStart?: (event: React.DragEvent<HTMLDivElement>, id: string) => void;
  onDragEnd?: (event: React.DragEvent<HTMLDivElement>, id: string) => void;
};

const Selector = ({
  className,
  defaultClassName = 'sticky top-4 flex w-full shrink-0 flex-col gap-3 rounded-panel border border-slate-200 bg-white p-3 shadow-sm lg:w-64',
  items = [],
  noPreview = 'Component',
  onDragStart,
  onDragEnd,
}: SelectorProps) => {
  const renderedItems = useMemo(
    () =>
      items.map(({ preview, id }) => (
        <div
          key={id}
          id={id}
          draggable
          role="button"
          tabIndex={0}
          aria-label={`Drag ${id} onto the page`}
          className="cursor-grab rounded-lg border border-slate-200 bg-white p-3 text-sm text-slate-700 shadow-sm transition hover:border-brand-500 hover:bg-brand-50 active:cursor-grabbing"
          onDragStart={event => {
            event.dataTransfer.setData(
              'application/x-react-layout-templater-component',
              id
            );
            event.dataTransfer.setData('text/plain', id);
            onDragStart?.(event, id);
          }}
          onDragEnd={event => onDragEnd?.(event, id)}
        >
          {preview ?? noPreview}
        </div>
      )),
    [items, noPreview, onDragEnd, onDragStart]
  );

  return (
    <aside className={[defaultClassName, className].filter(Boolean).join(' ')}>
      <h2 className="px-1 text-xs font-semibold uppercase tracking-wide text-slate-500">
        Components
      </h2>
      {renderedItems}
    </aside>
  );
};

export default React.memo(Selector);
