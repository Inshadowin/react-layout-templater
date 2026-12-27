import type { BoardItem } from '../types';

export const getLayoutItemId = (item: BoardItem): string => item.i;

export const getBoardItemId = (item: BoardItem): string => item.i;
