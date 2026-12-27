import {
  Blank,
  Button,
  Card,
  Divider,
  Heading,
  Image,
  Input,
  Link,
  Paragraph,
  Picture,
  Pop,
  Spin,
  Spacer,
  TextArea,
} from './components';
import type { ComponentType } from 'react';
import type { ComponentDefinition, ComponentProps } from '../types';

export const defaultComponentRegistry: ComponentDefinition[] = [
  { id: 'Blank', alias: 'Blank', Component: Blank, preview: 'Blank' },
  { id: 'Button', alias: 'Button', Component: Button, preview: 'Button' },
  { id: 'Card', alias: 'Card', Component: Card, preview: 'Card' },
  { id: 'Divider', alias: 'Divider', Component: Divider, preview: 'Divider' },
  { id: 'Heading', alias: 'Heading', Component: Heading, preview: 'Heading' },
  { id: 'Image', alias: 'Image', Component: Image, preview: 'Image' },
  { id: 'Input', alias: 'Input', Component: Input, preview: 'Input' },
  { id: 'Link', alias: 'Link', Component: Link, preview: 'Link' },
  {
    id: 'Paragraph',
    alias: 'Paragraph',
    Component: Paragraph,
    preview: 'Paragraph',
  },
  { id: 'Picture', alias: 'Picture', Component: Picture, preview: 'Picture' },
  { id: 'Pop', alias: 'Pop', Component: Pop, preview: 'Expandable details' },
  { id: 'Spacer', alias: 'Spacer', Component: Spacer, preview: 'Spacer' },
  { id: 'Spin', alias: 'Spin', Component: Spin, preview: 'Spinner' },
  { id: 'TextArea', alias: 'TextArea', Component: TextArea, preview: 'Text area' },
];

const getComponents = (): Record<
  string,
  ComponentType<ComponentProps>
> =>
  Object.fromEntries(
    defaultComponentRegistry.map(({ id, Component }) => [id, Component])
  );

export default getComponents;
