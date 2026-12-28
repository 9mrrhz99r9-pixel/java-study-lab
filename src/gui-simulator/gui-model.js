/**
 * Java Study Lab — GUI シミュレーター用モデル（DOM 非依存）
 *
 * これは Java 標準の GUI API（Swing / JavaFX など）ではありません。
 * 学習用に用意した独自の GUI API の「状態」だけを持つ純粋モジュールで、
 * ブラウザの DOM には一切触れません。シミュレーター
 * （src/simulator/java-sim.js）が Java コードの実行に合わせてこのモデルを
 * 呼び、プレビュー UI が snapshot() のプレーンデータを描画します。
 * Node でもそのまま import して単体テストできます。
 *
 * 【型の階層】
 * - Object
 *   - Window（ウィンドウ）
 *   - Screen（画面）
 *   - Component（部品の親型。直接は生成できません）
 *     - Label / Button / TextField / CheckBox / SelectList / ImageView
 *
 * 【イベントハンドラの登録方法】
 * シミュレーターはラムダ式に未対応のため、onClick / onChange には
 * 「呼び出してほしいメソッド名」を文字列で登録します。
 * - onClick("methodName"):
 *     登録したクラス（call の context.className）の static メソッドを呼びます。
 * - onClick(target, "methodName"):
 *     target（対象インスタンス。不透明な値としてそのまま保持します）の
 *     インスタンスメソッドを呼びます。
 * ハンドラには、部品の現在値を表す文字列（valueText）が渡されます。
 *
 * 【制限】
 * - 部品は最大 200 個、画面は最大 20 個、Window は最大 5 個まで
 *   （1 回の実行 = 1 つの createGuiRuntime() の中での上限）。
 * - 入力値・チェック・選択などの状態は部品オブジェクト自体に保持されるため、
 *   画面を切り替えて戻ってきても保持されます。
 *
 * エラーは GuiModelError で、kind は 'type'（引数の数・型・存在しない
 * メソッドなど）/ 'runtime'（実行時の状態に関する問題）/
 * 'limit'（上限超過）に分類され、hint に初心者向けの使い方・対処が入ります。
 */

// ---------------------------------------------------------------------------
// 型と階層
// ---------------------------------------------------------------------------

export const GUI_TYPES = [
  'Window',
  'Screen',
  'Component',
  'Label',
  'Button',
  'TextField',
  'CheckBox',
  'SelectList',
  'ImageView',
];

export const GUI_WIDGET_TYPES = [
  'Label',
  'Button',
  'TextField',
  'CheckBox',
  'SelectList',
  'ImageView',
];

const PARENT_TYPE = {
  Window: 'Object',
  Screen: 'Object',
  Component: 'Object',
  Label: 'Component',
  Button: 'Component',
  TextField: 'Component',
  CheckBox: 'Component',
  SelectList: 'Component',
  ImageView: 'Component',
};

export function isGuiType(name) {
  return GUI_TYPES.includes(name);
}

/**
 * sub が sup の子型（または同じ型）かどうか。
 * 例: isGuiSubtype('Label', 'Component') === true
 *     isGuiSubtype('Label', 'Object') === true
 *     isGuiSubtype('Label', 'Button') === false
 */
export function isGuiSubtype(sub, sup) {
  if (sub === sup) return isGuiType(sub) || sub === 'Object';
  if (!isGuiType(sub)) return false;
  let current = PARENT_TYPE[sub];
  while (current) {
    if (current === sup) return true;
    current = PARENT_TYPE[current] ?? null;
  }
  return false;
}

// ---------------------------------------------------------------------------
// エラー
// ---------------------------------------------------------------------------

export class GuiModelError extends Error {
  /**
   * @param {'type'|'runtime'|'limit'} kind
   * @param {string} message
   * @param {string|null} [hint] 初心者向けの使い方・対処
   */
  constructor(kind, message, hint = null) {
    super(message);
    this.name = 'GuiModelError';
    this.kind = kind;
    this.hint = hint;
  }
}

const typeError = (message, hint) => new GuiModelError('type', message, hint);
const runtimeError = (message, hint) => new GuiModelError('runtime', message, hint);
const limitError = (message, hint) => new GuiModelError('limit', message, hint);

