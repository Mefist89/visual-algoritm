"use client";

import React, { useEffect, useRef } from "react";
import Editor, { OnMount } from "@monaco-editor/react";
import { InterpreterId, LanguageId } from "@/core/types";
import { LANGUAGES } from "@/core/i18n";

export interface EdukaEditorHandle {
  insertSnippet: (snippet: string, options?: { inline?: boolean }) => void;
}

interface EdukaMonacoEditorProps {
  code: string;
  onChange: (value: string) => void;
  lang: LanguageId;
  hero: InterpreterId;
  activeLine: number | null;
  errorInfo: { line: number; message: string } | null;
  breakpoints: Set<number>;
  onToggleBreakpoint: (line: number) => void;
  onReady?: (handle: EdukaEditorHandle | null) => void;
}

export default function EdukaMonacoEditor({
  code,
  onChange,
  lang,
  hero,
  activeLine,
  errorInfo,
  breakpoints,
  onToggleBreakpoint,
  onReady
}: EdukaMonacoEditorProps) {
  const editorRef = useRef<any>(null);
  const monacoRef = useRef<any>(null);
  const decorationsRef = useRef<string[]>([]);
  const completionProviderRef = useRef<any>(null);
  const bpCallbackRef = useRef(onToggleBreakpoint);
  bpCallbackRef.current = onToggleBreakpoint;
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;
  const onReadyRef = useRef(onReady);
  onReadyRef.current = onReady;
  const codeRef = useRef(code);
  codeRef.current = code;

  useEffect(() => {
    const handle: EdukaEditorHandle = {
      insertSnippet(snippet: string, options?: { inline?: boolean }) {
        const editor = editorRef.current;
        const monaco = monacoRef.current;
        if (!editor || !monaco) {
          onChangeRef.current(codeRef.current.trim().length > 0 ? `${codeRef.current}\n${snippet}` : snippet);
          return;
        }

        const model = editor.getModel();
        if (!model) return;

        const fullText: string = model.getValue();
        const kw = LANGUAGES.ro.keywords;
        const isInline = Boolean(options?.inline);
        const isMainBlock = /^\s*(Inceput|Început|Begin|Начало)\b/i.test(snippet);

        const replaceAllAndPlaceCursor = (newText: string, lineNumber: number, column: number) => {
          const fullRange = model.getFullModelRange();
          editor.executeEdits("eduka-palette", [{ range: fullRange, text: newText, forceMoveMarkers: true }]);
          onChangeRef.current(model.getValue());
          editor.setPosition({ lineNumber, column });
          editor.revealPositionInCenterIfOutsideViewport({ lineNumber, column });
          editor.focus();
        };

        // Case 1: Completely empty editor
        if (fullText.trim().length === 0) {
          if (isMainBlock) {
            const text = `${kw.Begin}\n  \n${kw.End}`;
            replaceAllAndPlaceCursor(text, 2, 3);
            return;
          }
          const snippetLines = snippet.split("\n");
          const indented = snippetLines.map((l) => `  ${l}`).join("\n");
          const text = `${kw.Begin}\n${indented}\n${kw.End}`;
          const emptyBodyIdx = snippetLines.findIndex((l, i) => i > 0 && l.trim() === "");
          const targetLine = emptyBodyIdx >= 0 ? 2 + emptyBodyIdx : 1 + snippetLines.length;
          const targetCol = emptyBodyIdx >= 0 ? 5 : (snippetLines[snippetLines.length - 1]?.length || 0) + 3;
          replaceAllAndPlaceCursor(text, targetLine, targetCol);
          return;
        }

        // Case 2: Inline insertion (for Conditions like EMargine, Inamic In Fata)
        if (isInline) {
          const selection = editor.getSelection();
          if (selection) {
            editor.executeEdits("eduka-palette", [{ range: selection, text: snippet, forceMoveMarkers: true }]);
            onChangeRef.current(model.getValue());
            editor.focus();
          }
          return;
        }

        // Case 3: Smart block/command insertion inside Inceput ... Sfarsit
        const lineCount = model.getLineCount();
        const lines: string[] = [];
        for (let i = 1; i <= lineCount; i++) {
          lines.push(model.getLineContent(i));
        }

        const beginLineIdx = lines.findIndex((l) => /^\s*(Inceput|Început|Begin|Начало)\s*$/i.test(l));
        let endLineIdx = -1;
        for (let i = lines.length - 1; i >= 0; i--) {
          if (/^\s*(Sfarsit|Sfârșit|End|Конец)\s*$/i.test(lines[i])) {
            endLineIdx = i;
            break;
          }
        }

        if (isMainBlock && beginLineIdx >= 0 && endLineIdx > beginLineIdx) {
          const focusLine = Math.min(endLineIdx, beginLineIdx + 2);
          editor.setPosition({ lineNumber: focusLine, column: model.getLineMaxColumn(focusLine) });
          editor.focus();
          return;
        }

        const pos = editor.getPosition() || { lineNumber: lineCount, column: 1 };
        let targetLineNum = pos.lineNumber;

        if (beginLineIdx >= 0 && endLineIdx > beginLineIdx) {
          const beginLine1 = beginLineIdx + 1;
          const endLine1 = endLineIdx + 1;
          if (targetLineNum <= beginLine1 || targetLineNum >= endLine1) {
            targetLineNum = endLine1 - 1;
          }
        }

        const curLineText = model.getLineContent(targetLineNum);
        const curTrimmed = curLineText.trim();
        const existingIndentMatch = curLineText.match(/^(\s*)/);
        let indent = existingIndentMatch ? existingIndentMatch[1] : "";
        if (indent.length < 2 && beginLineIdx >= 0 && endLineIdx > beginLineIdx) {
          indent = "  ";
        }

        const snippetLines = snippet.split("\n");
        const indentedSnippet = snippetLines.map((l) => `${indent}${l}`).join("\n");
        const emptyBodyIdx = snippetLines.findIndex((l, i) => i > 0 && l.trim() === "");

        if (curTrimmed.length === 0 && targetLineNum > beginLineIdx + 1) {
          const lineRange = new monaco.Range(targetLineNum, 1, targetLineNum, curLineText.length + 1);
          editor.executeEdits("eduka-palette", [{ range: lineRange, text: indentedSnippet, forceMoveMarkers: true }]);
          const newCursorLine =
            emptyBodyIdx >= 0 ? targetLineNum + emptyBodyIdx : targetLineNum + snippetLines.length - 1;
          const newCursorCol =
            emptyBodyIdx >= 0
              ? indent.length + 3
              : indent.length + (snippetLines[snippetLines.length - 1]?.length || 0) + 1;
          onChangeRef.current(model.getValue());
          editor.setPosition({ lineNumber: newCursorLine, column: newCursorCol });
          editor.focus();
        } else {
          const endCol = model.getLineMaxColumn(targetLineNum);
          const insertRange = new monaco.Range(targetLineNum, endCol, targetLineNum, endCol);
          editor.executeEdits("eduka-palette", [
            { range: insertRange, text: `\n${indentedSnippet}`, forceMoveMarkers: true }
          ]);
          const insertedStartLine = targetLineNum + 1;
          const newCursorLine =
            emptyBodyIdx >= 0 ? insertedStartLine + emptyBodyIdx : insertedStartLine + snippetLines.length - 1;
          const newCursorCol =
            emptyBodyIdx >= 0
              ? indent.length + 3
              : indent.length + (snippetLines[snippetLines.length - 1]?.length || 0) + 1;
          onChangeRef.current(model.getValue());
          editor.setPosition({ lineNumber: newCursorLine, column: newCursorCol });
          editor.focus();
        }
      }
    };
    onReadyRef.current?.(handle);
    return () => {
      onReadyRef.current?.(null);
    };
  }, []);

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
              /(?<![А-Яа-яЁёĂÂÎȘȚăâîșțŞŢşţA-Za-z0-9_])(Начало|Конец Процедура|Конец Если|Конец Повтори|Конец Пока|Конец|Процедура|Вызов|Если|Тогда|Иначе|Повтори|Раз|Пока|Делай|До|Не|Inceput|Început|Sfarsit Procedura|Sfârșit Procedură|Sfarsit Daca|Sfârșit Dacă|Sfarsit Repeta|Sfârșit Repetă|Sfarsit Cat|Sfârșit Cât|Sfarsit|Sfârșit|Procedura|Procedură|Apel|Daca|Dacă|Atunci|Altfel|Repeta|Repetă|Ori|Cat|Cât|Executa|Execută|Pana|Până|Nu|Begin|End Procedure|End If|End Repeat|End While|End|Procedure|Call|If|Then|Else|Repeat|Times|While|Do|Until|Not)(?![А-Яа-яЁёĂÂÎȘȚăâîșțŞŢşţA-Za-z0-9_])/iu,
              "keyword.control"
            ],
            [
              /(?<![А-Яа-яЁёĂÂÎȘȚăâîșțŞŢşţA-Za-z0-9_])(Шаг|Прыжок|Поворот|Влево|Вправо|Вверх|Вниз|Поднять|Бросить|Обменять|Запомнить|Возврат|Забыть|Ждать|Pas|Salt|Rotire|Stanga|Stânga|Dreapta|Sus|Jos|Ridica|Ridică|Lasa|Lasă|Schimb|Memorare|Intoarcere|Întoarcere|Uitare|Asteapta|Așteaptă|Step|Jump|Rotate|Left|Right|Up|Down|Pick|Drop|Swap|Memorize|Restore|Forget|Wait)(?![А-Яа-яЁёĂÂÎȘȚăâîșțŞŢşţA-Za-z0-9_])/iu,
              "keyword.command"
            ],
            [
              /(?<![А-Яа-яЁёĂÂÎȘȚăâîșțŞŢşţA-Za-z0-9_])(Будет Следовать Стена|Ячейка Содержит Букву|Карман Содержит Букву|Могу Вспомнить|Карман Содержит Прописную|Ячейка Содержит Прописную|Впереди Препятствие|Впереди Ловушка|Впереди Враг|Враг Рядом|На Цели|Край|Линия|Ячейка|Карман|Va Urma Perete|Celula Contine Litera|Celulă Conține Literă|Buzunar Contine Litera|Buzunar Conține Literă|Tin Minte|Țin Minte|Buzunar Contine Majuscula|Celula Contine Majuscula|Obstacol In Fata|Obstacol În Față|Capcana In Fata|Capcană În Față|Inamic In Fata|Inamic În Față|Inamic Aproape|La Tinta|La Țintă|EMargine|ELinie|Celula|Celulă|Buzunar|Border Will Follow|Cell Contains Letter|Pocket Contains Letter|Can Remember|Pocket Is Uppercase|Cell Is Uppercase|Obstacle Ahead|Hazard Ahead|Enemy Ahead|Enemy Near|At Goal|IsBorder|IsLine|Cell|Pocket)(?![А-Яа-яЁёĂÂÎȘȚăâîșțŞŢşţA-Za-z0-9_])/iu,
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

    // Always suggest uniform Romanian commands across all classroom PCs
    const kw = LANGUAGES.ro.keywords;
    const d =
      currentLang === "ro"
        ? {
            mainBlock: "Blocul principal al programului",
            repeatLoop: "Ciclu cu contor",
            whileLoop: "Ciclu Cat",
            ifCond: "Ramificare condițională",
            waitCmd: "Așteaptă 1 pas",
            enemySensor: "Senzor: inamic în față",
            hazardSensor: "Senzor: capcană în față",
            heroCmd: `Comandă/Condiție (${currentHero.toUpperCase()})`
          }
        : currentLang === "en"
          ? {
              mainBlock: "Main program block",
              repeatLoop: "Counted loop",
              whileLoop: "While loop",
              ifCond: "Conditional branch",
              waitCmd: "Skip 1 step",
              enemySensor: "Sensor: patrolling enemy ahead",
              hazardSensor: "Sensor: hazard ahead",
              heroCmd: `Command/Condition (${currentHero.toUpperCase()})`
            }
          : {
              mainBlock: "Основной блок программы",
              repeatLoop: "Цикл со счётчиком",
              whileLoop: "Цикл Пока",
              ifCond: "Условное ветвление",
              waitCmd: "Пропустить 1 такт",
              enemySensor: "Сенсор: впереди патрульный враг",
              hazardSensor: "Сенсор: впереди ловушка",
              heroCmd: `Команда/Условие (${currentHero.toUpperCase()})`
            };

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
            detail: d.mainBlock,
            range
          },
          {
            label: `${kw.Repeat} N ${kw.Times}`,
            kind: monaco.languages.CompletionItemKind.Snippet,
            insertText: `${kw.Repeat} \${1:4} ${kw.Times}\n  $0\n${kw["End Repeat"]}`,
            insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
            detail: d.repeatLoop,
            range
          },
          {
            label: `${kw.While} ... ${kw.Do}`,
            kind: monaco.languages.CompletionItemKind.Snippet,
            insertText: `${kw.While} ${kw.Not} ${kw.IsBorder} ${kw.Do}\n  $0\n${kw["End While"]}`,
            insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
            detail: d.whileLoop,
            range
          },
          {
            label: `${kw.If} ... ${kw.Then}`,
            kind: monaco.languages.CompletionItemKind.Snippet,
            insertText: `${kw.If} \${1:${kw.IsEnemyAhead}} ${kw.Then}\n  \${2:${kw.Wait}}\n${kw.Else}\n  $0\n${kw["End If"]}`,
            insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
            detail: d.ifCond,
            range
          },
          {
            label: kw.Wait,
            kind: monaco.languages.CompletionItemKind.Keyword,
            insertText: kw.Wait,
            detail: d.waitCmd,
            range
          },
          {
            label: kw.IsEnemyAhead,
            kind: monaco.languages.CompletionItemKind.Constant,
            insertText: kw.IsEnemyAhead,
            detail: d.enemySensor,
            range
          },
          {
            label: kw.IsHazard,
            kind: monaco.languages.CompletionItemKind.Constant,
            insertText: kw.IsHazard,
            detail: d.hazardSensor,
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
            detail: d.heroCmd,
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
