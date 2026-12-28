/**
 * Java Study Lab — Java コンソールシミュレーター
 *
 * これは本物の JVM ではありません。ブラウザ上で動く学習用の
 * 小さなインタプリタで、対応範囲は意図的に絞ってあります。
 *
 * 【対応範囲】
 * - 複数ファイルの class 定義（static / インスタンスのフィールド・メソッド）
 * - クラス生成（new）、コンストラクタ（オーバーロード、デフォルトコンストラクタ、
 *   this(...) 委譲、フィールド初期化子・初期化ブロックの実行順序）
 * - this / super、private によるカプセル化（他クラスからのアクセスはエラー）
 * - 継承（extends）、オーバーライドと動的ディスパッチ、super(...) / super.メソッド()、
 *   ポリモーフィズム、instanceof、ダウンキャスト、@Override アノテーション
 * - toString / equals のオーバーライド（未定義時は Java 風の既定動作）
 * - public static void main(String[] args) からの実行
 * - System.out.println / System.out.print
 * - 変数宣言・代入・複合代入・++/--（int / double / String / boolean / char、
 *   ほかに long / float / byte / short も簡易対応）
 * - 整数除算、文字列連結、比較、&& / || / !、単項マイナス、三項演算子、キャスト
 * - if / else if / else、for、while、do-while、switch、break、continue、return
 * - 配列（初期化子 {1,2,3}、new int[n]、オブジェクト配列、共変）、要素アクセス、
 *   length、拡張 for
 * - static メソッドの定義・呼び出し・引数・戻り値・再帰、static フィールド
 * - Scanner（new Scanner(System.in)、nextInt / nextDouble / nextLine / next）
 * - 文字列メソッド length / charAt / substring / equals / toUpperCase /
 *   toLowerCase / contains / indexOf など
 * - Integer.parseInt、Double.parseDouble、String.valueOf、
 *   Math.max / min / abs / sqrt / pow / floor / ceil / random など
 * - コメント // と /* *​/、文字列エスケープ \n \" \\ \t など
 * - import 文・package 文は読み飛ばします
 *
 * 【簡略化している点】
 * - protected は同一パッケージ内としてアクセス可（パッケージの区別なし）
 * - オーバーロード解決・型検査は学習範囲向けの簡易版（ボクシング等は未対応）
 *
 * 【未対応範囲】（使われると kind:'unsupported' のエラーで明確に知らせます）
 * - interface / enum / record、内部クラス・匿名クラス、abstract メソッド
 * - 例外処理（try / catch / finally / throw / throws）
 * - コレクション（List / ArrayList / Map / Set、ジェネリクス）
 * - ファイル操作、Java標準GUI（Swing / JavaFX など。GUIはアプリ独自APIで対応）
 * - ラムダ式、メソッド参照、var による型推論、@Override 以外のアノテーション
 * - Scanner の hasNext 系メソッド、テキストブロック、ラベル付き文
 *
 * エラーは kind で分類します: 'syntax'（構文）/ 'type'（型・構造）/
 * 'runtime'（実行時）/ 'unsupported'（未対応）/ 'limit'（実行制限）。
 * 一部のエラーには hint（初心者向けの原因・修正例）と lesson（関連教材への
 * ハッシュリンク）が付きます。
 *
 * 実行はジェネレーターで進み、出力・入力待ち・エラーをイベントとして yield します。
 * ステップ上限・出力上限を超えると kind:'limit' のエラーで必ず止まります。
 *
 * 【GUIシミュレーター（第5段階）】
 * Window / Screen / Label / Button / TextField / CheckBox / SelectList /
 * ImageView はアプリ独自のGUI APIです（実際のJava標準APIとは別仕様）。
 * main 終了後に表示中のウィンドウがあれば、{type:'gui', snapshot} を yield して
 * GUIイベント（gen.next({widgetId, event, ...})）を待ち、登録された
 * ハンドラメソッドを実行します。イベントごとにステップ/出力上限をリセットします。
 */

import {
  createGuiRuntime, isGuiType, isGuiSubtype, GuiModelError,
} from '../gui-simulator/gui-model.js';

/**
 * 対応範囲の表示データ（単一の情報源）。
 * カテゴリごとに「対応」と「未対応」を分けて持ち、画面表示はこれを使う。
 * SUPPORTED_FEATURES / UNSUPPORTED_FEATURES はここから導出する平坦な一覧。
 */
export const FEATURE_CATEGORIES = [
  {
    id: 'basic',
    title: '基本文法',
    supported: [
      '変数宣言・代入・複合代入（+= など）・++/--（前置・後置）',
      '型 int / double / String / boolean / char（long / float / byte / short も簡易対応）',
      '整数除算・文字列連結 +・比較・&& / || / !・単項マイナス・三項演算子・キャスト',
      'if / else if / else、for、while、do-while、switch、break、continue、return、ブロックとスコープ',
      '配列（{1,2,3} 初期化子、new int[n]、オブジェクト配列、要素アクセス・代入、length、拡張 for）',
      'コメント // と /* */、文字列エスケープ \\n \\" \\\\ \\t など',
    ],
    unsupported: [
      '例外処理（try / catch / finally / throw / throws）',
      'ラムダ式・メソッド参照',
      'var による型推論',
      '@Override 以外のアノテーション',
      'テキストブロック・ラベル付き文・パターンマッチング instanceof',
    ],
  },
  {
    id: 'oop',
    title: 'クラス・オブジェクト指向',
    supported: [
      '複数ファイルの class 定義（static / インスタンスのフィールド・メソッド）',
      'クラス生成（new）・コンストラクタ（オーバーロード・this(...) 委譲・デフォルトコンストラクタ）',
      'this / super、カプセル化（private への他クラスからのアクセスはエラー＋修正例を表示）',
      '継承（extends）・オーバーライド・ポリモーフィズム・instanceof・ダウンキャスト・@Override',
      'toString / equals のオーバーライド（未定義時は Java 風の既定表示・同一性比較）',
      'static メソッド定義・呼び出し・引数・戻り値・再帰、static フィールド',
    ],
    unsupported: [
      'interface / enum / record、内部クラス・匿名クラス、abstract メソッド',
    ],
  },
  {
    id: 'io',
    title: '入出力',
    supported: [
      'public static void main(String[] args) からの実行',
      'System.out.println / System.out.print（引数なし println 可）',
      'Scanner（nextInt / nextDouble / nextLine / next）、import 文・package 文の読み飛ばし',
    ],
    unsupported: [
      'ファイル操作',
      'Scanner の hasNext 系メソッド',
    ],
  },
  {
    id: 'library',
    title: '文字列・標準ライブラリ',
    supported: [
      '文字列メソッド length() / charAt() / substring() / equals() / toUpperCase() / toLowerCase() / contains() / indexOf() など',
      'Integer.parseInt / Double.parseDouble / String.valueOf / Math.max・min・abs・sqrt・pow・floor・ceil・random など',
    ],
    unsupported: [
      'コレクション（List / ArrayList / Map / Set などのジェネリクス）',
    ],
  },
  {
    id: 'gui',
    title: 'GUI',
    supported: [
      '独自GUI API: Window / Screen / Label / Button / TextField / CheckBox / SelectList / ImageView（実際のJava標準APIとは別仕様、複数画面・画面切り替え・イベント処理に対応）',
    ],
    unsupported: [
      'Java標準GUI（Swing / JavaFX など。GUIはアプリ独自APIのみ対応）',
    ],
  },
];

export const SUPPORTED_FEATURES = FEATURE_CATEGORIES.flatMap((c) => c.supported);
export const UNSUPPORTED_FEATURES = FEATURE_CATEGORIES.flatMap((c) => c.unsupported);

// ---------------------------------------------------------------------------
// エラーと制御シグナル
// ---------------------------------------------------------------------------

class SimError extends Error {
  constructor(kind, message, node, extra = {}) {
    super(message);
    // 'syntax' | 'type' | 'runtime' | 'unsupported' | 'limit'
    this.kind = kind;
    this.line = node?.line ?? null;
    this.file = node?.file ?? null;
    this.hint = extra.hint ?? null; // 初心者向けの原因・修正例
    this.lesson = extra.lesson ?? null; // 関連教材へのハッシュリンク
  }
}
const syntaxError = (msg, node, extra) => new SimError('syntax', msg, node, extra);
const typeError = (msg, node, extra) => new SimError('type', msg, node, extra);
const unsupportedError = (msg, node, extra) => new SimError('unsupported', msg, node, extra);
const runtimeError = (msg, node, extra) => new SimError('runtime', msg, node, extra);
const limitError = (msg, node, extra) => new SimError('limit', msg, node, extra);

/** 関連教材へのリンク（コース1のレッスン） */
const lessonLink = (id) => `#/lesson/course1/${id}`;
const LESSON = {
  classInstance: lessonLink('c1-l02'),
  instanceMethod: lessonLink('c1-l03'),
  constructor: lessonLink('c1-l04'),
  constructorOverload: lessonLink('c1-l05'),
  encapsulation: lessonLink('c1-l06'),
  inheritance: lessonLink('c1-l09'),
  override: lessonLink('c1-l10'),
  polymorphism: lessonLink('c1-l12'),
};

class BreakSignal {}
class ContinueSignal {}
class ReturnSignal {
  constructor(value) { this.value = value; }
}

// ---------------------------------------------------------------------------
// 値の表現: { t, v, elem, cls }  t は 'int'|'long'|'double'|'String'|'boolean'|
// 'char'|'array'|'object'|'scanner'|'void'|'null'。array の elem は要素型
// {base,dims}。object の cls は実行時のクラス名、v はインスタンス本体
// {id, className, fields: Map<'宣言クラス.フィールド名', {type, value, field}>}。
// ---------------------------------------------------------------------------

const intVal = (v) => ({ t: 'int', v: v | 0 });
const longVal = (v) => ({ t: 'long', v: Math.trunc(v) });
const doubleVal = (v) => ({ t: 'double', v: Number(v) });
const stringVal = (v) => ({ t: 'String', v: String(v) });
const boolVal = (v) => ({ t: 'boolean', v: Boolean(v) });
const charVal = (v) => ({ t: 'char', v: String(v).charAt(0) || '\0' });
const nullVal = () => ({ t: 'null', v: null });
const voidVal = () => ({ t: 'void', v: undefined });
const arrayVal = (elem, items) => ({ t: 'array', v: items, elem });
const objectVal = (instance) => ({ t: 'object', v: instance, cls: instance.className });
const guiVal = (widget) => ({ t: 'gui', v: widget, cls: widget.kind });

const NUMERIC = new Set(['int', 'long', 'double', 'char']);
const isNumeric = (val) => NUMERIC.has(val.t);
const numOf = (val) => (val.t === 'char' ? val.v.charCodeAt(0) : val.v);

/** Java の Double.toString に近い表示（3.0 は "3.0" のまま） */
function formatDouble(v) {
  if (Number.isNaN(v)) return 'NaN';
  if (v === Infinity) return 'Infinity';
  if (v === -Infinity) return '-Infinity';
  let s = String(v);
  if (s.includes('e') || s.includes('E')) {
    const [mantissa, exp] = s.split(/[eE]/);
    const m = mantissa.includes('.') ? mantissa : `${mantissa}.0`;
    return `${m}E${parseInt(exp, 10)}`;
  }
  if (!s.includes('.')) s += '.0';
  return s;
}

/** Java の文字列変換（println や文字列連結で使う） */
function toJavaString(val, node) {
  switch (val.t) {
    case 'String': return val.v;
    case 'int': case 'long': return String(val.v);
    case 'double': return formatDouble(val.v);
    case 'boolean': return val.v ? 'true' : 'false';
    case 'char': return val.v;
    case 'null': return 'null';
    case 'void': throw typeError('void の値を表示・連結には使えません', node);
    case 'array': return `[${val.elem.base}配列 length=${val.v.length}]`;
    case 'object':
      // toString 未定義時の Java 風表示（オーバーライド時は stringify が呼ぶ）
      return `${val.cls}@${val.v.id.toString(16)}`;
    case 'scanner': return 'Scanner';
    case 'gui': return `${val.cls}「${val.v.text ?? val.v.title ?? ''}」`;
    default: return String(val.v);
  }
}

function defaultValue(type) {
  if (type.dims > 0) return nullVal();
  switch (type.base) {
    case 'int': case 'byte': case 'short': return intVal(0);
    case 'long': return longVal(0);
    case 'double': case 'float': return doubleVal(0);
    case 'boolean': return boolVal(false);
    case 'char': return charVal('\0');
    default: return nullVal(); // String / Scanner
  }
}

const ALLOWED_BASE_TYPES = new Set([
  'int', 'long', 'double', 'float', 'boolean', 'char', 'byte', 'short',
  'String', 'Scanner', 'void',
  // 独自GUI APIの型
  'Window', 'Screen', 'Component', 'Label', 'Button', 'TextField',
  'CheckBox', 'SelectList', 'ImageView',
]);
const typeName = (type) => type.base + '[]'.repeat(type.dims);
const elemTypeOf = (type) => ({ base: type.base, dims: type.dims - 1 });

/** 参照型（クラス・String・Scanner・Object・配列）かどうか */
const PRIMITIVE_TYPES = new Set([
  'int', 'long', 'double', 'float', 'boolean', 'char', 'byte', 'short', 'void',
]);
const isReferenceType = (type) => type.dims > 0 || !PRIMITIVE_TYPES.has(type.base);

/** 値の型名表示（エラーメッセージ用） */
function valueTypeName(val) {
  if (val.t === 'object' || val.t === 'gui') return val.cls;
  if (val.t === 'array') return `${val.elem.base}${'[]'.repeat(val.elem.dims + 1)}`;
  if (val.t === 'scanner') return 'Scanner';
  if (val.t === 'null') return 'null';
  return val.t;
}

/**
 * 値を宣言型へ変換する。Java の暗黙変換（int→double、子クラス→親クラスなど）
 * のみ許可し、double→int のような縮小変換はエラーにする（キャストや複合代入
 * では implicitCast=true で許可）。isSubclass(sub, sup) はクラス階層の判定。
 */
function coerceValue(val, type, node, implicitCast = false, isSubclass = () => false) {
  if (val.t === 'void') throw typeError('void の値を代入できません', node);
  if (type.dims > 0) {
    if (val.t === 'null') return nullVal();
    if (val.t === 'array' && val.elem.dims === type.dims - 1
      && (val.elem.base === type.base
        || (type.base === 'Object' && !PRIMITIVE_TYPES.has(val.elem.base))
        || isSubclass(val.elem.base, type.base))) {
      return val; // オブジェクト配列の共変（Dog[] → Animal[] / Object[]）
    }
    throw typeError(
      `${typeName(type)} 型に ${valueTypeName(val)} 型の値は代入できません`, node);
  }
  switch (type.base) {
    case 'int': case 'byte': case 'short':
      if (val.t === 'int') return intVal(val.v);
      if (val.t === 'char') return intVal(numOf(val));
      if ((val.t === 'double' || val.t === 'long') && implicitCast) return intVal(val.v);
      break;
    case 'long':
      if (val.t === 'int' || val.t === 'long') return longVal(val.v);
      if (val.t === 'char') return longVal(numOf(val));
      if (val.t === 'double' && implicitCast) return longVal(val.v);
      break;
    case 'double': case 'float':
      if (isNumeric(val)) return doubleVal(numOf(val));
      break;
    case 'boolean':
      if (val.t === 'boolean') return val;
      break;
    case 'char':
      if (val.t === 'char') return val;
      if (val.t === 'int' && implicitCast) return charVal(String.fromCharCode(val.v & 0xffff));
      break;
    case 'String':
      if (val.t === 'String' || val.t === 'null') return val;
      break;
    case 'Scanner':
      if (val.t === 'scanner' || val.t === 'null') return val;
      break;
    case 'Object':
      if (val.t === 'null' || val.t === 'object' || val.t === 'String'
        || val.t === 'array' || val.t === 'scanner' || val.t === 'gui') return val;
      throw typeError(
        `Object 型の変数に ${valueTypeName(val)} 型の値は代入できません`, node, {
          hint: '基本型（int など）を Object 型に入れる自動変換（ボクシング）はこのシミュレーターでは未対応です。',
        });
    case 'void':
      return voidVal();
    default:
      // 独自GUI APIの型
      if (isGuiType(type.base)) {
        if (val.t === 'null') return val;
        if (val.t === 'gui' && isGuiSubtype(val.cls, type.base)) return val;
        break;
      }
      // ユーザー定義クラス型
      if (val.t === 'null') return val;
      if (val.t === 'object' && isSubclass(val.cls, type.base)) return val;
      if (val.t === 'object' && isSubclass(type.base, val.cls)) {
        throw typeError(
          `${type.base} 型の変数に親クラス ${val.cls} 型の値はそのまま代入できません`, node, {
            hint: `中身が ${type.base} だと分かっている場合は (${type.base}) とキャストしてください。キャスト前に instanceof で確認すると安全です。`,
            lesson: LESSON.polymorphism,
          });
      }
      break;
  }
  throw typeError(
    `${typeName(type)} 型の変数に ${val.t === 'null' ? 'null' : `${valueTypeName(val)} 型の値`}は代入できません`,
    node,
  );
}

function requireBoolean(val, node, what = '条件') {
  if (val.t !== 'boolean') {
    throw typeError(`${what}には boolean 型の式が必要です（${valueTypeName(val)} 型が使われています）`, node);
  }
  return val.v;
}

function requireInt(val, node, what = '値') {
  if (val.t === 'int' || val.t === 'long' || val.t === 'char') return Math.trunc(numOf(val));
  throw typeError(`${what}には整数が必要です（${valueTypeName(val)} 型が使われています）`, node);
}

/** null 参照エラー（原因と対処のヒント付き） */
function nullError(what, node) {
  return runtimeError(`${what}（NullPointerException）`, node, {
    hint: '変数の中身が null（何も入っていない）です。new でインスタンスを作って代入してから使うか、null でないか if 文で確認してください。',
    lesson: LESSON.classInstance,
  });
}

// ---------------------------------------------------------------------------
// 字句解析（レキサー）
// ---------------------------------------------------------------------------

const MULTI_SYMBOLS = [
  '>>>=', '>>>', '>>=', '<<=', '...', '++', '--', '+=', '-=', '*=', '/=', '%=',
  '==', '!=', '<=', '>=', '&&', '||', '->', '::', '<<', '>>', '&=', '|=', '^=',
];
const SINGLE_SYMBOLS = new Set('+-*/%<>=!&|^~?:;,.(){}[]@'.split(''));

function readEscape(content, i, file, line) {
  // content[i] はバックスラッシュ。{char, next} を返す
  const c = content[i + 1];
  const simple = { n: '\n', t: '\t', r: '\r', b: '\b', f: '\f', '"': '"', "'": "'", '\\': '\\' };
  if (c === undefined) throw syntaxError('エスケープが途中で終わっています', { line, file });
  if (c in simple) return { char: simple[c], next: i + 2 };
  if (c === 'u') {
    const hex = content.slice(i + 2, i + 6);
    if (!/^[0-9a-fA-F]{4}$/.test(hex)) {
      throw syntaxError('不正な Unicode エスケープです', { line, file });
    }
    return { char: String.fromCharCode(parseInt(hex, 16)), next: i + 6 };
  }
  if (c >= '0' && c <= '7') {
    let j = i + 1;
    let oct = '';
    while (j < content.length && oct.length < 3 && content[j] >= '0' && content[j] <= '7') {
      oct += content[j]; j += 1;
    }
    return { char: String.fromCharCode(parseInt(oct, 8)), next: j };
  }
  throw syntaxError(`不正なエスケープ \\${c} です`, { line, file });
}

