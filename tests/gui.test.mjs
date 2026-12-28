// GUIシミュレーター（独自GUI API）の単体テスト
// モデル単体と、Javaコード実行→GUIイベント→ハンドラ実行の統合を検証する。

import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  createGuiRuntime, isGuiType, isGuiSubtype, GuiModelError,
} from '../src/gui-simulator/gui-model.js';
import { runJava, runJavaSync } from '../src/simulator/java-sim.js';
import { TEMPLATES } from '../src/sandbox/projects.js';

const file = (content, name = 'Main.java') => [{ name, content }];

/** ジェネレーターを進め、GUIイベント待ちで止まった状態を返す */
function driveToGui(gen, inputs = []) {
  let output = '';
  let step = gen.next();
  while (!step.done) {
    const ev = step.value;
    if (ev.type === 'output') { output += ev.text; step = gen.next(); } else if (ev.type === 'input') {
      step = gen.next(inputs.shift() ?? '');
    } else if (ev.type === 'gui') {
      return { output, snapshot: ev.snapshot, error: null };
    } else if (ev.type === 'error') {
      return { output, snapshot: null, error: ev };
    } else step = gen.next();
  }
  return { output, snapshot: null, error: null };
}

/** GUIイベントを1つ送り、次のGUI待ち（または終了/エラー）まで進める */
function sendGuiEvent(gen, event) {
  let output = '';
  let step = gen.next(event);
  while (!step.done) {
    const ev = step.value;
    if (ev.type === 'output') { output += ev.text; step = gen.next(); } else if (ev.type === 'input') {
      step = gen.next('');
    } else if (ev.type === 'gui') {
      return { output, snapshot: ev.snapshot, error: null, done: false };
    } else if (ev.type === 'error') {
      return { output, snapshot: null, error: ev, done: false };
    } else step = gen.next();
  }
  return { output, snapshot: null, error: null, done: true };
}

function currentWidgets(snapshot) {
  const win = snapshot.windows.find((w) => w.shown && !w.closed);
  assert.ok(win, '表示中のウィンドウがある');
  const screen = win.screens.find((sc) => sc.id === win.currentScreenId)
    ?? win.screens[0];
  return { win, screen, widgets: screen.widgets };
}
const byKind = (widgets, kind) => widgets.filter((w) => w.kind === kind);

// ---- モデル単体 ----

test('GUI型の階層判定', () => {
  assert.ok(isGuiType('Button'));
  assert.ok(!isGuiType('JButton'));
  assert.ok(isGuiSubtype('Button', 'Component'));
  assert.ok(isGuiSubtype('Button', 'Object'));
  assert.ok(!isGuiSubtype('Window', 'Component'));
  assert.ok(!isGuiSubtype('Component', 'Button'));
});

test('モデル: 部品生成・画面追加・snapshot', () => {
  const gui = createGuiRuntime();
  const win = gui.create('Window', ['テスト']);
  const screen = gui.create('Screen', ['home', 'ホーム']);
  const label = gui.create('Label', ['こんにちは']);
  const button = gui.create('Button', ['押して']);
  gui.call(screen, 'add', [label], { className: 'Main' });
  gui.call(screen, 'add', [button], { className: 'Main' });
  gui.call(win, 'add', [screen], { className: 'Main' });
  assert.equal(gui.hasVisibleWindow(), false);
  gui.call(win, 'show', [], { className: 'Main' });
  assert.equal(gui.hasVisibleWindow(), true);
  const { win: snapWin, widgets } = currentWidgets(gui.snapshot());
  assert.equal(snapWin.title, 'テスト');
  assert.equal(widgets.length, 2);
  assert.equal(byKind(widgets, 'Label')[0].text, 'こんにちは');
});

test('モデル: 重複画面名・存在しない画面・二重addはエラー', () => {
  const gui = createGuiRuntime();
  const win = gui.create('Window', []);
  gui.call(win, 'add', [gui.create('Screen', ['home'])], {});
  assert.throws(
    () => gui.call(win, 'add', [gui.create('Screen', ['home'])], {}),
    (e) => e instanceof GuiModelError && e.kind === 'runtime');
  assert.throws(
    () => gui.call(win, 'showScreen', ['missing'], {}),
    (e) => e instanceof GuiModelError && /home/.test(e.hint ?? ''));
  const s1 = gui.create('Screen', ['a']);
  const s2 = gui.create('Screen', ['b']);
  const label = gui.create('Label', ['x']);
  gui.call(s1, 'add', [label], {});
  assert.throws(() => gui.call(s2, 'add', [label], {}),
    (e) => e instanceof GuiModelError);
});

