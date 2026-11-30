"use client";

import React, { useEffect, useRef } from "react";
import Editor, { OnMount } from "@monaco-editor/react";
import { InterpreterId, LanguageId } from "@/core/types";
import { LANGUAGES } from "@/core/i18n";

interface EdukaMonacoEditorProps {
  code: string;
  onChange: (value: string) => void;
  lang: LanguageId;
  hero: InterpreterId;
  activeLine: number | null;
  errorInfo: { line: number; message: string } | null;
  breakpoints: Set<number>;
  onToggleBreakpoint: (line: number) => void;
}

export default function EdukaMonacoEditor({
  code,
  onChange,
  lang,
  hero,
  activeLine,
  errorInfo,
  breakpoints,
  onToggleBreakpoint
}: EdukaMonacoEditorProps) {
  const editorRef = useRef<any>(null);
  const monacoRef = useRef<any>(null);
  const decorationsRef = useRef<string[]>([]);
  const completionProviderRef = useRef<any>(null);
  const bpCallbackRef = useRef(onToggleBreakpoint);
  bpCallbackRef.current = onToggleBreakpoint;

  const registerEdukaLanguage = (monaco: any, currentLang: LanguageId, currentHero: InterpreterId) => {
    const langId = "eduka-lang";
    if (!monaco.languages.getLanguages().some((l: any) => l.id === langId)) {
      monaco.languages.register({ id: langId });

      // Monarch tokenizer covering RU, RO, and EN keywords
      monaco.languages.setMonarchTokensProvider(langId, {
        ignoreCase: true,
        tokenizer: {
          root: [
            [/\{[^}]*\}/, "comment"],
            [/`[^']*'/, "string"],
            [/'[^']*'/, "string"],
            [/\b\d+\b/, "number"],
            [
              /(?<![А-Яа-яЁёA-Za-z0-9_])(Начало|Конец Процедура|Конец Если|Конец Повтори|Конец Пока|Конец|Процедура|Вызов|Если|Тогда|Иначе|Повтори|Раз|Пока|Делай|До|Не|Inceput|Sfarsit Procedura|Sfarsit Daca|Sfarsit Repeta|Sfarsit Cat|Sfarsit|Procedura|Apel|Daca|Atunci|Altfel|Repeta|Ori|Cat|Executa|Pana|Nu|Begin|End Procedure|End If|End Repeat|End While|End|Procedure|Call|If|Then|Else|Repeat|Times|While|Do|Until|Not)(?![А-Яа-яЁёA-Za-z0-9_])/iu,
              "keyword.control"
            ],
            [
              /(?<![А-Яа-яЁёA-Za-z0-9_])(Шаг|Прыжок|Поворот|Влево|Вправо|Вверх|Вниз|Поднять|Бросить|Обменять|Запомнить|Возврат|Забыть|Ждать|Pas|Salt|Rotire|Stanga|Dreapta|Sus|Jos|Ridica|Lasa|Schimb|Memorare|Intoarcere|Uitare|Asteapta|Step|Jump|Rotate|Left|Right|Up|Down|Pick|Drop|Swap|Memorize|Restore|Forget|Wait)(?![А-Яа-яЁёA-Za-z0-9_])/iu,
              "keyword.command"
            ],
            [
              /(?<![А-Яа-яЁёA-Za-z0-9_])(Будет Следовать Стена|Ячейка Содержит Букву|Карман Содержит Букву|Могу Вспомнить|Карман Содержит Прописную|Ячейка Содержит Прописную|Впереди Препятствие|Впереди Ловушка|Впереди Враг|Враг Рядом|На Цели|Край|Линия|Ячейка|Карман|Va Urma Perete|Celula Contine Litera|Buzunar Contine Litera|Tin Minte|Buzunar Contine Majuscula|Celula Contine Majuscula|Obstacol In Fata|Capcana In Fata|Inamic In Fata|Inamic Aproape|La Tinta|EMargine|ELinie|Celula|Buzunar|Border Will Follow|Cell Contains Letter|Pocket Contains Letter|Can Remember|Pocket Is Uppercase|Cell Is Uppercase|Obstacle Ahead|Hazard Ahead|Enemy Ahead|Enemy Near|At Goal|IsBorder|IsLine|Cell|Pocket)(?![А-Яа-яЁёA-Za-z0-9_])/iu,
              "type.identifier"
            ]
          ]
        }
      });

      monaco.editor.defineTheme("eduka-dark", {
        base: "vs-dark",
        inherit: true,
        rules: [
          { token: "comment", foreground: "64748B", fontStyle: "italic" },
          { token: "string", foreground: "FDE047", fontStyle: "bold" },
          { token: "number", foreground: "F472B6", fontStyle: "bold" },
          { token: "keyword.control", foreground: "38BDF8", fontStyle: "bold" },
          { token: "keyword.command", foreground: "34D399", fontStyle: "bold" },
          { token: "type.identifier", foreground: "C084FC", fontStyle: "bold" }
        ],
        colors: {
          "editor.background": "#090D16",
          "editor.lineHighlightBackground": "#1E293B80",
          "editorLineNumber.foreground": "#475569",
          "editorGutter.background": "#0D1322"
        }
      });
    }

    // Refresh autocomplete provider for current language & hero
    if (completionProviderRef.current) {
      completionProviderRef.current.dispose();
    }

    const kw = LANGUAGES[currentLang].keywords;
    completionProviderRef.current = monaco.languages.registerCompletionItemProvider(langId, {
      provideCompletionItems: (model: any, position: any) => {
        const word = model.getWordUntilPosition(position);
        const range = {
          startLineNumber: position.lineNumber,
          endLineNumber: position.lineNumber,
          startColumn: word.startColumn,
          endColumn: word.endColumn
        };

        const suggestions: any[] = [
          {
            label: `${kw.Begin} ... ${kw.End}`,
            kind: monaco.languages.CompletionItemKind.Snippet,
            insertText: `${kw.Begin}\n  $0\n${kw.End}`,
            insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
            detail: "Основной блок программы",
            range
          },
          {
            label: `${kw.Repeat} N ${kw.Times}`,
            kind: monaco.languages.CompletionItemKind.Snippet,
            insertText: `${kw.Repeat} \`\${1:4}' ${kw.Times}\n  $0\n${kw["End Repeat"]}`,
            insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
            detail: "Цикл со счётчиком",
            range
          },
          {
            label: `${kw.While} ... ${kw.Do}`,
            kind: monaco.languages.CompletionItemKind.Snippet,
            insertText: `${kw.While} ${kw.Not} ${kw.IsBorder} ${kw.Do}\n  $0\n${kw["End While"]}`,
            insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
            detail: "Цикл Пока",
            range
          },
          {
            label: `${kw.If} ... ${kw.Then}`,
            kind: monaco.languages.CompletionItemKind.Snippet,
            insertText: `${kw.If} \${1:${kw.IsEnemyAhead}} ${kw.Then}\n  \${2:${kw.Wait}}\n${kw.Else}\n  $0\n${kw["End If"]}`,
            insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
            detail: "Условное ветвление",
            range
          },
          {
            label: kw.Wait,
            kind: monaco.languages.CompletionItemKind.Keyword,
            insertText: kw.Wait,
            detail: "Мир 2.0: Пропустить 1 такт",
            range
          },
          {
            label: kw.IsEnemyAhead,
            kind: monaco.languages.CompletionItemKind.Constant,
            insertText: kw.IsEnemyAhead,
            detail: "Сенсор 2.0: Впереди патрульный враг",
            range
          },
          {
            label: kw.IsHazard,
            kind: monaco.languages.CompletionItemKind.Constant,
            insertText: kw.IsHazard,
            detail: "Сенсор 2.0: Впереди ловушка (шипы / яма / тонкий лёд)",
            range
          }
        ];

        const heroCmds =
          currentHero === "ant"
            ? [kw.Right, kw.Left, kw.Up, kw.Down, kw.IsBorder]
            : currentHero === "kng"
              ? [kw.Step, kw.Jump, kw.Rotate, kw.IsBorder, kw.IsLine]
              : [
                  kw.Step,
                  kw.Rotate,
                  kw.Pick,
                  kw.Drop,
                  kw.Swap,
                  `${kw.Memorize} \`Base'`,
                  `${kw.Restore} \`Base'`,
                  `${kw.Forget} \`Base'`,
                  kw["Border Will Follow"],
                  kw["Cell Contains Letter"],
                  kw["Pocket Contains Letter"]
                ];

        for (const cmd of heroCmds) {
          suggestions.push({
            label: cmd,
            kind: monaco.languages.CompletionItemKind.Function,
            insertText: cmd,
            detail: `Команда/Условие (${currentHero.toUpperCase()})`,
            range
          });
        }

        return { suggestions };
      }
    });
  };

  const handleEditorMount: OnMount = (editor, monaco) => {
    editorRef.current = editor;
    monacoRef.current = monaco;
    registerEdukaLanguage(monaco, lang, hero);
    monaco.editor.setTheme("eduka-dark");

    editor.onMouseDown((e: any) => {
      if (
        e.target.type === monaco.editor.MouseTargetType.GUTTER_GLYPH_MARGIN ||
        e.target.type === monaco.editor.MouseTargetType.GUTTER_LINE_NUMBERS
      ) {
        const line = e.target.position?.lineNumber;
        if (line) {
          bpCallbackRef.current(line);
        }
      }
    });
  };

  useEffect(() => {
    if (monacoRef.current) {
      registerEdukaLanguage(monacoRef.current, lang, hero);
    }
  }, [lang, hero]);

  // Update decorations (active execution line, error line, breakpoints) and markers
  useEffect(() => {
    const editor = editorRef.current;
    const monaco = monacoRef.current;
    if (!editor || !monaco) return;

    const newDecos: any[] = [];

    breakpoints.forEach((lineNum) => {
      newDecos.push({
        range: new monaco.Range(lineNum, 1, lineNum, 1),
        options: {
          isWholeLine: false,
          glyphMarginClassName: "eduka-bp-glyph"
        }
      });
    });

    if (activeLine && activeLine > 0) {
      newDecos.push({
        range: new monaco.Range(activeLine, 1, activeLine, 1),
        options: {
          isWholeLine: true,
          className: "eduka-active-line-highlight"
        }
      });
    }

    if (errorInfo && errorInfo.line > 0) {
      newDecos.push({
        range: new monaco.Range(errorInfo.line, 1, errorInfo.line, 1),
        options: {
          isWholeLine: true,
          className: "eduka-error-line-highlight"
        }
      });
    }

    decorationsRef.current = editor.deltaDecorations(decorationsRef.current, newDecos);

    const model = editor.getModel();
    if (model) {
      if (errorInfo) {
        monaco.editor.setModelMarkers(model, "eduka-vm", [
          {
            startLineNumber: errorInfo.line,
            startColumn: 1,
            endLineNumber: errorInfo.line,
            endColumn: 100,
            message: errorInfo.message,
            severity: monaco.MarkerSeverity.Error
          }
        ]);
      } else {
        monaco.editor.setModelMarkers(model, "eduka-vm", []);
      }
    }
  }, [activeLine, errorInfo, breakpoints, code]);

  return (
    <div className="relative flex-1 w-full h-full min-h-[340px]">
      <Editor
        height="100%"
        defaultLanguage="eduka-lang"
        language="eduka-lang"
        theme="eduka-dark"
        value={code}
        onChange={(v) => onChange(v ?? "")}
        onMount={handleEditorMount}
        options={{
          fontSize: 13.5,
          fontFamily: "'JetBrains Mono', 'Fira Code', Consolas, monospace",
          lineHeight: 22,
          minimap: { enabled: false },
          glyphMargin: true,
          scrollBeyondLastLine: false,
          automaticLayout: true,
          tabSize: 2,
          wordWrap: "on",
          padding: { top: 10, bottom: 10 }
        }}
      />
    </div>
  );
}