function tokenize(content, file) {
  const tokens = [];
  let i = 0;
  let line = 1;
  const push = (type, value, extra = {}) => tokens.push({ type, value, line, file, ...extra });

  while (i < content.length) {
    const c = content[i];
    if (c === '\n') { line += 1; i += 1; continue; }
    if (c === ' ' || c === '\t' || c === '\r' || c === '\f') { i += 1; continue; }

    // コメント
    if (c === '/' && content[i + 1] === '/') {
      while (i < content.length && content[i] !== '\n') i += 1;
      continue;
    }
    if (c === '/' && content[i + 1] === '*') {
      const startLine = line;
      i += 2;
      let closed = false;
      while (i < content.length) {
        if (content[i] === '*' && content[i + 1] === '/') { i += 2; closed = true; break; }
        if (content[i] === '\n') line += 1;
        i += 1;
      }
      if (!closed) throw syntaxError('ブロックコメントが閉じられていません', { line: startLine, file });
      continue;
    }

    // テキストブロックは未対応
    if (c === '"' && content.startsWith('"""', i)) {
      throw unsupportedError('テキストブロック（"""）は未対応です', { line, file });
    }

    // 文字列リテラル
    if (c === '"') {
      const startLine = line;
      i += 1;
      let s = '';
      let closed = false;
      while (i < content.length) {
        const ch = content[i];
        if (ch === '"') { i += 1; closed = true; break; }
        if (ch === '\n') break;
        if (ch === '\\') {
          const r = readEscape(content, i, file, line);
          s += r.char; i = r.next; continue;
        }
        s += ch; i += 1;
      }
      if (!closed) throw syntaxError('文字列リテラルが閉じられていません', { line: startLine, file });
      push('string', s);
      continue;
    }

    // 文字リテラル
    if (c === "'") {
      const startLine = line;
      i += 1;
      let s = '';
      let closed = false;
      while (i < content.length) {
        const ch = content[i];
        if (ch === "'") { i += 1; closed = true; break; }
        if (ch === '\n') break;
        if (ch === '\\') {
          const r = readEscape(content, i, file, line);
          s += r.char; i = r.next; continue;
        }
        s += ch; i += 1;
      }
      if (!closed || s.length !== 1) {
        throw syntaxError('文字リテラルは1文字で書いてください（例: \'A\'）', { line: startLine, file });
      }
      push('char', s);
      continue;
    }

    // 数値リテラル
    if (/[0-9]/.test(c) || (c === '.' && /[0-9]/.test(content[i + 1] ?? ''))) {
      const rest = content.slice(i);
      let m;
      if ((m = /^0[xX][0-9a-fA-F_]+[lL]?/.exec(rest))) {
        push('number', parseInt(m[0].replace(/_/g, '').replace(/[lL]$/, ''), 16),
          { isDouble: false, isLong: /[lL]$/.test(m[0]) });
        i += m[0].length; continue;
      }
      if ((m = /^0[bB][01_]+[lL]?/.exec(rest))) {
        push('number', parseInt(m[0].slice(2).replace(/_/g, '').replace(/[lL]$/, ''), 2),
          { isDouble: false, isLong: /[lL]$/.test(m[0]) });
        i += m[0].length; continue;
      }
      m = /^(?:\d[\d_]*)?\.\d[\d_]*(?:[eE][+-]?\d+)?[fFdD]?|^\d[\d_]*\.(?:[eE][+-]?\d+)?[fFdD]?|^\d[\d_]*(?:[eE][+-]?\d+)[fFdD]?|^\d[\d_]*[fFdD]|^\d[\d_]*[lL]?/.exec(rest);
      const raw = m[0];
      const isDouble = /[.eEfFdD]/.test(raw.replace(/[lL]$/, ''));
      const num = Number(raw.replace(/_/g, '').replace(/[fFdDlL]$/, ''));
      push('number', num, { isDouble, isLong: /[lL]$/.test(raw) });
      i += raw.length;
      continue;
    }

    // 識別子（日本語識別子も許可）
    if (/[A-Za-z_$]/.test(c) || c.charCodeAt(0) > 127) {
      let j = i;
      while (j < content.length) {
        const ch = content[j];
        if (/[A-Za-z0-9_$]/.test(ch) || ch.charCodeAt(0) > 127) j += 1;
        else break;
      }
      push('ident', content.slice(i, j));
      i = j;
      continue;
    }

    const multi = MULTI_SYMBOLS.find((s) => content.startsWith(s, i));
    if (multi) { push('symbol', multi); i += multi.length; continue; }
    if (SINGLE_SYMBOLS.has(c)) { push('symbol', c); i += 1; continue; }

    throw syntaxError(`解釈できない文字 '${c}' があります`, { line, file });
  }
  tokens.push({ type: 'eof', value: '<EOF>', line, file });
  return tokens;
}

// ---------------------------------------------------------------------------
// 構文解析（パーサー）
// ---------------------------------------------------------------------------

const MODIFIERS = new Set([
  'public', 'private', 'protected', 'static', 'final', 'abstract',
  'synchronized', 'native', 'transient', 'volatile', 'strictfp', 'default',
]);
const UNSUPPORTED_STATEMENTS = {
  try: '例外処理（try / catch）は未対応です',
  throw: '例外処理（throw）は未対応です',
  synchronized: 'synchronized は未対応です',
  assert: 'assert 文は未対応です',
  enum: 'enum は未対応です',
  interface: 'interface は未対応です',
  record: 'record は未対応です',
  class: 'クラスの中のクラス定義（内部クラス）は未対応です',
};

class Parser {
  constructor(content, file) {
    this.tokens = tokenize(content, file);
    this.pos = 0;
    this.file = file;
  }

  peek(offset = 0) {
    return this.tokens[Math.min(this.pos + offset, this.tokens.length - 1)];
  }

  next() {
    const t = this.tokens[this.pos];
    if (this.pos < this.tokens.length - 1) this.pos += 1;
    return t;
  }

  at(value) {
    const t = this.peek();
    return (t.type === 'symbol' || t.type === 'ident') && t.value === value;
  }
  atEof() { return this.peek().type === 'eof'; }

  eat(value) {
    if (this.at(value)) { this.next(); return true; }
    return false;
  }

  expect(value, what) {
    if (!this.at(value)) {
      throw syntaxError(
        `${what ?? `'${value}'`} が必要ですが '${this.peek().value}' が見つかりました`,
        this.peek(),
      );
    }
    return this.next();
  }

  expectIdent(what = '名前') {
    const t = this.peek();
    if (t.type !== 'ident') {
      throw syntaxError(`${what}が必要です（'${t.value}' が見つかりました）`, t);
    }
    return this.next();
  }

  node(kind, tok, props) {
    return { kind, line: tok.line, file: tok.file, ...props };
  }

  parseModifiers() {
    const mods = new Set();
    mods.annotations = new Set();
    for (;;) {
      if (this.at('@')) {
        const atTok = this.next();
        const nameTok = this.expectIdent('アノテーション名');
        if (nameTok.value !== 'Override') {
          throw unsupportedError(
            `アノテーション @${nameTok.value} は未対応です（@Override のみ対応）`, atTok);
        }
        if (this.at('(')) {
          throw unsupportedError('@Override に引数を付ける形は未対応です', this.peek());
        }
        mods.annotations.add('Override');
        continue;
      }
      const t = this.peek();
      if (t.type === 'ident' && MODIFIERS.has(t.value)) {
        mods.add(t.value);
        this.next();
      } else break;
    }
    return mods;
  }

  /** ファイル全体を解析し、class 定義を classes（配列）に追加する */
  parseFile(classes) {
    while (!this.atEof()) {
      if (this.at('package') || this.at('import')) {
        // package / import は読み飛ばす
        while (!this.atEof() && !this.at(';')) this.next();
        this.expect(';', "';'");
        continue;
      }
      if (this.eat(';')) continue;
      const mods = this.parseModifiers();
      const t = this.peek();
      if (t.value === 'interface' || t.value === 'enum' || t.value === 'record') {
        throw unsupportedError(`${t.value} は未対応です`, t);
      }
      if (t.value !== 'class') {
        throw syntaxError(`class 定義が必要です（'${t.value}' が見つかりました）`, t);
      }
      this.next(); // class
      const nameTok = this.expectIdent('クラス名');
      if (this.at('<')) {
        throw unsupportedError('ジェネリクス（<...>）は未対応です', this.peek());
      }
      let superName = 'Object';
      let superTok = null;
      if (this.eat('extends')) {
        // 修飾名の場合は最後の要素を親クラス名とする
        superTok = this.expectIdent('親クラス名');
        while (this.at('.') && this.peek(1).type === 'ident') {
          this.next();
          superTok = this.next();
        }
        if (this.at('<')) {
          throw unsupportedError('ジェネリクス（<...>）は未対応です', this.peek());
        }
        superName = superTok.value;
      }
      if (this.at('implements')) {
        throw unsupportedError('implements（interface の実装）は未対応です', this.peek());
      }
      this.expect('{', "'{'");
      const cls = {
        name: nameTok.value, file: this.file, line: nameTok.line,
        modifiers: mods, methods: [], fields: [], constructors: [],
        superName, superLine: superTok?.line ?? null, superFile: this.file,
        // 初期化の実行順序（フィールド初期化子と初期化ブロックを書かれた順に）
        staticInit: [], instanceInit: [],
        initialized: false, initializing: false,
      };
      while (!this.at('}') && !this.atEof()) this.parseMember(cls);
      this.expect('}', "'}'");
      classes.push(cls);
    }
  }

  parseMember(cls) {
    if (this.eat(';')) return;
    const memberMods = this.parseModifiers();
    if (memberMods.has('synchronized') || memberMods.has('native')) {
      throw unsupportedError('synchronized / native メソッドは未対応です', this.peek());
    }
    // 初期化ブロック（static / インスタンス）
    if (this.at('{')) {
      const block = this.parseBlock();
      if (memberMods.has('static')) cls.staticInit.push({ kind: 'block', block });
      else cls.instanceInit.push({ kind: 'block', block });
      return;
    }
    if (this.at('class') || this.at('interface') || this.at('enum') || this.at('record')) {
      throw unsupportedError('クラスの中のクラス定義（内部クラス）は未対応です', this.peek());
    }
    // コンストラクタ定義: クラス名 ( ... )（戻り値の型なし）
    if (this.peek().value === cls.name && this.peek(1).value === '(') {
      if (memberMods.has('static')) {
        throw syntaxError('コンストラクタに static は付けられません', this.peek());
      }
      const nameTok = this.next();
      const params = this.parseParams();
      if (this.at('throws')) {
        throw unsupportedError('例外処理（throws）は未対応です', this.peek());
      }
      const body = this.parseBlock();
      cls.constructors.push({
        name: cls.name, params, body, modifiers: memberMods,
        annotations: memberMods.annotations,
        line: nameTok.line, file: this.file, className: cls.name,
        isConstructor: true,
      });
      return;
    }
    const type = this.parseType(true);
    const nameTok = this.expectIdent('フィールド名またはメソッド名');
    // メソッド（static / インスタンス）
    if (this.at('(')) {
      const params = this.parseParams();
      if (this.at('throws')) {
        throw unsupportedError('例外処理（throws）は未対応です', this.peek());
      }
      if (this.at(';')) {
        throw unsupportedError('本体のないメソッド（abstract など）は未対応です', this.peek());
      }
      const body = this.parseBlock();
      cls.methods.push({
        name: nameTok.value, returnType: type, params, body,
        modifiers: memberMods, annotations: memberMods.annotations,
        line: nameTok.line, file: this.file,
        className: cls.name,
      });
      return;
    }
    // フィールド（複数宣言可、static / インスタンス）
    let name = nameTok;
    for (;;) {
      const fieldType = { base: type.base, dims: type.dims + this.parseArrayDimsAfterName() };
      let init = null;
      if (this.eat('=')) init = this.at('{') ? this.parseArrayInit() : this.parseExpression();
      const field = {
        name: name.value, type: fieldType, init, modifiers: memberMods,
        line: name.line, file: this.file, className: cls.name,
        value: defaultValue(fieldType), // static フィールドの値（インスタンスは別管理）
      };
      cls.fields.push(field);
      if (init) {
        const entry = { kind: 'field', field };
        if (memberMods.has('static')) cls.staticInit.push(entry);
        else cls.instanceInit.push(entry);
      }
      if (!this.eat(',')) break;
      name = this.expectIdent('フィールド名');
    }
    this.expect(';', "';'");
  }

  parseArrayDimsAfterName() {
    let dims = 0;
    while (this.at('[') && this.peek(1).value === ']') {
      this.next(); this.next(); dims += 1;
    }
    return dims;
  }

  /** 型を読む。allowVoid=true のとき void も許可 */
  parseType(allowVoid = false) {
    const t = this.peek();
    if (t.value === 'var') {
      throw unsupportedError('var による型推論は未対応です（型を明記してください）', t);
    }
    if (t.type !== 'ident') {
      throw syntaxError(`型が必要です（'${t.value}' が見つかりました）`, t);
    }
    // 修飾名 java.util.Scanner などは最後の要素を型名とする
    let baseTok = this.next();
    while (this.at('.') && this.peek(1).type === 'ident') {
      this.next();
      baseTok = this.next();
    }
    if (this.at('<')) {
      throw unsupportedError('ジェネリクス（コレクションなど）は未対応です', this.peek());
    }
    if (baseTok.value === 'void' && !allowVoid) {
      throw syntaxError('void 型の変数は宣言できません', baseTok);
    }
    let dims = 0;
    while (this.at('[') && this.peek(1).value === ']') {
      this.next(); this.next(); dims += 1;
    }
    return { base: baseTok.value, dims, line: baseTok.line, file: baseTok.file };
  }

  parseParams() {
    this.expect('(', "'('");
    const params = [];
    if (!this.at(')')) {
      for (;;) {
        this.parseModifiers(); // final など
        const type = this.parseType(false);
        if (this.eat('...')) type.dims += 1; // 可変長引数は配列として扱う
        const nameTok = this.expectIdent('引数名');
        type.dims += this.parseArrayDimsAfterName();
        params.push({ name: nameTok.value, type, line: nameTok.line, file: this.file });
        if (!this.eat(',')) break;
      }
    }
    this.expect(')', "')'");
    return params;
  }

  parseBlock() {
    const open = this.expect('{', "'{'");
    const stmts = [];
    while (!this.at('}') && !this.atEof()) stmts.push(this.parseStatement());
    this.expect('}', "'}'");
    return this.node('block', open, { stmts });
  }

  /** 変数宣言の開始かどうかを先読みで判定する */
  isDeclarationStart() {
    let i = this.pos;
    const tok = (k) => this.tokens[Math.min(k, this.tokens.length - 1)];
    if (tok(i).value === 'final') i += 1;
    if (tok(i).type !== 'ident') return false;
    if (tok(i).value === 'var') return true; // parseType で unsupported にする
    // 修飾名を読み進める
    let j = i;
    while (tok(j + 1).value === '.' && tok(j + 2).type === 'ident') j += 2;
    // ジェネリクス付き宣言 ArrayList<String> list = ... は宣言として扱い、
    // parseType 側で unsupported にする
    if (tok(j + 1).value === '<') {
      let depth = 0;
      let k = j + 1;
      while (tok(k).type !== 'eof' && tok(k).value !== ';') {
        if (tok(k).value === '<') depth += 1;
        else if (tok(k).value === '>') {
          depth -= 1;
          if (depth === 0) break;
        } else if (tok(k).value === '>>') {
          depth -= 2;
          if (depth <= 0) break;
        }
        k += 1;
      }
      return depth <= 0 && tok(k + 1).type === 'ident'
        && ['=', ';', ',', '[', ':'].includes(tok(k + 2).value);
    }
    let k = j + 1;
    // 型の後ろの []
    while (tok(k).value === '[' && tok(k + 1).value === ']') k += 2;
    // 次が変数名で、その次が = ; , [ : のいずれかなら宣言
    if (tok(k).type !== 'ident') return false;
    return ['=', ';', ',', '[', ':'].includes(tok(k + 1).value);
  }

  parseVarDecl(expectSemicolon = true) {
    const start = this.peek();
    const mods = this.parseModifiers();
    const type = this.parseType(false);
    const decls = [];
    for (;;) {
      const nameTok = this.expectIdent('変数名');
      const declType = { base: type.base, dims: type.dims + this.parseArrayDimsAfterName() };
      let init = null;
      if (this.eat('=')) {
        init = this.at('{') ? this.parseArrayInit() : this.parseExpression();
      }
      decls.push({ name: nameTok.value, type: declType, init, line: nameTok.line, file: this.file });
      if (!this.eat(',')) break;
    }
    if (expectSemicolon) this.expect(';', "';'");
    return this.node('varDecl', start, { decls, isFinal: mods.has('final') });
  }

  parseArrayInit() {
    const open = this.expect('{', "'{'");
    const elements = [];
    if (!this.at('}')) {
      for (;;) {
        elements.push(this.at('{') ? this.parseArrayInit() : this.parseExpression());
        if (!this.eat(',')) break;
        if (this.at('}')) break; // 末尾カンマ可
      }
    }
    this.expect('}', "'}'");
    return this.node('arrayInit', open, { elements });
  }

  parseStatement() {
    const t = this.peek();
    if (t.type === 'symbol' && t.value === '{') return this.parseBlock();
    if (this.eat(';')) return this.node('empty', t, {});
    if (t.type === 'ident' && t.value in UNSUPPORTED_STATEMENTS) {
      throw unsupportedError(UNSUPPORTED_STATEMENTS[t.value], t);
    }
    switch (t.type === 'ident' ? t.value : null) {
      case 'if': {
        this.next();
        this.expect('(', "'('");
        const cond = this.parseExpression();
        this.expect(')', "')'");
        const thenBranch = this.parseStatement();
        let elseBranch = null;
        if (this.eat('else')) elseBranch = this.parseStatement();
        return this.node('if', t, { cond, thenBranch, elseBranch });
      }
      case 'while': {
        this.next();
        this.expect('(', "'('");
        const cond = this.parseExpression();
        this.expect(')', "')'");
        const body = this.parseStatement();
        return this.node('while', t, { cond, body });
      }
      case 'do': {
        this.next();
        const body = this.parseStatement();
        this.expect('while', "'while'");
        this.expect('(', "'('");
        const cond = this.parseExpression();
        this.expect(')', "')'");
        this.expect(';', "';'");
        return this.node('doWhile', t, { cond, body });
      }
      case 'for':
        return this.parseFor();
      case 'switch':
        return this.parseSwitch();
      case 'break':
        this.next();
        if (this.peek().type === 'ident') {
          throw unsupportedError('ラベル付き break は未対応です', this.peek());
        }
        this.expect(';', "';'");
        return this.node('break', t, {});
      case 'continue':
        this.next();
        if (this.peek().type === 'ident') {
          throw unsupportedError('ラベル付き continue は未対応です', this.peek());
        }
        this.expect(';', "';'");
        return this.node('continue', t, {});
      case 'return': {
        this.next();
        const value = this.at(';') ? null : this.parseExpression();
        this.expect(';', "';'");
        return this.node('return', t, { value });
      }
      default:
        break;
    }
    // ラベル付き文
    if (t.type === 'ident' && this.peek(1).value === ':') {
      throw unsupportedError('ラベル付き文は未対応です', t);
    }
    if (this.isDeclarationStart()) return this.parseVarDecl(true);
    const expr = this.parseExpression();
    this.expect(';', "';'");
    return this.node('exprStmt', t, { expr });
  }

  parseSwitch() {
    const switchTok = this.expect('switch', "'switch'");
    this.expect('(', "'('");
    const expr = this.parseExpression();
    this.expect(')', "')'");
    this.expect('{', "'{'");
    const groups = [];
    let current = null;
    while (!this.at('}') && !this.atEof()) {
      if (this.at('case') || this.at('default')) {
        const labelTok = this.next();
        let label = null; // null は default
        if (labelTok.value === 'case') label = this.parseExpression();
        if (this.at('->')) {
          throw unsupportedError('アロー形式の switch（case ... ->）は未対応です', this.peek());
        }
        this.expect(':', "':'");
        // case 1: case 2: のようにラベルが続く場合は同じグループにまとめる
        if (current && current.stmts.length === 0) {
          current.labels.push(label);
        } else {
          current = { labels: [label], stmts: [], line: labelTok.line, file: this.file };
          groups.push(current);
        }
        continue;
      }
      if (!current) {
        throw syntaxError('switch の中では case / default の後ろに文を書いてください', this.peek());
      }
      current.stmts.push(this.parseStatement());
    }
    this.expect('}', "'}'");
    return this.node('switch', switchTok, { expr, groups });
  }

  parseFor() {
    const forTok = this.expect('for', "'for'");
    this.expect('(', "'('");
    // 拡張 for: for (型 変数 : 配列)
    if (this.isDeclarationStart()) {
      const save = this.pos;
      const mods = this.parseModifiers();
      const type = this.parseType(false);
      const nameTok = this.expectIdent('変数名');
      const declType = { base: type.base, dims: type.dims + this.parseArrayDimsAfterName() };
      if (this.eat(':')) {
        const iterable = this.parseExpression();
        this.expect(')', "')'");
        const body = this.parseStatement();
        return this.node('forEach', forTok, {
          decl: { name: nameTok.value, type: declType, line: nameTok.line, file: this.file },
          isFinal: mods.has('final'), iterable, body,
        });
      }
      this.pos = save; // 通常の for として読み直す
    }
    let init = null;
    if (!this.at(';')) {
      init = this.isDeclarationStart()
        ? this.parseVarDecl(false)
        : this.node('exprList', this.peek(), { exprs: this.parseExpressionList() });
    }
    this.expect(';', "';'");
    const cond = this.at(';') ? null : this.parseExpression();
    this.expect(';', "';'");
    const update = this.at(')') ? [] : this.parseExpressionList();
    this.expect(')', "')'");
    const body = this.parseStatement();
    return this.node('for', forTok, { init, cond, update, body });
  }

  parseExpressionList() {
    const exprs = [this.parseExpression()];
    while (this.eat(',')) exprs.push(this.parseExpression());
    return exprs;
  }

  parseExpression() {
    return this.parseAssignment();
  }

