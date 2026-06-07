import React from 'react';
import CodeArea from '../components/Editor/CodeArea';
import ExecutionPanel from '../components/Editor/ExecutionPanel';

const EditorPage = () => {
  return (
    <div className="flex h-full overflow-hidden bg-themeBase text-themeText transition-colors">
      {/* Left side: Code Editor */}
      <div className="flex-1 border-r border-themeBorder overflow-hidden">
        <CodeArea />
      </div>

      {/* Right side: Input and Output */}
      <div className="w-[400px] flex flex-col overflow-hidden">
        <ExecutionPanel />
      </div>
    </div>
  );
};

export default EditorPage;