// ---------------------------------------------------------------------------
// 上限
// ---------------------------------------------------------------------------

const MAX_WIDGETS = 200;
const MAX_SCREENS = 20;
const MAX_WINDOWS = 5;

// ---------------------------------------------------------------------------
// コンストラクタ・メソッド定義（検証・ヒント・ヘルプ表示で共用）
// ---------------------------------------------------------------------------

// params は [型, 引数名] の配列。型は 'String' | 'boolean' | 'int' |
// 'String[]' | 'Component' | 'Screen' | 'Object'。
const CONSTRUCTOR_DEFS = {
  Window: [{ params: [] }, { params: [['String', 'title']] }],
  Screen: [
    { params: [['String', 'name']] },
    {
      params: [
        ['String', 'name'],
        ['String', 'title'],
      ],
    },
  ],
  Component: [],
  Label: [{ params: [['String', 'text']] }],
  Button: [{ params: [['String', 'text']] }],
  TextField: [{ params: [] }, { params: [['String', 'text']] }],
  CheckBox: [
    { params: [['String', 'text']] },
    {
      params: [
        ['String', 'text'],
        ['boolean', 'checked'],
      ],
    },
  ],
  SelectList: [{ params: [] }, { params: [['String[]', 'options']] }],
  ImageView: [{ params: [['String', 'src']] }],
};

const COMPONENT_METHOD_DEFS = [
  { name: 'setVisible', returns: 'void', params: [['boolean', 'visible']] },
  { name: 'isVisible', returns: 'boolean', params: [] },
  { name: 'setEnabled', returns: 'void', params: [['boolean', 'enabled']] },
  { name: 'isEnabled', returns: 'boolean', params: [] },
];

// onClick / onChange の 2 形式（ラムダ未対応のためメソッド名で登録する）。
const handlerMethodDefs = (name) => [
  { name, returns: 'void', params: [['String', 'methodName']] },
  {
    name,
    returns: 'void',
    params: [
      ['Object', 'target'],
      ['String', 'methodName'],
    ],
  },
];

const textMethodDefs = () => [
  { name: 'getText', returns: 'String', params: [] },
  { name: 'setText', returns: 'void', params: [['String', 'text']] },
];

const METHOD_DEFS = {
  Window: [
    { name: 'add', returns: 'void', params: [['Screen', 'screen']] },
    { name: 'showScreen', returns: 'void', params: [['String', 'name']] },
    { name: 'getCurrentScreenName', returns: 'String', params: [] },
    { name: 'show', returns: 'void', params: [] },
    { name: 'close', returns: 'void', params: [] },
    { name: 'isShown', returns: 'boolean', params: [] },
    { name: 'setTitle', returns: 'void', params: [['String', 'title']] },
    { name: 'getTitle', returns: 'String', params: [] },
  ],
  Screen: [
    { name: 'add', returns: 'void', params: [['Component', 'component']] },
    { name: 'getName', returns: 'String', params: [] },
    { name: 'getTitle', returns: 'String', params: [] },
    { name: 'setTitle', returns: 'void', params: [['String', 'title']] },
  ],
  Component: [...COMPONENT_METHOD_DEFS],
  Label: [...textMethodDefs(), ...COMPONENT_METHOD_DEFS],
  Button: [...textMethodDefs(), ...handlerMethodDefs('onClick'), ...COMPONENT_METHOD_DEFS],
  TextField: [
    ...textMethodDefs(),
    { name: 'setPlaceholder', returns: 'void', params: [['String', 'placeholder']] },
    { name: 'getPlaceholder', returns: 'String', params: [] },
    ...handlerMethodDefs('onChange'),
    ...COMPONENT_METHOD_DEFS,
  ],
  CheckBox: [
    ...textMethodDefs(),
    { name: 'isChecked', returns: 'boolean', params: [] },
    { name: 'setChecked', returns: 'void', params: [['boolean', 'checked']] },
    ...handlerMethodDefs('onChange'),
    ...COMPONENT_METHOD_DEFS,
  ],
  SelectList: [
    { name: 'addItem', returns: 'void', params: [['String', 'item']] },
    { name: 'clearItems', returns: 'void', params: [] },
    { name: 'getItemCount', returns: 'int', params: [] },
    { name: 'getSelected', returns: 'String', params: [] },
    { name: 'getSelectedIndex', returns: 'int', params: [] },
    { name: 'setSelectedIndex', returns: 'void', params: [['int', 'index']] },
    ...handlerMethodDefs('onChange'),
    ...COMPONENT_METHOD_DEFS,
  ],
  ImageView: [
    { name: 'getSource', returns: 'String', params: [] },
    { name: 'setSource', returns: 'void', params: [['String', 'src']] },
    { name: 'setAlt', returns: 'void', params: [['String', 'alt']] },
    { name: 'getAlt', returns: 'String', params: [] },
    ...COMPONENT_METHOD_DEFS,
  ],
};