  parseAssignment() {
    const t = this.peek();
    // ラムダ: x -> ...
    if (t.type === 'ident' && this.peek(1).value === '->') {
      throw unsupportedError('ラムダ式は未対応です', t);
    }
    const left = this.parseTernary();
    const op = this.peek().type === 'symbol' ? this.peek().value : null;
    if (['=', '+=', '-=', '*=', '/=', '%=', '&=', '|=', '^=', '<<=', '>>=', '>>>='].includes(op)) {
      const opTok = this.next();
      if (!['ident', 'member', 'index'].includes(left.kind)) {
        throw syntaxError('代入の左辺が不正です', opTok);
      }
      const right = this.at('{') && op === '=' ? this.parseArrayInit() : this.parseAssignment();
      return this.node('assign', opTok, { op, target: left, value: right });
    }
    return left;
  }

  parseTernary() {
    const cond = this.parseBinary(0);
    if (this.at('?')) {
      const q = this.next();
      const thenExpr = this.parseExpression();
      this.expect(':', "':'");
      const elseExpr = this.parseTernary();
      return this.node('ternary', q, { cond, thenExpr, elseExpr });
    }
    return cond;
  }

  parseBinary(level) {
    const LEVELS = [
      ['||'],
      ['&&'],
      ['|'],
      ['^'],
      ['&'],
      ['==', '!='],
      ['<', '<=', '>', '>='],
      ['<<', '>>', '>>>'],
      ['+', '-'],
      ['*', '/', '%'],
    ];
    if (level >= LEVELS.length) return this.parseUnary();
    let left = this.parseBinary(level + 1);
    for (;;) {
      if (level === 6 && this.at('instanceof')) {
        const opTok = this.next();
        const type = this.parseType(false);
        if (this.peek().type === 'ident') {
          throw unsupportedError(
            'パターンマッチング instanceof（instanceof 型 変数）は未対応です', this.peek());
        }
        left = this.node('instanceof', opTok, { operand: left, type });
        continue;
      }
      const op = this.peek().type === 'symbol' ? this.peek().value : null;
      if (!LEVELS[level].includes(op)) break;
      const opTok = this.next();
      const right = this.parseBinary(level + 1);
      left = this.node('binary', opTok, { op, left, right });
    }
    return left;
  }

  parseUnary() {
    const t = this.peek();
    if (t.type === 'symbol' && ['++', '--', '+', '-', '!', '~'].includes(t.value)) {
      this.next();
      const operand = this.parseUnary();
      if ((t.value === '++' || t.value === '--')
        && !['ident', 'member', 'index'].includes(operand.kind)) {
        throw syntaxError(`${t.value} の対象が不正です`, t);
      }
      return this.node('unary', t, { op: t.value, operand, prefix: true });
    }
    // キャスト: (int) x など。型名らしい場合だけキャストとして読む
    if (t.type === 'symbol' && t.value === '(' && this.peek(1).type === 'ident'
      && (ALLOWED_BASE_TYPES.has(this.peek(1).value)
        || /^[A-Z]/.test(this.peek(1).value))) {
      let k = this.pos + 2;
      const tok = (n) => this.tokens[Math.min(n, this.tokens.length - 1)];
      while (tok(k).value === '[' && tok(k + 1).value === ']') k += 2;
      if (tok(k).value === ')') {
        this.next(); // (
        const type = this.parseType(false);
        this.expect(')', "')'");
        const operand = this.parseUnary();
        return this.node('cast', t, { type, operand });
      }
    }
    return this.parsePostfix();
  }

  parsePostfix() {
    let expr = this.parsePrimary();
    for (;;) {
      const t = this.peek();
      if (t.type !== 'symbol') break;
      if (t.value === '::') {
        throw unsupportedError('メソッド参照（::）は未対応です', t);
      }
      if (t.value === '->') {
        throw unsupportedError('ラムダ式は未対応です', t);
      }
      if (t.value === '.') {
        this.next();
        if (this.at('<')) throw unsupportedError('ジェネリクスは未対応です', this.peek());
        const nameTok = this.expectIdent('メンバー名');
        if (nameTok.value === 'class') {
          throw unsupportedError('.class は未対応です', nameTok);
        }
        expr = this.node('member', nameTok, { object: expr, name: nameTok.value });
        continue;
      }
      if (t.value === '[') {
        this.next();
        const index = this.parseExpression();
        this.expect(']', "']'");
        expr = this.node('index', t, { object: expr, index });
        continue;
      }
      if (t.value === '(') {
        if (!['ident', 'member', 'this', 'super'].includes(expr.kind)) {
          throw syntaxError('メソッド呼び出しの形式が不正です', t);
        }
        const args = this.parseArgs();
        expr = this.node('call', t, { callee: expr, args });
        continue;
      }
      if (t.value === '++' || t.value === '--') {
        if (!['ident', 'member', 'index'].includes(expr.kind)) {
          throw syntaxError(`${t.value} の対象が不正です`, t);
        }
        this.next();
        expr = this.node('unary', t, { op: t.value, operand: expr, prefix: false });
        continue;
      }
      break;
    }
    return expr;
  }

  parseArgs() {
    this.expect('(', "'('");
    const args = [];
    if (!this.at(')')) {
      for (;;) {
        args.push(this.parseExpression());
        if (!this.eat(',')) break;
      }
    }
    this.expect(')', "')'");
    return args;
  }

  parsePrimary() {
    const t = this.peek();
    if (t.type === 'number') {
      this.next();
      return this.node('literal', t, {
        value: t.isDouble ? doubleVal(t.value)
          : t.isLong ? longVal(t.value) : intVal(t.value),
      });
    }
    if (t.type === 'string') {
      this.next();
      return this.node('literal', t, { value: stringVal(t.value) });
    }
    if (t.type === 'char') {
      this.next();
      return this.node('literal', t, { value: charVal(t.value) });
    }
    if (t.value === '{') return this.parseArrayInit();
    if (t.value === '(') {
      // ラムダ (a, b) -> ... の検出
      let depth = 0;
      let k = this.pos;
      const tok = (n) => this.tokens[Math.min(n, this.tokens.length - 1)];
      do {
        if (tok(k).type === 'symbol' && tok(k).value === '(') depth += 1;
        else if (tok(k).type === 'symbol' && tok(k).value === ')') depth -= 1;
        k += 1;
      } while (depth > 0 && tok(k).type !== 'eof');
      if (tok(k).value === '->') {
        throw unsupportedError('ラムダ式は未対応です', t);
      }
      this.next();
      const expr = this.parseExpression();
      this.expect(')', "')'");
      return expr;
    }
    if (t.value === 'new') return this.parseNew();
    if (t.type === 'ident') {
      if (t.value === 'true' || t.value === 'false') {
        this.next();
        return this.node('literal', t, { value: boolVal(t.value === 'true') });
      }
      if (t.value === 'null') {
        this.next();
        return this.node('literal', t, { value: nullVal() });
      }
      if (t.value === 'this' || t.value === 'super') {
        this.next();
        return this.node(t.value, t, {});
      }
      if (t.value in UNSUPPORTED_STATEMENTS) {
        throw unsupportedError(UNSUPPORTED_STATEMENTS[t.value], t);
      }
      this.next();
      return this.node('ident', t, { name: t.value });
    }
    throw syntaxError(`式が必要です（'${t.value}' が見つかりました）`, t);
  }

  parseNew() {
    const newTok = this.expect('new', "'new'");
    const typeTok = this.peek();
    // 修飾名を読み、最後の要素を型名とする
    let baseTok = this.expectIdent('型名');
    while (this.at('.') && this.peek(1).type === 'ident') {
      this.next();
      baseTok = this.next();
    }
    if (this.at('<')) {
      throw unsupportedError('ジェネリクス（コレクションなど）は未対応です', this.peek());
    }
    const base = baseTok.value;
    // new Scanner(System.in)
    if (base === 'Scanner' && this.at('(')) {
      this.next();
      const argStart = this.peek();
      const isSystemIn = this.at('System') && this.peek(1).value === '.'
        && this.peek(2).value === 'in';
      if (!isSystemIn) {
        throw unsupportedError('Scanner は new Scanner(System.in) の形だけ対応しています', argStart);
      }
      this.next(); this.next(); this.next();
      this.expect(')', "')'");
      return this.node('newScanner', newTok, {});
    }
    // 配列生成 new int[n] / new int[]{...} / new int[n][m]
    if (this.at('[')) {
      const sizes = [];
      while (this.at('[')) {
        this.next();
        sizes.push(this.at(']') ? null : this.parseExpression());
        this.expect(']', "']'");
      }
      let init = null;
      if (this.at('{')) init = this.parseArrayInit();
      return this.node('newArray', newTok, { base, sizes, init, baseLine: typeTok.line });
    }
    if (this.at('(')) {
      const args = this.parseArgs();
      if (this.at('{')) {
        throw unsupportedError('匿名クラス（new クラス名() { ... }）は未対応です', this.peek());
      }
      return this.node('newObject', newTok, { className: base, args });
    }
    throw syntaxError('new の後ろの形式が不正です', this.peek());
  }
}

/** 未対応であることが分かっている標準クラス名（型として使われた場合） */
const UNSUPPORTED_TYPE_NAMES = new Set([
  'ArrayList', 'List', 'LinkedList', 'Map', 'HashMap', 'Set', 'HashSet',
  'TreeMap', 'TreeSet', 'Collection', 'Iterator', 'Optional', 'Stream',
  'File', 'Path', 'Files', 'BufferedReader', 'FileReader', 'PrintWriter',
  'JFrame', 'JPanel', 'JButton', 'JLabel', 'JTextField', 'JTextArea',
  'Thread', 'Runnable', 'Exception', 'RuntimeException', 'Throwable',
  'StringBuilder', 'StringBuffer', 'Random', 'LocalDate', 'LocalDateTime',
  'Date', 'Calendar', 'BigInteger', 'BigDecimal',
  'Integer', 'Long', 'Double', 'Float', 'Boolean', 'Character', 'Byte', 'Short',
]);

/**
 * 型が対応範囲内かを検証する。ユーザー定義クラス型と Object は対応。
 * 未定義のクラス名は型エラー、コレクション等の既知の未対応型は unsupported。
 */
function validateType(type, classNames, what) {
  if (ALLOWED_BASE_TYPES.has(type.base) || type.base === 'Object') return;
  if (classNames.has(type.base)) return;
  if (UNSUPPORTED_TYPE_NAMES.has(type.base)) {
    throw unsupportedError(
      `${what}の型「${type.base}」は未対応です（コレクション・ファイル・ラッパークラスなどは扱えません。GUIは独自APIの Window / Label / Button 等を使ってください）`,
      type,
    );
  }
  throw typeError(
    `${what}のクラス「${type.base}」が見つかりません（未定義のクラスです）`, type, {
      hint: `クラス名のスペルを確認するか、class ${type.base} { ... } の定義を追加してください。別ファイルに定義した場合は、そのファイルがプロジェクトに含まれているか確認してください。`,
      lesson: LESSON.classInstance,
    });
}

const signatureOf = (member) => `${member.name}(${member.params
  .map((param) => typeName(param.type)).join(', ')})`;

function validateClasses(classes) {
  const classNames = new Set(classes.map((c) => c.name));
  const byName = new Map(classes.map((c) => [c.name, c]));
  const seen = new Set();
  for (const cls of classes) {
    if (cls.name === 'Object' || cls.name === 'String' || cls.name === 'Scanner'
      || isGuiType(cls.name)) {
      throw typeError(`クラス名「${cls.name}」は使えません（標準クラス名または独自GUI APIの型名です）`, cls);
    }
    if (seen.has(cls.name)) {
      throw typeError(`クラス「${cls.name}」が重複して定義されています`, cls);
    }
    seen.add(cls.name);
    // 継承先の検証
    if (cls.superName !== 'Object') {
      const superNode = { line: cls.superLine, file: cls.superFile };
      if (!classNames.has(cls.superName)) {
        if (UNSUPPORTED_TYPE_NAMES.has(cls.superName)
          || ['String', 'Scanner', 'Math', 'Arrays'].includes(cls.superName)
          || isGuiType(cls.superName)) {
          throw unsupportedError(
            `クラス「${cls.superName}」を継承することは未対応です`, superNode, {
              hint: isGuiType(cls.superName)
                ? '独自GUI APIの部品は継承ではなく、フィールドに保持して使う形（コンポジション）で書いてください。'
                : null,
            });
        }
        throw typeError(
          `親クラス「${cls.superName}」が見つかりません（未定義のクラスです）`, superNode, {
            hint: `extends の後ろのクラス名のスペルを確認するか、class ${cls.superName} { ... } の定義を追加してください。`,
            lesson: LESSON.inheritance,
          });
      }
      if (byName.get(cls.superName).modifiers.has('final')) {
        throw typeError(
          `final クラス「${cls.superName}」は継承できません`, superNode, {
            lesson: LESSON.inheritance,
          });
      }
    }
    // 循環継承の検出
    const chainSeen = new Set([cls.name]);
    let current = cls;
    while (current.superName !== 'Object') {
      if (chainSeen.has(current.superName)) {
        throw typeError(
          `継承が循環しています（${[...chainSeen, current.superName].join(' → ')}）`,
          { line: cls.superLine, file: cls.superFile }, { lesson: LESSON.inheritance });
      }
      chainSeen.add(current.superName);
      current = byName.get(current.superName);
    }
    // メンバーの型と重複
    const fieldNames = new Set();
    for (const field of cls.fields) {
      if (field.type.base === 'void') {
        throw typeError(`フィールド「${field.name}」に void 型は使えません`, field);
      }
      validateType(field.type, classNames, 'フィールド');
      if (fieldNames.has(field.name)) {
        throw typeError(
          `クラス「${cls.name}」にフィールド「${field.name}」が重複して定義されています`, field);
      }
      fieldNames.add(field.name);
    }
    const methodSigs = new Set();
    for (const method of cls.methods) {
      validateType(method.returnType, classNames, '戻り値');
      for (const param of method.params) validateType(param.type, classNames, '引数');
      const sig = signatureOf(method);
      if (methodSigs.has(sig)) {
        throw typeError(
          `メソッド「${sig}」がクラス「${cls.name}」に重複して定義されています`, method);
      }
      methodSigs.add(sig);
    }
    const ctorSigs = new Set();
    for (const ctor of cls.constructors) {
      for (const param of ctor.params) validateType(param.type, classNames, '引数');
      const sig = signatureOf(ctor);
      if (ctorSigs.has(sig)) {
        throw typeError(
          `コンストラクタ「${sig}」が重複して定義されています`, ctor, {
            hint: '引数の型や数が違うコンストラクタは複数定義できます（オーバーロード）。',
            lesson: LESSON.constructorOverload,
          });
      }
      ctorSigs.add(sig);
    }
  }
  // オーバーライドの整合性（static / インスタンスの不一致、@Override の誤用）
  const isSub = (sub, sup) => {
    let cur = sub;
    while (cur && cur !== 'Object') {
      if (cur === sup) return true;
      cur = byName.get(cur)?.superName;
    }
    return sup === 'Object';
  };
  for (const cls of classes) {
    for (const method of cls.methods) {
      let superMethod = null;
      let ancestor = cls.superName;
      while (ancestor !== 'Object' && !superMethod) {
        superMethod = byName.get(ancestor).methods.find(
          (m) => signatureOf(m) === signatureOf(method)
            && !m.modifiers.has('private')) ?? null;
        ancestor = byName.get(ancestor).superName;
      }
      // Object のメソッドのオーバーライド
      const objectSig = ['toString()', 'equals(Object)', 'hashCode()']
        .includes(signatureOf(method));
      if (method.annotations?.has('Override') && !superMethod && !objectSig) {
        throw typeError(
          `@Override が付いたメソッド「${signatureOf(method)}」は親クラスのメソッドをオーバーライドしていません`,
          method, {
            hint: 'メソッド名・引数の型や数が親クラスと一致しているか確認してください。オーバーライドでない場合は @Override を外してください。',
            lesson: LESSON.override,
          });
      }
      if (superMethod) {
        const methodStatic = method.modifiers.has('static');
        const superStatic = superMethod.modifiers.has('static');
        if (methodStatic !== superStatic) {
          throw typeError(
            `メソッド「${signatureOf(method)}」は親クラスと static の有無が一致しません`, method, {
              hint: superStatic
                ? '親クラスでは static メソッドなので、子クラスでも static を付けてください。'
                : '親クラスではインスタンスメソッドなので、子クラスで static を付けないでください。',
              lesson: LESSON.override,
            });
        }
        const rt = method.returnType;
        const srt = superMethod.returnType;
        const returnOk = typeName(rt) === typeName(srt)
          || (rt.dims === 0 && srt.dims === 0 && isSub(rt.base, srt.base));
        if (!returnOk) {
          throw typeError(
            `オーバーライドしたメソッド「${method.name}」の戻り値の型 ${typeName(rt)} が親クラスの ${typeName(srt)} と合いません`,
            method, { lesson: LESSON.override });
        }
      }
    }
  }
}

// ---------------------------------------------------------------------------
// インタプリタ
// ---------------------------------------------------------------------------

/** 実行前に、ローカル変数宣言・キャスト・配列生成の型が対応範囲内か調べる */
function validateAstTypes(node, classNames) {
  if (!node || typeof node !== 'object') return;
  if (Array.isArray(node)) {
    for (const item of node) validateAstTypes(item, classNames);
    return;
  }
  if (node.kind === 'varDecl') {
    for (const decl of node.decls) validateType(decl.type, classNames, '変数');
  } else if (node.kind === 'forEach') {
    validateType(node.decl.type, classNames, '変数');
  } else if (node.kind === 'cast') {
    validateType(node.type, classNames, 'キャスト');
  } else if (node.kind === 'newArray') {
    validateType({ base: node.base, dims: 1, line: node.line, file: node.file },
      classNames, '配列');
  } else if (node.kind === 'newObject') {
    if (node.className !== 'String') {
      validateType({ base: node.className, dims: 0, line: node.line, file: node.file },
        classNames, '生成するクラス');
    }
  } else if (node.kind === 'instanceof') {
    if (node.type.dims === 0 && PRIMITIVE_TYPES.has(node.type.base)) {
      throw typeError(
        `instanceof の右辺に基本型 ${node.type.base} は書けません（クラス名を書いてください）`,
        node, { lesson: LESSON.polymorphism });
    }
    validateType(node.type, classNames, 'instanceof');
  }
  for (const [key, value] of Object.entries(node)) {
    if (key === 'value' && node.kind === 'literal') continue;
    if (value && typeof value === 'object') validateAstTypes(value, classNames);
  }
}

class Env {
  constructor(parent = null) {
    this.parent = parent;
    this.vars = new Map();
  }

  lookup(name) {
    for (let env = this; env; env = env.parent) {
      if (env.vars.has(name)) return env.vars.get(name);
    }
    return null;
  }

  declare(name, slot, node) {
    if (this.vars.has(name)) {
      throw typeError(`変数「${name}」はすでに宣言されています`, node);
    }
    this.vars.set(name, slot);
  }
}

const MAX_CALL_DEPTH = 1000;

/** 独自GUI APIで各宣言型から呼べるメソッド（親型変数からの呼び出し制限用） */
const GUI_COMPONENT_METHODS = ['setVisible', 'isVisible', 'setEnabled', 'isEnabled'];
const GUI_METHODS_BY_TYPE = {
  Component: [...GUI_COMPONENT_METHODS],
  Label: [...GUI_COMPONENT_METHODS, 'getText', 'setText'],
  Button: [...GUI_COMPONENT_METHODS, 'getText', 'setText', 'onClick'],
  TextField: [...GUI_COMPONENT_METHODS, 'getText', 'setText',
    'setPlaceholder', 'getPlaceholder', 'onChange'],
  CheckBox: [...GUI_COMPONENT_METHODS, 'getText', 'setText',
    'isChecked', 'setChecked', 'onChange'],
  SelectList: [...GUI_COMPONENT_METHODS, 'addItem', 'clearItems',
    'getItemCount', 'getSelected', 'getSelectedIndex', 'setSelectedIndex',
    'onChange'],
  ImageView: [...GUI_COMPONENT_METHODS, 'getSource', 'setSource',
    'setAlt', 'getAlt'],
  Screen: ['add', 'getName', 'getTitle', 'setTitle'],
  Window: ['add', 'showScreen', 'getCurrentScreenName', 'show', 'close',
    'isShown', 'setTitle', 'getTitle'],
};

class Interpreter {
  constructor(classes, options) {
    this.classList = classes;
    this.classes = new Map(classes.map((c) => [c.name, c]));
    this.stepLimit = options.stepLimit ?? 100000;
    this.outputLimit = options.outputLimit ?? 500;
    this.steps = 0;
    this.outputLines = 0;
    this.depth = 0;
    this.nextObjectId = 1;
    this.tokenQueue = []; // Scanner のトークンの残り
    this.gui = options.guiRuntime ?? createGuiRuntime();
  }

  tick(node) {
    this.steps += 1;
    if (this.steps > this.stepLimit) {
      throw limitError(
        `ステップ上限（${this.stepLimit}）を超えたため実行を止めました。無限ループになっていないか確認してください`,
        node,
      );
    }
  }

