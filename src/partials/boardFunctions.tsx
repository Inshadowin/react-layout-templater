import React, { Suspense } from 'react';
import type { ReactNode } from 'react';
import type { BoardItem, ComponentProps } from '../types';

export const defaultLayoutItemRender = (
  index: string,
  {
    Component,
    componentAlias,
    deletable = true,
    onDelete,
    onValueChange,
    props,
    i,
    x,
    y,
    w,
    h,
    ...componentProps
  }: BoardItem & {
    onDelete?: () => void;
    onValueChange?: ComponentProps['onValueChange'];
  }
): ReactNode => {
  const children = Component ? (
    <Suspense
      fallback={
        <div className="text-sm text-slate-500" role="status">
          Loading component…
        </div>
      }
    >
      <Component
        {...componentProps}
        {...props}
        onValueChange={onValueChange}
      />
    </Suspense>
  ) : (
    `Component ${index}`
  );

  return (
    <div
      className="group flex h-full flex-col items-center rounded-lg border border-slate-200 bg-white/70 transition-colors hover:border-slate-300 hover:bg-white"
      key={index}
      data-component-alias={componentAlias}
    >
      <div className="relative h-6 w-full shrink-0 opacity-0 transition-opacity group-hover:opacity-100">
        <button
          type="button"
          aria-label="Remove component"
          className="drag-handle h-2 w-full cursor-grab rounded-t-md bg-slate-100 hover:bg-slate-200"
        />
        {deletable && (
          <button
            type="button"
            aria-label="Delete component"
            className="absolute right-1 top-0 size-5 rounded bg-red-500 text-xs text-white hover:bg-red-600"
            onClick={onDelete}
          >
            ×
          </button>
        )}
      </div>
      <div className="min-h-0 w-full flex-1 overflow-auto rounded-md p-2">
        {children}
      </div>
    </div>
  );
};

export const defaultGetLayout = (items: BoardItem[]): BoardItem[] =>
  items.map((item, index) => ({
    ...item,
    i: item.i || index.toString(),
    x: item.x ?? 0,
    y: item.y ?? 0,
    w: item.w ?? 4,
    h: item.h ?? 2,
  }));
