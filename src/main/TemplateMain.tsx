import React, { useState } from 'react';
import TemplatesLoader from './TemplatesLoader';
import TemplatesViewList from './TemplatesViewList';
import type { ComponentDefinition, TemplateFile } from '../types';

export type TemplateMainProps = {
  components: ComponentDefinition[];
  defaultDataSource?: TemplateFile[];
};

const TemplateMain = ({
  components,
  defaultDataSource = [],
}: TemplateMainProps) => {
  const [dataSource, setDataSource] = useState(defaultDataSource);

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-4 p-6">
      <TemplatesLoader
        components={components}
        onLoad={(_items, template) =>
          setDataSource(current => [...current, template])
        }
      />
      <TemplatesViewList dataSource={dataSource} />
    </main>
  );
};

export default React.memo(TemplateMain);
