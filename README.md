# java-study-lab

Java learning and sandbox web application

Javaの基礎学習、問題演習、コード読解、プログラミング課題、模擬試験、
自由にプログラムを作成できるサンドボックスを備えた学習環境「Java Study Lab」です。
スマートフォン・PC両対応で、ブラウザ内だけで動作します（有料サーバー・有料API不要）。

## 起動方法

ビルド不要の静的Webアプリです（Vanilla HTML/CSS/JavaScript、ES Modules）。

ローカルで試す場合（ES Modules のため `file://` ではなくHTTPサーバー経由で開いてください）:

```sh
# 例: Python の場合
python3 -m http.server 8000
# ブラウザで http://localhost:8000/ を開く
```

GitHub Pages で公開する場合: リポジトリの Settings → Pages で
「Deploy from a branch」→ ブランチ `main` / フォルダ `/ (root)` を選択してください。

アプリアイコン（`assets/icons/app-icon.PNG`）と `manifest.webmanifest` を配線済みのため、
公開後にスマートフォンのブラウザから「ホーム画面に追加」するとアイコン付きで起動できます。

## 実装状況

### 実装済み

- 共通UI（PC: 左サイドバー常時表示＋折りたたみ / スマホ: ドロワーメニュー）、全画面のナビゲーション
- 学習コース2つ × 各15項目の一覧（全30項目の教材が公開済み、未学習/学習中/完了の区別）
  - コース1「Java基礎・オブジェクト指向」は全15項目の教材が公開済み
    （項目1〜14に基礎学習教材・問題・チャレンジ課題、項目15は模擬試験の案内）
  - コース2「Java Webアプリ開発」は全15項目の教材・問題・チャレンジ課題が公開済み
    （開発環境・Gradle・MVC・GUI版TODO・HTTP/Javalin・Thymeleaf・フォーム/POST・
    Model/Repository・Entity・ファイル永続化・TODOアプリ完成。
    Javalin/Thymeleaf/Gradle設定/HTML等の例はこのアプリ内では実行できない旨を明記し、
    実行可能なJavaコード例はシミュレーターの実行結果と一致を確認済み）
  - 問題は全352問（知識定着256問＝問題のある29項目に各8〜10問、コード読解60問、コード作成36問）
  - 学習モード: 基礎学習 / 知識定着 / コード読解 / コード作成 / プログラミングチャレンジ /
    総合演習（テーマ横断課題3件＋各テーマのチャレンジ課題）/
    模擬試験（固定形式: コース1全範囲から固定20問・制限時間30分・正答率70%以上で合格 /
    自由設定形式: 範囲・難易度・問題数・制限時間・合格基準を設定可能）
  - 難易度4段階（入門/基礎/応用/発展、ユーザー選択）
  - 回答後の正誤・正答・解説・関連教材リンク・復習登録状態の表示
  - 進捗・正解数・挑戦回数・正答率・学習日時・学習時間・模擬試験結果の保存
  - 学習履歴（日付別、コース/テーマ絞り込み）、苦手分野・復習（間違い自動登録、正解で優先度低下）
- サンドボックス（学習コースと独立）
  - プロジェクト一覧・作成（空 / テンプレート6種）・編集・設定・ゴミ箱（30日保存・自動削除・復元）
  - 制限: アクティブ最大10個、1プロジェクト20ファイル、1ファイル1000行、1プロジェクト1MB
  - コードエディター: 構文ハイライト、行番号、自動インデント、括弧自動補完、簡易補完、
    複数ファイル切替、コピー、ファイル/プロジェクトのインポート・エクスポート、
    自動保存＋手動保存、保存状態表示
- コンソールシミュレーター（独自解析・実行、下記の対応範囲。クラス生成・コンストラクタ・
  カプセル化・継承・オーバーライド・ポリモーフィズム等のオブジェクト指向に対応）
- GUIシミュレーター（アプリ独自GUI API。下記参照。ボタン・ラベル・テキスト入力欄・
  チェックボックス・選択リスト・画像表示・複数画面とイベント処理、GUIプレビュー画面）
- バックアップ・復元（バージョン付きJSON、形式検証・上書き確認付き）
- 保存は LocalStorage（保存層 `src/storage/` に一元化し、将来 Supabase 等へ差し替え可能な構造）

### 未実装（準備中）