  *emit(text, node) {
    if (text === '') return;
    const lines = (text.match(/\n/g) ?? []).length;
    const remaining = this.outputLimit - this.outputLines;
    if (lines <= remaining) {
      this.outputLines += lines;
      yield { type: 'output', text };
      return;
    }
    // 上限の行数までで切り取ってから止める
    let cut = -1;
    let seen = 0;
    for (let i = 0; i < text.length && seen < remaining; i += 1) {
      if (text[i] === '\n') { seen += 1; cut = i; }
    }
    const truncated = cut >= 0 ? text.slice(0, cut + 1) : '';
    if (truncated !== '') {
      this.outputLines += remaining;
      yield { type: 'output', text: truncated };
    }
    throw limitError(
      `出力上限（${this.outputLimit}行）を超えたため実行を止めました`,
      node,
    );
  }

  // --- クラス階層のヘルパー -------------------------------------------------

  /** クラス名から親をたどった配列（自分 → 親 → … → Object） */
  classChain(className) {
    if (isGuiType(className)) {
      const chain = [className];
      if (isGuiSubtype(className, 'Component') && className !== 'Component') {
        chain.push('Component');
      }
      chain.push('Object');
      return chain;
    }
    const chain = [];
    let current = className;
    while (current && current !== 'Object') {
      chain.push(current);
      current = this.classes.get(current)?.superName ?? 'Object';
    }
    chain.push('Object');
    return chain;
  }

  isSubclass(sub, sup) {
    if (sub === sup) return true;
    if (isGuiType(sub)) return isGuiSubtype(sub, sup);
    if (isGuiType(sup)) return false;
    if (!this.classes.has(sub)) return sup === 'Object' && sub !== undefined;
    return this.classChain(sub).includes(sup);
  }

  coerce(val, type, node, implicitCast = false) {
    return coerceValue(val, type, node, implicitCast,
      (sub, sup) => this.isSubclass(sub, sup));
  }

  /** startClass から親方向にフィールドを探す（フィールド隠蔽は近い方が優先） */
  findField(startClass, name) {
    for (const className of this.classChain(startClass)) {
      const cls = this.classes.get(className);
      if (!cls) continue;
      const field = cls.fields.find((f) => f.name === name);
      if (field) return { field, owner: className };
    }
    return null;
  }

  /** startClass から親方向に同名メソッドを集める（同じシグネチャは近い方が優先） */
  findMethods(startClass, name) {
    const bySig = new Map();
    for (const className of this.classChain(startClass)) {
      const cls = this.classes.get(className);
      if (!cls) continue;
      for (const method of cls.methods) {
        if (method.name !== name) continue;
        const sig = signatureOf(method);
        if (!bySig.has(sig)) bySig.set(sig, { method, owner: className });
      }
    }
    return [...bySig.values()];
  }

  /**
   * private アクセスの検査。protected / パッケージ内は同一パッケージ扱いで許可
   * （パッケージの区別はしない簡略化。README に明記）。
   */
  checkAccess(member, owner, ctx, node, label) {
    if (member.modifiers.has('private') && ctx.className !== owner) {
      const isField = label === 'フィールド';
      throw typeError(
        `${label}「${member.name}」はクラス「${owner}」の private ${label}なので、クラス「${ctx.className}」からはアクセスできません`,
        node, {
          hint: isField
            ? `カプセル化のため、private フィールドには直接触れません。クラス「${owner}」に public な getter / setter（例: get${member.name[0].toUpperCase()}${member.name.slice(1)}() / set${member.name[0].toUpperCase()}${member.name.slice(1)}(...)）を用意して、それ経由で読み書きしてください。`
            : `カプセル化のため、private ${label}はクラス「${owner}」の中からだけ使えます。外から使いたい場合は public なメソッド経由にしてください。`,
          lesson: LESSON.encapsulation,
        });
    }
  }

  /** 静的初期化（static フィールド初期化子・static ブロック）を一度だけ実行 */
  *ensureClassInitialized(cls, node) {
    if (!cls || cls.initialized || cls.initializing) return;
    cls.initializing = true;
    try {
      const superCls = this.classes.get(cls.superName);
      if (superCls) yield* this.ensureClassInitialized(superCls, node);
      const ctx = {
        className: cls.name, returnType: { base: 'void', dims: 0 },
        thisObj: null, isStatic: true, inStaticInit: true,
      };
      for (const entry of cls.staticInit) {
        this.tick(node);
        if (entry.kind === 'field') {
          entry.field.value = yield* this.evalWithExpected(
            entry.field.init, entry.field.type, new Env(), ctx);
        } else {
          yield* this.execStatements(entry.block.stmts, new Env(), ctx);
        }
      }
      cls.initialized = true;
    } finally {
      cls.initializing = false;
    }
  }

  *execute() {
    const classNames = new Set(this.classes.keys());
    for (const cls of this.classList) {
      for (const field of cls.fields) validateAstTypes(field.init, classNames);
      for (const entry of [...cls.staticInit, ...cls.instanceInit]) {
        if (entry.kind === 'block') validateAstTypes(entry.block, classNames);
      }
      for (const method of cls.methods) validateAstTypes(method.body, classNames);
      for (const ctor of cls.constructors) validateAstTypes(ctor.body, classNames);
    }
    // main を探す（複数あれば最初のもの）。main は static でなければならない
    let mainClass = null;
    let mainMethod = null;
    let fallback = null;
    for (const cls of this.classList) {
      for (const method of cls.methods) {
        if (method.name !== 'main' || method.returnType.base !== 'void'
          || method.returnType.dims !== 0
          || !method.modifiers.has('static')) continue;
        const p = method.params;
        if (p.length === 1 && p[0].type.base === 'String' && p[0].type.dims === 1) {
          mainClass = cls; mainMethod = method; break;
        }
        if (p.length === 0 && !fallback) fallback = { cls, method };
      }
      if (mainMethod) break;
    }
    if (!mainMethod && fallback) {
      mainClass = fallback.cls; mainMethod = fallback.method;
    }
    if (!mainMethod) {
      throw runtimeError(
        'main メソッド（public static void main(String[] args)）が見つかりません',
        this.classList[0] ?? null, {
          hint: '実行の開始地点になる public static void main(String[] args) をクラスの中に書いてください。static を付け忘れていないかも確認してください。',
        });
    }
    yield* this.ensureClassInitialized(mainClass, mainMethod);
    const args = mainMethod.params.length === 1
      ? [arrayVal({ base: 'String', dims: 0 }, [])]
      : [];
    yield* this.callMethod(mainClass, mainMethod, args, mainMethod, null, mainClass.name);
    yield* this.guiEventLoop();
  }

  /**
   * GUIイベント待ちループ。表示中のウィンドウがある間、snapshot を yield し、
   * 呼び出し側から {widgetId, event:'click'|'change', value?, checked?,
   * selectedIndex?} を受け取ってハンドラを実行する。
   * ハンドラごとにステップ/出力上限をリセットし、無限ループでも止まる。
   */
  *guiEventLoop() {
    while (this.gui.hasVisibleWindow()) {
      const event = yield { type: 'gui', snapshot: this.gui.snapshot() };
      if (!event || typeof event !== 'object' || !event.widgetId) {
        continue; // 不正なイベントは無視して待ち続ける
      }
      let handler;
      try {
        handler = this.gui.applyUserEvent(event);
      } catch (error) {
        throw this.convertGuiError(error, null);
      }
      if (!handler) continue;
      this.steps = 0;
      this.outputLines = 0;
      yield* this.dispatchGuiHandler(handler);
    }
  }

  convertGuiError(error, node) {
    if (error instanceof GuiModelError) {
      return new SimError(error.kind, error.message, node, { hint: error.hint ?? null });
    }
    return error;
  }

  /** 登録されたGUIイベントハンドラ（static名指定 / インスタンス+名前指定）を実行 */
  *dispatchGuiHandler(handler) {
    const { target, methodName, className, valueText } = handler;
    const node = null;
    const pickHandler = (candidates) => {
      // String 引数版があれば優先し、なければ引数なし版を使う
      const withString = candidates.find((c) => c.method.params.length === 1
        && c.method.params[0].type.base === 'String'
        && c.method.params[0].type.dims === 0);
      if (withString) return { resolved: withString, args: [stringVal(valueText ?? '')] };
      const noArg = candidates.find((c) => c.method.params.length === 0);
      if (noArg) return { resolved: noArg, args: [] };
      return null;
    };
    if (target) {
      if (target.t !== 'object') {
        throw typeError(
          `イベントハンドラの対象はユーザー定義クラスのインスタンスで指定してください（${valueTypeName(target)} 型が渡されています）`,
          node, {
            hint: 'onClick(this, "メソッド名") のように、メソッドを持つインスタンスを渡してください。',
          });
      }
      const candidates = this.findMethods(target.cls, methodName);
      const picked = pickHandler(candidates);
      if (!picked) {
        throw typeError(
          `イベントハンドラ「${methodName}」がクラス「${target.cls}」に見つかりません`, node, {
            hint: `引数なし、または String 引数1つのメソッド「${methodName}」をクラス「${target.cls}」に定義し、名前のスペルを確認してください。`,
          });
      }
      const ctx = {
        // 対象インスタンス形式では className が無いため対象のクラスを基準にする
        className: className ?? target.cls,
        returnType: { base: 'void', dims: 0 },
        thisObj: null, isStatic: true,
      };
      yield* this.invokeResolved(picked.resolved, target, picked.args, node, ctx);
      return;
    }
    const candidates = this.findMethods(className, methodName)
      .filter((c) => c.method.modifiers.has('static'));
    const picked = pickHandler(candidates);
    if (!picked) {
      const anyMethod = this.findMethods(className, methodName).length > 0;
      throw typeError(
        `イベントハンドラ「${methodName}」がクラス「${className}」に見つかりません`, node, {
          hint: anyMethod
            ? `メソッド「${methodName}」はありますが static ではありません。static を付けるか、onClick(this, "${methodName}") の形でインスタンスを指定してください。`
            : `引数なし、または String 引数1つの static メソッド「${methodName}」をクラス「${className}」に定義し、名前のスペルを確認してください。`,
        });
    }
    const ctx = {
      className, returnType: { base: 'void', dims: 0 },
      thisObj: null, isStatic: true,
    };
    yield* this.invokeResolved(picked.resolved, null, picked.args, node, ctx);
  }

  /**
   * 引数に合うメソッド / コンストラクタを選ぶ（オーバーロード解決の簡易版）。
   * candidates: [{method|ctor, owner}]。合わない場合は型エラーを投げる。
   */
  pickOverload(candidates, args, node, describe) {
    const staticTypes = args.staticTypes ?? [];
    const byArity = candidates.filter(
      (c) => (c.method ?? c.ctor).params.length === args.length);
    if (byArity.length === 0) {
      const sigs = candidates.map((c) => signatureOf(c.method ?? c.ctor)).join(' / ');
      throw typeError(
        `${describe}の引数の数が合いません（${args.length}個渡されています）`, node, {
          hint: `定義されているのは ${sigs} です。渡す引数の数を確認してください。`,
        });
    }
    let best = null;
    let bestScore = Infinity;
    let ambiguous = false;
    for (const candidate of byArity) {
      const member = candidate.method ?? candidate.ctor;
      let score = 0;
      for (let i = 0; i < args.length; i += 1) {
        score += this.argScore(member.params[i].type, args[i], staticTypes[i]);
      }
      if (score < bestScore) { bestScore = score; best = candidate; ambiguous = false; }
      else if (score === bestScore && score !== Infinity) ambiguous = true;
    }
    if (!best || bestScore === Infinity) {
      const sigs = byArity.map((c) => signatureOf(c.method ?? c.ctor)).join(' / ');
      const argTypes = args.map((a) => valueTypeName(a)).join(', ');
      throw typeError(
        `${describe}に合う引数の型がありません（渡された型: ${argTypes || 'なし'}）`, node, {
          hint: `定義されているのは ${sigs} です。引数の型を確認してください。`,
        });
    }
    if (ambiguous) {
      throw typeError(
        `${describe}の呼び出しが曖昧です（合う候補が複数あります）`, node, {
          hint: '引数にキャストを付けて、どちらのメソッドを呼ぶか明示してください。',
        });
    }
    return best;
  }

  resolveMethod(startClass, name, args, node) {
    const candidates = this.findMethods(startClass, name);
    if (candidates.length === 0) {
      throw typeError(
        `クラス「${startClass}」にメソッド「${name}」がありません`, node, {
          hint: `メソッド名のスペルと、クラス「${startClass}」（またはその親クラス）に定義があるか確認してください。`,
          lesson: LESSON.instanceMethod,
        });
    }
    return this.pickOverload(candidates, args, node, `メソッド「${name}」`);
  }

  argScore(type, arg, staticType = null) {
    if (arg.t === 'arrayInit') return type.dims > 0 ? 1 : Infinity;
    // 参照型の引数は宣言型（静的型）で判定する（Java のオーバーロード解決）
    if (staticType && isReferenceType(staticType) && arg.t !== 'null') {
      if (type.dims > 0) {
        if (staticType.dims !== type.dims) return Infinity;
        if (staticType.base === type.base) return 0;
        if (type.base === 'Object' && !PRIMITIVE_TYPES.has(staticType.base)) return 2;
        return this.isSubclass(staticType.base, type.base) ? 1 : Infinity;
      }
      if (staticType.dims > 0) return type.base === 'Object' ? 5 : Infinity;
      if (staticType.base === type.base) return 0;
      if (type.base === 'Object') return 5;
      if (this.isSubclass(staticType.base, type.base)) {
        return 1 + this.classChain(staticType.base).indexOf(type.base);
      }
      return Infinity;
    }
    if (type.dims > 0) {
      if (arg.t === 'null') return 1;
      if (arg.t !== 'array' || arg.elem.dims !== type.dims - 1) return Infinity;
      if (arg.elem.base === type.base) return 0;
      if (type.base === 'Object' && !PRIMITIVE_TYPES.has(arg.elem.base)) return 2;
      if (this.isSubclass(arg.elem.base, type.base)) return 1;
      return Infinity;
    }
    if (arg.t === 'null') return isReferenceType(type) ? 1 : Infinity;
    if (arg.t === 'object') {
      if (type.base === arg.cls) return 0;
      if (this.isSubclass(arg.cls, type.base)) {
        // 近い親クラスほど優先する
        return 1 + this.classChain(arg.cls).indexOf(type.base);
      }
      return Infinity;
    }
    if (type.base === 'Object') {
      return ['String', 'array', 'scanner', 'gui'].includes(arg.t) ? 5 : Infinity;
    }
    if (arg.t === type.base) return 0;
    if (arg.t === 'scanner' && type.base === 'Scanner') return 0;
    if (arg.t === 'gui') {
      if (type.base === arg.cls) return 0;
      if (isGuiSubtype(arg.cls, type.base)) return 1;
      if (type.base === 'Object') return 5;
      return Infinity;
    }
    // 拡大変換の距離（小さいほど優先。int→long は int→double より優先）
    const widening = {
      byte: { short: 1, int: 2, long: 3, float: 4, double: 5 },
      short: { int: 1, long: 2, float: 3, double: 4 },
      char: { int: 1, long: 2, float: 3, double: 4 },
      int: { long: 1, float: 2, double: 3 },
      long: { float: 1, double: 2 },
      float: { double: 1 },
    };
    return widening[arg.t]?.[type.base] ?? Infinity;
  }

  /**
   * メソッドを実行する。ownerName はメソッドが定義されているクラス
   * （this / super / private の判定基準）。thisObj はレシーバ（static は null）。
   */
  *callMethod(cls, method, args, node, thisObj = null, ownerName = cls.name) {
    this.tick(node);
    this.depth += 1;
    if (this.depth > MAX_CALL_DEPTH) {
      this.depth -= 1;
      throw limitError(
        'メソッド呼び出しが深くなりすぎました（無限再帰の可能性があります）', node);
    }
    try {
      const env = new Env();
      const isStatic = method.modifiers.has('static');
      const ctx = {
        className: ownerName, returnType: method.returnType,
        thisObj: isStatic ? null : thisObj, isStatic,
      };
      for (let i = 0; i < method.params.length; i += 1) {
        const param = method.params[i];
        const value = args[i].t === 'arrayInit'
          ? yield* this.buildArrayInit(
            args[i].node, param.type, args[i].env, args[i].ctx)
          : this.coerce(args[i], param.type, node);
        env.declare(param.name,
          { type: param.type, value, initialized: true, isFinal: false }, param);
      }
      try {
        yield* this.execStatements(method.body.stmts, env, ctx);
      } catch (signal) {
        if (signal instanceof ReturnSignal) {
          if (method.returnType.base === 'void' && method.returnType.dims === 0) {
            return voidVal();
          }
          if (signal.value === null) {
            throw typeError(
              `メソッド「${method.name}」は ${typeName(method.returnType)} 型の値を返す必要があります`,
              node);
          }
          return this.coerce(signal.value, method.returnType, node);
        }
        if (signal instanceof BreakSignal || signal instanceof ContinueSignal) {
          throw syntaxError('break / continue はループの中でのみ使えます', node);
        }
        throw signal;
      }
      if (method.returnType.base !== 'void' || method.returnType.dims > 0) {
        throw typeError(
          `メソッド「${method.name}」は ${typeName(method.returnType)} 型の値を return する必要があります`,
          method);
      }
      return voidVal();
    } finally {
      this.depth -= 1;
    }
  }

  /**
   * インスタンスメソッドを動的ディスパッチで呼ぶ。
   * resolved は宣言型から解決したメソッド、receiver は実行時のインスタンス。
   */
  *dispatchInstanceMethod(resolved, receiver, args, node) {
    const { method, owner } = resolved;
    if (!method.modifiers.has('private') && receiver.t === 'object') {
      const sig = signatureOf(method);
      for (const className of this.classChain(receiver.cls)) {
        if (className === owner) break;
        const cls = this.classes.get(className);
        const override = cls?.methods.find(
          (m) => signatureOf(m) === sig && !m.modifiers.has('static')
            && !m.modifiers.has('private'));
        if (override) {
          return yield* this.callMethod(cls, override, args, node, receiver, className);
        }
      }
    }
    return yield* this.callMethod(
      this.classes.get(owner), method, args, node, receiver, owner);
  }

  // --- インスタンス生成とコンストラクタ -------------------------------------

  /** コンストラクタ候補（未定義ならデフォルトコンストラクタ） */
  constructorCandidates(cls) {
    if (cls.constructors.length > 0) {
      return cls.constructors.map((ctor) => ({ ctor, owner: cls.name }));
    }
    return [{
      ctor: {
        name: cls.name, params: [], body: null,
        modifiers: cls.modifiers, line: cls.line, file: cls.file,
        className: cls.name, isConstructor: true, isDefault: true,
      },
      owner: cls.name,
    }];
  }

  resolveConstructor(cls, args, node, ctx) {
    const candidates = this.constructorCandidates(cls);
    let picked;
    try {
      picked = this.pickOverload(candidates, args, node,
        `クラス「${cls.name}」のコンストラクタ`);
    } catch (error) {
      if (error instanceof SimError && error.kind === 'type'
        && cls.constructors.length > 0 && args.length === 0
        && !cls.constructors.some((c) => c.params.length === 0)) {
        error.hint = `引数付きコンストラクタを書くと、引数なしのデフォルトコンストラクタは自動で用意されなくなります。new ${cls.name}(...) と引数を渡すか、引数なしコンストラクタを追加してください。`;
        error.lesson = LESSON.constructor;
      }
      throw error;
    }
    this.checkAccess(picked.ctor, cls.name, ctx, node, 'コンストラクタ');
    return picked.ctor;
  }

  *constructObject(className, args, node, ctx) {
    this.tick(node);
    const cls = this.classes.get(className);
    if (cls.modifiers.has('abstract')) {
      throw typeError(
        `abstract クラス「${className}」のインスタンスは作れません`, node, {
          hint: 'abstract クラスを継承した子クラスのインスタンスを作ってください。',
          lesson: LESSON.inheritance,
        });
    }
    const ctor = this.resolveConstructor(cls, args, node, ctx);
    yield* this.ensureClassInitialized(cls, node);
    // 全階層のインスタンスフィールドを既定値で用意する
    const instance = {
      id: this.nextObjectId, className, fields: new Map(), finalAssigned: new Set(),
    };
    this.nextObjectId += 1;
    for (const ancestorName of this.classChain(className)) {
      const ancestor = this.classes.get(ancestorName);
      if (!ancestor) continue;
      for (const field of ancestor.fields) {
        if (field.modifiers.has('static')) continue;
        instance.fields.set(`${ancestorName}.${field.name}`, {
          type: field.type, value: defaultValue(field.type), field,
        });
      }
    }
    const obj = objectVal(instance);
    this.depth += 1;
    if (this.depth > MAX_CALL_DEPTH) {
      this.depth -= 1;
      throw limitError(
        'インスタンス生成が深くなりすぎました（コンストラクタやフィールド初期化子での無限の再帰生成の可能性があります）',
        node);
    }
    try {
      yield* this.runConstructor(obj, cls, ctor, args, node, new Set());
    } finally {
      this.depth -= 1;
    }
    return obj;
  }

