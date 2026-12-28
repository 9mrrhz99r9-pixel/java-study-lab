/**
 * Java Study Lab — Java コンソールシミュレーター
 *
 * これは本物の JVM ではありません。ブラウザ上で動く学習用の
 * 小さなインタプリタで、対応範囲は意図的に絞ってあります。
 *
 * 【対応範囲】
 * - 複数ファイルの class 定義と static メソッド（クラス名経由 / 同一クラス内）
 * - public static void main(String[] args) からの実行
 * - System.out.println / System.out.print
 * - 変数宣言・代入・複合代入・++/--（int / double / String / boolean / char、
 *   ほかに long / float / byte / short も簡易対応）
 * - 整数除算、文字列連結、比較、&& / || / !、単項マイナス、三項演算子、キャスト
 * - if / else if / else、for、while、do-while、break、continue、return、ブロックとスコープ
 * - 配列（初期化子 {1,2,3}、new int[n] など）、要素アクセス、length、拡張 for
 * - static メソッドの定義・呼び出し・引数・戻り値・再帰、static フィールド
 * - Scanner（new Scanner(System.in)、nextInt / nextDouble / nextLine / next）
 * - 文字列メソッド length / charAt / substring / equals / toUpperCase /
 *   toLowerCase / contains / indexOf など
 * - Integer.parseInt、Double.parseDouble、String.valueOf、
 *   Math.max / min / abs / sqrt / pow / floor / ceil / random など
 * - コメント // と /* *​/、文字列エスケープ \n \" \\ \t など
 * - import 文・package 文は読み飛ばします
 *
 * 【未対応範囲】（使われると kind:'unsupported' のエラーで明確に知らせます）
 * - クラス生成 / インスタンス（new による通常クラスの生成。Scanner と配列を除く）
 * - コンストラクタ定義、非 static フィールド / メソッド、this / super
 * - 継承（extends / implements）、interface、enum、record
 * - 例外処理（try / catch / finally / throw / throws）
 * - コレクション（List / ArrayList / Map / Set、ジェネリクス）
 * - ファイル操作、GUI（Swing / JavaFX など）
 * - switch 文、ラムダ式、メソッド参照、var による型推論、アノテーション
 * - Scanner の hasNext 系メソッド
 *
 * 実行はジェネレーターで進み、出力・入力待ち・エラーをイベントとして yield します。
 * ステップ上限・出力上限を超えると kind:'limit' のエラーで必ず止まります。
 */

export const SUPPORTED_FEATURES = [
  '複数ファイルの class 定義と static メソッド（クラス名経由・同一クラス内）',
  'public static void main(String[] args) からの実行',
  'System.out.println / System.out.print（引数なし println 可）',
  '変数宣言・代入・複合代入（+= など）・++/--（前置・後置）',
  '型 int / double / String / boolean / char（long / float / byte / short も簡易対応）',
  '整数除算・文字列連結 +・比較・&& / || / !・単項マイナス・三項演算子・キャスト',
  'if / else if / else、for、while、do-while、break、continue、return、ブロックとスコープ',
  '配列（{1,2,3} 初期化子、new int[n]、要素アクセス・代入、length、拡張 for）',
  'static メソッド定義・呼び出し・引数・戻り値・再帰、static フィールド',
  'Scanner（nextInt / nextDouble / nextLine / next）、import 文・package 文の読み飛ばし',
  '文字列メソッド length() / charAt() / substring() / equals() / toUpperCase() / toLowerCase() / contains() / indexOf() など',
  'Integer.parseInt / Double.parseDouble / String.valueOf / Math.max・min・abs・sqrt・pow・floor・ceil・random など',
  'コメント // と /* */、文字列エスケープ \\n \\" \\\\ \\t など',
];

export const UNSUPPORTED_FEATURES = [
  'クラス生成 / インスタンス（new による通常クラスの生成。Scanner と配列は対応）',
  'コンストラクタ定義',
  '非 static フィールド / 非 static メソッド、this / super',
  '継承（extends / implements）',
  'interface / enum / record',
  '例外処理（try / catch / finally / throw / throws）',
  'コレクション（List / ArrayList / Map / Set などのジェネリクス）',
  'ファイル操作',
  'GUI（Swing / JavaFX など）',
  'switch 文',
  'ラムダ式・メソッド参照',
  'var による型推論',
  'アノテーション',
  'Scanner の hasNext 系メソッド',
];

