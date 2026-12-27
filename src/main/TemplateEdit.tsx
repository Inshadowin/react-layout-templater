import React, { useCallback, useMemo, useRef, useState } from 'react';
import type { Dispatch, SetStateAction } from 'react';
import type { Layout } from 'react-grid-layout';

import Board from '../partials/Board';
import Selector from '../partials/Selector';
import { defaultGetLayout } from '../partials/boardFunctions';
import { defaultComponentRegistry } from '../staticComponents';
import type { BoardItem, ComponentDefinition, JsonValue } from '../types';

export type TemplateEditProps = {
  defaultClassName?: string;
  className?: string;
  boardClassName?: string;
  selectorClassName?: string;
  initialBoardItems?: BoardItem[];
  initialSelectorItems?: ComponentDefinition[];
  boardItems?: BoardItem[];
  onBoardItemsChange?: (items: BoardItem[]) => void;
  onLayoutChange?: (items: BoardItem[]) => void;
  selectorItems?: ComponentDefinition[];
  getLayout?: (items: BoardItem[]) => BoardItem[];
  getNewItemId?: (items: BoardItem[]) => string;
  processDrop?: typeof processDrop;
  processLayoutChange?: typeof processLayoutChange;
  BoardComponent?: React.ComponentType<React.ComponentProps<typeof Board>>;
  SelectorComponent?: React.ComponentType<React.ComponentProps<typeof Selector>>;
  selectorProps?: Record<string, unknown>;
  [key: string]: unknown;
};

const createItemId = (items: BoardItem[]): string => {
  const id = globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random()}`;
  return items.some(item => item.i === id) ? createItemId(items) : id;
};

export const processLayoutChange = (
  newLayout: Layout,
  oldBoardItems: BoardItem[],
  onLayoutChange?: (items: BoardItem[]) => void
): BoardItem[] => {
  if (!newLayout.length || !oldBoardItems.length) return oldBoardItems;

  const layoutById = new Map(newLayout.map(item => [item.i, item]));
  const updatedItems = oldBoardItems.map(item => {
    const updatedLayout = layoutById.get(item.i);
    return updatedLayout ? { ...item, ...updatedLayout } : item;
  });
  onLayoutChange?.(updatedItems);
  return updatedItems;
};

const getTransferredItemId = (event: Event): string | null => {
  if (!('dataTransfer' in event)) return null;

  const transfer = event.dataTransfer;
  if (
    typeof transfer !== 'object' ||
    transfer === null ||
    !('getData' in transfer) ||
    typeof transfer.getData !== 'function'
  ) {
    return null;
  }

  return (
    transfer.getData('application/x-react-layout-templater-component') ||
    transfer.getData('text/plain') ||
    null
  );
};

export const processDrop = (
  _event: Event,
  draggingItemId: string | null,
  selectorItems: ComponentDefinition[],
  setBoardItems: Dispatch<SetStateAction<BoardItem[]>>,
  getNewItemId: (items: BoardItem[]) => string,
  droppedItem?: BoardItem
): void => {
  const itemId = getTransferredItemId(_event) ?? draggingItemId;
  if (!itemId || !droppedItem) return;

  const definition = selectorItems.find(item => item.id === itemId);
  if (!definition) {
    console.error(`No component found for selector item "${itemId}".`);
    return;
  }

  const componentAlias = definition.alias ?? definition.id;
  setBoardItems(oldItems => [
    ...oldItems,
    {
      ...droppedItem,
      ...definition.layoutDefaults,
      i: getNewItemId(oldItems),
      x: droppedItem.x,
      y: droppedItem.y,
      Component: definition.Component,
      componentAlias,
    },
  ]);
};

const TemplateEdit = ({
  defaultClassName = 'flex min-h-screen w-full flex-col gap-4 p-4 lg:flex-row',
  className,
  boardClassName,
  selectorClassName,
  initialBoardItems = [],
  initialSelectorItems = defaultComponentRegistry,
  boardItems: controlledBoardItems,
  onBoardItemsChange,
  onLayoutChange,
  selectorItems,
  getLayout = defaultGetLayout,
  getNewItemId = createItemId,
  processDrop: processDropItems = processDrop,
  processLayoutChange: applyLayoutChange = processLayoutChange,
  BoardComponent = Board,
  SelectorComponent = Selector,
  selectorProps,
  ...rest
}: TemplateEditProps) => {
  const [uncontrolledBoardItems, setUncontrolledBoardItems] = useState(() =>
    getLayout(initialBoardItems)
  );
  const [stateSelectorItems] = useState(initialSelectorItems);
  const [draggingItem, setDraggingItem] = useState<string | null>(null);
  const boardItems = controlledBoardItems ?? uncontrolledBoardItems;
  const boardItemsRef = useRef(boardItems);
  boardItemsRef.current = boardItems;
  const thisSelectorItems = useMemo(
    () => selectorItems ?? stateSelectorItems,
    [selectorItems, stateSelectorItems]
  );

  const setBoardItems: Dispatch<SetStateAction<BoardItem[]>> = useCallback(
    action => {
      const nextItems =
        typeof action === 'function' ? action(boardItemsRef.current) : action;
      boardItemsRef.current = nextItems;
      if (controlledBoardItems === undefined) setUncontrolledBoardItems(nextItems);
      onBoardItemsChange?.(nextItems);
    },
    [controlledBoardItems, onBoardItemsChange]
  );

  const handleDelete = useCallback(
    (id: string) =>
      setBoardItems(oldItems => oldItems.filter(item => item.i !== id)),
    [setBoardItems]
  );
  const handleComponentPropChange = useCallback(
    (itemId: string, value: JsonValue) =>
      setBoardItems(oldItems =>
        oldItems.map(item =>
          item.i === itemId
            ? { ...item, props: { ...item.props, value } }
            : item
        )
      ),
    [setBoardItems]
  );
  const handleDrop = useCallback(
    (_layout: Layout, item: BoardItem | undefined, event: Event) => {
      if (!item) return;
      processDropItems(
        event,
        draggingItem,
        thisSelectorItems,
        setBoardItems,
        getNewItemId,
        item
      );
    },
    [
      draggingItem,
      getNewItemId,
      processDropItems,
      setBoardItems,
      thisSelectorItems,
    ]
  );
  const handleLayoutChange = useCallback(
    (layout: Layout) =>
      setBoardItems(oldItems =>
        applyLayoutChange(layout, oldItems, onLayoutChange)
      ),
    [applyLayoutChange, onLayoutChange, setBoardItems]
  );

  return (
    <div className={[defaultClassName, className].filter(Boolean).join(' ')}>
      <BoardComponent
        items={boardItems}
        className={boardClassName}
        onDrop={handleDrop}
        onItemDelete={handleDelete}
        onComponentPropChange={handleComponentPropChange}
        onLayoutChange={handleLayoutChange}
        isDragging={draggingItem !== null}
        {...rest}
      />
      <SelectorComponent
        {...selectorProps}
        items={thisSelectorItems}
        className={selectorClassName}
        onDragEnd={() => setDraggingItem(null)}
        onDragStart={(_event: React.DragEvent<HTMLDivElement>, id: string) =>
          setDraggingItem(id)
        }
      />
    </div>
  );
};

export default React.memo(TemplateEdit);
