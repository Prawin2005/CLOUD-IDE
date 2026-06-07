import React, { useEffect, useRef } from 'react';
import * as monaco from 'monaco-editor';
import { useAetherStore } from '../../store/useAetherStore';

const MonacoEditor = ({ value, onChange, language }) => {
  const containerRef = useRef(null);
  const monacoInstance = useRef(null);
  const { fontSize, wordWrap, minimap, lineNumbers, theme } = useAetherStore();

  useEffect(() => {
    if (containerRef.current) {
      // 1. Initialize Editor
      monacoInstance.current = monaco.editor.create(containerRef.current, {
        value: value,
        language: language === 'cpp' ? 'cpp' : language,
        theme: theme === 'Light' ? 'vs' : 'vs-dark',
        automaticLayout: false, // CRITICAL: Disable internal observer to prevent loop
        minimap: { enabled: minimap },
        fontSize: fontSize,
        wordWrap: wordWrap,
        lineNumbers: lineNumbers,
        padding: { top: 16 },
        scrollBeyondLastLine: false,
        fontFamily: "'JetBrains Mono', monospace",
        fixedOverflowWidgets: true, // Prevents widgets from triggering parent scroll
      });

      // 2. Handle Content Changes
      const changeListener = monacoInstance.current.onDidChangeModelContent(() => {
        const newValue = monacoInstance.current.getValue();
        onChange(newValue);
      });

      // 3. Robust Resize Handling
      let rafId = null;
      const resizeObserver = new ResizeObserver(() => {
        // Use requestAnimationFrame to defer layout until the next frame.
        // This prevents the "ResizeObserver loop" error by ensuring the 
        // layout change doesn't happen in the same execution context as the resize detection.
        if (rafId) cancelAnimationFrame(rafId);
        rafId = requestAnimationFrame(() => {
          if (monacoInstance.current) {
            monacoInstance.current.layout();
          }
        });
      });

      resizeObserver.observe(containerRef.current);

      // Cleanup
      return () => {
        if (rafId) cancelAnimationFrame(rafId);
        resizeObserver.disconnect();
        changeListener.dispose();
        if (monacoInstance.current) {
          monacoInstance.current.dispose();
        }
      };
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Intentionally mount-only: re-running would destroy & recreate the Monaco instance

  // Handle Language Changes
  useEffect(() => {
    if (monacoInstance.current) {
      const model = monacoInstance.current.getModel();
      if (model && language) {
        monaco.editor.setModelLanguage(model, language === 'cpp' ? 'cpp' : language);
      }
    }
  }, [language]);

  // Handle Value Changes from Props (only if different from current editor value)
  useEffect(() => {
    if (monacoInstance.current) {
      const currentValue = monacoInstance.current.getValue();
      if (value !== currentValue) {
        monacoInstance.current.setValue(value);
      }
    }
  }, [value]);

  // Handle Dynamic Editor Options Updates
  useEffect(() => {
    if (monacoInstance.current) {
      monacoInstance.current.updateOptions({
        fontSize: fontSize,
        wordWrap: wordWrap,
        minimap: { enabled: minimap },
        lineNumbers: lineNumbers
      });
      monaco.editor.setTheme(theme === 'Light' ? 'vs' : 'vs-dark');
    }
  }, [fontSize, wordWrap, minimap, lineNumbers, theme]);

  return (
    <div 
      ref={containerRef} 
      className="h-full w-full" 
      style={{ 
        contain: 'strict', // Prevents internal layout changes from affecting parent
        overflow: 'hidden', 
        position: 'relative' 
      }} 
    />
  );
};

export default MonacoEditor;