// ---------------------------------------------------------------------------
// エラーと制御シグナル
// ---------------------------------------------------------------------------

class SimError extends Error {
  constructor(kind, message, node) {
    super(message);
    this.kind = kind; // 'unsupported' | 'syntax' | 'runtime' | 'limit'
    this.line = node?.line ?? null;
    this.file = node?.file ?? null;
  }
}
const syntaxError = (msg, node) => new SimError('syntax', msg, node);
const unsupportedError = (msg, node) => new SimError('unsupported', msg, node);
const runtimeError = (msg, node) => new SimError('runtime', msg, node);
const limitError = (msg, node) => new SimError('limit', msg, node);

class BreakSignal {}
class ContinueSignal {}
class ReturnSignal {
  constructor(value) { this.value = value; }
}

// ---------------------------------------------------------------------------
// 値の表現: { t, v, elem }  t は 'int'|'long'|'double'|'String'|'boolean'|
// 'char'|'array'|'scanner'|'void'|'null'。array の elem は要素型 {base,dims}。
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
    case 'void': throw syntaxError('void の値を表示・連結には使えません', node);
    case 'array': return `[${val.elem.base}配列 length=${val.v.length}]`;
    case 'scanner': return 'Scanner';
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
]);
const typeName = (type) => type.base + '[]'.repeat(type.dims);
const elemTypeOf = (type) => ({ base: type.base, dims: type.dims - 1 });

/**
 * 値を宣言型へ変換する。Java の暗黙変換（int→double など）のみ許可し、
 * double→int のような縮小変換はエラーにする（キャストや複合代入では
 * implicitCast=true で許可）。
 */
function coerce(val, type, node, implicitCast = false) {
  if (val.t === 'void') throw syntaxError('void の値を代入できません', node);
  if (type.dims > 0) {
    if (val.t === 'null') return nullVal();
    if (val.t === 'array' && val.elem.base === type.base && val.elem.dims === type.dims - 1) {
      return val;
    }
    throw syntaxError(`${typeName(type)} 型に代入できない値です`, node);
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
    case 'void':
      return voidVal();
    default:
      break;
  }
  throw syntaxError(
    `${typeName(type)} 型の変数に ${val.t === 'null' ? 'null' : `${val.t} 型の値`}は代入できません`,
    node,
  );
}

function requireBoolean(val, node, what = '条件') {
  if (val.t !== 'boolean') {
    throw syntaxError(`${what}には boolean 型の式が必要です（${val.t} 型が使われています）`, node);
  }
  return val.v;
}

