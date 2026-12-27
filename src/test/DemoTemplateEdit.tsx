import React, { useCallback, useMemo } from 'react';
import TemplateEdit from '../main/TemplateEdit';
import getBoardItems from './_boardItems';
import getSelectorItems from './_selectorItems';

const DemoTemplateEdit = () => {
  const boardItems = useMemo(getBoardItems, []);
  const selectorItems = useMemo(getSelectorItems, []);
  const onLayoutChange = useCallback(
    (items: Parameters<NonNullable<
      React.ComponentProps<typeof TemplateEdit>['onLayoutChange']
    >>[0]) => console.log(items),
    []
  );

  return (
    <TemplateEdit
      initialBoardItems={boardItems}
      initialSelectorItems={selectorItems}
      onLayoutChange={onLayoutChange}
    />
  );
};

export default React.memo(DemoTemplateEdit);
