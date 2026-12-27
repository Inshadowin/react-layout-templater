import type { ComponentType, ReactNode } from 'react';
import type { LayoutItem } from 'react-grid-layout';

export type JsonValue =
  | string
  | number
  | boolean
  | null
  | JsonValue[]
  | { [key: string]: JsonValue };

export type PageValues = Record<string, Record<string, JsonValue>>;

export type ComponentProps = Record<string, unknown> & {
  value?: JsonValue;
  onValueChange?: (value: JsonValue) => void;
};

export type BoardItem = LayoutItem & {
  Component?: ComponentType<ComponentProps>;
  componentAlias?: string;
  props?: ComponentProps;
  deletable?: boolean;
};

export type ComponentDefinition = {
  id: string;
  alias?: string;
  Component: ComponentType<ComponentProps>;
  preview?: ReactNode;
  layoutDefaults?: Partial<LayoutItem>;
};

export type SavedBoardItem = Omit<BoardItem, 'Component'> & {
  componentAlias: string;
};

export type TemplateFile = {
  format: 'react-layout-templater/template';
  version: 1;
  name: string;
  items: SavedBoardItem[];
};

export type BookPage = {
  id: string;
  name: string;
  template: TemplateFile;
  values?: PageValues;
};

export type BookFile = {
  format: 'react-layout-templater/book';
  version: 1;
  name: string;
  pages: BookPage[];
};