function requireInt(val, node, what = '値') {
  if (val.t === 'int' || val.t === 'long' || val.t === 'char') return Math.trunc(numOf(val));
  throw syntaxError(`${what}には整数が必要です（${val.t} 型が使われています）`, node);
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
  switch: 'switch 文は未対応です（if / else if で書き換えてください）',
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
    for (;;) {
      if (this.at('@')) {
        throw unsupportedError('アノテーションは未対応です', this.peek());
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
      if (this.at('extends') || this.at('implements')) {
        throw unsupportedError('継承（extends / implements）は未対応です', this.peek());
      }
      this.expect('{', "'{'");
      const cls = {
        name: nameTok.value, file: this.file, line: nameTok.line,
        modifiers: mods, methods: [], fields: [], initBlocks: [],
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
    // 初期化ブロック
    if (this.at('{')) {
      if (!memberMods.has('static')) {
        throw unsupportedError('インスタンス初期化ブロックは未対応です', this.peek());
      }
      cls.initBlocks.push(this.parseBlock());
      return;
    }
    if (this.at('class') || this.at('interface') || this.at('enum') || this.at('record')) {
      throw unsupportedError('クラスの中のクラス定義（内部クラス）は未対応です', this.peek());
    }
    // コンストラクタ定義: クラス名 ( ... )
    if (this.peek().value === cls.name && this.peek(1).value === '(') {
      throw unsupportedError('コンストラクタ定義は未対応です', this.peek());
    }
    const type = this.parseType(true);
    const nameTok = this.expectIdent('フィールド名またはメソッド名');
    // メソッド
    if (this.at('(')) {
      if (!memberMods.has('static')) {
        throw unsupportedError(
          `非 static メソッド「${nameTok.value}」は未対応です（static メソッドにしてください）`,
          nameTok,
        );
      }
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
        modifiers: memberMods, line: nameTok.line, file: this.file,
        className: cls.name,
      });
      return;
    }
    // フィールド（複数宣言可）
    if (!memberMods.has('static')) {
      throw unsupportedError(
        `非 static フィールド「${nameTok.value}」は未対応です（static フィールドにしてください）`,
        nameTok,
      );
    }
    let name = nameTok;
    for (;;) {
      const fieldType = { base: type.base, dims: type.dims + this.parseArrayDimsAfterName() };
      let init = null;
      if (this.eat('=')) init = this.parseExpression();
      cls.fields.push({
        name: name.value, type: fieldType, init, modifiers: memberMods,
        line: name.line, file: this.file, className: cls.name,
        value: defaultValue(fieldType),
      });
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
      if (this.at('instanceof')) {
        throw unsupportedError('instanceof は未対応です', this.peek());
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
        if (!['ident', 'member'].includes(expr.kind)) {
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
        throw unsupportedError(`${t.value} は未対応です（インスタンスは扱えません）`, t);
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
      throw unsupportedError(
        `new によるクラス「${base}」の生成（インスタンス化）は未対応です`,
        newTok,
      );
    }
    throw syntaxError('new の後ろの形式が不正です', this.peek());
  }
}

/** 型が対応範囲内かを検証する（ユーザー定義クラス型・コレクション等は未対応） */
function validateType(type, classNames, what) {
  if (ALLOWED_BASE_TYPES.has(type.base)) return;
  if (classNames.has(type.base)) {
    throw unsupportedError(
      `${what}にクラス「${type.base}」型は使えません（インスタンスは未対応です）`,
      type,
    );
  }
  throw unsupportedError(
    `${what}の型「${type.base}」は未対応です（コレクションやファイル・GUI 用の型は扱えません）`,
    type,
  );
}

function validateClasses(classes) {
  const classNames = new Set(classes.map((c) => c.name));
  const seen = new Set();
  for (const cls of classes) {
    if (seen.has(cls.name)) {
      throw syntaxError(`クラス「${cls.name}」が重複して定義されています`, cls);
    }
    seen.add(cls.name);
    for (const field of cls.fields) validateType(field.type, classNames, 'フィールド');
    for (const method of cls.methods) {
      validateType(method.returnType, classNames, '戻り値');
      for (const param of method.params) validateType(param.type, classNames, '引数');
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
      throw syntaxError(`変数「${name}」はすでに宣言されています`, node);
    }
    this.vars.set(name, slot);
  }
}

const MAX_CALL_DEPTH = 1000;

class Interpreter {
  constructor(classes, options) {
    this.classList = classes;
    this.classes = new Map(classes.map((c) => [c.name, c]));
    this.stepLimit = options.stepLimit ?? 100000;
    this.outputLimit = options.outputLimit ?? 500;
    this.steps = 0;
    this.outputLines = 0;
    this.depth = 0;
    this.tokenQueue = []; // Scanner のトークンの残り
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

  *execute() {
    const classNames = new Set(this.classes.keys());
    for (const cls of this.classList) {
      for (const field of cls.fields) validateAstTypes(field.init, classNames);
      for (const block of cls.initBlocks) validateAstTypes(block, classNames);
      for (const method of cls.methods) validateAstTypes(method.body, classNames);
    }
    // static フィールドの初期化
    for (const cls of this.classList) {
      const ctx = { className: cls.name, returnType: { base: 'void', dims: 0 } };
      for (const field of cls.fields) {
        if (field.init) {
          field.value = yield* this.evalWithExpected(
            field.init, field.type, new Env(), ctx);
        }
      }
      for (const block of cls.initBlocks) {
        yield* this.execStatements(block.stmts, new Env(), ctx);
      }
    }
    // main を探す（複数あれば最初のもの）
    let mainClass = null;
    let mainMethod = null;
    let fallback = null;
    for (const cls of this.classList) {
      for (const method of cls.methods) {
        if (method.name !== 'main' || method.returnType.base !== 'void'
          || method.returnType.dims !== 0) continue;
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
        this.classList[0] ?? null,
      );
    }
    const args = mainMethod.params.length === 1
      ? [arrayVal({ base: 'String', dims: 0 }, [])]
      : [];
    yield* this.callMethod(mainClass, mainMethod, args, mainMethod);
  }

  resolveMethod(cls, name, args, node) {
    const byName = cls.methods.filter((m) => m.name === name);
    if (byName.length === 0) {
      throw syntaxError(`クラス「${cls.name}」にメソッド「${name}」がありません`, node);
    }
    const byArity = byName.filter((m) => m.params.length === args.length);
    if (byArity.length === 0) {
      throw syntaxError(
        `メソッド「${name}」の引数の数が合いません（${args.length}個渡されています）`, node);
    }
    let best = null;
    let bestScore = Infinity;
    for (const method of byArity) {
      let score = 0;
      for (let i = 0; i < args.length; i += 1) {
        score += this.argScore(method.params[i].type, args[i]);
      }
      if (score < bestScore) { bestScore = score; best = method; }
    }
    if (!best || bestScore === Infinity) {
      throw syntaxError(`メソッド「${name}」に合う引数の型がありません`, node);
    }
    return best;
  }

  argScore(type, arg) {
    if (arg.t === 'arrayInit') return type.dims > 0 ? 1 : Infinity;
    if (type.dims > 0) {
      if (arg.t === 'null') return 1;
      return arg.t === 'array' && arg.elem.base === type.base
        && arg.elem.dims === type.dims - 1 ? 0 : Infinity;
    }
    if (arg.t === 'null') {
      return ['String', 'Scanner'].includes(type.base) ? 1 : Infinity;
    }
    if (arg.t === type.base) return 0;
    const widening = {
      int: ['long', 'double', 'float'],
      long: ['double', 'float'],
      char: ['int', 'long', 'double', 'float'],
      byte: ['int', 'long', 'double'],
      short: ['int', 'long', 'double'],
    };
    if ((widening[arg.t] ?? []).includes(type.base)) return 1;
    if (type.base === 'float' && arg.t === 'double') return Infinity;
    return Infinity;
  }

  *callMethod(cls, method, args, node) {
    this.tick(node);
    this.depth += 1;
    if (this.depth > MAX_CALL_DEPTH) {
      this.depth -= 1;
      throw limitError(
        'メソッド呼び出しが深くなりすぎました（無限再帰の可能性があります）', node);
    }
    try {
      const env = new Env();
      const ctx = { className: cls.name, returnType: method.returnType };
      for (let i = 0; i < method.params.length; i += 1) {
        const param = method.params[i];
        const value = args[i].t === 'arrayInit'
          ? yield* this.buildArrayInit(
            args[i].node, param.type, args[i].env, args[i].ctx)
          : coerce(args[i], param.type, node);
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
            throw syntaxError(
              `メソッド「${method.name}」は ${typeName(method.returnType)} 型の値を返す必要があります`,
              node);
          }
          return coerce(signal.value, method.returnType, node);
        }
        if (signal instanceof BreakSignal || signal instanceof ContinueSignal) {
          throw syntaxError('break / continue はループの中でのみ使えます', node);
        }
        throw signal;
      }
      if (method.returnType.base !== 'void' || method.returnType.dims > 0) {
        throw syntaxError(
          `メソッド「${method.name}」は ${typeName(method.returnType)} 型の値を return する必要があります`,
          method);
      }
      return voidVal();
    } finally {
      this.depth -= 1;
    }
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
          throw runtimeError('null の配列は拡張 for で回せません', stmt.iterable);
        }
        if (iterable.t !== 'array') {
          throw syntaxError('拡張 for で回せるのは配列だけです', stmt.iterable);
        }
        for (const item of iterable.v) {
          this.tick(stmt);
          const iterEnv = new Env(env);
          iterEnv.declare(stmt.decl.name, {
            type: stmt.decl.type,
            value: coerce(item, stmt.decl.type, stmt.decl),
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
      case 'break':
        throw new BreakSignal();
      case 'continue':
        throw new ContinueSignal();
      case 'return': {
        if (!stmt.value) throw new ReturnSignal(null);
        if (ctx.returnType.base === 'void' && ctx.returnType.dims === 0) {
          throw syntaxError('void メソッドでは値を return できません', stmt);
        }
        const value = yield* this.evalWithExpected(
          stmt.value, ctx.returnType, env, ctx);
        throw new ReturnSignal(value);
      }
      default:
        throw runtimeError(`内部エラー: 未知の文 ${stmt.kind}`, stmt);
    }
  }

  /** 期待する型が分かっている文脈で式を評価する（配列初期化子のため） */
  *evalWithExpected(expr, type, env, ctx) {
    if (expr.kind === 'arrayInit') {
      return yield* this.buildArrayInit(expr, type, env, ctx);
    }
    const value = yield* this.evalExpr(expr, env, ctx);
    return coerce(value, type, expr);
  }

  *buildArrayInit(node, type, env, ctx) {
    if (type.dims === 0) {
      throw syntaxError('配列初期化子 { ... } は配列型の変数にだけ使えます', node);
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
        const first = values[0];
        if (first.t === 'array') return arrayVal(
          { base: first.elem.base, dims: first.elem.dims + 1 }, values);
        const base = values.some((v) => v.t === 'double') ? 'double' : first.t;
        const elem = { base, dims: 0 };
        return arrayVal(elem, values.map((v) => coerce(v, elem, expr)));
      }
      case 'ident':
        return this.evalIdent(expr, env, ctx);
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
        throw syntaxError(`変数「${expr.name}」は初期化されていません`, expr);
      }
      return slot.value;
    }
    const cls = this.classes.get(ctx.className);
    const field = cls?.fields.find((f) => f.name === expr.name);
    if (field) return field.value;
    if (this.classes.has(expr.name)) {
      throw syntaxError(`クラス名「${expr.name}」だけでは値になりません`, expr);
    }
    throw syntaxError(`変数「${expr.name}」が見つかりません（宣言を確認してください）`, expr);
  }

  castValue(value, type, node) {
    if (type.dims > 0 || type.base === 'String' || type.base === 'Scanner') {
      return coerce(value, type, node);
    }
    if (!isNumeric(value)) {
      if (type.base === 'boolean' && value.t === 'boolean') return value;
      throw syntaxError(`${value.t} 型を ${type.base} 型にキャストできません`, node);
    }
    switch (type.base) {
      case 'int': case 'byte': case 'short': return intVal(numOf(value));
      case 'long': return longVal(numOf(value));
      case 'double': case 'float': return doubleVal(numOf(value));
      case 'char': return charVal(String.fromCharCode(Math.trunc(numOf(value)) & 0xffff));
      default:
        throw syntaxError(`${type.base} 型へのキャストはできません`, node);
    }
  }

  *evalNewArray(expr, env, ctx) {
    const type = { base: expr.base, dims: expr.sizes.length };
    if (expr.init) {
      if (expr.sizes.some((s) => s !== null)) {
        throw syntaxError('new 配列でサイズと初期化子は同時に書けません', expr);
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
      throw syntaxError('配列のサイズが必要です', expr);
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
   * 配列の添字などはここで一度だけ評価する。
   */
  *makeRef(target, env, ctx) {
    if (target.kind === 'ident') {
      const slot = env.lookup(target.name);
      if (slot) {
        return {
          type: slot.type,
          get: () => {
            if (!slot.initialized) {
              throw syntaxError(`変数「${target.name}」は初期化されていません`, target);
            }
            return slot.value;
          },
          set: (value, implicitCast = false) => {
            if (slot.isFinal && slot.initialized) {
              throw syntaxError(`final 変数「${target.name}」には再代入できません`, target);
            }
            slot.value = coerce(value, slot.type, target, implicitCast);
            slot.initialized = true;
            return slot.value;
          },
        };
      }
      const cls = this.classes.get(ctx.className);
      const field = cls?.fields.find((f) => f.name === target.name);
      if (field) return this.fieldRef(field, target);
      throw syntaxError(`変数「${target.name}」が見つかりません（宣言を確認してください）`, target);
    }
    if (target.kind === 'member') {
      const obj = target.object;
      if (obj.kind === 'ident' && !env.lookup(obj.name) && this.classes.has(obj.name)) {
        const cls = this.classes.get(obj.name);
        const field = cls.fields.find((f) => f.name === target.name);
        if (!field) {
          throw syntaxError(
            `クラス「${obj.name}」にフィールド「${target.name}」がありません`, target);
        }
        return this.fieldRef(field, target);
      }
      if (target.name === 'length') {
        throw syntaxError('配列の length には代入できません', target);
      }
      throw unsupportedError(
        'インスタンスのフィールドへのアクセスは未対応です', target);
    }
    if (target.kind === 'index') {
      const array = yield* this.evalExpr(target.object, env, ctx);
      const indexVal = yield* this.evalExpr(target.index, env, ctx);
      const index = requireInt(indexVal, target.index, '配列の添字');
      if (array.t === 'null') {
        throw runtimeError('null の配列にはアクセスできません', target);
      }
      if (array.t !== 'array') {
        throw syntaxError('配列ではない値に [ ] は使えません', target.object);
      }
      if (index < 0 || index >= array.v.length) {
        throw runtimeError(
          `配列の範囲外アクセスです（添字 ${index}、長さ ${array.v.length}）`, target);
      }
      return {
        type: array.elem,
        get: () => array.v[index],
        set: (value, implicitCast = false) => {
          array.v[index] = coerce(value, array.elem, target, implicitCast);
          return array.v[index];
        },
      };
    }
    throw syntaxError('代入の左辺が不正です', target);
  }

  fieldRef(field, node) {
    return {
      type: field.type,
      get: () => field.value,
      set: (value, implicitCast = false) => {
        if (field.modifiers.has('final')) {
          throw syntaxError(`final フィールド「${field.name}」には再代入できません`, node);
        }
        field.value = coerce(value, field.type, node, implicitCast);
        return field.value;
      },
    };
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
    const result = this.computeBinary(binaryOp, old, rhs, expr);
    return ref.set(result, true); // 複合代入では暗黙キャストあり
  }

  *evalUnary(expr, env, ctx) {
    if (expr.op === '++' || expr.op === '--') {
      const ref = yield* this.makeRef(expr.operand, env, ctx);
      const old = ref.get();
      if (!isNumeric(old)) {
        throw syntaxError(`${expr.op} は数値にだけ使えます`, expr);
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
        if (!isNumeric(value)) throw syntaxError('単項マイナスは数値にだけ使えます', expr);
        return value.t === 'double' ? doubleVal(-value.v)
          : value.t === 'long' ? longVal(-value.v) : intVal(-numOf(value));
      case '+':
        if (!isNumeric(value)) throw syntaxError('単項プラスは数値にだけ使えます', expr);
        return value.t === 'char' ? intVal(numOf(value)) : value;
      case '~':
        if (!isNumeric(value) || value.t === 'double') {
          throw syntaxError('~ は整数にだけ使えます', expr);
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
    return this.computeBinary(expr.op, left, right, expr);
  }

  computeBinary(op, left, right, node) {
    if (op === '==' || op === '!=') {
      const equal = this.valuesEqual(left, right, node);
      return boolVal(op === '==' ? equal : !equal);
    }
    if (['<', '<=', '>', '>='].includes(op)) {
      if (!isNumeric(left) || !isNumeric(right)) {
        throw syntaxError(
          `比較演算子 ${op} は数値同士にだけ使えます（文字列の比較は equals() / compareTo() を使ってください）`,
          node);
      }
      const a = numOf(left); const b = numOf(right);
      return boolVal(op === '<' ? a < b : op === '<=' ? a <= b
        : op === '>' ? a > b : a >= b);
    }
    if (op === '+' && (left.t === 'String' || right.t === 'String')) {
      return stringVal(toJavaString(left, node) + toJavaString(right, node));
    }
    if (['&', '|', '^'].includes(op)
      && left.t === 'boolean' && right.t === 'boolean') {
      return boolVal(op === '&' ? left.v && right.v
        : op === '|' ? left.v || right.v : left.v !== right.v);
    }
    if (!isNumeric(left) || !isNumeric(right)) {
      throw syntaxError(
        `演算子 ${op} は ${left.t} 型と ${right.t} 型には使えません`, node);
    }
    const a = numOf(left); const b = numOf(right);
    if (['<<', '>>', '>>>', '&', '|', '^'].includes(op)) {
      if (left.t === 'double' || right.t === 'double') {
        throw syntaxError(`演算子 ${op} は整数にだけ使えます`, node);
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
    throw syntaxError(
      `${left.t} 型と ${right.t} 型は == で比較できません`, node);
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
        const field = this.classes.get(className).fields
          .find((f) => f.name === fieldName);
        if (field) return field.value;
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
        const cls = this.classes.get(obj.name);
        const field = cls.fields.find((f) => f.name === expr.name);
        if (!field) {
          throw syntaxError(
            `クラス「${obj.name}」にフィールド「${expr.name}」がありません`, expr);
        }
        return field.value;
      }
    }
    const value = yield* this.evalExpr(obj, env, ctx);
    if (value.t === 'array' && expr.name === 'length') return intVal(value.v.length);
    if (value.t === 'String' && expr.name === 'length') {
      throw syntaxError('文字列の長さは length() メソッドで取得してください', expr);
    }
    if (value.t === 'null') {
      throw runtimeError('null に対してメンバーアクセスしました（NullPointerException）', expr);
    }
    throw unsupportedError(
      `${value.t} 型のフィールド「${expr.name}」へのアクセスは未対応です`, expr);
  }

  *evalArgs(argExprs, env, ctx) {
    const args = [];
    for (const argExpr of argExprs) {
      if (argExpr.kind === 'arrayInit') {
        // 要素は呼び出し側のスコープで評価する必要があるため env / ctx を保持
        args.push({ t: 'arrayInit', node: argExpr, env, ctx });
      } else {
        args.push(yield* this.evalExpr(argExpr, env, ctx));
      }
    }
    return args;
  }

  *evalCall(expr, env, ctx) {
    const callee = expr.callee;
    // 同一クラス内の static メソッド呼び出し: foo(...)
    if (callee.kind === 'ident') {
      if (env.lookup(callee.name)) {
        throw unsupportedError(
          '変数を関数のように呼ぶことはできません（ラムダ式は未対応です）', callee);
      }
      const cls = this.classes.get(ctx.className);
      const args = yield* this.evalArgs(expr.args, env, ctx);
      const method = this.resolveMethod(cls, callee.name, args, callee);
      return yield* this.callMethod(cls, method, args, callee);
    }
    // member 呼び出し: X.foo(...)
    const obj = callee.object;
    const methodName = callee.name;
    if (obj.kind === 'ident' && !env.lookup(obj.name)) {
      // System.out.println / print
      if (obj.name === 'System'
        && obj.kind === 'ident') {
        // System.xxx(...) の直接呼び出しは未対応（out 経由のみ）
        throw unsupportedError(
          `System.${methodName}(...) は未対応です`, callee);
      }
      // 組み込みクラスの static メソッド
      if (BUILTIN_CLASSES.has(obj.name) && !this.classes.has(obj.name)) {
        const args = yield* this.evalArgs(expr.args, env, ctx);
        return this.callBuiltinStatic(obj.name, methodName, args, callee);
      }
      // ユーザークラスの static メソッド: ClassName.foo(...)
      if (this.classes.has(obj.name)) {
        const cls = this.classes.get(obj.name);
        const args = yield* this.evalArgs(expr.args, env, ctx);
        const method = this.resolveMethod(cls, methodName, args, callee);
        return yield* this.callMethod(cls, method, args, callee);
      }
      throw unsupportedError(
        `クラス「${obj.name}」は未対応です（コレクション・ファイル・GUI 用のクラスは扱えません）`,
        callee);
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
        return this.callBuiltinStatic(className, methodName, args, callee);
      }
      if (this.classes.has(className)) {
        const cls = this.classes.get(className);
        const args = yield* this.evalArgs(expr.args, env, ctx);
        const method = this.resolveMethod(cls, methodName, args, callee);
        return yield* this.callMethod(cls, method, args, callee);
      }
      throw unsupportedError(
        `クラス「${chain.join('.')}」は未対応です（コレクション・ファイル・GUI 用のクラスは扱えません）`,
        callee);
    }
    // 値に対するメソッド呼び出し（String / Scanner / 配列）
    const receiver = yield* this.evalExpr(obj, env, ctx);
    const args = yield* this.evalArgs(expr.args, env, ctx);
    return yield* this.callInstanceMethod(receiver, methodName, args, callee);
  }

  *evalPrint(methodName, argExprs, env, ctx, node) {
    if (methodName !== 'println' && methodName !== 'print') {
      throw unsupportedError(
        `System.out.${methodName}(...) は未対応です（println / print のみ対応）`, node);
    }
    if (argExprs.length > 1 || (methodName === 'print' && argExprs.length === 0)) {
      throw syntaxError(
        `${methodName} の引数は${methodName === 'println' ? '0個か1個' : '1個'}です`, node);
    }
    let text = '';
    if (argExprs.length === 1) {
      const value = yield* this.evalExpr(argExprs[0], env, ctx);
      if (value.t === 'arrayInit') {
        throw syntaxError('配列初期化子を直接表示することはできません', node);
      }
      text = toJavaString(value, node);
    }
    if (methodName === 'println') text += '\n';
    yield* this.emit(text, node);
    return voidVal();
  }

  callBuiltinStatic(className, methodName, args, node) {
    const needArgs = (counts) => {
      if (!counts.includes(args.length)) {
        throw syntaxError(
          `${className}.${methodName} の引数は ${counts.join('個か')}個です`, node);
      }
    };
    const asDouble = (v) => {
      if (!isNumeric(v)) throw syntaxError(`${className}.${methodName} には数値が必要です`, node);
      return numOf(v);
    };
    const asString = (v) => {
      if (v.t === 'null') throw runtimeError('null を渡しました（NullPointerException）', node);
      if (v.t !== 'String') throw syntaxError(`${className}.${methodName} には文字列が必要です`, node);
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
        return stringVal(toJavaString(args[0], node));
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
        if (arr.t !== 'array') throw syntaxError('Arrays.sort には配列が必要です', node);
        arr.v.sort((x, y) => (isNumeric(x) && isNumeric(y)
          ? numOf(x) - numOf(y)
          : String(toJavaString(x, node)).localeCompare(toJavaString(y, node))));
        return voidVal();
      }
      if (methodName === 'toString') {
        needArgs([1]);
        const arr = args[0];
        if (arr.t !== 'array') throw syntaxError('Arrays.toString には配列が必要です', node);
        return stringVal(`[${arr.v.map((v) => toJavaString(v, node)).join(', ')}]`);
      }
      if (methodName === 'fill') {
        needArgs([2]);
        const arr = args[0];
        if (arr.t !== 'array') throw syntaxError('Arrays.fill には配列が必要です', node);
        for (let i = 0; i < arr.v.length; i += 1) {
          arr.v[i] = coerce(args[1], arr.elem, node);
        }
        return voidVal();
      }
      throw unsupportedError(`Arrays.${methodName}(...) は未対応です`, node);
    }
    throw unsupportedError(`クラス「${className}」は未対応です`, node);
  }

  *callInstanceMethod(receiver, methodName, args, node) {
    if (receiver.t === 'null') {
      throw runtimeError(
        `null に対してメソッド「${methodName}」を呼びました（NullPointerException）`, node);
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
      if (methodName === 'toString' && args.length === 0) {
        return stringVal(toJavaString(receiver, node));
      }
      throw unsupportedError(`配列のメソッド「${methodName}」は未対応です`, node);
    }
    throw unsupportedError(
      `${receiver.t} 型のメソッド「${methodName}」は未対応です`, node);
  }

  callStringMethod(s, methodName, args, node) {
    const needArgs = (counts) => {
      if (!counts.includes(args.length)) {
        throw syntaxError(
          `文字列メソッド ${methodName} の引数は ${counts.join('個か')}個です`, node);
      }
    };
    const asString = (v) => {
      if (v.t === 'String') return v.v;
      if (v.t === 'char') return v.v;
      if (v.t === 'null') throw runtimeError('null を渡しました（NullPointerException）', node);
      throw syntaxError(`${methodName} には文字列が必要です`, node);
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
      default:
        throw unsupportedError(`文字列メソッド「${methodName}」は未対応です`, node);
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
      throw syntaxError(`Scanner の ${methodName} に引数は不要です`, node);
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
 *   {type:'error', kind, message, line, file}  エラー（その後終了）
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
 * 戻り値: {output, error: null | {kind, message, line, file}, inputsUsed}
 */
export function runJavaSync(files, inputs = [], options = {}) {
  const gen = runJava(files, options);
  let output = '';
  let error = null;
  let inputsUsed = 0;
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
        };
        gen.return({ type: 'done' });
        break;
      }
      const input = inputs[inputsUsed];
      inputsUsed += 1;
      step = gen.next(String(input));
    } else if (event.type === 'error') {
      error = {
        kind: event.kind,
        message: event.message,
        line: event.line ?? null,
        file: event.file ?? null,
      };
      step = gen.next();
    } else {
      step = gen.next();
    }
  }
  return { output, error, inputsUsed };
}
