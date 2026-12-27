import React, { useMemo } from 'react';
import {
  default as GridLayout,
  noCompactor,
  useContainerWidth,
  type GridLayoutProps,
  type Layout,
} from 'react-grid-layout';

import { defaultLayoutItemRender } from './boardFunctions';
import { getBoardItemId } from '../functions/accesors';
import type { BoardItem, JsonValue } from '../types';

export type BoardProps = {
  empty?: React.ReactNode;
  className?: string;
  defaultClassName?: string;
  items: BoardItem[];
  layoutItemRender?: typeof defaultLayoutItemRender;
  onDrop?: (layout: Layout, item: BoardItem | undefined, event: Event) => void;
  onItemDelete?: (id: string) => void;
  onComponentPropChange?: (itemId: string, value: JsonValue) => void;
  onLayoutChange?: (layout: Layout) => void;
  isDragging?: boolean;
  GridComponent?: React.ComponentType<GridLayoutProps>;
  [key: string]: unknown;
};

const Board = ({
  empty = (
    <p className="text-sm font-medium text-slate-500">
      Drag a component here to start building your page.
    </p>
  ),
  className,
  defaultClassName = 'relative flex min-h-96 flex-1 flex-col rounded-panel border border-slate-200 bg-white p-4 shadow-sm',
  items,
  layoutItemRender = defaultLayoutItemRender,
  onDrop,
  onItemDelete,
  onComponentPropChange,
  onLayoutChange,
  isDragging = false,
  GridComponent: Grid = GridLayout,
  ...gridProps
}: BoardProps) => {
  const { width, containerRef, mounted } = useContainerWidth({
    measureBeforeMount: true,
  });
  const renderedItems = useMemo(
    () =>
      items.map(item => {
        const onDelete = onItemDelete
          ? () => onItemDelete(getBoardItemId(item))
          : undefined;
        return layoutItemRender(item.i, {
          ...item,
          onDelete,
          onValueChange: value => onComponentPropChange?.(item.i, value),
        });
      }),
    [items, layoutItemRender, onComponentPropChange, onItemDelete]
  );

  return (
    <div
      ref={containerRef}
      className={[defaultClassName, className].filter(Boolean).join(' ')}
    >
      {mounted && (
        <Grid
          {...gridProps}
          className={[
            'min-h-80 flex-1 transition-colors',
            isDragging ? 'bg-slate-50' : '',
          ]
            .filter(Boolean)
            .join(' ')}
          width={width}
          layout={items}
          autoSize={false}
          gridConfig={{
            cols: 30,
            rowHeight: 50,
            margin: [8, 8],
            containerPadding: [0, 0],
          }}
          dragConfig={{ enabled: true, handle: '.drag-handle' }}
          resizeConfig={{ enabled: true }}
          dropConfig={{ enabled: true, defaultItem: { w: 4, h: 2 } }}
          compactor={noCompactor}
          onDrop={onDrop}
          onLayoutChange={onLayoutChange}
        >
          {renderedItems}
        </Grid>
      )}
      {items.length === 0 && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          {empty}
        </div>
      )}
    </div>
  );
};

export default React.memo(Board);