- 例外処理・コレクション・ファイル操作等の発展的Java構文（interface・enum・ラムダ等を含む）
  （コース2のファイル永続化も概念と文字列化・復元ロジックの練習までで、実際のファイル操作は未対応）
- 教材のアプリ内追加・編集、クラウド保存・同期（将来 Supabase 接続を想定）

## Javaシミュレーターの対応範囲

本物のJava仮想マシンではなく、アプリ独自の構文解析・実行シミュレーターです。
対応していない構文は「未対応」と表示します。

対応:

- クラス定義（インスタンス / `static` のフィールド・メソッド）、`new` によるインスタンス生成、
  オブジェクト配列、`null`
- コンストラクタ（引数なし / 付き、オーバーロード、デフォルトコンストラクタ、`this(...)` 委譲、
  フィールド初期化子・初期化ブロックの実行順序は Java に準拠）
- `this`、カプセル化（`private` フィールド / メソッド / コンストラクタへの他クラスからの
  アクセスは型・構造エラーになり、getter / setter 経由の修正例と関連教材リンクを表示）
- 継承（`extends`）、オーバーライド（動的ディスパッチ）、`super(...)` / `super.メソッド()` /
  `super.フィールド`、ポリモーフィズム（親型変数・引数・戻り値、オブジェクト配列の共変）、
  `instanceof`、`Object` 型変数、ダウンキャスト（失敗時は実行時エラー）、`@Override`
- `toString` / `equals` のオーバーライド（未定義時は Java 風の `クラス名@識別子` 表示・同一性比較）
- `System.out.println` / `print`
- `int` / `double` / `String` / `boolean` / `char` 変数、四則演算・比較・論理演算、文字列連結
- `if` / `else`、`for`（拡張for含む）/ `while` / `do-while` / `switch`、`break` / `continue`
- 配列（宣言・要素アクセス・`length`）
- `static` メソッドの定義・呼び出し・`return`（再帰含む）、複数ファイル間のクラス・メソッド利用
- `Scanner` の `nextInt` / `nextDouble` / `nextLine` / `next` による入力
  （入力待ち表示 → 入力して再開、入力履歴、実行停止）
- 実行ステップ上限・出力行数上限による無限ループ・無限再帰生成の自動停止
- エラー分類（構文 / 型・構造 / 実行時 / 未対応 / 実行制限）と、原因・修正例のヒント表示

簡略化している点:

- `protected` は同一パッケージ内としてアクセス可（パッケージの区別はしません）
- オーバーロード解決・型検査は学習範囲向けの簡易版（ボクシング、可変長引数の個別渡し等は未対応）
- `abstract` クラスは定義できますが、abstract メソッドは未対応です

未対応:

- インターフェース（`interface` / `implements`）、`enum`、`record`、内部クラス・匿名クラス
- 例外処理（`try`/`catch`）、コレクション（ジェネリクス）、ファイル操作、ラムダ式、`var`
- `@Override` 以外のアノテーション、テキストブロック、ラベル付き文
- Java標準GUI（Swing / JavaFX など。GUIは下記のアプリ独自APIのみ対応）
- 独自GUI APIの発展機能（レイアウト指定・色/フォント指定・タイマー・ドラッグ＆ドロップ配置など）

## GUIシミュレーター（独自GUI API）

GUIアプリはJavaコードで部品を作成する方式です（ドラッグ＆ドロップ式ではありません）。
**アプリ独自のAPIであり、実際のJava標準API（Swing / JavaFX 等）とは別仕様です。**
GUIプロジェクトを実行するとプレビューに表示され、操作できます。
コンソール出力（`System.out.println`）との併用も可能です。

### 部品と画面

| 型 | 生成 | 主なメソッド |
| --- | --- | --- |
| `Window` | `new Window("タイトル")` | `add(Screen)` / `showScreen("画面名")` / `show()` / `close()` / `setTitle(String)` / `getTitle()` / `getCurrentScreenName()` |
| `Screen` | `new Screen("home", "ホーム")` | `add(Component)` / `getName()` / `getTitle()` / `setTitle(String)` |
| `Label` | `new Label("文字")` | `getText()` / `setText(String)` |
| `Button` | `new Button("文字")` | `getText()` / `setText(String)` / `onClick(...)` |
| `TextField` | `new TextField()` | `getText()` / `setText(String)` / `setPlaceholder(String)` / `onChange(...)` |
| `CheckBox` | `new CheckBox("文字", true)` | `isChecked()` / `setChecked(boolean)` / `getText()` / `setText(String)` / `onChange(...)` |
| `SelectList` | `new SelectList(new String[]{"赤", "青"})` | `addItem(String)` / `clearItems()` / `getSelected()` / `getSelectedIndex()` / `setSelectedIndex(int)` / `onChange(...)` |
| `ImageView` | `new ImageView("画像URL")` | `getSource()` / `setSource(String)` / `setAlt(String)`（読み込めない場合は代替表示） |

