import React, { createContext, useContext, useRef } from 'react';
import { useAetherStore } from '../store/useAetherStore';

const EditorContext = createContext(null);

export const EditorProvider = ({ children }) => {
  const editorRef = useRef(null);
  const { language, userInput } = useAetherStore();

  return (
    <EditorContext.Provider value={{ language, editorRef, userInput }}>
      {children}
    </EditorContext.Provider>
  );
};

export const useEditor = () => useContext(EditorContext);
