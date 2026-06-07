import React from 'react';
import MonacoEditor from './MonacoEditor';
import { useAetherStore } from '../../store/useAetherStore';
import { getLanguageIcon } from './LanguageIcons';

const CodeArea = () => {
  const { code, setCode, language } = useAetherStore();

  return (
    <div className="h-full w-full flex flex-col overflow-hidden">
      <div className="flex items-center gap-2 px-4 py-2 bg-themePanel border-b border-themeBorder transition-colors">
        <span className="text-xs font-semibold text-themeTextSecondary">Editor</span>
        <div className="h-4 w-[1px] bg-themeBorder mx-2" />
        <div className="flex items-center gap-1.5">
          {getLanguageIcon(language)}
          <span className="text-xs text-themeAccentBlue font-mono font-semibold uppercase">{language}</span>
        </div>
      </div>
      <div className="flex-1 overflow-hidden">
        <MonacoEditor 
          value={code}
          onChange={(newCode) => setCode(newCode)}
          language={language}
        />
      </div>
    </div>
  );
};

export default CodeArea;