部品共通: `setVisible(boolean)` / `isVisible()` / `setEnabled(boolean)` / `isEnabled()`。
部品の親型は `Component` で、部品を `Component` 型変数に入れることもできます。
画面を切り替えても各画面の入力内容・選択状態は保持され、画面間のデータ共有は
フィールド（`static` フィールドやインスタンスフィールド）で行います。
部品は上から順に縦に並びます（レイアウト指定は未対応）。

### イベント処理

ラムダ式は未対応のため、**メソッド名の文字列**で登録します。

- `button.onClick("increment");` — 同じクラスの `static` メソッド `increment` を呼ぶ
- `button.onClick(this, "increment");` — インスタンスメソッドを呼ぶ
- `field.onChange("changed");` — テキスト入力・チェック・選択の変更時

ハンドラは引数なし、または `String` 引数1つ（入力値・選択項目・チェック状態
`"true"`/`"false"`）の形で定義します。イベント処理内でも実行ステップ・出力行数の
上限が適用され、無限ループは自動で停止します。停止ボタンでいつでも終了できます。

### 使用例（カウンター）

```java
public class Main {
    static Label label;
    static int count = 0;

    public static void main(String[] args) {
        Window window = new Window("カウンター");
        Screen home = new Screen("home", "ホーム");
        label = new Label("回数: 0");
        Button button = new Button("＋1 する");
        button.onClick("increment");
        home.add(label);
        home.add(button);
        window.add(home);
        window.show();
    }

    public static void increment() {
        count++;
        label.setText("回数: " + count);
    }
}
```

GUIアプリテンプレートには、画面切り替えと名前入力を含む動く例が入っています。

## ファイル構成

```
index.html                  エントリーポイント（favicon / apple-touch-icon / manifest 参照）
manifest.webmanifest        PWAマニフェスト（ホーム画面追加用）
assets/icons/app-icon.PNG  アプリアイコン（1254×1254）
styles/main.css             スタイル（白・薄グレー基調、エディター/コンソールはダーク）
src/
  app.js                    シェル（サイドバー/ドロワー）とルーター
  components/
    console-runner.js       コンソールシミュレーターUI
  pages/
    learning-pages.js       コース・レッスン・各学習モード・模擬試験
    sandbox-pages.js        プロジェクト一覧/作成/編集/設定・ゴミ箱・GUIプレビュー
    misc-pages.js           ホーム・履歴・復習・設定・バックアップ・アプリ情報
  learning/
    data.js                 コース・教材・問題データ（追加で拡張可能）
    course1-material.js     コース1項目5〜15の教材・問題・総合演習課題
    course2-material.js     コース2全15項目の教材・問題・チャレンジ課題
    knowledge-extra.js      知識定着の追加問題（29項目×5問、既存問題の後ろに追加）
    fixed-exam.js           固定形式模擬試験の定義と採点ロジック
    progress.js             進捗・履歴・復習・模擬試験のロジック
  sandbox/
    projects.js             プロジェクト管理・テンプレート・制限・ゴミ箱
    editor.js               構文ハイライト・簡易補完候補
  simulator/
    java-sim.js             Java構文解析・実行シミュレーター（純粋モジュール）
  gui-simulator/
    gui-model.js            独自GUI APIのモデル（部品・画面・イベント、DOM非依存）
    gui-preview.js          GUIプレビュー描画・APIヘルプ表示
  storage/
    storage.js              LocalStorage一元管理・バックアップ/復元
    state.js                アプリ状態の読み書き
  utils/
    ui.js                   共通ユーティリティ
tests/
  simulator.test.mjs        シミュレーターの単体テスト
  gui.test.mjs              GUIシミュレーターの単体テスト
  logic.test.mjs            保存・制限・進捗ロジックの単体テスト
  learning.test.mjs         教材データ整合性・固定模擬試験の単体テスト
```

## テスト

```sh
node --test tests/*.mjs
```
