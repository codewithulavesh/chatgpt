import loader from "@monaco-editor/loader";

type MonacoNamespace = typeof import("monaco-editor");

let monacoPromise: Promise<MonacoNamespace> | null = null;

export async function initMonaco(): Promise<MonacoNamespace> {
  if (!monacoPromise) {
    monacoPromise = loader.init().then((monaco) => {
      registerDartLanguage(monaco);
      return monaco;
    });
  }
  return monacoPromise;
}

export type { MonacoNamespace };

function registerDartLanguage(monaco: MonacoNamespace): void {
  if (monaco.languages.getLanguages().some((l) => l.id === "dart")) {
    return;
  }

  monaco.languages.register({ id: "dart" });

  monaco.languages.setMonarchTokensProvider("dart", {
    keywords: [
      "abstract", "as", "assert", "async", "await", "break", "case", "catch", "class",
      "const", "continue", "covariant", "default", "deferred", "do", "dynamic", "else",
      "enum", "export", "extends", "extension", "external", "factory", "false", "final",
      "finally", "for", "Function", "get", "hide", "if", "implements", "import", "in",
      "interface", "is", "late", "library", "mixin", "new", "null", "on", "operator",
      "part", "required", "rethrow", "return", "sealed", "set", "show", "static",
      "super", "switch", "sync", "this", "throw", "true", "try", "typedef", "var",
      "void", "while", "with", "yield",
    ],
    typeKeywords: ["int", "double", "String", "bool", "num", "List", "Map", "Set"],

    operators: [
      "=", ">", "<", "!", "~", "?", ":", "==", "<=", ">=", "!=", "&&", "||", "++",
      "--", "+=", "-=", "*=", "/=", "%=", "&=", "|=", "^=", "<<=", ">>=", ">>>",
      "..", "...", "??", "?.",
    ],

    symbols: /[=><!~?:&|+\-*\/\^%]+/,

    escapes: /\\(?:[abfnrtv\\"']|x[0-9A-Fa-f]{1,4}|u[0-9A-Fa-f]{4})/,

    tokenizer: {
      root: [
        [/^\s*import\s/, "keyword", "@import"],
        [/[a-zA-Z_$][\w$]*/, { cases: { "@keywords": "keyword", "@typeKeywords": "type", "@default": "identifier" } }],
        [/@[a-zA-Z_$][\w$]*/, "annotation"],
        [/\d*\.\d+([eE][\-+]?\d+)?/, "number.float"],
        [/0[xX][0-9a-fA-F_]+/, "number.hex"],
        [/\d+/, "number"],
        [/r?'''/, "string", "@tripleSingleString"],
        [/r?"""/, "string", "@tripleDoubleString"],
        [/r?'([^'\\]|\\.)*$/, "string.invalid"],
        [/r?"/, "string", "@doubleString"],
        [/r?'/, "string", "@singleString"],
        [/\/\/.*$/, "comment"],
        [/\/\*/, "comment", "@blockComment"],
        [/@symbols/, { cases: { "@operators": "operator", "@default": "" } }],
        [/[{}()\[\]]/, "@brackets"],
        [/[;,.]/, "delimiter"],
      ],
      import: [
        [/;$/, "keyword", "@pop"],
        [/./, "identifier"],
      ],
      tripleSingleString: [
        [/[^']+/, "string"],
        [/\\./, "string.escape"],
        [/'''/, "string", "@pop"],
      ],
      tripleDoubleString: [
        [/^"""/, "string", "@pop"],
        [/.*/, "string"],
      ],
      doubleString: [
        [/[^\\"]+/, "string"],
        [/@escapes/, "string.escape"],
        [/\\./, "string.escape.invalid"],
        [/"/, "string", "@pop"],
      ],
      singleString: [
        [/[^\\']+/, "string"],
        [/@escapes/, "string.escape"],
        [/\\./, "string.escape.invalid"],
        [/'/, "string", "@pop"],
      ],
      blockComment: [
        [/[^*/]+/, "comment"],
        [/\*\//, "comment", "@pop"],
        [/[*/]/, "comment"],
      ],
    },
  });

  monaco.languages.setLanguageConfiguration("dart", {
    comments: {
      lineComment: "//",
      blockComment: ["/*", "*/"],
    },
    brackets: [
      ["{", "}"],
      ["[", "]"],
      ["(", ")"],
    ],
    autoClosingPairs: [
      { open: "{", close: "}" },
      { open: "[", close: "]" },
      { open: "(", close: ")" },
      { open: '"', close: '"', notIn: ["string"] },
      { open: "'", close: "'", notIn: ["string"] },
      { open: "`", close: "`", notIn: ["string"] },
    ],
    surroundingPairs: [
      { open: "{", close: "}" },
      { open: "[", close: "]" },
      { open: "(", close: ")" },
      { open: '"', close: '"' },
      { open: "'", close: "'" },
      { open: "`", close: "`" },
    ],
    indentationRules: {
      increaseIndentPattern:
        /^\s*(?:.*\{[^}"']*|\([^)"']*|\[[^\]"'].*)$/,
      decreaseIndentPattern: /^\s*[}\])]/,
    },
  });

  monaco.editor.defineTheme("flutterforge-dark", {
    base: "vs-dark",
    inherit: true,
    rules: [
      { token: "comment", foreground: "64748b", fontStyle: "italic" },
      { token: "keyword", foreground: "EA4492" },
      { token: "type", foreground: "428CD4" },
      { token: "string", foreground: "22c55e" },
      { token: "number", foreground: "f59e0b" },
      { token: "annotation", foreground: "FF9CDA" },
      { token: "operator", foreground: "94a3b8" },
    ],
    colors: {
      "editor.background": "#011221",
      "editor.foreground": "#e2e8f0",
      "editorLineNumber.foreground": "#334155",
      "editorLineNumber.activeForeground": "#428CD4",
      "editor.selectionBackground": "#004E9A55",
      "editor.lineHighlightBackground": "#041B2D88",
      "editorCursor.foreground": "#EA4492",
    },
  });
}