const paramsText = (params) => params.map(([type, name]) => `${type} ${name}`).join(', ');
const constructorText = (type, def) => `new ${type}(${paramsText(def.params)})`;
const methodText = (def) => `${def.returns} ${def.name}(${paramsText(def.params)})`;

// ---------------------------------------------------------------------------
// ヘルプ表示用ドキュメントと使用例
// ---------------------------------------------------------------------------

const TYPE_SUMMARIES = {
  Window: 'アプリのウィンドウです。Screen を add して、show() で表示します。',
  Screen: '1つの画面です。Label や Button などの部品を add します。',
  Component:
    '部品の親型です。直接は生成できないので、Label や Button などの部品を作ってください。すべての部品で setVisible / setEnabled が使えます。',
  Label: '文字を表示する部品です。',
  Button:
    '押せるボタンです。onClick で、押されたときに呼ぶメソッド名を登録します（ラムダ式は使えないため、メソッド名を文字列で渡します）。',
  TextField:
    '1行の文字入力欄です。onChange で、入力が変わったときに呼ぶメソッド名を登録します。',
  CheckBox:
    'チェックボックスです。onChange で、チェックが変わったときに呼ぶメソッド名を登録します。',
  SelectList:
    '選択肢から1つ選ぶリストです。onChange で、選択が変わったときに呼ぶメソッド名を登録します。',
  ImageView: '画像を表示する部品です。src には画像のURLやパスを指定します。',
};

export const GUI_API_DOCS = GUI_TYPES.map((type) => ({
  type,
  summary: TYPE_SUMMARIES[type],
  constructors:
    type === 'Component'
      ? ['（直接生成できません。Label などの部品を作ってください）']
      : CONSTRUCTOR_DEFS[type].map((def) => constructorText(type, def)),
  methods: METHOD_DEFS[type].map(methodText),
}));

export const GUI_EXAMPLE_CODE = `public class Main {
    static Label label;
    static int count = 0;

    public static void main(String[] args) {
        Window window = new Window("カウンター");
        Screen screen = new Screen("main", "カウンター");

        label = new Label("回数: 0");
        Button button = new Button("カウント");

        // ラムダ式は使えないため、押されたときに呼ぶ
        // static メソッドの名前を文字列で登録します。
        button.onClick("countUp");

        screen.add(label);
        screen.add(button);
        window.add(screen);
        window.show();
    }

    // ハンドラには部品の現在値が文字列で渡されます
    // （Button の場合はボタンの表示文字です）。
    public static void countUp(String value) {
        count++;
        label.setText("回数: " + count);
    }
}
`;

// ---------------------------------------------------------------------------
// ランタイム
// ---------------------------------------------------------------------------