  /**
   * コンストラクタ本体を実行する。Java の順序:
   * this(...) 委譲先、または super(...) → フィールド初期化子・初期化ブロック
   * （書かれた順）→ コンストラクタ本体の残り。
   */
  *runConstructor(obj, cls, ctor, args, node, delegating) {
    const sig = signatureOf(ctor);
    if (delegating.has(sig)) {
      throw typeError(
        `コンストラクタ「${sig}」の this(...) 委譲が循環しています`, node, {
          hint: 'this(...) の委譲先をたどると元のコンストラクタに戻ってしまいます。委譲の向きを見直してください。',
          lesson: LESSON.constructorOverload,
        });
    }
    const env = new Env();
    const ctx = {
      className: cls.name, returnType: { base: 'void', dims: 0 },
      thisObj: obj, isStatic: false, inConstructor: true,
    };
    for (let i = 0; i < ctor.params.length; i += 1) {
      const param = ctor.params[i];
      const value = args[i].t === 'arrayInit'
        ? yield* this.buildArrayInit(args[i].node, param.type, args[i].env, args[i].ctx)
        : this.coerce(args[i], param.type, node);
      env.declare(param.name,
        { type: param.type, value, initialized: true, isFinal: false }, param);
    }
    const stmts = ctor.body?.stmts ?? [];
    const first = stmts[0];
    const delegation = first?.kind === 'exprStmt' && first.expr.kind === 'call'
      && ['this', 'super'].includes(first.expr.callee.kind)
      ? first.expr : null;
    if (delegation?.callee.kind === 'this') {
      // this(...) 委譲: 初期化子は委譲先（super を呼ぶ側）で実行される
      this.checkDelegationArgs(delegation, cls);
      const delegateArgs = yield* this.evalArgs(delegation.args, env, ctx);
      const target = this.resolveConstructor(cls, delegateArgs, delegation, ctx);
      delegating.add(sig);
      yield* this.runConstructor(obj, cls, target, delegateArgs, delegation, delegating);
      delegating.delete(sig);
      yield* this.execStatements(stmts.slice(1), env, ctx);
      return;
    }
    // super(...)（明示 or 暗黙）→ 初期化子 → 本体
    const superCls = this.classes.get(cls.superName);
    if (superCls) {
      let superArgs = [];
      let superNode = node;
      if (delegation?.callee.kind === 'super') {
        this.checkDelegationArgs(delegation, cls);
        superArgs = yield* this.evalArgs(delegation.args, env, ctx);
        superNode = delegation;
      }
      const superCtor = this.resolveConstructor(superCls, superArgs, superNode, ctx);
      this.depth += 1;
      if (this.depth > MAX_CALL_DEPTH) {
        this.depth -= 1;
        throw limitError('コンストラクタ呼び出しが深くなりすぎました', superNode);
      }
      try {
        yield* this.runConstructor(obj, superCls, superCtor, superArgs, superNode, new Set());
      } finally {
        this.depth -= 1;
      }
    } else if (delegation?.callee.kind === 'super' && delegation.args.length > 0) {
      throw typeError(
        '親クラス Object のコンストラクタに引数は渡せません', delegation, {
          lesson: LESSON.inheritance,
        });
    }
    for (const entry of cls.instanceInit) {
      this.tick(node);
      if (entry.kind === 'field') {
        const slot = obj.v.fields.get(`${cls.name}.${entry.field.name}`);
        slot.value = yield* this.evalWithExpected(
          entry.field.init, entry.field.type, new Env(), ctx);
        if (entry.field.modifiers.has('final')) {
          obj.v.finalAssigned.add(`${cls.name}.${entry.field.name}`);
        }
      } else {
        yield* this.execStatements(entry.block.stmts, new Env(), ctx);
      }
    }
    yield* this.execStatements(delegation ? stmts.slice(1) : stmts, env, ctx);
  }

  /** this(...) / super(...) の引数に this / super は使えない */
  checkDelegationArgs(delegation, cls) {
    const scan = (node) => {
      if (!node || typeof node !== 'object') return;
      if (node.kind === 'this' || node.kind === 'super') {
        throw typeError(
          `${delegation.callee.kind}(...) の引数に this / super は使えません`, node, {
            hint: '親クラスや委譲先の初期化が終わる前なので、インスタンス自身はまだ使えません。引数には値そのものを渡してください。',
            lesson: LESSON.override,
          });
      }
      for (const value of Object.values(node)) {
        if (Array.isArray(value)) value.forEach(scan);
        else if (value && typeof value === 'object') scan(value);
      }
    };
    delegation.args.forEach(scan);
  }

  /**
   * オブジェクトの文字列表現。toString がオーバーライドされていれば呼び、
   * なければ Java 風の「クラス名@識別子」を返す。
   */
  *stringify(val, node) {
    if (val.t === 'object') {
      const resolved = this.findMethods(val.cls, 'toString')
        .find((c) => c.method.params.length === 0
          && !c.method.modifiers.has('static')
          && c.method.returnType.base === 'String'
          && c.method.returnType.dims === 0);
      if (resolved) {
        const result = yield* this.dispatchInstanceMethod(resolved, val, [], node);
        return result.t === 'null' ? 'null' : result.v;
      }
    }
    if (val.t === 'array') {
      return toJavaString(val, node);
    }
    return toJavaString(val, node);
  }

  *execStatements(stmts, env, ctx) {
    for (const stmt of stmts) yield* this.execStmt(stmt, env, ctx);
  }

  *execStmt(stmt, env, ctx) {
    this.tick(stmt);
    switch (stmt.kind) {
      case 'empty':
        return;
      case 'block':
        yield* this.execStatements(stmt.stmts, new Env(env), ctx);
        return;
      case 'varDecl': {
        for (const decl of stmt.decls) {
          const value = decl.init
            ? yield* this.evalWithExpected(decl.init, decl.type, env, ctx)
            : defaultValue(decl.type);
          env.declare(decl.name, {
            type: decl.type, value,
            initialized: decl.init !== null, isFinal: stmt.isFinal,
          }, decl);
        }
        return;
      }
      case 'exprStmt':
        yield* this.evalExpr(stmt.expr, env, ctx);
        return;
      case 'exprList':
        for (const expr of stmt.exprs) yield* this.evalExpr(expr, env, ctx);
        return;
      case 'if': {
        const cond = yield* this.evalExpr(stmt.cond, env, ctx);
        if (requireBoolean(cond, stmt.cond, 'if の条件')) {
          yield* this.execStmt(stmt.thenBranch, new Env(env), ctx);
        } else if (stmt.elseBranch) {
          yield* this.execStmt(stmt.elseBranch, new Env(env), ctx);
        }
        return;
      }
      case 'while': {
        for (;;) {
          this.tick(stmt);
          const cond = yield* this.evalExpr(stmt.cond, env, ctx);
          if (!requireBoolean(cond, stmt.cond, 'while の条件')) break;
          try {
            yield* this.execStmt(stmt.body, new Env(env), ctx);
          } catch (signal) {
            if (signal instanceof BreakSignal) break;
            if (signal instanceof ContinueSignal) continue;
            throw signal;
          }
        }
        return;
      }
      case 'doWhile': {
        for (;;) {
          this.tick(stmt);
          try {
            yield* this.execStmt(stmt.body, new Env(env), ctx);
          } catch (signal) {
            if (signal instanceof BreakSignal) break;
            if (!(signal instanceof ContinueSignal)) throw signal;
          }
          const cond = yield* this.evalExpr(stmt.cond, env, ctx);
          if (!requireBoolean(cond, stmt.cond, 'do-while の条件')) break;
        }
        return;
      }
      case 'for': {
        const loopEnv = new Env(env);
        if (stmt.init) yield* this.execStmt(stmt.init, loopEnv, ctx);
        for (;;) {
          this.tick(stmt);
          if (stmt.cond) {
            const cond = yield* this.evalExpr(stmt.cond, loopEnv, ctx);
            if (!requireBoolean(cond, stmt.cond, 'for の条件')) break;
          }
          try {
            yield* this.execStmt(stmt.body, new Env(loopEnv), ctx);
          } catch (signal) {
            if (signal instanceof BreakSignal) break;
            if (!(signal instanceof ContinueSignal)) throw signal;
          }
          for (const expr of stmt.update) yield* this.evalExpr(expr, loopEnv, ctx);
        }
        return;
      }
      case 'forEach': {
        const iterable = yield* this.evalExpr(stmt.iterable, env, ctx);
        if (iterable.t === 'null') {
          throw nullError('null の配列は拡張 for で回せません', stmt.iterable);
        }
        if (iterable.t !== 'array') {
          throw typeError('拡張 for で回せるのは配列だけです', stmt.iterable);
        }
        for (const item of iterable.v) {
          this.tick(stmt);
          const iterEnv = new Env(env);
          iterEnv.declare(stmt.decl.name, {
            type: stmt.decl.type,
            value: this.coerce(item, stmt.decl.type, stmt.decl),
            initialized: true, isFinal: stmt.isFinal,
          }, stmt.decl);
          try {
            yield* this.execStmt(stmt.body, new Env(iterEnv), ctx);
          } catch (signal) {
            if (signal instanceof BreakSignal) break;
            if (signal instanceof ContinueSignal) continue;
            throw signal;
          }
        }
        return;
      }
      case 'switch': {
        const value = yield* this.evalExpr(stmt.expr, env, ctx);
        if (!['int', 'long', 'char', 'String'].includes(value.t)) {
          throw typeError(
            `switch の条件には int / char / String 型の式が必要です（${valueTypeName(value)} 型が使われています）`,
            stmt.expr);
        }
        let startIndex = -1;
        let defaultIndex = -1;
        for (let i = 0; i < stmt.groups.length; i += 1) {
          for (const label of stmt.groups[i].labels) {
            if (label === null) { defaultIndex = i; continue; }
            const labelValue = yield* this.evalExpr(label, env, ctx);
            const matched = value.t === 'String'
              ? labelValue.t === 'String' && labelValue.v === value.v
              : isNumeric(labelValue) && numOf(labelValue) === numOf(value);
            if (matched) startIndex = i;
          }
          if (startIndex >= 0) break;
        }
        if (startIndex < 0) startIndex = defaultIndex;
        if (startIndex < 0) return;
        const switchEnv = new Env(env);
        try {
          // 一致した case から下へ順に実行する（フォールスルー）
          for (let i = startIndex; i < stmt.groups.length; i += 1) {
            yield* this.execStatements(stmt.groups[i].stmts, switchEnv, ctx);
          }
        } catch (signal) {
          if (!(signal instanceof BreakSignal)) throw signal;
        }
        return;
      }
      case 'break':
        throw new BreakSignal();
      case 'continue':
        throw new ContinueSignal();
      case 'return': {
        if (!stmt.value) throw new ReturnSignal(null);
        if (ctx.inConstructor) {
          throw typeError('コンストラクタでは値を return できません', stmt, {
            hint: 'コンストラクタはインスタンスの初期化専用で、戻り値はありません。値を返したい場合は通常のメソッドにしてください。',
            lesson: LESSON.constructor,
          });
        }
        if (ctx.returnType.base === 'void' && ctx.returnType.dims === 0) {
          throw typeError('void メソッドでは値を return できません', stmt);
        }
        const value = yield* this.evalWithExpected(
          stmt.value, ctx.returnType, env, ctx);
        throw new ReturnSignal(value);
      }
      default:
        throw runtimeError(`内部エラー: 未知の文 ${stmt.kind}`, stmt);
    }
  }

  /**
   * 宣言型（静的型）から代入可能かを確認する。
   * 親クラス型の変数を子クラス型へそのまま代入する等は、中身が合っていても
   * Java ではコンパイルエラーになるため、実行時の値だけでは判定できない。
   */
  checkStaticAssignable(staticType, type, node) {
    if (!staticType || !isReferenceType(staticType) || !isReferenceType(type)) return;
    if (staticType.dims !== type.dims) return; // 配列次元の不一致は coerce 側で判定
    if (type.dims > 0) {
      if (staticType.base === type.base
        || this.isSubclass(staticType.base, type.base)
        || (type.base === 'Object' && !PRIMITIVE_TYPES.has(staticType.base))) return;
    } else {
      if (staticType.base === type.base || type.base === 'Object'
        || this.isSubclass(staticType.base, type.base)) return;
    }
    throw typeError(
      `${typeName(type)} 型の変数に ${typeName(staticType)} 型の値はそのまま代入できません`,
      node, {
        hint: `中身が ${typeName(type)} だと分かっている場合は (${typeName(type)}) とキャストしてください。キャスト前に instanceof で確認すると安全です。`,
        lesson: LESSON.polymorphism,
      });
  }

  /** 期待する型が分かっている文脈で式を評価する（配列初期化子のため） */
  *evalWithExpected(expr, type, env, ctx) {
    if (expr.kind === 'arrayInit') {
      return yield* this.buildArrayInit(expr, type, env, ctx);
    }
    this.checkStaticAssignable(this.staticTypeOf(expr, env, ctx), type, expr);
    const value = yield* this.evalExpr(expr, env, ctx);
    return this.coerce(value, type, expr);
  }

  *buildArrayInit(node, type, env, ctx) {
    if (type.dims === 0) {
      throw typeError('配列初期化子 { ... } は配列型の変数にだけ使えます', node);
    }
    const elem = elemTypeOf(type);
    const items = [];
    for (const element of node.elements) {
      items.push(yield* this.evalWithExpected(element, elem, env, ctx));
    }
    return arrayVal(elem, items);
  }

  *evalExpr(expr, env, ctx) {
    switch (expr.kind) {
      case 'literal':
        return expr.value;
      case 'arrayInit': {
        // 期待型が不明な文脈では要素から型を推定する
        const values = [];
        for (const element of expr.elements) {
          values.push(yield* this.evalExpr(element, env, ctx));
        }
        if (values.length === 0) return arrayVal({ base: 'int', dims: 0 }, []);
        const first = values.find((v) => v.t !== 'null') ?? values[0];
        if (first.t === 'array') return arrayVal(
          { base: first.elem.base, dims: first.elem.dims + 1 }, values);
        if (first.t === 'object') {
          // 要素の共通の親クラスを要素型にする
          let base = first.cls;
          for (const v of values) {
            if (v.t !== 'object') continue;
            while (!this.isSubclass(v.cls, base)) {
              base = this.classes.get(base)?.superName ?? 'Object';
            }
          }
          const elem = { base, dims: 0 };
          return arrayVal(elem, values.map((v) => this.coerce(v, elem, expr)));
        }
        const base = values.some((v) => v.t === 'double') ? 'double'
          : first.t === 'scanner' ? 'Scanner' : first.t;
        const elem = { base, dims: 0 };
        return arrayVal(elem, values.map((v) => this.coerce(v, elem, expr)));
      }
      case 'ident':
        return this.evalIdent(expr, env, ctx);
      case 'this': {
        if (!ctx.thisObj) {
          throw typeError('static な文脈では this は使えません', expr, {
            hint: 'this は「このインスタンス自身」を指すので、インスタンスメソッドやコンストラクタの中でのみ使えます。',
            lesson: LESSON.instanceMethod,
          });
        }
        return ctx.thisObj;
      }
      case 'super':
        throw typeError('super だけでは値になりません（super.メソッド名() や super.フィールド名 の形で使ってください）', expr, {
          lesson: LESSON.override,
        });
      case 'instanceof': {
        const value = yield* this.evalExpr(expr.operand, env, ctx);
        return boolVal(this.isInstanceOf(value, expr.type));
      }
      case 'newObject':
        return yield* this.evalNewObject(expr, env, ctx);
      case 'member':
        return yield* this.evalMember(expr, env, ctx);
      case 'index': {
        const ref = yield* this.makeRef(expr, env, ctx);
        return ref.get();
      }
      case 'call':
        return yield* this.evalCall(expr, env, ctx);
      case 'assign':
        return yield* this.evalAssign(expr, env, ctx);
      case 'unary':
        return yield* this.evalUnary(expr, env, ctx);
      case 'binary':
        return yield* this.evalBinary(expr, env, ctx);
      case 'ternary': {
        const cond = yield* this.evalExpr(expr.cond, env, ctx);
        const branch = requireBoolean(cond, expr.cond, '三項演算子の条件')
          ? expr.thenExpr : expr.elseExpr;
        return yield* this.evalExpr(branch, env, ctx);
      }
      case 'cast': {
        const value = yield* this.evalExpr(expr.operand, env, ctx);
        return this.castValue(value, expr.type, expr);
      }
      case 'newScanner':
        return { t: 'scanner', v: {} };
      case 'newArray':
        return yield* this.evalNewArray(expr, env, ctx);
      default:
        throw runtimeError(`内部エラー: 未知の式 ${expr.kind}`, expr);
    }
  }

  evalIdent(expr, env, ctx) {
    const slot = env.lookup(expr.name);
    if (slot) {
      if (!slot.initialized) {
        throw typeError(`変数「${expr.name}」は初期化されていません`, expr, {
          hint: `使う前に ${expr.name} = ...; のように値を代入してください。`,
        });
      }
      return slot.value;
    }
    const found = this.findField(ctx.className, expr.name);
    if (found) {
      const { field, owner } = found;
      this.checkAccess(field, owner, ctx, expr, 'フィールド');
      if (field.modifiers.has('static')) return field.value;
      if (!ctx.thisObj) {
        throw typeError(
          `インスタンスフィールド「${expr.name}」は static な文脈から直接使えません`, expr, {
            hint: `インスタンスフィールドはインスタンスごとに値を持ちます。new ${owner}() でインスタンスを作り、変数名.${expr.name} の形でアクセスするか、フィールドに static を付けてください。`,
            lesson: LESSON.instanceMethod,
          });
      }
      return ctx.thisObj.v.fields.get(`${owner}.${expr.name}`).value;
    }
    if (this.classes.has(expr.name) || expr.name === 'Object') {
      throw typeError(`クラス名「${expr.name}」だけでは値になりません`, expr, {
        hint: `インスタンスを作る場合は new ${expr.name}()、static メンバーを使う場合は ${expr.name}.名前 の形で書いてください。`,
        lesson: LESSON.classInstance,
      });
    }
    throw typeError(
      `変数「${expr.name}」が見つかりません（宣言を確認してください）`, expr, {
        hint: '変数名のスペルと、使う前に宣言されているか確認してください。',
      });
  }

  isInstanceOf(value, type) {
    if (value.t === 'null') return false;
    if (type.dims > 0) {
      return value.t === 'array' && value.elem.dims === type.dims - 1
        && (value.elem.base === type.base
          || this.isSubclass(value.elem.base, type.base)
          || (type.base === 'Object' && !PRIMITIVE_TYPES.has(value.elem.base)));
    }
    switch (value.t) {
      case 'object': return this.isSubclass(value.cls, type.base);
      case 'String': return type.base === 'String' || type.base === 'Object';
      case 'scanner': return type.base === 'Scanner' || type.base === 'Object';
      case 'gui': return isGuiSubtype(value.cls, type.base);
      case 'array': return type.base === 'Object';
      default: return false;
    }
  }

  *evalNewObject(expr, env, ctx) {
    const args = yield* this.evalArgs(expr.args, env, ctx);
    if (expr.className === 'Object') {
      if (args.length !== 0) {
        throw typeError('Object のコンストラクタに引数は渡せません', expr);
      }
      const instance = {
        id: this.nextObjectId, className: 'Object',
        fields: new Map(), finalAssigned: new Set(),
      };
      this.nextObjectId += 1;
      return objectVal(instance);
    }
    if (expr.className === 'String') {
      if (args.length === 0) return stringVal('');
      if (args.length === 1 && args[0].t === 'String') return stringVal(args[0].v);
      throw unsupportedError('new String(...) は引数なし・文字列1つの形だけ対応しています', expr);
    }
    if (isGuiType(expr.className)) {
      if (expr.className === 'Component') {
        throw typeError('Component は直接生成できません', expr, {
          hint: 'Label / Button / TextField などの具体的な部品を new してください。Component はそれらの親型です。',
        });
      }
      const plainArgs = [];
      for (const arg of args) plainArgs.push(yield* this.unwrapGuiArg(arg, expr));
      try {
        return guiVal(this.gui.create(expr.className, plainArgs));
      } catch (error) {
        throw this.convertGuiError(error, expr);
      }
    }
    const cls = this.classes.get(expr.className);
    if (!cls) {
      // validateAstTypes で検出済みのはずだが念のため
      throw typeError(`クラス「${expr.className}」が見つかりません`, expr, {
        lesson: LESSON.classInstance,
      });
    }
    return yield* this.constructObject(expr.className, args, expr, ctx);
  }

