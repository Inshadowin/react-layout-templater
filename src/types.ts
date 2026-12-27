import type { ComponentType, ReactNode } from 'react';
import type { LayoutItem } from 'react-grid-layout';

export type ComponentProps = Record<string, unknown>;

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
};

export type BookFile = {
  format: 'react-layout-templater/book';
  version: 1;
  name: string;
  pages: BookPage[];
};
