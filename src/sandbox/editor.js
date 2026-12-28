// 軽量コードエディターの補助（構文ハイライト・簡易補完候補）。
// textarea の上にハイライト済み <pre> を重ねる方式で使う。

import { esc } from '../utils/ui.js';

const KEYWORDS = new Set([
  'public', 'private', 'protected', 'class', 'static', 'void', 'int', 'double',
  'boolean', 'char', 'long', 'float', 'if', 'else', 'for', 'while', 'do',
  'return', 'break', 'continue', 'new', 'this', 'super', 'extends', 'implements',
  'import', 'package', 'final', 'abstract', 'interface', 'enum', 'try', 'catch',
  'finally', 'throw', 'throws', 'switch', 'case', 'default', 'instanceof',
  'true', 'false', 'null',
]);

const TOKEN_RE = /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|\b(\d+(?:\.\d+)?)\b|([A-Za-z_$][A-Za-z0-9_$]*)/g;

export function highlightJava(code) {
  let html = '';
  let last = 0;
  for (const m of code.matchAll(TOKEN_RE)) {
    html += esc(code.slice(last, m.index));
    const [token, comment, str, num, word] = m;
    if (comment) html += `<span class="tok-comment">${esc(token)}</span>`;
    else if (str) html += `<span class="tok-string">${esc(token)}</span>`;
    else if (num) html += `<span class="tok-number">${esc(token)}</span>`;
    else if (word) {
      if (KEYWORDS.has(word)) html += `<span class="tok-keyword">${esc(word)}</span>`;
      else if (/^[A-Z]/.test(word)) html += `<span class="tok-type">${esc(word)}</span>`;
      else html += esc(word);
    }
    last = m.index + token.length;
  }
  html += esc(code.slice(last));
  return html + '\n'; // 末尾改行でスクロール高さを合わせる
}

// 簡易コード補完の候補（キーワードとよく使うスニペット）
export const COMPLETIONS = [
  { label: 'System.out.println', insert: 'System.out.println();', cursorBack: 2 },
  { label: 'System.out.print', insert: 'System.out.print();', cursorBack: 2 },
  { label: 'public static void main', insert: 'public static void main(String[] args) {\n    \n}', cursorBack: 2 },
  { label: 'Scanner', insert: 'Scanner sc = new Scanner(System.in);', cursorBack: 0 },
  { label: 'for文', insert: 'for (int i = 0; i < 10; i++) {\n    \n}', cursorBack: 2 },
  { label: 'while文', insert: 'while (true) {\n    \n}', cursorBack: 2 },
  { label: 'if文', insert: 'if () {\n    \n}', cursorBack: 6 },
  { label: 'String', insert: 'String ', cursorBack: 0 },
  { label: 'int', insert: 'int ', cursorBack: 0 },
  { label: 'double', insert: 'double ', cursorBack: 0 },
  { label: 'boolean', insert: 'boolean ', cursorBack: 0 },
  { label: 'return', insert: 'return ;', cursorBack: 1 },
  { label: 'GUI Window', insert: 'Window window = new Window("タイトル");', cursorBack: 0 },
  { label: 'GUI Screen', insert: 'Screen screen = new Screen("home", "ホーム");', cursorBack: 0 },
  { label: 'GUI Button', insert: 'Button button = new Button("押してね");\nbutton.onClick("onButton");', cursorBack: 0 },
  { label: 'GUI Label', insert: 'Label label = new Label("表示文字");', cursorBack: 0 },
  { label: 'GUI TextField', insert: 'TextField field = new TextField();\nfield.onChange("onTextChanged");', cursorBack: 0 },
];

// 括弧の自動補完ペア
export const BRACKET_PAIRS = { '(': ')', '{': '}', '[': ']', '"': '"', "'": "'" };