  /**
   * 式の静的な型（宣言型）を推定する。分からない場合は null。
   * フィールド隠蔽や「親型変数から子クラスだけのメソッドは呼べない」判定に使う。
   */
  staticTypeOf(expr, env, ctx) {
    switch (expr.kind) {
      case 'ident': {
        const slot = env.lookup(expr.name);
        if (slot) return slot.type;
        const found = this.findField(ctx.className, expr.name);
        return found?.field.type ?? null;
      }
      case 'this':
        return { base: ctx.className, dims: 0 };
      case 'super': {
        const superName = this.classes.get(ctx.className)?.superName;
        return superName ? { base: superName, dims: 0 } : null;
      }
      case 'newObject':
        return { base: expr.className, dims: 0 };
      case 'newScanner':
        return { base: 'Scanner', dims: 0 };
      case 'newArray':
        return { base: expr.base, dims: expr.sizes.length };
      case 'cast':
        return expr.type;
      case 'member': {
        const objType = this.staticTypeOf(expr.object, env, ctx);
        if (objType && objType.dims === 0 && this.classes.has(objType.base)) {
          return this.findField(objType.base, expr.name)?.field.type ?? null;
        }
        if (expr.object.kind === 'ident' && this.classes.has(expr.object.name)) {
          return this.findField(expr.object.name, expr.name)?.field.type ?? null;
        }
        if (expr.name === 'length') return { base: 'int', dims: 0 };
        return null;
      }
      case 'index': {
        const objType = this.staticTypeOf(expr.object, env, ctx);
        return objType && objType.dims > 0
          ? { base: objType.base, dims: objType.dims - 1 } : null;
      }
      case 'call': {
        const callee = expr.callee;
        let candidates = [];
        if (callee.kind === 'ident') {
          candidates = this.findMethods(ctx.className, callee.name);
        } else if (callee.kind === 'member') {
          const obj = callee.object;
          if (obj.kind === 'this') {
            candidates = this.findMethods(ctx.className, callee.name);
          } else if (obj.kind === 'super') {
            const superName = this.classes.get(ctx.className)?.superName;
            if (superName) candidates = this.findMethods(superName, callee.name);
          } else if (obj.kind === 'ident' && !env.lookup(obj.name)
            && this.classes.has(obj.name)) {
            candidates = this.findMethods(obj.name, callee.name);
          } else {
            const objType = this.staticTypeOf(obj, env, ctx);
            if (objType && objType.dims === 0 && this.classes.has(objType.base)) {
              candidates = this.findMethods(objType.base, callee.name);
            } else if (objType?.base === 'String') {
              return null; // 文字列メソッドの戻り値は実行時の値で判定
            }
          }
        }
        const byArity = candidates.filter(
          (c) => c.method.params.length === expr.args.length);
        if (byArity.length === 0) return null;
        const returnType = byArity[0].method.returnType;
        return byArity.every(
          (c) => typeName(c.method.returnType) === typeName(returnType))
          ? returnType : null;
      }
      case 'literal':
        return expr.value.t === 'null' ? null : { base: expr.value.t, dims: 0 };
      default:
        return null;
    }
  }

  castValue(value, type, node) {
    if (type.dims > 0) {
      if (value.t === 'null') return value;
      if (value.t === 'array' && this.isInstanceOf(value, type)) return value;
      if (value.t === 'array' || value.t === 'object') {
        throw runtimeError(
          `${valueTypeName(value)} 型の値を ${typeName(type)} 型にキャストできません（ClassCastException）`,
          node, {
            hint: 'キャストの前に instanceof で型を確認してください。',
            lesson: LESSON.polymorphism,
          });
      }
      throw typeError(
        `${valueTypeName(value)} 型を ${typeName(type)} 型にキャストできません`, node);
    }
    if (isReferenceType(type)) {
      if (value.t === 'null') return value;
      if (this.isInstanceOf(value, type)) return value;
      if (['object', 'String', 'array', 'scanner', 'gui'].includes(value.t)) {
        throw runtimeError(
          `${valueTypeName(value)} 型の値を ${type.base} 型にキャストできません（ClassCastException）`,
          node, {
            hint: `中身は ${valueTypeName(value)} なので ${type.base} にはできません。キャストの前に instanceof で型を確認してください。`,
            lesson: LESSON.polymorphism,
          });
      }
      throw typeError(
        `${valueTypeName(value)} 型を ${type.base} 型にキャストできません`, node);
    }
    if (!isNumeric(value)) {
      if (type.base === 'boolean' && value.t === 'boolean') return value;
      throw typeError(
        `${valueTypeName(value)} 型を ${type.base} 型にキャストできません`, node);
    }
    switch (type.base) {
      case 'int': case 'byte': case 'short': return intVal(numOf(value));
      case 'long': return longVal(numOf(value));
      case 'double': case 'float': return doubleVal(numOf(value));
      case 'char': return charVal(String.fromCharCode(Math.trunc(numOf(value)) & 0xffff));
      default:
        throw typeError(`${type.base} 型へのキャストはできません`, node);
    }
  }

  *evalNewArray(expr, env, ctx) {
    const type = { base: expr.base, dims: expr.sizes.length };
    if (expr.init) {
      if (expr.sizes.some((s) => s !== null)) {
        throw typeError('new 配列でサイズと初期化子は同時に書けません', expr);
      }
      return yield* this.buildArrayInit(expr.init, type, env, ctx);
    }
    const sizes = [];
    for (const sizeExpr of expr.sizes) {
      if (sizeExpr === null) { sizes.push(null); continue; }
      const sizeVal = yield* this.evalExpr(sizeExpr, env, ctx);
      const size = requireInt(sizeVal, sizeExpr, '配列のサイズ');
      if (size < 0) {
        throw runtimeError(`配列のサイズが負です（${size}）`, sizeExpr);
      }
      sizes.push(size);
    }
    if (sizes[0] === null) {
      throw typeError('配列のサイズが必要です', expr);
    }
    const total = sizes.reduce((acc, n) => acc * (n ?? 1), 1);
    if (total > 1000000) {
      throw limitError(
        `配列が大きすぎます（要素数 ${total}）。サイズを確認してください`, expr);
    }
    const build = (level) => {
      const elem = { base: expr.base, dims: expr.sizes.length - level - 1 };
      const items = [];
      for (let i = 0; i < sizes[level]; i += 1) {
        if (level + 1 < sizes.length && sizes[level + 1] !== null) {
          items.push(build(level + 1));
        } else {
          items.push(defaultValue(elem));
        }
      }
      return arrayVal(elem, items);
    };
    return build(0);
  }

  /**
   * 代入先への参照を作る。{type, get(), set(value, implicitCast)} を返し、
   * 配列の添字やレシーバなどはここで一度だけ評価する。
   */
  *makeRef(target, env, ctx) {
    if (target.kind === 'ident') {
      const slot = env.lookup(target.name);
      if (slot) {
        return {
          type: slot.type,
          get: () => {
            if (!slot.initialized) {
              throw typeError(`変数「${target.name}」は初期化されていません`, target);
            }
            return slot.value;
          },
          set: (value, implicitCast = false) => {
            if (slot.isFinal && slot.initialized) {
              throw typeError(`final 変数「${target.name}」には再代入できません`, target);
            }
            slot.value = this.coerce(value, slot.type, target, implicitCast);
            slot.initialized = true;
            return slot.value;
          },
        };
      }
      const found = this.findField(ctx.className, target.name);
      if (found) {
        this.checkAccess(found.field, found.owner, ctx, target, 'フィールド');
        if (found.field.modifiers.has('static')) {
          return this.fieldRef(found, null, target, ctx);
        }
        if (!ctx.thisObj) {
          throw typeError(
            `インスタンスフィールド「${target.name}」は static な文脈から直接使えません`, target, {
              hint: `new ${found.owner}() でインスタンスを作り、変数名.${target.name} の形でアクセスするか、フィールドに static を付けてください。`,
              lesson: LESSON.instanceMethod,
            });
        }
        return this.fieldRef(found, ctx.thisObj, target, ctx);
      }
      throw typeError(
        `変数「${target.name}」が見つかりません（宣言を確認してください）`, target);
    }
    if (target.kind === 'member') {
      return yield* this.makeMemberRef(target, env, ctx);
    }
    if (target.kind === 'index') {
      const array = yield* this.evalExpr(target.object, env, ctx);
      const indexVal = yield* this.evalExpr(target.index, env, ctx);
      const index = requireInt(indexVal, target.index, '配列の添字');
      if (array.t === 'null') {
        throw nullError('null の配列にはアクセスできません', target);
      }
      if (array.t !== 'array') {
        throw typeError('配列ではない値に [ ] は使えません', target.object);
      }
      if (index < 0 || index >= array.v.length) {
        throw runtimeError(
          `配列の範囲外アクセスです（添字 ${index}、長さ ${array.v.length}）`, target, {
            hint: `添字は 0 から ${array.v.length - 1}（length - 1）までです。ループ条件が i < 配列.length になっているか確認してください。`,
          });
      }
      // オブジェクト配列への代入は実行時型も確認する（共変配列の安全性）
      const declaredElem = (() => {
        const objType = this.staticTypeOf(target.object, env, ctx);
        return objType && objType.dims > 0
          ? { base: objType.base, dims: objType.dims - 1 } : array.elem;
      })();
      return {
        type: declaredElem,
        get: () => array.v[index],
        set: (value, implicitCast = false) => {
          const coerced = this.coerce(value, declaredElem, target, implicitCast);
          if (coerced.t === 'object'
            && !this.isSubclass(coerced.cls, array.elem.base)) {
            throw runtimeError(
              `${array.elem.base}[] 配列に ${coerced.cls} は入れられません（ArrayStoreException）`,
              target, { lesson: LESSON.polymorphism });
          }
          array.v[index] = coerced;
          return array.v[index];
        },
      };
    }
    throw typeError('代入の左辺が不正です', target);
  }

  /** フィールドへの参照。instance が null の場合は static フィールド */
  fieldRef(found, instance, node, ctx) {
    const { field, owner } = found;
    const key = `${owner}.${field.name}`;
    return {
      type: field.type,
      get: () => (instance
        ? instance.v.fields.get(key).value
        : field.value),
      set: (value, implicitCast = false) => {
        if (field.modifiers.has('final')) {
          const inOwnerCtor = instance && ctx?.inConstructor
            && ctx.className === owner
            && !instance.v.finalAssigned.has(key);
          const inStaticInit = !instance && ctx?.inStaticInit
            && ctx.className === owner;
          if (!inOwnerCtor && !inStaticInit) {
            throw typeError(
              `final フィールド「${field.name}」には再代入できません`, node, {
                hint: 'final フィールドは初期化子かコンストラクタで一度だけ設定できます。',
              });
          }
          if (instance) instance.v.finalAssigned.add(key);
        }
        const coerced = this.coerce(value, field.type, node, implicitCast);
        if (instance) instance.v.fields.get(key).value = coerced;
        else field.value = coerced;
        return coerced;
      },
    };
  }

  /** obj.フィールド / クラス名.フィールド / this.フィールド / super.フィールド */
  *makeMemberRef(target, env, ctx) {
    const obj = target.object;
    // this.フィールド / super.フィールド
    if (obj.kind === 'this' || obj.kind === 'super') {
      if (!ctx.thisObj) {
        throw typeError(
          `static な文脈では ${obj.kind} は使えません`, obj, {
            hint: `${obj.kind} はインスタンスメソッドやコンストラクタの中でのみ使えます。`,
            lesson: LESSON.instanceMethod,
          });
      }
      const startClass = obj.kind === 'this'
        ? ctx.className
        : this.classes.get(ctx.className)?.superName ?? 'Object';
      const found = this.findField(startClass, target.name);
      if (!found) {
        throw typeError(
          `クラス「${startClass}」にフィールド「${target.name}」がありません`, target, {
            hint: 'フィールド名のスペルと、クラス（または親クラス）に定義があるか確認してください。',
            lesson: obj.kind === 'super' ? LESSON.inheritance : LESSON.classInstance,
          });
      }
      this.checkAccess(found.field, found.owner, ctx, target, 'フィールド');
      return this.fieldRef(
        found, found.field.modifiers.has('static') ? null : ctx.thisObj, target, ctx);
    }
    // 修飾名 com.example.Calc.FIELD など
    const chain = memberChain(target);
    if (chain && chain.length >= 3 && !env.lookup(chain[0])) {
      const className = chain[chain.length - 2];
      if (this.classes.has(className)) {
        return yield* this.makeStaticFieldRef(className, target, ctx);
      }
    }
    // クラス名.フィールド（static フィールド）
    if (obj.kind === 'ident' && !env.lookup(obj.name) && this.classes.has(obj.name)) {
      return yield* this.makeStaticFieldRef(obj.name, target, ctx);
    }
    if (target.name === 'length') {
      const declared = this.staticTypeOf(obj, env, ctx);
      if (declared?.dims > 0) {
        throw typeError('配列の length には代入できません', target);
      }
    }
    // インスタンス.フィールド
    const declaredType = this.staticTypeOf(obj, env, ctx);
    const receiver = yield* this.evalExpr(obj, env, ctx);
    if (receiver.t === 'null') {
      // static フィールドはインスタンス式経由でも（null でも）アクセスできる
      if (declaredType && declaredType.dims === 0
        && this.classes.has(declaredType.base)) {
        const foundStatic = this.findField(declaredType.base, target.name);
        if (foundStatic?.field.modifiers.has('static')) {
          this.checkAccess(foundStatic.field, foundStatic.owner, ctx, target, 'フィールド');
          yield* this.ensureClassInitialized(
            this.classes.get(foundStatic.owner), target);
          return this.fieldRef(foundStatic, null, target, ctx);
        }
      }
      throw nullError(
        `null に対してフィールド「${target.name}」にアクセスしました`, target);
    }
    if (receiver.t === 'array') {
      if (target.name === 'length') {
        throw typeError('配列の length には代入できません', target);
      }
      throw typeError(`配列にフィールド「${target.name}」はありません`, target);
    }
    if (receiver.t === 'String') {
      if (target.name === 'length') {
        throw typeError('文字列の長さは length() メソッドで取得してください', target);
      }
      throw typeError(`String 型にフィールド「${target.name}」はありません`, target);
    }
    if (receiver.t !== 'object') {
      throw typeError(
        `${valueTypeName(receiver)} 型の値にフィールド「${target.name}」はありません`, target);
    }
    const startClass = declaredType && declaredType.dims === 0
      && this.classes.has(declaredType.base)
      ? declaredType.base : receiver.cls;
    if (startClass === 'Object' || declaredType?.base === 'Object') {
      throw typeError(
        `Object 型の変数からフィールド「${target.name}」にはアクセスできません`, target, {
          hint: 'Object 型では元のクラスのメンバーは使えません。元のクラス型にキャストしてからアクセスしてください。',
          lesson: LESSON.polymorphism,
        });
    }
    const found = this.findField(startClass, target.name);
    if (!found) {
      throw typeError(
        `クラス「${startClass}」にフィールド「${target.name}」がありません`, target, {
          hint: 'フィールド名のスペルと、クラス（または親クラス）に定義があるか確認してください。',
          lesson: LESSON.classInstance,
        });
    }
    this.checkAccess(found.field, found.owner, ctx, target, 'フィールド');
    return this.fieldRef(
      found, found.field.modifiers.has('static') ? null : receiver, target, ctx);
  }

  *makeStaticFieldRef(className, target, ctx) {
    const found = this.findField(className, target.name);
    if (!found) {
      throw typeError(
        `クラス「${className}」にフィールド「${target.name}」がありません`, target, {
          hint: 'フィールド名のスペルと定義を確認してください。',
          lesson: LESSON.classInstance,
        });
    }
    if (!found.field.modifiers.has('static')) {
      throw typeError(
        `インスタンスフィールド「${target.name}」はクラス名から直接アクセスできません`, target, {
          hint: `インスタンスフィールドはインスタンスごとに値を持ちます。${className} 変数 = new ${className}(); のようにインスタンスを作り、変数名.${target.name} の形でアクセスしてください。`,
          lesson: LESSON.classInstance,
        });
    }
    this.checkAccess(found.field, found.owner, ctx, target, 'フィールド');
    yield* this.ensureClassInitialized(this.classes.get(found.owner), target);
    return this.fieldRef(found, null, target, ctx);
  }

  *evalAssign(expr, env, ctx) {
    const ref = yield* this.makeRef(expr.target, env, ctx);
    if (expr.op === '=') {
      const value = yield* this.evalWithExpected(expr.value, ref.type, env, ctx);
      return ref.set(value);
    }
    const old = ref.get();
    const rhs = yield* this.evalExpr(expr.value, env, ctx);
    const binaryOp = expr.op.slice(0, -1); // '+=' -> '+'、'<<=' -> '<<'
    const result = yield* this.computeBinary(binaryOp, old, rhs, expr);
    return ref.set(result, true); // 複合代入では暗黙キャストあり
  }

  *evalUnary(expr, env, ctx) {
    if (expr.op === '++' || expr.op === '--') {
      const ref = yield* this.makeRef(expr.operand, env, ctx);
      const old = ref.get();
      if (!isNumeric(old)) {
        throw typeError(`${expr.op} は数値にだけ使えます`, expr);
      }
      const delta = expr.op === '++' ? 1 : -1;
      const updated = old.t === 'double' ? doubleVal(old.v + delta)
        : old.t === 'long' ? longVal(old.v + delta)
          : old.t === 'char' ? charVal(String.fromCharCode(numOf(old) + delta))
            : intVal(old.v + delta);
      const stored = ref.set(updated, true);
      return expr.prefix ? stored : old;
    }
    const value = yield* this.evalExpr(expr.operand, env, ctx);
    switch (expr.op) {
      case '!':
        return boolVal(!requireBoolean(value, expr.operand, '! の対象'));
      case '-':
        if (!isNumeric(value)) throw typeError('単項マイナスは数値にだけ使えます', expr);
        return value.t === 'double' ? doubleVal(-value.v)
          : value.t === 'long' ? longVal(-value.v) : intVal(-numOf(value));
      case '+':
        if (!isNumeric(value)) throw typeError('単項プラスは数値にだけ使えます', expr);
        return value.t === 'char' ? intVal(numOf(value)) : value;
      case '~':
        if (!isNumeric(value) || value.t === 'double') {
          throw typeError('~ は整数にだけ使えます', expr);
        }
        return intVal(~Math.trunc(numOf(value)));
      default:
        throw runtimeError(`内部エラー: 未知の単項演算子 ${expr.op}`, expr);
    }
  }

  *evalBinary(expr, env, ctx) {
    if (expr.op === '&&' || expr.op === '||') {
      const left = yield* this.evalExpr(expr.left, env, ctx);
      const leftBool = requireBoolean(left, expr.left, `${expr.op} の左辺`);
      if (expr.op === '&&' && !leftBool) return boolVal(false);
      if (expr.op === '||' && leftBool) return boolVal(true);
      const right = yield* this.evalExpr(expr.right, env, ctx);
      return boolVal(requireBoolean(right, expr.right, `${expr.op} の右辺`));
    }
    const left = yield* this.evalExpr(expr.left, env, ctx);
    const right = yield* this.evalExpr(expr.right, env, ctx);
    return yield* this.computeBinary(expr.op, left, right, expr);
  }

  *computeBinary(op, left, right, node) {
    if (op === '==' || op === '!=') {
      const equal = this.valuesEqual(left, right, node);
      return boolVal(op === '==' ? equal : !equal);
    }
    if (['<', '<=', '>', '>='].includes(op)) {
      if (!isNumeric(left) || !isNumeric(right)) {
        throw typeError(
          `比較演算子 ${op} は数値同士にだけ使えます（文字列の比較は equals() / compareTo() を使ってください）`,
          node);
      }
      const a = numOf(left); const b = numOf(right);
      return boolVal(op === '<' ? a < b : op === '<=' ? a <= b
        : op === '>' ? a > b : a >= b);
    }
    if (op === '+' && (left.t === 'String' || right.t === 'String')) {
      const leftText = yield* this.stringify(left, node);
      const rightText = yield* this.stringify(right, node);
      return stringVal(leftText + rightText);
    }
    if (['&', '|', '^'].includes(op)
      && left.t === 'boolean' && right.t === 'boolean') {
      return boolVal(op === '&' ? left.v && right.v
        : op === '|' ? left.v || right.v : left.v !== right.v);
    }
    if (!isNumeric(left) || !isNumeric(right)) {
      throw typeError(
        `演算子 ${op} は ${valueTypeName(left)} 型と ${valueTypeName(right)} 型には使えません`, node);
    }
    const a = numOf(left); const b = numOf(right);
    if (['<<', '>>', '>>>', '&', '|', '^'].includes(op)) {
      if (left.t === 'double' || right.t === 'double') {
        throw typeError(`演算子 ${op} は整数にだけ使えます`, node);
      }
      const ai = Math.trunc(a); const bi = Math.trunc(b) & 31;
      switch (op) {
        case '<<': return intVal(ai << bi);
        case '>>': return intVal(ai >> bi);
        case '>>>': return intVal(ai >>> bi);
        case '&': return intVal(ai & Math.trunc(b));
        case '|': return intVal(ai | Math.trunc(b));
        case '^': return intVal(ai ^ Math.trunc(b));
        default: break;
      }
    }
    const isDouble = left.t === 'double' || right.t === 'double';
    const isLong = !isDouble && (left.t === 'long' || right.t === 'long');
    switch (op) {
      case '+': return isDouble ? doubleVal(a + b) : isLong ? longVal(a + b) : intVal(a + b);
      case '-': return isDouble ? doubleVal(a - b) : isLong ? longVal(a - b) : intVal(a - b);
      case '*':
        if (isDouble) return doubleVal(a * b);
        return isLong ? longVal(a * b) : intVal(Math.imul(a, b));
      case '/':
        if (isDouble) return doubleVal(a / b);
        if (b === 0) throw runtimeError('0 で割り算しました（ArithmeticException）', node);
        return isLong ? longVal(Math.trunc(a / b)) : intVal(Math.trunc(a / b));
      case '%':
        if (isDouble) return doubleVal(a % b);
        if (b === 0) throw runtimeError('0 で割り算しました（ArithmeticException）', node);
        return isLong ? longVal(a % b) : intVal(a % b);
      default:
        throw runtimeError(`内部エラー: 未知の演算子 ${op}`, node);
    }
  }