test('モデル: 存在しないメソッドは型エラーでメソッド一覧ヒント', () => {
  const gui = createGuiRuntime();
  const button = gui.create('Button', ['x']);
  assert.throws(() => gui.call(button, 'setColor', ['red'], {}),
    (e) => e instanceof GuiModelError && e.kind === 'type'
      && /onClick/.test(e.hint ?? ''));
});

test('モデル: applyUserEventが状態更新とハンドラ返却を行う', () => {
  const gui = createGuiRuntime();
  const win = gui.create('Window', ['t']);
  const screen = gui.create('Screen', ['home']);
  const field = gui.create('TextField', []);
  const check = gui.create('CheckBox', ['同意', false]);
  const list = gui.create('SelectList', [['赤', '青']]);
  for (const w of [field, check, list]) gui.call(screen, 'add', [w], {});
  gui.call(win, 'add', [screen], {});
  gui.call(win, 'show', [], {});
  gui.call(field, 'onChange', ['changed'], { className: 'Main' });
  const handler = gui.applyUserEvent(
    { widgetId: field.id, event: 'change', value: '太郎' });
  assert.equal(handler.methodName, 'changed');
  assert.equal(handler.className, 'Main');
  assert.equal(handler.valueText, '太郎');
  assert.equal(gui.call(field, 'getText', [], {}).value, '太郎');
  gui.applyUserEvent({ widgetId: check.id, event: 'change', checked: true });
  assert.equal(gui.call(check, 'isChecked', [], {}).value, true);
  gui.applyUserEvent({ widgetId: list.id, event: 'change', selectedIndex: 1 });
  assert.equal(gui.call(list, 'getSelected', [], {}).value, '青');
  assert.throws(
    () => gui.applyUserEvent({ widgetId: 'nope', event: 'click' }),
    (e) => e instanceof GuiModelError);
});

// ---- Javaコード統合 ----

const COUNTER = `
public class Main {
    static Label label;
    static int count = 0;
    public static void main(String[] args) {
        Window window = new Window("カウンター");
        Screen home = new Screen("home", "ホーム");
        label = new Label("回数: 0");
        Button button = new Button("＋1");
        button.onClick("increment");
        home.add(label);
        home.add(button);
        window.add(home);
        window.show();
    }
    public static void increment() {
        count++;
        label.setText("回数: " + count);
        System.out.println("count=" + count);
    }
}`;

test('統合: ボタンクリックで表示とコンソール出力が変わる', () => {
  const gen = runJava(file(COUNTER));
  const first = driveToGui(gen);
  assert.equal(first.error, null);
  let { widgets } = currentWidgets(first.snapshot);
  assert.equal(byKind(widgets, 'Label')[0].text, '回数: 0');
  const button = byKind(widgets, 'Button')[0];
  const after = sendGuiEvent(gen, { widgetId: button.id, event: 'click' });
  assert.equal(after.error, null);
  assert.match(after.output, /count=1/);
  ({ widgets } = currentWidgets(after.snapshot));
  assert.equal(byKind(widgets, 'Label')[0].text, '回数: 1');
  const after2 = sendGuiEvent(gen, { widgetId: button.id, event: 'click' });
  ({ widgets } = currentWidgets(after2.snapshot));
  assert.equal(byKind(widgets, 'Label')[0].text, '回数: 2');
  gen.return();
});

test('統合: インスタンスメソッドハンドラ（onClick(this, ...)）と部品連携', () => {
  const code = `
public class Main {
    Label label;
    TextField field;
    CheckBox check;
    SelectList list;
    public static void main(String[] args) {
        Main app = new Main();
        app.start();
    }
    void start() {
        Window window = new Window("連携");
        Screen home = new Screen("home");
        label = new Label("未入力");
        field = new TextField();
        field.setPlaceholder("名前");
        field.onChange(this, "update");
        check = new CheckBox("大文字にする", false);
        check.onChange(this, "update");
        list = new SelectList(new String[]{"赤", "青"});
        list.onChange(this, "update");
        home.add(label);
        home.add(field);
        home.add(check);
        home.add(list);
        window.add(home);
        window.show();
    }
    void update() {
        String name = field.getText();
        if (check.isChecked()) {
            name = name.toUpperCase();
        }
        label.setText(name + " / " + list.getSelected());
    }
}`;
  const gen = runJava(file(code));
  const first = driveToGui(gen);
  assert.equal(first.error, null, JSON.stringify(first.error));
  let { widgets } = currentWidgets(first.snapshot);
  const field = byKind(widgets, 'TextField')[0];
  const check = byKind(widgets, 'CheckBox')[0];
  const list = byKind(widgets, 'SelectList')[0];
  assert.equal(field.placeholder, '名前');
  let r = sendGuiEvent(gen, { widgetId: field.id, event: 'change', value: 'taro' });
  ({ widgets } = currentWidgets(r.snapshot));
  assert.equal(byKind(widgets, 'Label')[0].text, 'taro / ');
  r = sendGuiEvent(gen, { widgetId: check.id, event: 'change', checked: true });
  ({ widgets } = currentWidgets(r.snapshot));
  assert.equal(byKind(widgets, 'Label')[0].text, 'TARO / ');
  r = sendGuiEvent(gen, { widgetId: list.id, event: 'change', selectedIndex: 1 });
  ({ widgets } = currentWidgets(r.snapshot));
  assert.equal(byKind(widgets, 'Label')[0].text, 'TARO / 青');
  gen.return();
});