export function createGuiRuntime() {
  let seq = 0;
  const nextId = (type) => `${type.toLowerCase()}-${++seq}`;

  const windows = []; // 作成順
  const screens = []; // 作成順
  const widgets = []; // 作成順
  const widgetById = new Map();
  const createdObjects = new Set(); // このランタイムで作った全オブジェクト

  // --- 引数の型チェック -----------------------------------------------------

  function valueMatches(type, value) {
    switch (type) {
      case 'String':
        return typeof value === 'string';
      case 'boolean':
        return typeof value === 'boolean';
      case 'int':
        return Number.isInteger(value);
      case 'String[]':
        return Array.isArray(value) && value.every((v) => typeof v === 'string');
      case 'Component':
        return createdObjects.has(value) && GUI_WIDGET_TYPES.includes(value.type);
      case 'Screen':
        return createdObjects.has(value) && value.type === 'Screen';
      case 'Object':
        // ハンドラの対象インスタンスなど、不透明な値としてそのまま保持する。
        return value !== null && value !== undefined;
      default:
        return false;
    }
  }

  function describeValue(value) {
    if (value === null) return 'null';
    if (value === undefined) return '（値なし）';
    if (Array.isArray(value)) return '配列';
    if (createdObjects.has(value)) return value.type;
    if (typeof value === 'string') return `String "${value}"`;
    if (typeof value === 'boolean') return `boolean ${value}`;
    if (typeof value === 'number') return `数値 ${value}`;
    return typeof value;
  }

  /** defs の中から引数に合う定義を探す。合わなければ null。 */
  function matchDef(defs, args) {
    return (
      defs.find(
        (def) =>
          def.params.length === args.length &&
          def.params.every(([type], i) => valueMatches(type, args[i])),
      ) ?? null
    );
  }

  function ensureArgsArray(args, what) {
    if (args === undefined) return [];
    if (!Array.isArray(args)) {
      throw typeError(`${what}の引数は配列で渡してください。`, null);
    }
    return args;
  }

  // --- 生成 -----------------------------------------------------------------

  function create(type, plainArgs) {
    const args = ensureArgsArray(plainArgs, 'コンストラクタ');

    if (!isGuiType(type)) {
      throw typeError(
        `GUI の型 "${type}" はありません。`,
        `使える型は ${GUI_TYPES.join(' / ')} です。`,
      );
    }
    if (type === 'Component') {
      throw typeError(
        'Component は部品の親型なので、直接は生成できません。',
        `Label / Button / TextField / CheckBox / SelectList / ImageView のどれかを作ってください。例: new Label("こんにちは")`,
      );
    }

    const def = matchDef(CONSTRUCTOR_DEFS[type], args);
    if (!def) {
      const usages = CONSTRUCTOR_DEFS[type].map((d) => constructorText(type, d)).join(' または ');
      throw typeError(
        `${type} のコンストラクタの引数が合いません（渡された引数: ${
          args.length ? args.map(describeValue).join(', ') : 'なし'
        }）。`,
        `使い方: ${usages}`,
      );
    }

    // 上限チェック（引数が正しい場合のみ数える）
    if (type === 'Window' && windows.length >= MAX_WINDOWS) {
      throw limitError(
        `Window は最大 ${MAX_WINDOWS} 個までです。`,
        'Window の数を減らしてください。画面を増やしたい場合は Screen を追加してください。',
      );
    }
    if (type === 'Screen' && screens.length >= MAX_SCREENS) {
      throw limitError(
        `Screen は最大 ${MAX_SCREENS} 個までです。`,
        '画面の数を減らしてください。',
      );
    }
    if (GUI_WIDGET_TYPES.includes(type) && widgets.length >= MAX_WIDGETS) {
      throw limitError(
        `部品は最大 ${MAX_WIDGETS} 個までです。`,
        '部品の数を減らすか、既にある部品の文字や状態を書き換えて再利用してください。',
      );
    }

    let obj;
    if (type === 'Window') {
      obj = {
        id: nextId(type),
        type,
        kind: type,
        title: args[0] ?? '',
        shown: false,
        closed: false,
        screens: [],
        currentScreenId: null,
      };
      windows.push(obj);
    } else if (type === 'Screen') {
      const [name, title] = args;
      if (name.trim() === '') {
        throw typeError(
          'Screen の名前（name）は空にできません。',
          '例: new Screen("main") のように、画面を区別する名前を付けてください。',
        );
      }
      obj = {
        id: nextId(type),
        type,
        kind: type,
        name,
        title: title ?? name,
        widgets: [],
        _windowId: null, // 追加先 Window の id（未追加は null）
      };
      screens.push(obj);
    } else {
      obj = {
        id: nextId(type),
        type,
        kind: type,
        text: '',
        placeholder: '',
        checked: false,
        options: [],
        selectedIndex: -1,
        src: '',
        alt: '',
        visible: true,
        enabled: true,
        _screenId: null, // 追加先 Screen の id（未追加は null）
        _handler: null, // { target, methodName, className }
      };
      switch (type) {
        case 'Label':
        case 'Button':
          obj.text = args[0];
          break;
        case 'TextField':
          obj.text = args[0] ?? '';
          break;
        case 'CheckBox':
          obj.text = args[0];
          obj.checked = args[1] ?? false;
          break;
        case 'SelectList':
          obj.options = [...(args[0] ?? [])];
          break;
        case 'ImageView':
          obj.src = args[0];
          break;
      }
      widgets.push(obj);
      widgetById.set(obj.id, obj);
    }

    createdObjects.add(obj);
    return obj;
  }

  // --- メソッド実行 -----------------------------------------------------------

  const voidResult = () => ({ kind: 'void', value: null });
  const stringResult = (value) => ({ kind: 'String', value });
  const booleanResult = (value) => ({ kind: 'boolean', value });
  const intResult = (value) => ({ kind: 'int', value });

  function registerHandler(widget, args, context) {
    const methodName = args[args.length - 1];
    if (methodName.trim() === '') {
      throw typeError(
        'ハンドラのメソッド名は空にできません。',
        '例: button.onClick("countUp") のように、呼んでほしいメソッドの名前を文字列で渡してください。',
      );
    }
    if (args.length === 1) {
      // 第1形式: 登録したクラス（context.className）の static メソッド
      widget._handler = {
        target: null,
        methodName,
        className: typeof context?.className === 'string' ? context.className : null,
      };
    } else {
      // 第2形式: 対象インスタンス（不透明な値としてそのまま保持）のメソッド
      widget._handler = { target: args[0], methodName, className: null };
    }
    return voidResult();
  }

  function addWidgetToScreen(screen, widget) {
    if (widget._screenId !== null) {
      const owner = screens.find((s) => s.id === widget._screenId);
      throw runtimeError(
        `この ${widget.type} はすでに画面 "${owner?.name ?? ''}" に追加されています。`,
        '同じ部品を複数の画面（または同じ画面へ2回）追加することはできません。別の画面には新しい部品を作って追加してください。',
      );
    }
    widget._screenId = screen.id;
    screen.widgets.push(widget);
    return voidResult();
  }

  function addScreenToWindow(win, screen) {
    if (screen._windowId !== null) {
      throw runtimeError(
        `画面 "${screen.name}" はすでに Window に追加されています。`,
        '同じ画面を複数の Window（または同じ Window へ2回）追加することはできません。別の Window には新しい画面を作ってください。',
      );
    }
    const duplicate = win.screens.find((s) => s.name === screen.name);
    if (duplicate) {
      throw runtimeError(
        `画面名 "${screen.name}" はこの Window ですでに使われています。`,
        `登録済みの画面名: ${win.screens.map((s) => s.name).join(' / ')}。画面ごとに違う名前を付けてください。`,
      );
    }
    screen._windowId = win.id;
    win.screens.push(screen);
    // 最初に追加した画面が初期表示画面になる
    if (win.currentScreenId === null) win.currentScreenId = screen.id;
    return voidResult();
  }

  function call(obj, methodName, plainArgs, context) {
    const args = ensureArgsArray(plainArgs, 'メソッド');

    if (!createdObjects.has(obj)) {
      throw typeError(
        'GUI のオブジェクトではありません。',
        'Window / Screen / 部品は create() で作ったオブジェクトに対してメソッドを呼んでください。',
      );
    }
    const defs = METHOD_DEFS[obj.type];
    const overloads = defs.filter((d) => d.name === methodName);
    if (overloads.length === 0) {
      throw typeError(
        `${obj.type} にメソッド "${methodName}" はありません。`,
        `${obj.type} で使えるメソッド: ${defs.map(methodText).join(' / ')}`,
      );
    }
    if (!matchDef(overloads, args)) {
      throw typeError(
        `${obj.type}.${methodName} の引数が合いません（渡された引数: ${
          args.length ? args.map(describeValue).join(', ') : 'なし'
        }）。`,
        `使い方: ${overloads.map(methodText).join(' または ')}`,
      );
    }

    switch (methodName) {
      // Component 共通
      case 'setVisible':
        obj.visible = args[0];
        return voidResult();
      case 'isVisible':
        return booleanResult(obj.visible);
      case 'setEnabled':
        obj.enabled = args[0];
        return voidResult();
      case 'isEnabled':
        return booleanResult(obj.enabled);

      // 文字を持つ部品
      case 'getText':
        return stringResult(obj.text);
      case 'setText':
        obj.text = args[0];
        return voidResult();

      // イベントハンドラ登録
      case 'onClick':
      case 'onChange':
        return registerHandler(obj, args, context);

      // TextField
      case 'setPlaceholder':
        obj.placeholder = args[0];
        return voidResult();
      case 'getPlaceholder':
        return stringResult(obj.placeholder);

      // CheckBox
      case 'isChecked':
        return booleanResult(obj.checked);
      case 'setChecked':
        obj.checked = args[0];
        return voidResult();

      // SelectList
      case 'addItem':
        obj.options.push(args[0]);
        return voidResult();
      case 'clearItems':
        obj.options = [];
        obj.selectedIndex = -1;
        return voidResult();
      case 'getItemCount':
        return intResult(obj.options.length);
      case 'getSelected':
        return stringResult(
          obj.selectedIndex >= 0 ? obj.options[obj.selectedIndex] : '',
        );
      case 'getSelectedIndex':
        return intResult(obj.selectedIndex);
      case 'setSelectedIndex': {
        const index = args[0];
        if (index < -1 || index >= obj.options.length) {
          throw runtimeError(
            `setSelectedIndex(${index}) は範囲外です（選択肢は ${obj.options.length} 個）。`,
            obj.options.length === 0
              ? 'まだ選択肢がありません。addItem で選択肢を追加してください（-1 は「未選択」として指定できます）。'
              : `0 〜 ${obj.options.length - 1} の番号か、未選択を表す -1 を指定してください。`,
          );
        }
        obj.selectedIndex = index;
        return voidResult();
      }

      // ImageView
      case 'getSource':
        return stringResult(obj.src);
      case 'setSource':
        obj.src = args[0];
        return voidResult();
      case 'setAlt':
        obj.alt = args[0];
        return voidResult();
      case 'getAlt':
        return stringResult(obj.alt);

      // Screen / Window 共通のタイトル
      case 'getTitle':
        return stringResult(obj.title);
      case 'setTitle':
        obj.title = args[0];
        return voidResult();

      // Screen
      case 'getName':
        return stringResult(obj.name);
      case 'add':
        return obj.type === 'Screen'
          ? addWidgetToScreen(obj, args[0])
          : addScreenToWindow(obj, args[0]);

      // Window
      case 'showScreen': {
        const screen = obj.screens.find((s) => s.name === args[0]);
        if (!screen) {
          throw runtimeError(
            `画面 "${args[0]}" はこの Window にありません。`,
            obj.screens.length
              ? `登録済みの画面名: ${obj.screens.map((s) => s.name).join(' / ')}`
              : 'まだ画面が追加されていません。先に window.add(screen) で画面を追加してください。',
          );
        }
        obj.currentScreenId = screen.id;
        // showScreen は表示状態も有効にする
        obj.shown = true;
        obj.closed = false;
        return voidResult();
      }
      case 'getCurrentScreenName': {
        const current = obj.screens.find((s) => s.id === obj.currentScreenId);
        return stringResult(current ? current.name : '');
      }
      case 'show':
        // 画面が1つだけならその画面、複数なら現在の画面（初期値は最初に
        // 追加した画面）が表示される。close 後にもう一度開くこともできる。
        obj.shown = true;
        obj.closed = false;
        return voidResult();
      case 'close':
        obj.shown = false;
        obj.closed = true;
        return voidResult();
      case 'isShown':
        return booleanResult(obj.shown && !obj.closed);

      default:
        // METHOD_DEFS にあるメソッドはすべて上で処理されるはず
        throw typeError(`${obj.type} にメソッド "${methodName}" はありません。`, null);
    }
  }

  // --- スナップショット ---------------------------------------------------------

  function widgetSnapshot(widget) {
    return {
      id: widget.id,
      kind: widget.type,
      text: widget.text,
      placeholder: widget.placeholder,
      checked: widget.checked,
      options: [...widget.options],
      selectedIndex: widget.selectedIndex,
      src: widget.src,
      alt: widget.alt,
      visible: widget.visible,
      enabled: widget.enabled,
    };
  }

  function snapshot() {
    return {
      windows: windows.map((win) => ({
        id: win.id,
        title: win.title,
        shown: win.shown,
        closed: win.closed,
        currentScreenId: win.currentScreenId,
        screens: win.screens.map((screen) => ({
          id: screen.id,
          name: screen.name,
          title: screen.title,
          widgets: screen.widgets.map(widgetSnapshot),
        })),
      })),
    };
  }

  function hasVisibleWindow() {
    return windows.some((win) => win.shown && !win.closed);
  }

  function findWidget(id) {
    return widgetById.get(id) ?? null;
  }

  // --- ユーザー操作イベント -------------------------------------------------------

  function valueTextOf(widget) {
    switch (widget.type) {
      case 'TextField':
        return widget.text;
      case 'CheckBox':
        return widget.checked ? 'true' : 'false';
      case 'SelectList':
        return widget.selectedIndex >= 0 ? widget.options[widget.selectedIndex] : '';
      case 'Button':
      case 'Label':
        return widget.text;
      case 'ImageView':
        return widget.src;
      default:
        return '';
    }
  }

  /**
   * プレビュー UI からの操作をモデルに反映し、呼ぶべきハンドラを返す。
   * ハンドラが登録されていなければ null（状態の更新だけ行う）。
   */
  function applyUserEvent(event) {
    const widget = event && typeof event === 'object' ? findWidget(event.widgetId) : null;
    if (!widget) {
      throw runtimeError(
        `部品 "${event?.widgetId}" が見つかりません。`,
        '画面に表示されている部品に対して操作してください。',
      );
    }
    if (!widget.visible) {
      throw runtimeError(
        `この ${widget.type} は非表示（setVisible(false)）のため操作できません。`,
        null,
      );
    }
    if (!widget.enabled) {
      throw runtimeError(
        `この ${widget.type} は無効化（setEnabled(false)）されているため操作できません。`,
        null,
      );
    }
    if (event.event !== 'click' && event.event !== 'change') {
      throw runtimeError(
        `イベント "${event.event}" はありません。`,
        "イベントは 'click' か 'change' です。",
      );
    }

    // 状態を更新する（値が不正な場合は更新せずエラー）
    if (widget.type === 'TextField' && event.value !== undefined) {
      if (typeof event.value !== 'string') {
        throw runtimeError('TextField の入力値（value）は文字列で渡してください。', null);
      }
      widget.text = event.value;
    }
    if (widget.type === 'CheckBox') {
      if (event.checked !== undefined) {
        if (typeof event.checked !== 'boolean') {
          throw runtimeError('CheckBox の状態（checked）は boolean で渡してください。', null);
        }
        widget.checked = event.checked;
      } else if (event.event === 'click') {
        widget.checked = !widget.checked;
      }
    }
    if (widget.type === 'SelectList' && event.selectedIndex !== undefined) {
      const index = event.selectedIndex;
      if (!Number.isInteger(index) || index < -1 || index >= widget.options.length) {
        throw runtimeError(
          `選択番号 ${index} は範囲外です（選択肢は ${widget.options.length} 個）。`,
          widget.options.length === 0
            ? 'まだ選択肢がありません。'
            : `0 〜 ${widget.options.length - 1} の番号か、未選択を表す -1 を指定してください。`,
        );
      }
      widget.selectedIndex = index;
    }

    if (!widget._handler) return null;
    return {
      target: widget._handler.target,
      methodName: widget._handler.methodName,
      className: widget._handler.className,
      widgetKind: widget.type,
      valueText: valueTextOf(widget),
    };
  }

  return { create, call, snapshot, hasVisibleWindow, applyUserEvent, findWidget };
}
