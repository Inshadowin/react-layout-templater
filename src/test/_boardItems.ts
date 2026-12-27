import { defaultComponentRegistry } from '../staticComponents';
import type { BoardItem } from '../types';

export default (): BoardItem[] => {
  const components = new Map(
    defaultComponentRegistry.map(component => [component.id, component])
  );
  const textArea = components.get('TextArea');
  const image = components.get('Image');
  const pop = components.get('Pop');
  if (!textArea || !image || !pop) return [];

  return [
    {
      i: 'pop-1',
      x: 4,
      y: 2,
      w: 4,
      h: 2,
      componentAlias: 'Pop',
      Component: pop.Component,
    },
    {
      i: 'text-1',
      x: 10,
      y: 2,
      w: 10,
      h: 4,
      componentAlias: 'TextArea',
      Component: textArea.Component,
    },
    {
      i: 'image-1',
      x: 4,
      y: 6,
      w: 6,
      h: 4,
      componentAlias: 'Image',
      Component: image.Component,
    },
  ];
};