test('統合: 画面切り替えと画面間のデータ共有・状態保持', () => {
  const code = `
public class Main {
    static Window window;
    static Label result;
    static TextField field;
    static String shared = "";
    public static void main(String[] args) {
        window = new Window("2画面");
        Screen input = new Screen("input", "入力");
        field = new TextField();
        Button go = new Button("結果へ");
        go.onClick("goResult");
        input.add(field);
        input.add(go);
        Screen output = new Screen("output", "結果");
        result = new Label("");
        Button back = new Button("戻る");
        back.onClick("goInput");
        output.add(result);
        output.add(back);
        window.add(input);
        window.add(output);
        window.show();
    }
    public static void goResult() {
        shared = field.getText();
        result.setText("入力値: " + shared);
        window.showScreen("output");
    }
    public static void goInput() {
        window.showScreen("input");
    }
}`;
  const gen = runJava(file(code));
  const first = driveToGui(gen);
  assert.equal(first.error, null, JSON.stringify(first.error));
  let cur = currentWidgets(first.snapshot);
  assert.equal(cur.screen.name, 'input');
  const field = byKind(cur.widgets, 'TextField')[0];
  const go = byKind(cur.widgets, 'Button')[0];
  // 入力（ハンドラ未登録でも状態は保持される）
  let r = sendGuiEvent(gen, { widgetId: field.id, event: 'change', value: 'hello' });
  r = sendGuiEvent(gen, { widgetId: go.id, event: 'click' });
  cur = currentWidgets(r.snapshot);
  assert.equal(cur.screen.name, 'output');
  assert.equal(byKind(cur.widgets, 'Label')[0].text, '入力値: hello');
  const back = byKind(cur.widgets, 'Button')[0];
  r = sendGuiEvent(gen, { widgetId: back.id, event: 'click' });
  cur = currentWidgets(r.snapshot);
  assert.equal(cur.screen.name, 'input');
  assert.equal(byKind(cur.widgets, 'TextField')[0].text, 'hello');
  gen.return();
});

test('統合: ImageView・表示/有効状態・Component型変数', () => {
  const code = `
public class Main {
    public static void main(String[] args) {
        Window window = new Window("画像");
        Screen home = new Screen("home");
        ImageView image = new ImageView("https://example.com/cat.png");
        image.setAlt("猫の画像");
        Component hidden = new Label("見えない");
        hidden.setVisible(false);
        Button disabled = new Button("押せない");
        disabled.setEnabled(false);
        home.add(image);
        home.add(hidden);
        home.add(disabled);
        window.add(home);
        window.show();
        System.out.println(image.getSource());
        System.out.println(hidden.isVisible());
    }
}`;
  const gen = runJava(file(code));
  const first = driveToGui(gen);
  assert.equal(first.error, null, JSON.stringify(first.error));
  assert.match(first.output, /example\.com\/cat\.png/);
  assert.match(first.output, /false/);
  const { widgets } = currentWidgets(first.snapshot);
  const image = byKind(widgets, 'ImageView')[0];
  assert.equal(image.src, 'https://example.com/cat.png');
  assert.equal(image.alt, '猫の画像');
  assert.equal(byKind(widgets, 'Label')[0].visible, false);
  assert.equal(byKind(widgets, 'Button')[0].enabled, false);
  gen.return();
});

test('統合: ハンドラ内の無限ループはステップ上限で止まる', () => {
  const code = `
public class Main {
    public static void main(String[] args) {
        Window window = new Window("t");
        Screen home = new Screen("home");
        Button button = new Button("ループ");
        button.onClick("loop");
        home.add(button);
        window.add(home);
        window.show();
    }
    public static void loop() {
        while (true) {
        }
    }
}`;
  const gen = runJava(file(code), { stepLimit: 5000 });
  const first = driveToGui(gen);
  const button = byKind(currentWidgets(first.snapshot).widgets, 'Button')[0];
  const r = sendGuiEvent(gen, { widgetId: button.id, event: 'click' });
  assert.ok(r.error);
  assert.equal(r.error.kind, 'limit');
});

