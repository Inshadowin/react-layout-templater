import React from 'react';
import TemplateMain from '../main/TemplateMain';
import { defaultComponentRegistry } from '../staticComponents';

const DemoTemplatesView = () => (
  <TemplateMain components={defaultComponentRegistry} />
);

export default React.memo(DemoTemplatesView);