  valuesEqual(left, right, node) {
    if (left.t === 'null' || right.t === 'null') {
      return left.t === 'null' && right.t === 'null';
    }
    if (isNumeric(left) && isNumeric(right)) return numOf(left) === numOf(right);
    if (left.t === 'boolean' && right.t === 'boolean') return left.v === right.v;
    if (left.t === 'String' && right.t === 'String') return left.v === right.v;
    if (left.t === 'array' && right.t === 'array') return left.v === right.v;
    if (left.t === 'scanner' && right.t === 'scanner') return left.v === right.v;
    if (left.t === 'object' && right.t === 'object') return left.v === right.v;
    if (left.t === 'gui' && right.t === 'gui') return left.v === right.v;
    if (left.t === 'object' || right.t === 'object'
      || left.t === 'array' || right.t === 'array'
      || left.t === 'gui' || right.t === 'gui') {
      // 参照型同士で型が違う場合は同一インスタンスではあり得ない
      const reference = ['object', 'String', 'array', 'scanner', 'gui'];
      if (reference.includes(left.t) && reference.includes(right.t)) return false;
    }
    throw typeError(
      `${valueTypeName(left)} 型と ${valueTypeName(right)} 型は == で比較できません`, node);
  }

  *evalMember(expr, env, ctx) {
    const obj = expr.object;
    // 修飾名 java.lang.Math.PI / com.example.Calc.FIELD など
    const chain = memberChain(expr);
    if (chain && chain.length >= 3 && !env.lookup(chain[0])) {
      const className = chain[chain.length - 2];
      const fieldName = chain[chain.length - 1];
      const constant = builtinConstant(className, fieldName);
      if (constant) return constant;
      if (this.classes.has(className)) {
        const ref = yield* this.makeStaticFieldRef(className, expr, ctx);
        return ref.get();
      }
    }
    if (obj.kind === 'ident' && !env.lookup(obj.name)) {
      if (obj.name === 'System' && ['out', 'err', 'in'].includes(expr.name)) {
        throw unsupportedError(
          `System.${expr.name} は単体では使えません（System.out.println(...) の形で使ってください）`,
          expr);
      }
      const constant = builtinConstant(obj.name, expr.name);
      if (constant) return constant;
      if (this.classes.has(obj.name)) {
        const ref = yield* this.makeStaticFieldRef(obj.name, expr, ctx);
        return ref.get();
      }
      if (BUILTIN_CLASSES.has(obj.name)) {
        throw typeError(
          `クラス「${obj.name}」にフィールド「${expr.name}」がありません`, expr);
      }
    }
    // 配列 length / 文字列 length の読み取り
    if (expr.name === 'length'
      && obj.kind !== 'this' && obj.kind !== 'super') {
      const declared = this.staticTypeOf(obj, env, ctx);
      const isClassField = obj.kind === 'ident' && !env.lookup(obj.name)
        && this.classes.has(obj.name);
      if (!isClassField && !(declared && declared.dims === 0
        && this.classes.has(declared.base))) {
        const value = yield* this.evalExpr(obj, env, ctx);
        if (value.t === 'array') return intVal(value.v.length);
        if (value.t === 'String') {
          throw typeError('文字列の長さは length() メソッドで取得してください', expr);
        }
        if (value.t === 'null') {
          throw nullError('null に対して length にアクセスしました', expr);
        }
        // オブジェクトの length フィールドは下の通常経路で扱う
        if (value.t !== 'object') {
          throw typeError(
            `${valueTypeName(value)} 型にフィールド「length」はありません`, expr);
        }
      }
    }
    const ref = yield* this.makeMemberRef(expr, env, ctx);
    return ref.get();
  }

  *evalArgs(argExprs, env, ctx) {
    const args = [];
    const staticTypes = [];
    for (const argExpr of argExprs) {
      staticTypes.push(this.staticTypeOf(argExpr, env, ctx));
      if (argExpr.kind === 'arrayInit') {
        // 要素は呼び出し側のスコープで評価する必要があるため env / ctx を保持
        args.push({ t: 'arrayInit', node: argExpr, env, ctx });
      } else {
        args.push(yield* this.evalExpr(argExpr, env, ctx));
      }
    }
    args.staticTypes = staticTypes;
    return args;
  }

  /** Object の既定メソッド（toString / equals / hashCode）かどうか */
  isObjectMethod(name, args) {
    return (name === 'toString' && args.length === 0)
      || (name === 'hashCode' && args.length === 0)
      || (name === 'equals' && args.length === 1);
  }

  /** Object の既定動作を実行する（オーバーライドがない場合） */
  *callObjectMethod(receiver, methodName, args, node) {
    switch (methodName) {
      case 'toString':
        return stringVal(yield* this.stringify(receiver, node));
      case 'hashCode':
        return intVal(receiver.t === 'object' ? receiver.v.id * 31 + 7
          : receiver.t === 'String' ? [...receiver.v].reduce(
            (h, c) => (h * 31 + c.charCodeAt(0)) | 0, 0)
            : 0);
      case 'equals': {
        const other = args[0];
        if (receiver.t === 'String') {
          return boolVal(other.t === 'String' && receiver.v === other.v);
        }
        if (receiver.t === 'object' || receiver.t === 'array'
          || receiver.t === 'scanner' || receiver.t === 'gui') {
          return boolVal(other.t === receiver.t && other.v === receiver.v);
        }
        return boolVal(false);
      }
      default:
        throw typeError(`メソッド「${methodName}」がありません`, node);
    }
  }

  /**
   * 解決済みメソッドを呼び出す共通処理。
   * receiver が null の場合は同一クラス内の呼び出し（this を使う）。
   */
  *invokeResolved(resolved, receiver, args, node, ctx, viaSuper = false) {
    const { method, owner } = resolved;
    this.checkAccess(method, owner, ctx, node, 'メソッド');
    if (method.modifiers.has('static')) {
      yield* this.ensureClassInitialized(this.classes.get(owner), node);
      return yield* this.callMethod(
        this.classes.get(owner), method, args, node, null, owner);
    }
    const target = receiver ?? ctx.thisObj;
    if (!target) {
      throw typeError(
        `インスタンスメソッド「${method.name}」は static な文脈から直接呼べません`, node, {
          hint: `インスタンスメソッドはインスタンスに対して呼び出します。new ${owner}() でインスタンスを作り、変数名.${method.name}(...) の形で呼ぶか、メソッドに static を付けてください。`,
          lesson: LESSON.instanceMethod,
        });
    }
    if (viaSuper || method.modifiers.has('private')) {
      // super.メソッド() は親クラスの実装をそのまま実行する（動的ディスパッチなし）
      return yield* this.callMethod(
        this.classes.get(owner), method, args, node, target, owner);
    }
    return yield* this.dispatchInstanceMethod(resolved, target, args, node);
  }

  *evalCall(expr, env, ctx) {
    const callee = expr.callee;
    // this(...) / super(...) がコンストラクタ先頭以外に書かれた場合
    if (callee.kind === 'this' || callee.kind === 'super') {
      throw typeError(
        `${callee.kind}(...) はコンストラクタの先頭でのみ使えます`, callee, {
          hint: callee.kind === 'this'
            ? 'this(...) は同じクラスの別コンストラクタへの委譲で、コンストラクタの最初の文に書きます。'
            : 'super(...) は親クラスのコンストラクタ呼び出しで、子クラス コンストラクタの最初の文に書きます。',
          lesson: callee.kind === 'this' ? LESSON.constructorOverload : LESSON.override,
        });
    }
    // 同一クラス内のメソッド呼び出し: foo(...)
    if (callee.kind === 'ident') {
      if (env.lookup(callee.name)) {
        throw unsupportedError(
          '変数を関数のように呼ぶことはできません（ラムダ式は未対応です）', callee);
      }
      const args = yield* this.evalArgs(expr.args, env, ctx);
      const candidates = this.findMethods(ctx.className, callee.name);
      if (candidates.length === 0) {
        if (this.isObjectMethod(callee.name, args)) {
          if (!ctx.thisObj) {
            throw typeError(
              `インスタンスメソッド「${callee.name}」は static な文脈から直接呼べません`,
              callee, { lesson: LESSON.instanceMethod });
          }
          return yield* this.callObjectMethod(ctx.thisObj, callee.name, args, callee);
        }
        throw typeError(
          `クラス「${ctx.className}」にメソッド「${callee.name}」がありません`, callee, {
            hint: 'メソッド名のスペルと定義を確認してください。別クラスのメソッドは クラス名.メソッド名(...) や 変数名.メソッド名(...) の形で呼びます。',
            lesson: LESSON.instanceMethod,
          });
      }
      const resolved = this.pickOverload(
        candidates, args, callee, `メソッド「${callee.name}」`);
      return yield* this.invokeResolved(resolved, null, args, callee, ctx);
    }
    // member 呼び出し: X.foo(...)
    const obj = callee.object;
    const methodName = callee.name;
    // this.メソッド() / super.メソッド()
    if (obj.kind === 'this' || obj.kind === 'super') {
      if (!ctx.thisObj) {
        throw typeError(
          `static な文脈では ${obj.kind} は使えません`, obj, {
            hint: `${obj.kind} はインスタンスメソッドやコンストラクタの中でのみ使えます。`,
            lesson: LESSON.instanceMethod,
          });
      }
      const startClass = obj.kind === 'this'
        ? ctx.className
        : this.classes.get(ctx.className)?.superName ?? 'Object';
      const args = yield* this.evalArgs(expr.args, env, ctx);
      const candidates = this.findMethods(startClass, methodName);
      if (candidates.length === 0) {
        if (this.isObjectMethod(methodName, args)) {
          return yield* this.callObjectMethod(ctx.thisObj, methodName, args, callee);
        }
        throw typeError(
          `クラス「${startClass}」にメソッド「${methodName}」がありません`, callee, {
            hint: obj.kind === 'super'
              ? 'super.メソッド名() は親クラスに定義されたメソッドだけを呼べます。メソッド名と親クラスの定義を確認してください。'
              : 'メソッド名のスペルと定義を確認してください。',
            lesson: obj.kind === 'super' ? LESSON.override : LESSON.instanceMethod,
          });
      }
      const resolved = this.pickOverload(
        candidates, args, callee, `メソッド「${methodName}」`);
      return yield* this.invokeResolved(
        resolved, ctx.thisObj, args, callee, ctx, obj.kind === 'super');
    }
    if (obj.kind === 'ident' && !env.lookup(obj.name)
      && !this.findField(ctx.className, obj.name)) {
      // System.xxx(...) の直接呼び出しは未対応（out 経由のみ）
      // ※ 同名フィールドがある場合はフィールド経由の呼び出しとして下で処理する
      if (obj.name === 'System') {
        throw unsupportedError(
          `System.${methodName}(...) は未対応です`, callee);
      }
      // 組み込みクラスの static メソッド
      if (BUILTIN_CLASSES.has(obj.name) && !this.classes.has(obj.name)) {
        const args = yield* this.evalArgs(expr.args, env, ctx);
        return yield* this.callBuiltinStatic(obj.name, methodName, args, callee);
      }
      // ユーザークラスの static メソッド: ClassName.foo(...)
      if (this.classes.has(obj.name)) {
        const args = yield* this.evalArgs(expr.args, env, ctx);
        const resolved = this.resolveMethod(obj.name, methodName, args, callee);
        if (!resolved.method.modifiers.has('static')) {
          throw typeError(
            `インスタンスメソッド「${methodName}」はクラス名から直接呼べません`, callee, {
              hint: `インスタンスメソッドはインスタンスに対して呼び出します。${obj.name} 変数 = new ${obj.name}(); のようにインスタンスを作り、変数名.${methodName}(...) の形で呼んでください。`,
              lesson: LESSON.instanceMethod,
            });
        }
        return yield* this.invokeResolved(resolved, null, args, callee, ctx);
      }
      if (UNSUPPORTED_TYPE_NAMES.has(obj.name)) {
        throw unsupportedError(
          `クラス「${obj.name}」は未対応です（コレクション・ファイル用のクラスは扱えません。GUIは独自APIの Window / Label / Button 等を使ってください）`,
          callee);
      }
      throw typeError(
        `クラス「${obj.name}」が見つかりません（未定義のクラスです）`, callee, {
          hint: 'クラス名のスペルと定義を確認してください。変数のメソッドを呼ぶ場合は、その変数が宣言されているかも確認してください。',
          lesson: LESSON.classInstance,
        });
    }
    // System.out.println(...) / System.err.println(...)
    if (obj.kind === 'member' && obj.object.kind === 'ident'
      && obj.object.name === 'System' && !env.lookup('System')
      && (obj.name === 'out' || obj.name === 'err')) {
      return yield* this.evalPrint(methodName, expr.args, env, ctx, callee);
    }
    // 修飾名の static 呼び出し java.util.Arrays.sort(...) など
    const chain = memberChain(obj);
    if (chain && chain.length >= 2 && !env.lookup(chain[0])) {
      const className = chain[chain.length - 1];
      if (BUILTIN_CLASSES.has(className) && !this.classes.has(className)) {
        const args = yield* this.evalArgs(expr.args, env, ctx);
        return yield* this.callBuiltinStatic(className, methodName, args, callee);
      }
      if (this.classes.has(className)) {
        const args = yield* this.evalArgs(expr.args, env, ctx);
        const resolved = this.resolveMethod(className, methodName, args, callee);
        if (!resolved.method.modifiers.has('static')) {
          throw typeError(
            `インスタンスメソッド「${methodName}」はクラス名から直接呼べません`, callee, {
              hint: `インスタンスを作り、変数名.${methodName}(...) の形で呼んでください。`,
              lesson: LESSON.instanceMethod,
            });
        }
        return yield* this.invokeResolved(resolved, null, args, callee, ctx);
      }
      throw unsupportedError(
        `クラス「${chain.join('.')}」は未対応です（コレクション・ファイル用のクラスは扱えません。GUIは独自APIの Window / Label / Button 等を使ってください）`,
        callee);
    }
    // 値に対するメソッド呼び出し（インスタンス / String / Scanner / 配列）
    const declaredType = this.staticTypeOf(obj, env, ctx);
    const receiver = yield* this.evalExpr(obj, env, ctx);
    const args = yield* this.evalArgs(expr.args, env, ctx);
    return yield* this.callInstanceMethod(
      receiver, methodName, args, callee, declaredType, ctx);
  }

  *evalPrint(methodName, argExprs, env, ctx, node) {
    if (methodName !== 'println' && methodName !== 'print') {
      throw unsupportedError(
        `System.out.${methodName}(...) は未対応です（println / print のみ対応）`, node);
    }
    if (argExprs.length > 1 || (methodName === 'print' && argExprs.length === 0)) {
      throw typeError(
        `${methodName} の引数は${methodName === 'println' ? '0個か1個' : '1個'}です`, node);
    }
    let text = '';
    if (argExprs.length === 1) {
      const value = yield* this.evalExpr(argExprs[0], env, ctx);
      if (value.t === 'arrayInit') {
        throw typeError('配列初期化子を直接表示することはできません', node);
      }
      text = yield* this.stringify(value, node);
    }
    if (methodName === 'println') text += '\n';
    yield* this.emit(text, node);
    return voidVal();
  }

  *callBuiltinStatic(className, methodName, args, node) {
    const needArgs = (counts) => {
      if (!counts.includes(args.length)) {
        throw typeError(
          `${className}.${methodName} の引数は ${counts.join('個か')}個です`, node);
      }
    };
    const asDouble = (v) => {
      if (!isNumeric(v)) throw typeError(`${className}.${methodName} には数値が必要です`, node);
      return numOf(v);
    };
    const asString = (v) => {
      if (v.t === 'null') throw runtimeError('null を渡しました（NullPointerException）', node);
      if (v.t !== 'String') throw typeError(`${className}.${methodName} には文字列が必要です`, node);
      return v.v;
    };

    if (className === 'Math') {
      switch (methodName) {
        case 'max': case 'min': {
          needArgs([2]);
          const [a, b] = args;
          const pick = methodName === 'max' ? Math.max : Math.min;
          if (a.t === 'double' || b.t === 'double') return doubleVal(pick(asDouble(a), asDouble(b)));
          if (a.t === 'long' || b.t === 'long') return longVal(pick(asDouble(a), asDouble(b)));
          return intVal(pick(requireInt(a, node), requireInt(b, node)));
        }
        case 'abs': {
          needArgs([1]);
          const a = args[0];
          if (a.t === 'double') return doubleVal(Math.abs(a.v));
          if (a.t === 'long') return longVal(Math.abs(a.v));
          return intVal(Math.abs(requireInt(a, node)));
        }
        case 'sqrt': needArgs([1]); return doubleVal(Math.sqrt(asDouble(args[0])));
        case 'pow': needArgs([2]); return doubleVal(Math.pow(asDouble(args[0]), asDouble(args[1])));
        case 'floor': needArgs([1]); return doubleVal(Math.floor(asDouble(args[0])));
        case 'ceil': needArgs([1]); return doubleVal(Math.ceil(asDouble(args[0])));
        case 'random': needArgs([0]); return doubleVal(Math.random());
        case 'round': {
          needArgs([1]);
          return args[0].t === 'double'
            ? longVal(Math.round(args[0].v)) : intVal(Math.round(asDouble(args[0])));
        }
        case 'sin': needArgs([1]); return doubleVal(Math.sin(asDouble(args[0])));
        case 'cos': needArgs([1]); return doubleVal(Math.cos(asDouble(args[0])));
        case 'tan': needArgs([1]); return doubleVal(Math.tan(asDouble(args[0])));
        case 'log': needArgs([1]); return doubleVal(Math.log(asDouble(args[0])));
        case 'log10': needArgs([1]); return doubleVal(Math.log10(asDouble(args[0])));
        case 'exp': needArgs([1]); return doubleVal(Math.exp(asDouble(args[0])));
        default:
          throw unsupportedError(`Math.${methodName}(...) は未対応です`, node);
      }
    }
    if (className === 'Integer' || className === 'Long') {
      if (methodName === 'parseInt' || methodName === 'parseLong' || methodName === 'valueOf') {
        needArgs([1, 2]);
        const s = asString(args[0]).trim();
        const radix = args.length === 2 ? requireInt(args[1], node, '基数') : 10;
        const parsed = parseInt(s, radix);
        if (!/^[+-]?[0-9a-zA-Z]+$/.test(s) || Number.isNaN(parsed)) {
          throw runtimeError(`文字列 "${s}" を整数に変換できません（NumberFormatException）`, node);
        }
        return className === 'Long' || methodName === 'parseLong'
          ? longVal(parsed) : intVal(parsed);
      }
      if (methodName === 'toString') {
        needArgs([1]);
        return stringVal(String(requireInt(args[0], node)));
      }
      throw unsupportedError(`${className}.${methodName}(...) は未対応です`, node);
    }
    if (className === 'Double' || className === 'Float') {
      if (methodName === 'parseDouble' || methodName === 'parseFloat' || methodName === 'valueOf') {
        needArgs([1]);
        if (isNumeric(args[0])) return doubleVal(numOf(args[0]));
        const s = asString(args[0]).trim();
        const parsed = s === 'Infinity' ? Infinity
          : s === '-Infinity' ? -Infinity
            : s === 'NaN' ? NaN : Number(s);
        if (s === '' || Number.isNaN(parsed) && s !== 'NaN') {
          throw runtimeError(`文字列 "${s}" を小数に変換できません（NumberFormatException）`, node);
        }
        return doubleVal(parsed);
      }
      if (methodName === 'toString') {
        needArgs([1]);
        return stringVal(formatDouble(asDouble(args[0])));
      }
      if (methodName === 'isNaN') {
        needArgs([1]);
        return boolVal(Number.isNaN(asDouble(args[0])));
      }
      throw unsupportedError(`${className}.${methodName}(...) は未対応です`, node);
    }
    if (className === 'String') {
      if (methodName === 'valueOf') {
        needArgs([1]);
        return stringVal(yield* this.stringify(args[0], node));
      }
      if (methodName === 'format') {
        throw unsupportedError('String.format(...) は未対応です', node);
      }
      throw unsupportedError(`String.${methodName}(...) は未対応です`, node);
    }
    if (className === 'Boolean') {
      if (methodName === 'parseBoolean' || methodName === 'valueOf') {
        needArgs([1]);
        if (args[0].t === 'boolean') return args[0];
        return boolVal(asString(args[0]).toLowerCase() === 'true');
      }
      throw unsupportedError(`Boolean.${methodName}(...) は未対応です`, node);
    }
    if (className === 'Character') {
      needArgs([1]);
      const ch = args[0].t === 'char' ? args[0].v
        : String.fromCharCode(requireInt(args[0], node));
      switch (methodName) {
        case 'isDigit': return boolVal(/[0-9]/.test(ch));
        case 'isLetter': return boolVal(/[A-Za-z]/.test(ch) || ch.charCodeAt(0) > 127);
        case 'isUpperCase': return boolVal(ch === ch.toUpperCase() && ch !== ch.toLowerCase());
        case 'isLowerCase': return boolVal(ch === ch.toLowerCase() && ch !== ch.toUpperCase());
        case 'toUpperCase': return charVal(ch.toUpperCase());
        case 'toLowerCase': return charVal(ch.toLowerCase());
        default:
          throw unsupportedError(`Character.${methodName}(...) は未対応です`, node);
      }
    }
    if (className === 'Arrays') {
      if (methodName === 'sort') {
        needArgs([1]);
        const arr = args[0];
        if (arr.t !== 'array') throw typeError('Arrays.sort には配列が必要です', node);
        const keys = [];
        for (const item of arr.v) keys.push(yield* this.stringify(item, node));
        const order = arr.v.map((item, i) => ({ item, key: keys[i] }));
        order.sort((x, y) => (isNumeric(x.item) && isNumeric(y.item)
          ? numOf(x.item) - numOf(y.item)
          : x.key.localeCompare(y.key)));
        arr.v = order.map((entry) => entry.item);
        return voidVal();
      }
      if (methodName === 'toString') {
        needArgs([1]);
        const arr = args[0];
        if (arr.t !== 'array') throw typeError('Arrays.toString には配列が必要です', node);
        const parts = [];
        for (const item of arr.v) parts.push(yield* this.stringify(item, node));
        return stringVal(`[${parts.join(', ')}]`);
      }
      if (methodName === 'fill') {
        needArgs([2]);
        const arr = args[0];
        if (arr.t !== 'array') throw typeError('Arrays.fill には配列が必要です', node);
        for (let i = 0; i < arr.v.length; i += 1) {
          arr.v[i] = this.coerce(args[1], arr.elem, node);
        }
        return voidVal();
      }
      throw unsupportedError(`Arrays.${methodName}(...) は未対応です`, node);
    }
    throw unsupportedError(`クラス「${className}」は未対応です`, node);
  }