test('統合: 存在しないハンドラ・非staticハンドラはヒント付きエラー', () => {
  const missing = COUNTER.replace('button.onClick("increment")',
    'button.onClick("missing")');
  let gen = runJava(file(missing));
  let first = driveToGui(gen);
  let button = byKind(currentWidgets(first.snapshot).widgets, 'Button')[0];
  let r = sendGuiEvent(gen, { widgetId: button.id, event: 'click' });
  assert.equal(r.error.kind, 'type');
  assert.match(r.error.hint, /increment|missing/);

  const nonStatic = COUNTER.replace('public static void increment()',
    'public void increment()');
  gen = runJava(file(nonStatic));
  first = driveToGui(gen);
  button = byKind(currentWidgets(first.snapshot).widgets, 'Button')[0];
  r = sendGuiEvent(gen, { widgetId: button.id, event: 'click' });
  assert.equal(r.error.kind, 'type');
  assert.match(r.error.hint, /static|onClick\(this/);
});

test('統合: GUIの誤用は分類付きエラー（Component生成・未知メソッド・親型変数）', () => {
  let result = runJavaSync(file(`
public class Main {
    public static void main(String[] args) {
        Component c = new Component();
    }
}`));
  assert.equal(result.error.kind, 'type');

  result = runJavaSync(file(`
public class Main {
    public static void main(String[] args) {
        Button b = new Button("x");
        b.setColor("red");
    }
}`));
  assert.equal(result.error.kind, 'type');
  assert.match(result.error.hint, /onClick/);

  result = runJavaSync(file(`
public class Main {
    public static void main(String[] args) {
        Component c = new Button("x");
        c.setText("y");
    }
}`));
  assert.equal(result.error.kind, 'type');
  assert.match(result.error.hint, /キャスト|Button/);

  // Swing等の標準GUIは未対応として明示
  result = runJavaSync(file(`
public class Main {
    public static void main(String[] args) {
        JFrame frame = new JFrame();
    }
}`));
  assert.equal(result.error.kind, 'unsupported');
});

test('統合: window.close()でイベント待ちが終了する', () => {
  const code = `
public class Main {
    static Window window;
    public static void main(String[] args) {
        window = new Window("t");
        Screen home = new Screen("home");
        Button button = new Button("閉じる");
        button.onClick("closeIt");
        home.add(button);
        window.add(home);
        window.show();
    }
    public static void closeIt() {
        window.close();
        System.out.println("閉じました");
    }
}`;
  const gen = runJava(file(code));
  const first = driveToGui(gen);
  const button = byKind(currentWidgets(first.snapshot).widgets, 'Button')[0];
  const r = sendGuiEvent(gen, { widgetId: button.id, event: 'click' });
  assert.equal(r.done, true);
  assert.match(r.output, /閉じました/);
});

test('GUIテンプレートが実際に動作する', () => {
  const template = TEMPLATES.find((t) => t.id === 'gui');
  assert.ok(template);
  const gen = runJava(template.files);
  const first = driveToGui(gen);
  assert.equal(first.error, null, JSON.stringify(first.error));
  let cur = currentWidgets(first.snapshot);
  assert.equal(cur.screen.name, 'home');
  const plus = byKind(cur.widgets, 'Button')
    .find((w) => w.text.includes('＋1'));
  let r = sendGuiEvent(gen, { widgetId: plus.id, event: 'click' });
  cur = currentWidgets(r.snapshot);
  assert.match(byKind(cur.widgets, 'Label')[0].text, /回数: 1/);
  const toInput = byKind(cur.widgets, 'Button')
    .find((w) => w.text.includes('名前入力'));
  r = sendGuiEvent(gen, { widgetId: toInput.id, event: 'click' });
  cur = currentWidgets(r.snapshot);
  assert.equal(cur.screen.name, 'input');
  const field = byKind(cur.widgets, 'TextField')[0];
  r = sendGuiEvent(gen, { widgetId: field.id, event: 'change', value: '花子' });
  cur = currentWidgets(r.snapshot);
  assert.match(byKind(cur.widgets, 'Label')[0].text, /花子/);
  gen.return();
});

test('runJavaSyncはGUI表示状態を返して終了する', () => {
  const result = runJavaSync(file(COUNTER));
  assert.equal(result.error, null);
  assert.ok(result.guiSnapshot);
  const { widgets } = currentWidgets(result.guiSnapshot);
  assert.equal(byKind(widgets, 'Label')[0].text, '回数: 0');
});
