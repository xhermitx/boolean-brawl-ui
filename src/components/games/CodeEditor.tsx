import { useRef } from "react";
import Editor, { OnMount, Monaco } from "@monaco-editor/react";
import { editor } from "monaco-editor";

interface CodeEditorProps {
  defaultValue?: string;
  value?: string;
  onChange?: (value: string | undefined) => void;
  language?: string;
  height?: string;
  readOnly?: boolean;
}

export const CodeEditor = ({
  defaultValue = "",
  value,
  onChange,
  language = "javascript",
  height = "400px",
  readOnly = false,
}: CodeEditorProps) => {
  const editorRef = useRef<editor.IStandaloneCodeEditor | null>(null);

  const handleEditorDidMount: OnMount = (editor, monaco) => {
    editorRef.current = editor;
    
    // Configure the editor theme to match our design system
    monaco.editor.defineTheme("boolean-brawl", {
      base: "vs-dark",
      inherit: true,
      rules: [
        { token: "comment", foreground: "6A7A8A", fontStyle: "italic" },
        { token: "keyword", foreground: "00D4FF" }, // primary color
        { token: "string", foreground: "A855F7" },  // secondary color
        { token: "number", foreground: "22D3EE" },
        { token: "function", foreground: "34D399" },
        { token: "variable", foreground: "E0F2FE" },
      ],
      colors: {
        "editor.background": "#0D1117",
        "editor.foreground": "#E0F2FE",
        "editor.lineHighlightBackground": "#161B22",
        "editor.selectionBackground": "#1E3A5F",
        "editorCursor.foreground": "#00D4FF",
        "editorLineNumber.foreground": "#6A7A8A",
        "editorLineNumber.activeForeground": "#00D4FF",
        "editorWidget.background": "#161B22",
        "editorWidget.border": "#30363D",
        "input.background": "#0D1117",
        "input.border": "#30363D",
        "scrollbar.shadow": "#0000",
        "scrollbarSlider.background": "#484F5830",
        "scrollbarSlider.hoverBackground": "#484F5850",
        "scrollbarSlider.activeBackground": "#484F5870",
      },
    });
    monaco.editor.setTheme("boolean-brawl");

    // Configure JavaScript/TypeScript defaults for game code
    monaco.languages.typescript.javascriptDefaults.setDiagnosticsOptions({
      noSemanticValidation: true,
      noSyntaxValidation: false,
    });
  };

  return (
    <div className="rounded-lg overflow-hidden border border-border bg-[#0D1117]">
      <div className="flex items-center justify-between px-4 py-2 bg-card border-b border-border">
        <span className="text-sm font-medium text-muted-foreground">
          Your Code
        </span>
        <span className="text-xs px-2 py-1 rounded bg-primary/20 text-primary border border-primary/30">
          {language.toUpperCase()}
        </span>
      </div>
      <Editor
        height={height}
        language={language}
        value={value}
        defaultValue={defaultValue}
        onChange={onChange}
        onMount={handleEditorDidMount}
        options={{
          minimap: { enabled: false },
          fontSize: 14,
          fontFamily: "'Fira Code', 'Cascadia Code', monospace",
          fontLigatures: true,
          lineNumbers: "on",
          roundedSelection: true,
          scrollBeyondLastLine: false,
          padding: { top: 16, bottom: 16 },
          readOnly,
          automaticLayout: true,
          tabSize: 2,
          wordWrap: "on",
          suggest: {
            showKeywords: true,
            showSnippets: true,
          },
        }}
      />
    </div>
  );
};