  *callInstanceMethod(receiver, methodName, args, node, declaredType = null, ctx = null) {
    // 宣言型がユーザー定義クラスの場合は、その型からメソッドを解決する
    if (declaredType && declaredType.dims === 0
      && this.classes.has(declaredType.base)) {
      const candidates = this.findMethods(declaredType.base, methodName);
      if (candidates.length === 0) {
        if (this.isObjectMethod(methodName, args)) {
          if (receiver.t === 'null') {
            throw nullError(
              `null に対してメソッド「${methodName}」を呼びました`, node);
          }
          // toString / equals のオーバーライドがあればそちらを使う
          const override = receiver.t === 'object'
            ? this.findMethods(receiver.cls, methodName).find(
              (c) => c.method.params.length === args.length
                && !c.method.modifiers.has('static'))
            : null;
          if (override) {
            return yield* this.dispatchInstanceMethod(override, receiver, args, node);
          }
          return yield* this.callObjectMethod(receiver, methodName, args, node);
        }
        throw typeError(
          `クラス「${declaredType.base}」にメソッド「${methodName}」がありません`, node, {
            hint: 'メソッド名のスペルと、クラス（または親クラス）に定義があるか確認してください。子クラスだけにあるメソッドは、親クラス型の変数からは呼べません。',
            lesson: LESSON.polymorphism,
          });
      }
      const resolved = this.pickOverload(
        candidates, args, node, `メソッド「${methodName}」`);
      if (!resolved.method.modifiers.has('static') && receiver.t === 'null') {
        throw nullError(
          `null に対してメソッド「${methodName}」を呼びました`, node);
      }
      return yield* this.invokeResolved(resolved, receiver, args, node, ctx);
    }
    if (declaredType?.base === 'Object' && declaredType.dims === 0) {
      if (!this.isObjectMethod(methodName, args)) {
        throw typeError(
          `Object 型の変数からメソッド「${methodName}」は呼べません`, node, {
            hint: 'Object 型では toString / equals / hashCode だけが使えます。元のクラス型にキャストしてから呼んでください。',
            lesson: LESSON.polymorphism,
          });
      }
      if (receiver.t === 'null') {
        throw nullError(`null に対してメソッド「${methodName}」を呼びました`, node);
      }
      if (receiver.t === 'object') {
        const override = this.findMethods(receiver.cls, methodName).find(
          (c) => c.method.params.length === args.length
            && !c.method.modifiers.has('static'));
        if (override) {
          return yield* this.dispatchInstanceMethod(override, receiver, args, node);
        }
      }
      return yield* this.callObjectMethod(receiver, methodName, args, node);
    }
    if (receiver.t === 'null') {
      throw nullError(
        `null に対してメソッド「${methodName}」を呼びました`, node);
    }
    if (receiver.t === 'object') {
      const candidates = this.findMethods(receiver.cls, methodName);
      if (candidates.length === 0) {
        if (this.isObjectMethod(methodName, args)) {
          return yield* this.callObjectMethod(receiver, methodName, args, node);
        }
        throw typeError(
          `クラス「${receiver.cls}」にメソッド「${methodName}」がありません`, node, {
            hint: 'メソッド名のスペルと、クラス（または親クラス）に定義があるか確認してください。',
            lesson: LESSON.instanceMethod,
          });
      }
      const resolved = this.pickOverload(
        candidates, args, node, `メソッド「${methodName}」`);
      return yield* this.invokeResolved(resolved, receiver, args, node, ctx);
    }
    if (receiver.t === 'gui') {
      return yield* this.callGuiMethod(receiver, methodName, args, node, declaredType, ctx);
    }
    if (receiver.t === 'scanner') {
      return yield* this.callScannerMethod(methodName, args, node);
    }
    if (receiver.t === 'String') {
      return this.callStringMethod(receiver.v, methodName, args, node);
    }
    if (receiver.t === 'array') {
      if (methodName === 'clone' && args.length === 0) {
        return arrayVal(receiver.elem, [...receiver.v]);
      }
      if (this.isObjectMethod(methodName, args)) {
        return yield* this.callObjectMethod(receiver, methodName, args, node);
      }
      throw typeError(`配列にメソッド「${methodName}」はありません`, node);
    }
    throw typeError(
      `${valueTypeName(receiver)} 型の値にメソッド「${methodName}」はありません`, node);
  }

  /** シミュレーターの値をGUIモデルへ渡すプレーン値に変換する */
  *unwrapGuiArg(arg, node) {
    switch (arg.t) {
      case 'String': case 'int': case 'long': case 'double':
      case 'boolean': case 'char':
        return arg.v;
      case 'null':
        return null;
      case 'gui':
        return arg.v; // 部品オブジェクトそのもの
      case 'array': {
        const items = [];
        for (const item of arg.v) {
          if (item.t !== 'String' && item.t !== 'null') {
            throw typeError('GUI APIへ渡せる配列は String[] だけです', node);
          }
          items.push(item.t === 'null' ? '' : item.v);
        }
        return items;
      }
      case 'arrayInit': {
        const built = yield* this.buildArrayInit(
          arg.node, { base: 'String', dims: 1 }, arg.env, arg.ctx);
        return built.v.map((item) => (item.t === 'null' ? '' : item.v));
      }
      default:
        return arg; // ユーザー定義インスタンス等は不透明な値として保持
    }
  }

  /**
   * 独自GUI APIのメソッド呼び出し。
   * 宣言型が親型（Component等）の場合は、その型で使えるメソッドだけ許可する。
   */
  *callGuiMethod(receiver, methodName, args, node, declaredType, ctx) {
    if (this.isObjectMethod(methodName, args)) {
      return yield* this.callObjectMethod(receiver, methodName, args, node);
    }
    if (declaredType && isGuiType(declaredType.base)
      && declaredType.base !== receiver.cls) {
      const allowed = GUI_METHODS_BY_TYPE[declaredType.base] ?? [];
      if (!allowed.includes(methodName)) {
        throw typeError(
          `${declaredType.base} 型の変数からメソッド「${methodName}」は呼べません`, node, {
            hint: `中身は ${receiver.cls} ですが、${declaredType.base} 型では共通メソッドだけが使えます。(${receiver.cls}) とキャストするか、変数の型を ${receiver.cls} にしてください。`,
            lesson: LESSON.polymorphism,
          });
      }
    }
    const plainArgs = [];
    for (let i = 0; i < args.length; i += 1) {
      // onClick(this, "名前") の対象インスタンスはタグ付き値のまま保持する
      if ((methodName === 'onClick' || methodName === 'onChange')
        && args.length === 2 && i === 0) {
        plainArgs.push(args[i]);
      } else {
        plainArgs.push(yield* this.unwrapGuiArg(args[i], node));
      }
    }
    let result;
    try {
      result = this.gui.call(receiver.v, methodName, plainArgs, {
        className: ctx?.className ?? null,
      });
    } catch (error) {
      throw this.convertGuiError(error, node);
    }
    switch (result.kind) {
      case 'void': return voidVal();
      case 'String': return stringVal(result.value ?? '');
      case 'boolean': return boolVal(result.value);
      case 'int': return intVal(result.value);
      case 'gui': return guiVal(result.value);
      default: return voidVal();
    }
  }

  callStringMethod(s, methodName, args, node) {
    const needArgs = (counts) => {
      if (!counts.includes(args.length)) {
        throw typeError(
          `文字列メソッド ${methodName} の引数は ${counts.join('個か')}個です`, node);
      }
    };
    const asString = (v) => {
      if (v.t === 'String') return v.v;
      if (v.t === 'char') return v.v;
      if (v.t === 'null') throw runtimeError('null を渡しました（NullPointerException）', node);
      throw typeError(`${methodName} には文字列が必要です`, node);
    };
    switch (methodName) {
      case 'length':
        needArgs([0]);
        return intVal(s.length);
      case 'isEmpty':
        needArgs([0]);
        return boolVal(s.length === 0);
      case 'charAt': {
        needArgs([1]);
        const i = requireInt(args[0], node, 'charAt の添字');
        if (i < 0 || i >= s.length) {
          throw runtimeError(
            `charAt の範囲外アクセスです（添字 ${i}、長さ ${s.length}）`, node);
        }
        return charVal(s.charAt(i));
      }
      case 'substring': {
        needArgs([1, 2]);
        const begin = requireInt(args[0], node, 'substring の開始位置');
        const end = args.length === 2
          ? requireInt(args[1], node, 'substring の終了位置') : s.length;
        if (begin < 0 || end > s.length || begin > end) {
          throw runtimeError(
            `substring の範囲が不正です（${begin} から ${end}、長さ ${s.length}）`, node);
        }
        return stringVal(s.slice(begin, end));
      }
      case 'equals':
        needArgs([1]);
        return boolVal(args[0].t === 'String' && s === args[0].v);
      case 'equalsIgnoreCase':
        needArgs([1]);
        return boolVal(args[0].t === 'String'
          && s.toLowerCase() === args[0].v.toLowerCase());
      case 'compareTo':
        needArgs([1]);
        return intVal(s < asString(args[0]) ? -1 : s > asString(args[0]) ? 1 : 0);
      case 'toUpperCase':
        needArgs([0]);
        return stringVal(s.toUpperCase());
      case 'toLowerCase':
        needArgs([0]);
        return stringVal(s.toLowerCase());
      case 'contains':
        needArgs([1]);
        return boolVal(s.includes(asString(args[0])));
      case 'startsWith':
        needArgs([1]);
        return boolVal(s.startsWith(asString(args[0])));
      case 'endsWith':
        needArgs([1]);
        return boolVal(s.endsWith(asString(args[0])));
      case 'indexOf': {
        needArgs([1, 2]);
        const from = args.length === 2 ? requireInt(args[1], node, '検索開始位置') : 0;
        const target = args[0].t === 'char' || args[0].t === 'String'
          ? asString(args[0])
          : String.fromCharCode(requireInt(args[0], node, 'indexOf の対象'));
        return intVal(s.indexOf(target, from));
      }
      case 'lastIndexOf': {
        needArgs([1]);
        return intVal(s.lastIndexOf(asString(args[0])));
      }
      case 'trim': case 'strip':
        needArgs([0]);
        return stringVal(s.trim());
      case 'replace':
        needArgs([2]);
        return stringVal(s.split(asString(args[0])).join(asString(args[1])));
      case 'concat':
        needArgs([1]);
        return stringVal(s + asString(args[0]));
      case 'repeat': {
        needArgs([1]);
        const count = requireInt(args[0], node, 'repeat の回数');
        if (count < 0) throw runtimeError('repeat の回数が負です', node);
        if (s.length * count > 100000) {
          throw limitError('repeat の結果が大きくなりすぎました', node);
        }
        return stringVal(s.repeat(count));
      }
      case 'split': {
        needArgs([1]);
        // 正規表現ではなく区切り文字列として扱う簡易版
        const sep = asString(args[0]);
        const parts = sep === '' ? [...s] : s.split(sep);
        return arrayVal({ base: 'String', dims: 0 }, parts.map(stringVal));
      }
      case 'toString':
        needArgs([0]);
        return stringVal(s);
      default: {
        const knownUnsupported = [
          'replaceAll', 'replaceFirst', 'matches', 'getBytes', 'toCharArray',
          'codePointAt', 'format', 'join', 'valueOf', 'intern', 'regionMatches',
          'startsWith', 'endsWith', 'stripLeading', 'stripTrailing', 'isBlank',
          'lines', 'transform', 'indent', 'describeConstable',
        ];
        if (knownUnsupported.includes(methodName)) {
          throw unsupportedError(`文字列メソッド「${methodName}」は未対応です`, node);
        }
        throw typeError(`String 型にメソッド「${methodName}」はありません`, node, {
          hint: 'メソッド名のスペルを確認してください（例: length() / equals() / substring()）。',
        });
      }
    }
  }

  /** 入力待ちイベントを yield して、呼び出し側から文字列を受け取る */
  *readInput(kind, node) {
    const input = yield { type: 'input', kind };
    if (input === undefined || input === null) {
      throw runtimeError('入力がありませんでした', node);
    }
    return String(input);
  }

  /** トークン（空白区切り）を1つ読む。残りはキューに保持する */
  *readToken(kind, node) {
    if (this.tokenQueue.length > 0) return this.tokenQueue.shift();
    const line = yield* this.readInput(kind, node);
    const tokens = line.trim().split(/\s+/).filter((t) => t !== '');
    if (tokens.length === 0) {
      throw runtimeError('入力が空でした', node);
    }
    this.tokenQueue.push(...tokens.slice(1));
    return tokens[0];
  }

  *callScannerMethod(methodName, args, node) {
    if (args.length !== 0) {
      throw typeError(`Scanner の ${methodName} に引数は不要です`, node);
    }
    switch (methodName) {
      case 'nextInt': {
        const token = yield* this.readToken('int', node);
        if (!/^[+-]?\d+$/.test(token)) {
          throw runtimeError(`入力 "${token}" は整数ではありません`, node);
        }
        const value = Number(token);
        if (value < -2147483648 || value > 2147483647) {
          throw runtimeError(`入力 "${token}" は int の範囲外です`, node);
        }
        return intVal(value);
      }
      case 'nextLong': {
        const token = yield* this.readToken('int', node);
        if (!/^[+-]?\d+$/.test(token)) {
          throw runtimeError(`入力 "${token}" は整数ではありません`, node);
        }
        return longVal(Number(token));
      }
      case 'nextDouble': {
        const token = yield* this.readToken('double', node);
        const value = Number(token);
        if (token.trim() === '' || Number.isNaN(value)) {
          throw runtimeError(`入力 "${token}" は小数ではありません`, node);
        }
        return doubleVal(value);
      }
      case 'next':
        return stringVal(yield* this.readToken('line', node));
      case 'nextLine': {
        if (this.tokenQueue.length > 0) {
          const rest = this.tokenQueue.join(' ');
          this.tokenQueue = [];
          return stringVal(rest);
        }
        const line = yield* this.readInput('line', node);
        return stringVal(line.replace(/\r?\n$/, ''));
      }
      case 'close':
        return voidVal();
      default:
        if (methodName.startsWith('hasNext')) {
          throw unsupportedError(
            `Scanner の ${methodName} 系メソッドは未対応です`, node);
        }
        throw unsupportedError(`Scanner のメソッド「${methodName}」は未対応です`, node);
    }
  }
}

const BUILTIN_CLASSES = new Set([
  'Math', 'Integer', 'Long', 'Double', 'Float', 'String', 'Boolean',
  'Character', 'Arrays',
]);

/** a.b.c 形式のメンバー連鎖を ['a','b','c'] にする（それ以外は null） */
function memberChain(node) {
  const parts = [];
  let current = node;
  while (current?.kind === 'member') {
    parts.unshift(current.name);
    current = current.object;
  }
  if (current?.kind !== 'ident') return null;
  parts.unshift(current.name);
  return parts;
}

function builtinConstant(className, name) {
  const table = {
    'Math.PI': doubleVal(Math.PI),
    'Math.E': doubleVal(Math.E),
    'Integer.MAX_VALUE': intVal(2147483647),
    'Integer.MIN_VALUE': intVal(-2147483648),
    'Long.MAX_VALUE': longVal(Number.MAX_SAFE_INTEGER),
    'Long.MIN_VALUE': longVal(Number.MIN_SAFE_INTEGER),
    'Double.POSITIVE_INFINITY': doubleVal(Infinity),
    'Double.NEGATIVE_INFINITY': doubleVal(-Infinity),
    'Double.NaN': doubleVal(NaN),
    'Boolean.TRUE': boolVal(true),
    'Boolean.FALSE': boolVal(false),
  };
  return table[`${className}.${name}`] ?? null;
}

// ---------------------------------------------------------------------------
// 公開 API
// ---------------------------------------------------------------------------

/**
 * Java ソースを実行するジェネレーター。
 * yield するイベント:
 *   {type:'output', text}            出力チャンク
 *   {type:'input', kind}             入力待ち（gen.next(入力文字列) で再開）
 *   {type:'gui', snapshot}           GUI表示中（gen.next(GUIイベント) で再開）
 *   {type:'error', kind, message, line, file, hint, lesson}
 *                                            エラー（その後終了）
 * 正常終了時の return 値は {type:'done'}。
 */
export function* runJava(files, options = {}) {
  try {
    if (!Array.isArray(files) || files.length === 0) {
      throw runtimeError('実行するファイルがありません', null);
    }
    const classes = [];
    for (const file of files) {
      const name = file?.name ?? 'Main.java';
      const content = String(file?.content ?? '');
      new Parser(content, name).parseFile(classes);
    }
    if (classes.length === 0) {
      throw runtimeError('class 定義が見つかりません', null);
    }
    validateClasses(classes);
    const interpreter = new Interpreter(classes, options ?? {});
    yield* interpreter.execute();
  } catch (error) {
    if (error instanceof SimError) {
      yield {
        type: 'error',
        kind: error.kind,
        message: error.message,
        line: error.line ?? null,
        file: error.file ?? null,
        hint: error.hint ?? null,
        lesson: error.lesson ?? null,
      };
    } else if (error instanceof RangeError) {
      yield {
        type: 'error',
        kind: 'limit',
        message: '実行が深くなりすぎました（無限再帰の可能性があります）',
        line: null,
        file: null,
      };
    } else {
      yield {
        type: 'error',
        kind: 'runtime',
        message: `実行時エラー: ${error?.message ?? String(error)}`,
        line: null,
        file: null,
      };
    }
  }
  return { type: 'done' };
}

/**
 * 入力を配列で渡して最後まで実行する同期版。
 * 戻り値: {output, error: null | {kind, message, line, file, hint, lesson},
 *          inputsUsed}
 */
export function runJavaSync(files, inputs = [], options = {}) {
  const gen = runJava(files, options);
  let output = '';
  let error = null;
  let inputsUsed = 0;
  let guiSnapshot = null;
  let step = gen.next();
  while (!step.done) {
    const event = step.value;
    if (event.type === 'output') {
      output += event.text;
      step = gen.next();
    } else if (event.type === 'input') {
      if (inputsUsed >= inputs.length) {
        error = {
          kind: 'runtime',
          message: '入力が不足しています',
          line: null,
          file: null,
          hint: null,
          lesson: null,
        };
        gen.return({ type: 'done' });
        break;
      }
      const input = inputs[inputsUsed];
      inputsUsed += 1;
      step = gen.next(String(input));
    } else if (event.type === 'gui') {
      // 同期実行ではGUIイベントを送れないため、表示状態を記録して終了する
      guiSnapshot = event.snapshot;
      gen.return({ type: 'done' });
      break;
    } else if (event.type === 'error') {
      error = {
        kind: event.kind,
        message: event.message,
        line: event.line ?? null,
        file: event.file ?? null,
        hint: event.hint ?? null,
        lesson: event.lesson ?? null,
      };
      step = gen.next();
    } else {
      step = gen.next();
    }
  }
  return { output, error, inputsUsed, guiSnapshot };
}
