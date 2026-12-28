// コース2「Java Webアプリ開発」全15項目の教材・問題・課題データ。
// 既存のコース1と同じ形式。レッスンID（c2-l01〜c2-l15）は既存のまま、内容だけ追加する。
//
// material.runnable が false のコード例は、このアプリのシミュレーターでは実行できない
// （実際の開発環境用・HTMLテンプレート・設定ファイル等）。その場合は result を持たず、
// codeNote にその旨を明記する。実行結果を捏造しない。
// material.gui が true のコード例は、アプリ独自GUI APIでGUIプレビューから実行できる。

const q = ({ id, mode, diff, type, prompt, code, choices, answer, answers, exp }) => ({
  id,
  mode,
  difficulty: diff,
  type,
  prompt,
  ...(code ? { code } : {}),
  ...(choices ? { choices } : {}),
  answer,
  ...(answers ? { answers } : {}),
  explanation: exp,
});

const TF = ['正しい', '誤り'];
const NOT_RUNNABLE =
  '※ このコード例はこのアプリ内では実行できません（実際の開発環境で使う例です）。授業で使う環境やバージョンによって書き方が変わる場合があります。';

export const COURSE2_LESSONS = [
  {
    id: 'c2-l01',
    title: 'JDK・VSCode・開発環境の準備',
    material: {
      overview:
        'Javaで開発するには、Javaを実行・コンパイルするJDKと、コードを書くエディター（VSCodeなど）が必要です。まず「書く・コンパイルする・実行する」の流れを整えます。',
      explanation:
        'JDK（Java Development Kit）は、Javaのコンパイラ（javac）や実行環境を含む開発キットです。JREは実行専用の環境で、開発にはJDKが必要です。VSCodeはコードを書くためのエディターで、Java用の拡張機能を入れると補完やエラー表示が使えます。Javaのプログラムは、.javaファイルに書いたソースコードをコンパイルして.classファイル（バイトコード）にし、それをJava仮想マシン（JVM）が実行します。環境が正しく入っているかは、ターミナルで java -version や javac -version と入力してバージョンが表示されるかで確認できます（表示内容は環境によって異なります）。',
      analogy:
        'JDKは「調理器具一式」、VSCodeは「作業台と包丁」、JVMは「実際に料理を出す厨房」のようなものです。レシピ（ソースコード）を書くだけでは料理は出てこず、器具と厨房がそろって初めて実行できます。',
      diagram: `Main.java（ソースコード）
   │  javac でコンパイル
   ▼
Main.class（バイトコード）
   │  java コマンドで実行（JVM）
   ▼
画面に表示される`,
      code: `public class Main {
    public static void main(String[] args) {
        System.out.println("Java Study Lab");
        System.out.println("開発環境の準備ができました");
    }
}`,
      runnable: true,
      result: `Java Study Lab
開発環境の準備ができました`,
      points: [
        '開発にはJDKが必要（コンパイラと実行環境を含む）',
        'VSCodeはコードを書くエディター。Java用拡張機能で補完やエラー表示が使える',
        'ソースコード（.java）をコンパイルするとバイトコード（.class）になる',
        'バイトコードはJVM（Java仮想マシン）が実行する',
        'java -version / javac -version で環境を確認できる',
      ],
    },
    questions: [
      q({ id: 'c2-l01-q1', mode: 'knowledge', diff: '入門', type: 'choice',
        prompt: 'JDKの説明として正しいものはどれですか。',
        choices: ['Javaのコンパイラや実行環境を含む開発キット', 'コードを書くためのエディター', 'Webブラウザの一種', 'データベースの管理ツール'],
        answer: 'Javaのコンパイラや実行環境を含む開発キット',
        exp: 'JDK（Java Development Kit）にはコンパイラ（javac）や実行環境が含まれます。エディターはVSCodeなどの別の道具です。' }),
      q({ id: 'c2-l01-q2', mode: 'knowledge', diff: '入門', type: 'truefalse',
        prompt: 'Javaのソースコードは、コンパイルしてバイトコードにしてからJVMが実行する。',
        choices: TF, answer: '正しい',
        exp: '.javaファイルをコンパイルすると.classファイル（バイトコード）ができ、それをJVMが実行します。' }),
      q({ id: 'c2-l01-q3', mode: 'knowledge', diff: '基礎', type: 'choice',
        prompt: 'VSCodeの役割として最も適切なものはどれですか。',
        choices: ['コードを書くためのエディター', 'Javaを実行する仮想マシン', 'コンパイラそのもの', 'Webサーバー'],
        answer: 'コードを書くためのエディター',
        exp: 'VSCodeはエディターです。拡張機能でJavaの補完やエラー表示が使えますが、実行するのはJVMです。' }),
      q({ id: 'c2-l01-q4', mode: 'reading', diff: '基礎', type: 'choice',
        prompt: '次のコードを実行すると、何が表示されますか。',
        code: `public class Main {
    public static void main(String[] args) {
        System.out.println("Hello");
        System.out.println("Java");
    }
}`,
        choices: ['Hello\nJava', 'Hello Java', 'Java\nHello', '何も表示されない'],
        answer: 'Hello\nJava',
        exp: 'printlnは表示したあと改行するので、2行に分かれて表示されます。' }),
      q({ id: 'c2-l01-q5', mode: 'reading', diff: '応用', type: 'choice',
        prompt: 'ターミナルで javac -version と入力したら「コマンドが見つからない」という意味のエラーが出ました。考えられる原因として最も適切なものはどれですか。',
        choices: ['JDKが入っていないか、PATHが通っていない', 'VSCodeのテーマが合っていない', 'Javaファイルの文字数が多すぎる', 'ブラウザが起動していない'],
        answer: 'JDKが入っていないか、PATHが通っていない',
        exp: 'javacはJDKに含まれるコンパイラです。見つからない場合は、JDKのインストールやPATH設定を確認します。' }),
      q({ id: 'c2-l01-q6', mode: 'create', diff: '基礎', type: 'fill',
        prompt: 'プログラムの入口になるメソッドの定義を完成させてください。空欄に入るメソッド名を答えてください。',
        code: `public class Main {
    public static void ____(String[] args) {
        System.out.println("start");
    }
}`,
        answer: 'main',
        exp: 'Javaプログラムは main メソッドから実行が始まります。public static void main(String[] args) が決まった形です。' }),
      q({ id: 'c2-l01-q7', mode: 'knowledge', diff: '発展', type: 'choice',
        prompt: 'バイトコード（.classファイル）を実行するものはどれですか。',
        choices: ['JVM（Java仮想マシン）', 'VSCode', 'ブラウザのJavaScriptエンジン', 'Gradle'],
        answer: 'JVM（Java仮想マシン）',
        exp: 'コンパイルでできたバイトコードはJVMが読み取って実行します。Gradleはビルドを自動化する道具です。' }),
    ],
    challenge: {
      title: '環境チェック表示を作ろう',
      description:
        '開発環境の準備ができたことを表示するプログラムを作ってください。「JDK: OK」「VSCode: OK」「準備完了」の3行を表示してください。出力にはこの3つが含まれるようにしてください。',
      starter: `public class Main {
    public static void main(String[] args) {
        // 「JDK: OK」「VSCode: OK」「準備完了」を1行ずつ表示してください
        System.out.println("まだできていません");
    }
}`,
      expectedIncludes: ['JDK: OK', 'VSCode: OK', '準備完了'],
    },
  },
  {
    id: 'c2-l02',
    title: 'コマンドプロンプト・Gradle',
    material: {
      overview:
        'コマンドプロンプト（ターミナル）は文字でコンピュータに指示を出す画面です。Gradleは、コンパイルやライブラリの取得、実行といったビルド作業を自動化する道具です。',
      explanation:
        'コマンドプロンプトやターミナルでは、フォルダの移動（cd）や中身の一覧表示（Windowsでは dir、macOS/Linuxでは ls）などのコマンドで操作します。今いるフォルダを「カレントディレクトリ」と言い、コマンドは基本的にその場所を基準に動きます。GradleはJavaプロジェクトのビルドツールで、必要なライブラリ（外部の部品）を自動で取得したり、コンパイルや実行、テストを「タスク」としてまとめて実行したりできます。設定は build.gradle などのファイルに書きます。プロジェクトに含まれる gradlew（Gradle Wrapper）を使うと、決められたバージョンのGradleで実行できます。具体的なコマンドや設定の書き方は、プロジェクトの構成やバージョンによって変わるため、授業で使うプロジェクトの手順に従ってください。',
      analogy:
        'コマンドプロンプトは「文字で注文する窓口」、Gradleは「材料の調達から調理までを手順書どおりに進める自動調理ライン」のようなものです。毎回手作業でやる代わりに、決まった手順を自動でこなしてくれます。',
      diagram: `コマンドプロンプト / ターミナル
  cd フォルダ名   … フォルダを移動
  dir / ls        … 中身を表示

Gradle（ビルドツール）
  ライブラリ取得 → コンパイル → 実行 / テスト
  設定ファイル: build.gradle など`,
      codeTitle: 'Gradle設定ファイルのイメージ（概念）',
      code: `// build.gradle のイメージ（書き方はバージョンや構成で変わります）
// - Javaプラグインを使う
// - 必要なライブラリを dependencies に書く
// - 実行するメインクラスを指定する

plugins {
    id 'java'
}

dependencies {
    // ここに必要なライブラリを書く
}`,
      runnable: false,
      codeNote: NOT_RUNNABLE,
      points: [
        'コマンドプロンプト/ターミナルは文字で指示を出す画面',
        'cdでフォルダ移動、dir/lsで中身表示。今いる場所がカレントディレクトリ',
        'Gradleはビルド（コンパイル・ライブラリ取得・実行・テスト）を自動化する道具',
        '設定は build.gradle などに書く。gradlew はプロジェクト指定バージョンで実行する仕組み',
        '具体的なコマンドや設定はプロジェクト構成・バージョンで変わる',
      ],
    },
    questions: [
      q({ id: 'c2-l02-q1', mode: 'knowledge', diff: '入門', type: 'choice',
        prompt: 'Gradleの役割として正しいものはどれですか。',
        choices: ['コンパイルやライブラリ取得などのビルド作業を自動化する', 'コードを書くエディター', 'Webページのデザインをする', 'データベースにデータを保存する'],
        answer: 'コンパイルやライブラリ取得などのビルド作業を自動化する',
        exp: 'Gradleはビルドツールです。ライブラリの取得、コンパイル、実行、テストなどをタスクとして自動化します。' }),
      q({ id: 'c2-l02-q2', mode: 'knowledge', diff: '入門', type: 'truefalse',
        prompt: 'カレントディレクトリとは、今コマンドを実行している基準になるフォルダのことである。',
        choices: TF, answer: '正しい',
        exp: 'コマンドは基本的にカレントディレクトリを基準に動きます。cdで移動できます。' }),
      q({ id: 'c2-l02-q3', mode: 'knowledge', diff: '基礎', type: 'choice',
        prompt: 'フォルダを移動するコマンドはどれですか。',
        choices: ['cd', 'dir', 'ls', 'java'],
        answer: 'cd',
        exp: 'cd（change directory）でフォルダを移動します。dir/lsは中身の一覧表示です。' }),
      q({ id: 'c2-l02-q4', mode: 'reading', diff: '基礎', type: 'choice',
        prompt: '次のコードを実行すると、何が表示されますか。',
        code: `public class Main {
    public static void main(String[] args) {
        String[] tasks = {"compile", "test", "run"};
        for (int i = 0; i < tasks.length; i++) {
            System.out.println(tasks[i]);
        }
    }
}`,
        choices: ['compile\ntest\nrun', 'run\ntest\ncompile', '3', 'tasks'],
        answer: 'compile\ntest\nrun',
        exp: '配列の要素が先頭から順に1行ずつ表示されます。Gradleのタスクも決まった順序で実行されます。' }),
      q({ id: 'c2-l02-q5', mode: 'reading', diff: '応用', type: 'choice',
        prompt: 'プロジェクトのフォルダの外でビルドコマンドを実行したら「設定ファイルが見つからない」というエラーが出ました。まず確認すべきことはどれですか。',
        choices: ['カレントディレクトリがプロジェクトのフォルダかどうか', 'モニターの明るさ', 'Javaファイルの行数', 'ブラウザのタブ数'],
        answer: 'カレントディレクトリがプロジェクトのフォルダかどうか',
        exp: 'Gradleはカレントディレクトリにある設定ファイルを探します。cdでプロジェクトのフォルダへ移動してから実行します。' }),
      q({ id: 'c2-l02-q6', mode: 'create', diff: '基礎', type: 'fill',
        prompt: 'タスク名の配列をすべて表示するコードを完成させてください。空欄に入るプロパティ名を答えてください。',
        code: `String[] tasks = {"build", "run"};
for (int i = 0; i < tasks.____; i++) {
    System.out.println(tasks[i]);
}`,
        answer: 'length',
        exp: '配列の要素数は length で取得します。文字列の length() と違い、かっこは付けません。' }),
      q({ id: 'c2-l02-q7', mode: 'knowledge', diff: '発展', type: 'choice',
        prompt: 'gradlew（Gradle Wrapper）を使う利点として正しいものはどれですか。',
        choices: ['プロジェクトで決められたバージョンのGradleで実行できる', 'Javaが不要になる', 'インターネット接続が一切不要になる', 'コードが自動で完成する'],
        answer: 'プロジェクトで決められたバージョンのGradleで実行できる',
        exp: 'Wrapperを使うと、各自の環境にGradleを入れていなくても、プロジェクト指定のバージョンでビルドできます。' }),
    ],
    challenge: {
      title: 'ビルドの流れを表示しよう',
      description:
        'ビルドの手順を配列に入れて順番に表示するプログラムを作ってください。「ライブラリ取得」「コンパイル」「実行」の3つを1行ずつ表示してください。出力にはこの3つが含まれるようにしてください。',
      starter: `public class Main {
    public static void main(String[] args) {
        String[] steps = {"ライブラリ取得", "コンパイル", "実行"};
        // for文で steps を1行ずつ表示してください
        System.out.println("まだできていません");
    }
}`,
      expectedIncludes: ['ライブラリ取得', 'コンパイル', '実行'],
    },
  },
  {
    id: 'c2-l03',
    title: 'クラスとメソッド',
    material: {
      overview:
        'Webアプリでも土台はクラスとメソッドです。TODOアプリなら「TODO」というデータと、それを扱う処理をクラスに分けて書きます。',
      explanation:
        'クラスはデータ（フィールド）と処理（メソッド）をまとめた設計図で、newでインスタンスを作ります。メソッドは処理に名前を付けたもので、引数で値を受け取り、returnで結果を返せます。Webアプリでは、1つのクラスに全部書くのではなく、役割ごとにクラスを分けます。例えばTODOのデータを表すクラス、保存を担当するクラス、画面の表示を担当するクラス、というように分けると、修正や追加がしやすくなります。このコースではTODOアプリを題材に、クラスを分けながら少しずつWebアプリにしていきます。',
      analogy:
        'クラス分けは、店の役割分担のようなものです。注文を受ける人、調理する人、会計する人が分かれていると、忙しくなっても混乱しにくく、担当ごとに改善できます。',
      diagram: `Todo クラス
  フィールド: title（やること）, done（完了したか）
  メソッド:   show()（表示する）, finish()（完了にする）

役割ごとにクラスを分ける → 修正・追加がしやすい`,
      code: `class Todo {
    String title;
    boolean done;

    Todo(String title) {
        this.title = title;
        this.done = false;
    }

    void finish() {
        done = true;
    }

    void show() {
        String mark = done ? "[x]" : "[ ]";
        System.out.println(mark + " " + title);
    }
}

public class Main {
    public static void main(String[] args) {
        Todo a = new Todo("買い物");
        Todo b = new Todo("宿題");
        a.finish();
        a.show();
        b.show();
    }
}`,
      runnable: true,
      result: `[x] 買い物
[ ] 宿題`,
      points: [
        'クラスはフィールド（データ）とメソッド（処理）をまとめた設計図',
        'newでインスタンスを作り、コンストラクタで初期値を入れる',
        'メソッドは引数で受け取り、returnで返せる',
        'Webアプリでは役割ごとにクラスを分ける',
        'このコースではTODOアプリを題材にクラスを分けていく',
      ],
    },
    questions: [
      q({ id: 'c2-l03-q1', mode: 'knowledge', diff: '入門', type: 'choice',
        prompt: 'クラスの中に書く「データ」を何と呼びますか。',
        choices: ['フィールド', '引数', '戻り値', 'パッケージ'],
        answer: 'フィールド',
        exp: 'クラスに宣言するデータ用の変数をフィールドと呼びます。処理はメソッドに書きます。' }),
      q({ id: 'c2-l03-q2', mode: 'knowledge', diff: '入門', type: 'truefalse',
        prompt: '役割ごとにクラスを分けると、修正や追加がしやすくなる。',
        choices: TF, answer: '正しい',
        exp: '1つのクラスに全部書くより、役割ごとに分けた方が、変更の影響範囲が分かりやすくなります。' }),
      q({ id: 'c2-l03-q3', mode: 'knowledge', diff: '基礎', type: 'choice',
        prompt: 'Todo クラスのインスタンスを作る書き方はどれですか。',
        choices: ['new Todo("買い物")', 'Todo.new("買い物")', 'make Todo("買い物")', 'Todo("買い物") new'],
        answer: 'new Todo("買い物")',
        exp: 'インスタンスは new クラス名(引数) で作ります。引数はコンストラクタに渡ります。' }),
      q({ id: 'c2-l03-q4', mode: 'reading', diff: '基礎', type: 'choice',
        prompt: '次のコードを実行すると、何が表示されますか。',
        code: `class Todo {
    String title;
    boolean done = false;

    Todo(String title) {
        this.title = title;
    }
}

public class Main {
    public static void main(String[] args) {
        Todo t = new Todo("掃除");
        System.out.println(t.title + ":" + t.done);
    }
}`,
        choices: ['掃除:false', '掃除:true', 'title:false', 'null:false'],
        answer: '掃除:false',
        exp: 'コンストラクタで title に「掃除」が入り、done は初期値の false のままです。' }),
      q({ id: 'c2-l03-q5', mode: 'reading', diff: '応用', type: 'choice',
        prompt: '次のコードを実行すると、何が表示されますか。',
        code: `class Counter {
    int count = 0;

    void add(int n) {
        count += n;
    }
}

public class Main {
    public static void main(String[] args) {
        Counter a = new Counter();
        Counter b = new Counter();
        a.add(3);
        b.add(10);
        a.add(1);
        System.out.println(a.count + "," + b.count);
    }
}`,
        choices: ['4,10', '14,14', '3,10', '4,11'],
        answer: '4,10',
        exp: 'aは3+1で4、bは10です。フィールドはインスタンスごとに別々に保持されます。' }),
      q({ id: 'c2-l03-q6', mode: 'create', diff: '基礎', type: 'fill',
        prompt: 'コンストラクタで引数をフィールドに代入するコードを完成させてください。空欄に入るキーワードを答えてください。',
        code: `Todo(String title) {
    ____.title = title;
}`,
        answer: 'this',
        exp: 'this.title がフィールド、右辺の title が引数です。同名のときは this で区別します。' }),
      q({ id: 'c2-l03-q7', mode: 'create', diff: '発展', type: 'fill',
        prompt: '完了状態に応じて印を変えるコードを完成させてください。空欄に入る演算子（記号）を答えてください。',
        code: `String mark = done ____ "[x]" : "[ ]";`,
        answer: '?',
        exp: '条件 ? 真のときの値 : 偽のときの値、という三項演算子です。done が true なら "[x]" になります。' }),
    ],
    challenge: {
      title: 'TODOクラスを作ろう',
      description:
        'title（String）と done（boolean）のフィールドを持つ Todo クラスを作ってください。コンストラクタで title を受け取り、show メソッドで「[ ] タイトル」または完了時は「[x] タイトル」と表示してください。main では「買い物」と「宿題」の2件を作り、1件目を完了にしてから両方表示してください。出力には「[x] 買い物」と「[ ] 宿題」が含まれるようにしてください。',
      starter: `class Todo {
    String title;
    boolean done;

    Todo(String title) {
        this.title = title;
        this.done = false;
    }

    // show メソッドを作ってください
}

public class Main {
    public static void main(String[] args) {
        Todo a = new Todo("買い物");
        Todo b = new Todo("宿題");
        // a を完了にして、a と b を表示してください
        System.out.println("まだできていません");
    }
}`,
      expectedIncludes: ['[x] 買い物', '[ ] 宿題'],
    },
  },
  {
    id: 'c2-l04',
    title: 'MVCとController',
    material: {
      overview:
        'MVCはWebアプリの役割分担の考え方です。Model（データと処理）、View（表示）、Controller（受け付けと振り分け）に分けて作ります。',
      explanation:
        'MVCは、アプリを Model・View・Controller の3つの役割に分ける設計の考え方です。Modelはデータとその処理（TODOの保存や取得など）、Viewは画面の表示（HTMLなど）、Controllerはブラウザからのリクエストを受け取り、Modelに処理を頼んで、結果をViewに渡す役割です。Controllerに全部の処理を書かず、データのことはModel、見た目のことはViewに任せることで、変更しやすくなります。下のコードは、リクエストのパスを受け取って表示する画面名を返すControllerの働きを、コンソールで再現したものです。実際のWebフレームワークでは書き方が異なります。',
      analogy:
        'レストランで例えると、Controllerは注文を受ける店員、Modelは厨房と食材管理、Viewは盛り付けと提供です。店員が全部やるより、役割が分かれている方が回しやすくなります。',
      diagram: `ブラウザ ──リクエスト──▶ Controller
                            │ 処理を依頼
                            ▼
                          Model（データ・処理）
                            │ 結果
                            ▼
ブラウザ ◀──レスポンス── View（表示）`,
      code: `class TodoController {
    String handle(String path) {
        if (path.equals("/todos")) {
            return "一覧画面を表示";
        } else if (path.equals("/todos/new")) {
            return "新規作成画面を表示";
        } else {
            return "404: ページが見つかりません";
        }
    }
}

public class Main {
    public static void main(String[] args) {
        TodoController controller = new TodoController();
        System.out.println(controller.handle("/todos"));
        System.out.println(controller.handle("/todos/new"));
        System.out.println(controller.handle("/unknown"));
    }
}`,
      runnable: true,
      result: `一覧画面を表示
新規作成画面を表示
404: ページが見つかりません`,
      points: [
        'MVCは Model（データ・処理）/ View（表示）/ Controller（受け付け・振り分け）の役割分担',
        'Controllerはリクエストを受け取り、Modelに依頼し、結果をViewへ渡す',
        'Controllerに全部書かず、役割ごとに分ける',
        'パス（URLの部分）によって処理を振り分ける',
        '実際のフレームワークでは書き方が異なるが、役割の考え方は同じ',
      ],
    },
    questions: [
      q({ id: 'c2-l04-q1', mode: 'knowledge', diff: '入門', type: 'choice',
        prompt: 'MVCの「C（Controller）」の役割はどれですか。',
        choices: ['リクエストを受け取り、処理を振り分ける', '画面のデザインだけをする', 'データをファイルに保存するだけ', 'ブラウザを表示する'],
        answer: 'リクエストを受け取り、処理を振り分ける',
        exp: 'Controllerは受け付け役です。Modelに処理を依頼し、結果をViewに渡します。' }),
      q({ id: 'c2-l04-q2', mode: 'knowledge', diff: '入門', type: 'truefalse',
        prompt: 'MVCでは、画面の表示はView、データとその処理はModelが担当する。',
        choices: TF, answer: '正しい',
        exp: 'Viewは表示、Modelはデータと処理、Controllerは受け付けと振り分けです。' }),
      q({ id: 'c2-l04-q3', mode: 'knowledge', diff: '基礎', type: 'choice',
        prompt: 'TODOの保存や取得の処理を置く場所として最も適切なのはどれですか。',
        choices: ['Model', 'View', 'ブラウザ', 'CSSファイル'],
        answer: 'Model',
        exp: 'データとその処理はModelの担当です。Controllerは依頼するだけにします。' }),
      q({ id: 'c2-l04-q4', mode: 'reading', diff: '基礎', type: 'choice',
        prompt: '教材のコードで handle("/todos/new") が返すものはどれですか。',
        choices: ['新規作成画面を表示', '一覧画面を表示', '404: ページが見つかりません', '何も返さない'],
        answer: '新規作成画面を表示',
        exp: 'パスが "/todos/new" の分岐に入るので、「新規作成画面を表示」が返ります。' }),
      q({ id: 'c2-l04-q5', mode: 'reading', diff: '応用', type: 'choice',
        prompt: '次のコードを実行すると、何が表示されますか。',
        code: `class Router {
    String handle(String path) {
        if (path.equals("/")) {
            return "top";
        }
        return "other";
    }
}

public class Main {
    public static void main(String[] args) {
        Router r = new Router();
        System.out.println(r.handle("/") + "," + r.handle("/todos"));
    }
}`,
        choices: ['top,other', 'other,top', 'top,top', 'other,other'],
        answer: 'top,other',
        exp: '"/" のときは "top"、それ以外は "other" が返ります。' }),
      q({ id: 'c2-l04-q6', mode: 'create', diff: '基礎', type: 'fill',
        prompt: 'パスの文字列を比較するコードを完成させてください。空欄に入るメソッド名を答えてください。',
        code: `if (path.____("/todos")) {
    return "一覧画面を表示";
}`,
        answer: 'equals',
        exp: '文字列の内容の比較には equals を使います。== は参照の比較になるため、文字列の比較には使いません。' }),
      q({ id: 'c2-l04-q7', mode: 'knowledge', diff: '発展', type: 'choice',
        prompt: 'Controllerにデータ保存の処理まで全部書いてしまう問題点として最も適切なものはどれですか。',
        choices: ['役割が混ざり、変更や再利用がしにくくなる', 'プログラムが必ず高速になる', 'ブラウザが表示できなくなる', 'Javaが実行できなくなる'],
        answer: '役割が混ざり、変更や再利用がしにくくなる',
        exp: '役割を分けることで、保存方法の変更などがModel側だけで済むようになります。' }),
    ],
    challenge: {
      title: '振り分けControllerを作ろう',
      description:
        'パスを受け取って画面名を返す handle メソッドを持つ Controller クラスを作ってください。"/" なら「トップ画面」、"/todos" なら「一覧画面」、それ以外は「404」と返してください。main で3つのパスを試して表示してください。出力には「トップ画面」「一覧画面」「404」が含まれるようにしてください。',
      starter: `class Controller {
    String handle(String path) {
        // パスによって返す文字列を変えてください
        return "未実装";
    }
}

public class Main {
    public static void main(String[] args) {
        Controller c = new Controller();
        System.out.println(c.handle("/"));
        System.out.println(c.handle("/todos"));
        System.out.println(c.handle("/xxx"));
    }
}`,
      expectedIncludes: ['トップ画面', '一覧画面', '404'],
    },
  },
  {
    id: 'c2-l05',
    title: 'GUI版TODOアプリ',
    material: {
      overview:
        'Web化の前に、画面のあるGUI版TODOアプリを作ります。入力欄・ボタン・一覧表示という部品と、クリック時のイベント処理の流れを理解します。',
      explanation:
        'GUIアプリは、ラベル・テキスト入力欄・ボタンなどの部品を画面に置き、ボタンクリックなどのイベントで処理を実行します。TODOアプリなら、入力欄にやることを書いて「追加」ボタンを押すと、一覧に表示が増える、という流れです。下のコードはこのアプリ独自のGUI API（Java標準のGUIライブラリとは別仕様）で書いた例で、サンドボックスのGUIプレビューで実行できます。実際の開発環境で使うGUIライブラリとは書き方が異なりますが、「部品を置く」「イベントで処理する」という考え方は共通です。Web版でも、入力→送信→一覧表示という流れは同じになります。',
      analogy:
        'GUIは自動販売機の操作パネルのようなものです。ボタン（部品）を押すと決まった動作（イベント処理）が起きます。Web版は、そのパネルがブラウザの画面に置き換わったものと考えられます。',
      diagram: `入力欄 [買い物        ] [追加ボタン]
            │ クリック（イベント）
            ▼
一覧表示: [ ] 買い物`,
      codeTitle: 'GUI版TODOの例（アプリ独自GUI API）',
      code: `public class Main {
    static TextField field;
    static Label list;
    static String todos = "";

    public static void main(String[] args) {
        Window window = new Window("TODOアプリ");
        Screen home = new Screen("home", "TODO");
        field = new TextField();
        Button addButton = new Button("追加");
        addButton.onClick("addTodo");
        list = new Label("（まだありません）");
        home.add(field);
        home.add(addButton);
        home.add(list);
        window.add(home);
        window.show();
    }

    public static void addTodo() {
        String title = field.getText();
        if (title.length() == 0) {
            return;
        }
        todos = todos + "[ ] " + title + " / ";
        list.setText(todos);
        field.setText("");
    }
}`,
      runnable: false,
      gui: true,
      codeNote:
        '※ このコードはアプリ独自のGUI APIで書かれています（Java標準のGUIライブラリとは別仕様です）。サンドボックスのGUIプロジェクトに貼るとGUIプレビューで実行できます。コンソールの実行結果はありません。',
      points: [
        'GUIは部品（ラベル・入力欄・ボタンなど）とイベント処理で作る',
        'ボタンクリックなどのイベントでメソッドが実行される',
        '入力欄の値は getText のような方法で取得する（APIは環境で異なる）',
        'このアプリのGUI APIは独自仕様で、Java標準とは別',
        '入力→追加→一覧表示の流れはWeb版でも同じ',
      ],
    },
    questions: [
      q({ id: 'c2-l05-q1', mode: 'knowledge', diff: '入門', type: 'choice',
        prompt: 'GUIアプリで、ボタンを押したときに処理を実行する仕組みを何と呼びますか。',
        choices: ['イベント処理', 'コンパイル', '継承', '永続化'],
        answer: 'イベント処理',
        exp: 'クリックなどの出来事（イベント）をきっかけに処理を実行するのがイベント処理です。' }),
      q({ id: 'c2-l05-q2', mode: 'knowledge', diff: '入門', type: 'truefalse',
        prompt: 'このアプリのGUI APIは、Java標準のGUIライブラリと同じ仕様である。',
        choices: TF, answer: '誤り',
        exp: 'このアプリのGUI APIは学習用の独自仕様です。実際の開発環境のGUIライブラリとは書き方が異なります。' }),
      q({ id: 'c2-l05-q3', mode: 'knowledge', diff: '基礎', type: 'choice',
        prompt: 'TODOアプリの「追加」ボタンが押されたときに行う処理として適切なものはどれですか。',
        choices: ['入力欄の値を取得して一覧に追加し、表示を更新する', 'プログラムを終了する', 'JDKを再インストールする', 'ブラウザを閉じる'],
        answer: '入力欄の値を取得して一覧に追加し、表示を更新する',
        exp: '入力値の取得→データへの追加→表示の更新、という流れが基本です。' }),
      q({ id: 'c2-l05-q4', mode: 'reading', diff: '基礎', type: 'choice',
        prompt: '教材のコードで、入力欄が空のまま「追加」ボタンを押すとどうなりますか。',
        choices: ['何も追加されずに処理が終わる', '空のTODOが追加される', 'エラーでアプリが止まる', '一覧が消える'],
        answer: '何も追加されずに処理が終わる',
        exp: 'title.length() == 0 のとき return で処理を終えるので、空のTODOは追加されません。' }),
      q({ id: 'c2-l05-q5', mode: 'reading', diff: '応用', type: 'choice',
        prompt: '次のコードを実行すると、何が表示されますか。',
        code: `public class Main {
    public static void main(String[] args) {
        String[] todos = {"買い物", "宿題", "掃除"};
        for (int i = 0; i < todos.length; i++) {
            System.out.println((i + 1) + ". " + todos[i]);
        }
    }
}`,
        choices: ['1. 買い物\n2. 宿題\n3. 掃除', '0. 買い物\n1. 宿題\n2. 掃除', '3', '買い物宿題掃除'],
        answer: '1. 買い物\n2. 宿題\n3. 掃除',
        exp: 'iは0から始まるので、番号表示には i + 1 を使います。' }),
      q({ id: 'c2-l05-q6', mode: 'create', diff: '基礎', type: 'fill',
        prompt: '文字列が空かどうかを調べるコードを完成させてください。空欄に入るメソッド名を答えてください。',
        code: `if (title.____() == 0) {
    return;
}`,
        answer: 'length',
        exp: '文字列の長さは length() で取得します。0なら空文字列です。' }),
      q({ id: 'c2-l05-q7', mode: 'knowledge', diff: '発展', type: 'choice',
        prompt: 'GUI版とWeb版のTODOアプリで共通する流れとして正しいものはどれですか。',
        choices: ['入力を受け取り、データを追加して、一覧表示を更新する', 'どちらもブラウザが必須である', 'どちらもファイル保存が必須である', 'どちらもイベント処理が不要である'],
        answer: '入力を受け取り、データを追加して、一覧表示を更新する',
        exp: '画面の技術は違っても、入力→追加→表示更新というアプリの流れは共通です。' }),
    ],
    challenge: {
      title: 'TODO一覧の表示ロジックを作ろう',
      description:
        'TODOのタイトルが入った配列 titles を、番号付きで表示するプログラムを作ってください。「1. 買い物」「2. 宿題」「3. 掃除」のように表示してください。出力にはこの3行が含まれるようにしてください。',
      starter: `public class Main {
    public static void main(String[] args) {
        String[] titles = {"買い物", "宿題", "掃除"};
        // 番号付きで1行ずつ表示してください
        System.out.println("まだできていません");
    }
}`,
      expectedIncludes: ['1. 買い物', '2. 宿題', '3. 掃除'],
    },
  },

  {
    id: 'c2-l06',
    title: 'HTTP通信・Javalin',
    material: {
      overview:
        'Webアプリは、ブラウザとサーバーがHTTPという約束事でやり取りします。JavalinはJavaでWebサーバーを作るための軽量なフレームワークです。',
      explanation:
        'ブラウザがサーバーに送るのが「リクエスト」、サーバーが返すのが「レスポンス」です。リクエストには、取得を表すGETや送信を表すPOSTなどのメソッドと、対象を表すパス（/todos など）が含まれます。レスポンスには、成功を表す200や、見つからないことを表す404などのステータスコードと、HTMLなどの本文が含まれます。JavalinはJava用の軽量Webフレームワークで、「このパスにGETで来たら、この処理をする」というルーティングを簡潔に書けます。下のコードはJavalinの書き方のイメージです。実際の書き方はバージョンやプロジェクト構成によって変わる場合があるため、授業の環境に合わせてください。このアプリのシミュレーターでは実行できません。',
      analogy:
        'HTTPは手紙のやり取りの約束事のようなものです。宛先（パス）と用件の種類（GET/POST）を書いて送り、相手は結果（ステータスコード）と返事の本文を返します。Javalinは、その受け付け窓口を簡単に作れる道具です。',
      diagram: `ブラウザ ── GET /todos ──▶ サーバー（Javalin）
ブラウザ ◀─ 200 + HTML ── サーバー
ブラウザ ── POST /todos ─▶ サーバー（データ送信）
ブラウザ ◀─ 404 ───────── サーバー（見つからない）`,
      codeTitle: 'Javalinの書き方のイメージ（実際の開発環境用）',
      code: `// Javalin のイメージ（バージョンや構成で書き方が変わる場合があります）
import io.javalin.Javalin;

public class Main {
    public static void main(String[] args) {
        Javalin app = Javalin.create().start();
        app.get("/", ctx -> ctx.result("Hello"));
        app.get("/todos", ctx -> ctx.result("TODO一覧"));
    }
}`,
      runnable: false,
      codeNote: NOT_RUNNABLE,
      points: [
        'ブラウザ→サーバーがリクエスト、サーバー→ブラウザがレスポンス',
        'GETは取得、POSTは送信を表すHTTPメソッド',
        'パス（/todos など）で対象を指定する',
        'ステータスコードは結果を表す（200=成功、404=見つからない など）',
        'JavalinはJava用の軽量Webフレームワークで、ルーティングを簡潔に書ける',
      ],
    },
    questions: [
      q({ id: 'c2-l06-q1', mode: 'knowledge', diff: '入門', type: 'choice',
        prompt: 'ブラウザからサーバーへ送られるものを何と呼びますか。',
        choices: ['リクエスト', 'レスポンス', 'コンパイル', 'ルーティング'],
        answer: 'リクエスト',
        exp: 'ブラウザ→サーバーがリクエスト、サーバー→ブラウザがレスポンスです。' }),
      q({ id: 'c2-l06-q2', mode: 'knowledge', diff: '入門', type: 'truefalse',
        prompt: 'GETは主にデータの取得、POSTは主にデータの送信に使われる。',
        choices: TF, answer: '正しい',
        exp: 'GETは取得、POSTはフォーム送信などのデータ送信に使われます。' }),
      q({ id: 'c2-l06-q3', mode: 'knowledge', diff: '基礎', type: 'choice',
        prompt: 'ステータスコード404が表す意味はどれですか。',
        choices: ['対象が見つからない', '成功', 'サーバーの内部エラー', 'リダイレクト'],
        answer: '対象が見つからない',
        exp: '404は「見つからない（Not Found）」を表します。成功は200です。' }),
      q({ id: 'c2-l06-q4', mode: 'reading', diff: '基礎', type: 'choice',
        prompt: '次のコードを実行すると、何が表示されますか。',
        code: `public class Main {
    static String statusText(int code) {
        if (code == 200) {
            return "成功";
        } else if (code == 404) {
            return "見つからない";
        }
        return "その他";
    }

    public static void main(String[] args) {
        System.out.println(statusText(200) + "," + statusText(404));
    }
}`,
        choices: ['成功,見つからない', '見つからない,成功', '成功,成功', 'その他,その他'],
        answer: '成功,見つからない',
        exp: '200のとき「成功」、404のとき「見つからない」が返ります。' }),
      q({ id: 'c2-l06-q5', mode: 'reading', diff: '応用', type: 'choice',
        prompt: '教材のJavalinの例で、ブラウザで /todos にアクセスしたときに返る内容はどれですか。',
        choices: ['TODO一覧', 'Hello', '404', '何も返らない'],
        answer: 'TODO一覧',
        exp: 'app.get("/todos", ...) で、/todos へのGETに対して「TODO一覧」を返す処理が登録されています。' }),
      q({ id: 'c2-l06-q6', mode: 'create', diff: '基礎', type: 'fill',
        prompt: 'パスとメソッドの組を表示するコードを完成させてください。空欄に入る文字列連結の演算子を答えてください。',
        code: `String method = "GET";
String path = "/todos";
System.out.println(method ____ " " + path);`,
        answer: '+',
        exp: '文字列の連結には + を使います。「GET /todos」と表示されます。' }),
      q({ id: 'c2-l06-q7', mode: 'knowledge', diff: '発展', type: 'choice',
        prompt: 'ルーティングの説明として正しいものはどれですか。',
        choices: ['パスとメソッドの組み合わせごとに、実行する処理を対応付けること', 'ケーブルを配線すること', 'データを圧縮すること', '画面の色を決めること'],
        answer: 'パスとメソッドの組み合わせごとに、実行する処理を対応付けること',
        exp: '「GET /todos なら一覧表示」のように、リクエストの内容と処理を対応付けるのがルーティングです。' }),
    ],
    challenge: {
      title: 'ステータスコードを判定しよう',
      description:
        'ステータスコードを受け取って説明を返す static メソッド statusText を作ってください。200なら「成功」、404なら「見つからない」、それ以外は「その他」と返してください。main で 200 と 404 の結果を表示してください。出力には「成功」と「見つからない」が含まれるようにしてください。',
      starter: `public class Main {
    static String statusText(int code) {
        // 200なら「成功」、404なら「見つからない」、それ以外は「その他」
        return "未実装";
    }

    public static void main(String[] args) {
        System.out.println(statusText(200));
        System.out.println(statusText(404));
    }
}`,
      expectedIncludes: ['成功', '見つからない'],
    },
  },
  {
    id: 'c2-l07',
    title: 'TODOアプリのWeb化',
    material: {
      overview:
        'GUI版TODOアプリをWeb版に置き換えます。画面はHTML、受け付けはController、データはModel、という役割分担で組み立て直します。',
      explanation:
        'Web化では、GUIの部品がHTMLの要素に置き換わります。一覧表示はHTMLのリスト、入力欄はフォーム、追加ボタンは送信ボタンになります。ブラウザからリクエストが来たらControllerが受け取り、ModelからTODOのデータを取得して、View（HTML）に埋め込んで返します。GUI版と違って、画面はリクエストのたびにサーバーが作って返すのが基本です。下のコードは、一覧のHTML文字列を組み立てる処理をコンソールで再現したものです。実際のWebアプリでは、このHTMLがブラウザに返されて表示されます。',
      analogy:
        'GUI版が「店内の操作パネル」だとすると、Web版は「注文を受けて料理を届ける出前」のようなものです。頼むたびにサーバーが画面を作って届けます。',
      diagram: `ブラウザ ── GET /todos ──▶ Controller
                              │ ModelからTODO取得
                              ▼
                           HTMLを組み立て
ブラウザ ◀── HTML ──────── レスポンス`,
      code: `class Todo {
    String title;

    Todo(String title) {
        this.title = title;
    }
}

class TodoPage {
    String renderList(Todo[] todos) {
        String html = "<ul>";
        for (int i = 0; i < todos.length; i++) {
            html += "<li>" + todos[i].title + "</li>";
        }
        html += "</ul>";
        return html;
    }
}

public class Main {
    public static void main(String[] args) {
        Todo[] todos = {new Todo("買い物"), new Todo("宿題")};
        TodoPage page = new TodoPage();
        System.out.println(page.renderList(todos));
    }
}`,
      runnable: true,
      result: `<ul><li>買い物</li><li>宿題</li></ul>`,
      points: [
        'GUIの部品はHTMLの要素（リスト・フォーム・ボタン）に置き換わる',
        'Controllerがリクエストを受け取り、Modelからデータを取得する',
        '画面（HTML）はリクエストのたびにサーバーが作って返すのが基本',
        'データと表示を分けることで、見た目の変更がしやすくなる',
        '入力→追加→一覧表示という流れ自体はGUI版と同じ',
      ],
    },
    questions: [
      q({ id: 'c2-l07-q1', mode: 'knowledge', diff: '入門', type: 'choice',
        prompt: 'Web版TODOアプリで、一覧画面のHTMLを作って返すのは主に誰ですか。',
        choices: ['サーバー', 'ブラウザのアドレスバー', 'JDK', 'Gradle'],
        answer: 'サーバー',
        exp: 'リクエストを受け取ったサーバーが、データを使ってHTMLを組み立てて返します。' }),
      q({ id: 'c2-l07-q2', mode: 'knowledge', diff: '入門', type: 'truefalse',
        prompt: 'GUI版の入力欄は、Web版ではHTMLのフォームに置き換わる。',
        choices: TF, answer: '正しい',
        exp: '入力欄→フォーム、一覧→HTMLリスト、ボタンのクリック→送信、という対応になります。' }),
      q({ id: 'c2-l07-q3', mode: 'knowledge', diff: '基礎', type: 'choice',
        prompt: 'Web化のときにControllerがModelから取得するものはどれですか。',
        choices: ['TODOのデータ', 'ブラウザの画面サイズ', 'CSSの色', 'JDKのバージョン'],
        answer: 'TODOのデータ',
        exp: 'ControllerはModelからTODOデータを取得し、Viewに渡してHTMLを作ります。' }),
      q({ id: 'c2-l07-q4', mode: 'reading', diff: '基礎', type: 'choice',
        prompt: '教材のコードの実行結果として正しいものはどれですか。',
        choices: ['<ul><li>買い物</li><li>宿題</li></ul>', '<li>買い物</li>', '買い物宿題', '<ul></ul>'],
        answer: '<ul><li>買い物</li><li>宿題</li></ul>',
        exp: '配列の2件が <li> として順に連結され、<ul> で囲まれます。' }),
      q({ id: 'c2-l07-q5', mode: 'reading', diff: '応用', type: 'choice',
        prompt: '次のコードを実行すると、何が表示されますか。',
        code: `public class Main {
    public static void main(String[] args) {
        String[] titles = {"A", "B", "C"};
        String html = "";
        for (int i = 0; i < titles.length; i++) {
            html += "<li>" + titles[i] + "</li>";
        }
        System.out.println(html.length());
    }
}`,
        choices: ['27', '9', '3', '30'],
        answer: '27',
        exp: '"<li>A</li>" は9文字で、それが3件分連結されるので27文字です。' }),
      q({ id: 'c2-l07-q6', mode: 'create', diff: '基礎', type: 'fill',
        prompt: 'HTML文字列に項目を追加していくコードを完成させてください。空欄に入る演算子を答えてください。',
        code: `String html = "<ul>";
html ____ "<li>買い物</li>";
html += "</ul>";`,
        answer: '+=',
        exp: 'html += ... で、既存の文字列の後ろに追加できます。' }),
      q({ id: 'c2-l07-q7', mode: 'knowledge', diff: '発展', type: 'choice',
        prompt: 'ユーザーが入力した文字列をそのままHTMLに埋め込むときに注意すべきことはどれですか。',
        choices: ['< や > などの記号がHTMLとして解釈されないようエスケープする', '文字数を必ず10文字にする', 'すべて大文字にする', '改行を増やす'],
        answer: '< や > などの記号がHTMLとして解釈されないようエスケープする',
        exp: '入力値をそのまま埋め込むと、HTMLタグとして解釈されて表示が崩れたり、悪意あるスクリプトが混入したりします。テンプレートエンジンは通常エスケープを自動で行います。' }),
    ],
    challenge: {
      title: '一覧HTMLを組み立てよう',
      description:
        'タイトルの配列から一覧のHTML文字列を作る static メソッド renderList を作ってください。{"買い物", "宿題"} に対して「<ul><li>買い物</li><li>宿題</li></ul>」が返るようにし、main で表示してください。出力にはこの文字列が含まれるようにしてください。',
      starter: `public class Main {
    static String renderList(String[] titles) {
        // HTML文字列を組み立てて返してください
        return "未実装";
    }

    public static void main(String[] args) {
        String[] titles = {"買い物", "宿題"};
        System.out.println(renderList(titles));
    }
}`,
      expectedIncludes: ['<ul><li>買い物</li><li>宿題</li></ul>'],
    },
  },
  {
    id: 'c2-l08',
    title: 'Thymeleaf・一覧表示',
    material: {
      overview:
        'Thymeleafは、HTMLテンプレートにデータを埋め込むためのテンプレートエンジンです。Javaコードで文字列を連結する代わりに、HTML側に繰り返しや表示の指示を書けます。',
      explanation:
        'テンプレートエンジンは、HTMLのひな形（テンプレート）にデータを差し込んで完成したHTMLを作る仕組みです。Thymeleafでは、th:text で要素の文字をデータに置き換え、th:each で要素をデータの件数だけ繰り返す、といった属性をHTMLに書きます。Controller側は、表示したいデータを名前付きでテンプレートに渡します。JavaコードでHTML文字列を連結する方法と比べて、見た目と処理が分かれて読みやすくなり、入力値のエスケープも自動で行われます。下のコードはThymeleafテンプレートのイメージです。属性の書き方や設定はバージョンや構成によって変わる場合があります。このアプリのシミュレーターでは実行できません。',
      analogy:
        'テンプレートは「名前欄が空欄の案内状」のようなものです。ひな形は1つ用意しておき、名前（データ）を差し替えるだけで人数分の案内状が作れます。',
      diagram: `Controller: todos のデータを渡す
        │
        ▼
テンプレート（HTML）: th:each で件数分繰り返す
        │
        ▼
完成したHTML → ブラウザ`,
      codeTitle: 'Thymeleafテンプレートのイメージ（実際の開発環境用）',
      code: `<!-- 一覧表示テンプレートのイメージ -->
<ul>
  <li th:each="todo : \${todos}">
    <span th:text="\${todo.title}">タイトル</span>
  </li>
</ul>`,
      runnable: false,
      codeNote: NOT_RUNNABLE,
      points: [
        'テンプレートエンジンはHTMLのひな形にデータを差し込んで完成させる仕組み',
        'th:text は要素の文字をデータに置き換える',
        'th:each は要素をデータの件数だけ繰り返す',
        'Controllerは表示データを名前付きでテンプレートに渡す',
        '文字列連結より読みやすく、エスケープも自動で行われる',
      ],
    },
    questions: [
      q({ id: 'c2-l08-q1', mode: 'knowledge', diff: '入門', type: 'choice',
        prompt: 'テンプレートエンジンの役割はどれですか。',
        choices: ['HTMLのひな形にデータを差し込んで完成したHTMLを作る', 'Javaをコンパイルする', 'データベースを管理する', 'ブラウザを起動する'],
        answer: 'HTMLのひな形にデータを差し込んで完成したHTMLを作る',
        exp: 'Thymeleafなどのテンプレートエンジンが、データを使ってHTMLを生成します。' }),
      q({ id: 'c2-l08-q2', mode: 'knowledge', diff: '入門', type: 'truefalse',
        prompt: 'th:each は、要素をデータの件数だけ繰り返すための属性である。',
        choices: TF, answer: '正しい',
        exp: 'th:each="todo : ${todos}" のように書くと、todos の件数だけ要素が繰り返されます。' }),
      q({ id: 'c2-l08-q3', mode: 'knowledge', diff: '基礎', type: 'choice',
        prompt: 'th:text の役割はどれですか。',
        choices: ['要素の文字をデータの値に置き換える', '文字の色を変える', '要素を繰り返す', 'フォームを送信する'],
        answer: '要素の文字をデータの値に置き換える',
        exp: 'th:text="${todo.title}" のように書くと、その要素の文字がタイトルの値に置き換わります。' }),
      q({ id: 'c2-l08-q4', mode: 'reading', diff: '基礎', type: 'choice',
        prompt: '教材のテンプレートで、todos が3件あるとき <li> はいくつ表示されますか。',
        choices: ['3つ', '1つ', '0個', '無限に増える'],
        answer: '3つ',
        exp: 'th:each はデータの件数だけ要素を繰り返すので、3件なら <li> は3つになります。' }),
      q({ id: 'c2-l08-q5', mode: 'reading', diff: '応用', type: 'choice',
        prompt: '次のコードを実行すると、何が表示されますか。',
        code: `public class Main {
    public static void main(String[] args) {
        String[] titles = {"買い物", "宿題"};
        for (int i = 0; i < titles.length; i++) {
            System.out.println("<li>" + titles[i] + "</li>");
        }
    }
}`,
        choices: ['<li>買い物</li>\n<li>宿題</li>', '<li>宿題</li>\n<li>買い物</li>', '2', '<li></li>'],
        answer: '<li>買い物</li>\n<li>宿題</li>',
        exp: 'th:each の繰り返しをJavaのfor文で再現したものです。件数分だけ表示されます。' }),
      q({ id: 'c2-l08-q6', mode: 'create', diff: '基礎', type: 'fill',
        prompt: 'テンプレートで要素を繰り返す属性名を答えてください。',
        code: `<li th:____="todo : \${todos}">`,
        answer: 'each',
        exp: '繰り返しは th:each です。th:text は文字の置き換えです。' }),
      q({ id: 'c2-l08-q7', mode: 'knowledge', diff: '発展', type: 'choice',
        prompt: 'JavaコードでHTML文字列を連結する方法と比べた、テンプレートエンジンの利点として正しいものはどれですか。',
        choices: ['見た目と処理が分かれて読みやすく、エスケープも自動で行われる', 'Javaが不要になる', 'データが自動で保存される', 'ブラウザが不要になる'],
        answer: '見た目と処理が分かれて読みやすく、エスケープも自動で行われる',
        exp: 'HTML側に表示の指示を書けるため、デザイナーと分担しやすく、入力値のエスケープ漏れも防げます。' }),
    ],
    challenge: {
      title: '繰り返し表示を再現しよう',
      description:
        'th:each の働きをJavaで再現してください。タイトルの配列 {"買い物", "宿題", "掃除"} を、1行ずつ「<li>タイトル</li>」の形で表示してください。出力には「<li>買い物</li>」「<li>宿題</li>」「<li>掃除</li>」が含まれるようにしてください。',
      starter: `public class Main {
    public static void main(String[] args) {
        String[] titles = {"買い物", "宿題", "掃除"};
        // 1行ずつ <li>タイトル</li> の形で表示してください
        System.out.println("まだできていません");
    }
}`,
      expectedIncludes: ['<li>買い物</li>', '<li>宿題</li>', '<li>掃除</li>'],
    },
  },
  {
    id: 'c2-l09',
    title: '一覧表示の実装',
    material: {
      overview:
        '一覧表示は「Modelから全件取得する→Controllerがテンプレートに渡す→テンプレートが繰り返し表示する」という流れで実装します。',
      explanation:
        '一覧表示の実装手順は、まずModel（Repositoryなど）からTODOを全件取得し、Controllerがそのデータを名前付きでテンプレートに渡し、テンプレート側で th:each を使って件数分繰り返して表示する、という流れです。0件のときは「まだTODOがありません」のような表示を出すと分かりやすくなります。また、完了済みと未完了で表示を変える（チェック印や取り消し線など）と使いやすくなります。下のコードは、一覧表示の組み立てをコンソールで再現したものです。実際のWebアプリでは、同じ流れをControllerとテンプレートで実装します。',
      analogy:
        '一覧表示は、名簿を読み上げて掲示板に貼る作業のようなものです。名簿（データ）を持ってくる人と、貼る場所（テンプレート）が決まっていれば、人数が変わっても同じ手順でできます。',
      diagram: `Repository: 全件取得
   ▼
Controller: "todos" という名前で渡す
   ▼
テンプレート: th:each で繰り返し表示
   （0件なら「まだありません」）`,
      code: `class Todo {
    String title;
    boolean done;

    Todo(String title, boolean done) {
        this.title = title;
        this.done = done;
    }
}

public class Main {
    public static void main(String[] args) {
        Todo[] todos = {
            new Todo("買い物", true),
            new Todo("宿題", false),
            new Todo("掃除", false)
        };
        if (todos.length == 0) {
            System.out.println("まだTODOがありません");
        }
        for (int i = 0; i < todos.length; i++) {
            String mark = todos[i].done ? "[x]" : "[ ]";
            System.out.println(mark + " " + todos[i].title);
        }
    }
}`,
      runnable: true,
      result: `[x] 買い物
[ ] 宿題
[ ] 掃除`,
      points: [
        '一覧表示は「全件取得→テンプレートに渡す→繰り返し表示」の流れ',
        'データは名前付きでテンプレートに渡す',
        '0件のときの表示を用意すると分かりやすい',
        '完了状態で表示を変えると使いやすくなる',
        '件数が変わっても同じ手順で表示できるのが繰り返しの利点',
      ],
    },
    questions: [
      q({ id: 'c2-l09-q1', mode: 'knowledge', diff: '入門', type: 'choice',
        prompt: '一覧表示の流れとして正しい順序はどれですか。',
        choices: ['全件取得 → テンプレートに渡す → 繰り返し表示', '繰り返し表示 → 全件取得 → テンプレートに渡す', 'テンプレートに渡す → 繰り返し表示 → 全件取得', '表示 → 保存 → 取得'],
        answer: '全件取得 → テンプレートに渡す → 繰り返し表示',
        exp: 'まずデータを取得し、Controllerがテンプレートに渡し、テンプレートが繰り返して表示します。' }),
      q({ id: 'c2-l09-q2', mode: 'knowledge', diff: '入門', type: 'truefalse',
        prompt: '一覧が0件のときは、その旨を表示すると分かりやすい。',
        choices: TF, answer: '正しい',
        exp: '何も表示されないと故障と区別がつかないため、「まだありません」などの表示を用意します。' }),
      q({ id: 'c2-l09-q3', mode: 'knowledge', diff: '基礎', type: 'choice',
        prompt: 'Controllerがテンプレートにデータを渡すときに必要なものはどれですか。',
        choices: ['データに付ける名前', 'ブラウザの種類', 'JDKのバージョン', 'CSSファイル'],
        answer: 'データに付ける名前',
        exp: 'テンプレート側は名前でデータを参照するので、"todos" のような名前付きで渡します。' }),
      q({ id: 'c2-l09-q4', mode: 'reading', diff: '基礎', type: 'choice',
        prompt: '教材のコードの実行結果の2行目はどれですか。',
        choices: ['[ ] 宿題', '[x] 宿題', '[x] 買い物', 'まだTODOがありません'],
        answer: '[ ] 宿題',
        exp: '宿題は done が false なので [ ] と表示されます。' }),
      q({ id: 'c2-l09-q5', mode: 'reading', diff: '応用', type: 'choice',
        prompt: '次のコードを実行すると、何が表示されますか。',
        code: `public class Main {
    public static void main(String[] args) {
        boolean[] doneList = {true, false, true, false};
        int doneCount = 0;
        for (int i = 0; i < doneList.length; i++) {
            if (doneList[i]) {
                doneCount++;
            }
        }
        System.out.println("完了: " + doneCount + "件");
    }
}`,
        choices: ['完了: 2件', '完了: 4件', '完了: 1件', '完了: 0件'],
        answer: '完了: 2件',
        exp: 'true は2つあるので、完了は2件と表示されます。' }),
      q({ id: 'c2-l09-q6', mode: 'create', diff: '基礎', type: 'fill',
        prompt: '配列が0件かどうかを調べるコードを完成させてください。空欄に入るプロパティ名を答えてください。',
        code: `if (todos.____ == 0) {
    System.out.println("まだTODOがありません");
}`,
        answer: 'length',
        exp: '配列の要素数は length で取得します。0なら0件です。' }),
      q({ id: 'c2-l09-q7', mode: 'create', diff: '発展', type: 'fill',
        prompt: '未完了の件数を数えるコードを完成させてください。空欄に入る記号を答えてください。',
        code: `if (____todos[i].done) {
    count++;
}`,
        answer: '!',
        exp: '! は否定の演算子です。done が false（未完了）のときに数えます。' }),
    ],
    challenge: {
      title: '完了件数を表示しよう',
      description:
        'TODOの一覧表示に加えて、完了件数を表示するプログラムを作ってください。買い物（完了）、宿題（未完了）、掃除（未完了）の3件を表示し、最後に「完了: 1件 / 全3件」と表示してください。出力には「[x] 買い物」と「完了: 1件 / 全3件」が含まれるようにしてください。',
      starter: `class Todo {
    String title;
    boolean done;

    Todo(String title, boolean done) {
        this.title = title;
        this.done = done;
    }
}

public class Main {
    public static void main(String[] args) {
        Todo[] todos = {
            new Todo("買い物", true),
            new Todo("宿題", false),
            new Todo("掃除", false)
        };
        // 一覧と完了件数を表示してください
        System.out.println("まだできていません");
    }
}`,
      expectedIncludes: ['[x] 買い物', '完了: 1件 / 全3件'],
    },
  },
  {
    id: 'c2-l10',
    title: 'フォーム送信・POST',
    material: {
      overview:
        'フォームはブラウザからサーバーへデータを送る仕組みです。データの追加のような送信にはPOSTを使います。',
      explanation:
        'HTMLのフォームは、入力欄と送信ボタンをまとめ、送信先（action）と送信方法（method）を指定します。method が GET の場合、入力内容はURLの後ろに付いて送られます。POST の場合はリクエストの本文に入れて送られます。データの追加・変更・削除のように、サーバーの状態を変える操作にはPOSTを使うのが原則です。入力欄には name 属性で名前を付け、サーバー側はその名前で値を受け取ります。下のコードはフォームのHTMLのイメージです。受け取り側の書き方はフレームワークやバージョンによって変わります。このアプリのシミュレーターでは実行できません。',
      analogy:
        'GETは「はがき」のようなもので、内容がURLに見えます。POSTは「封筒に入れた手紙」で、内容は本文に入ります。申込書を送るような操作には封筒（POST）を使います。',
      diagram: `ブラウザ: フォームに入力して送信
   │ POST /todos（本文に title=買い物）
   ▼
サーバー: name="title" の値を受け取る
   ▼
データを追加 → 一覧へ戻す`,
      codeTitle: 'フォームのHTMLのイメージ（実際の開発環境用）',
      code: `<!-- TODO追加フォームのイメージ -->
<form method="post" action="/todos">
  <input type="text" name="title" placeholder="やること">
  <button type="submit">追加</button>
</form>`,
      runnable: false,
      codeNote: NOT_RUNNABLE,
      points: [
        'フォームは action（送信先）と method（送信方法）を指定する',
        'GETは入力内容がURLに付く。POSTはリクエスト本文に入る',
        '追加・変更・削除など状態を変える操作にはPOSTを使う',
        '入力欄の name 属性が、サーバー側で値を受け取る名前になる',
        '受け取り側の書き方はフレームワークやバージョンで変わる',
      ],
    },
    questions: [
      q({ id: 'c2-l10-q1', mode: 'knowledge', diff: '入門', type: 'choice',
        prompt: 'TODOの追加のような、サーバーの状態を変える操作に使うべきメソッドはどれですか。',
        choices: ['POST', 'GET', 'どちらでもよい', 'メソッドは不要'],
        answer: 'POST',
        exp: '追加・変更・削除など状態を変える操作にはPOSTを使います。GETは取得用です。' }),
      q({ id: 'c2-l10-q2', mode: 'knowledge', diff: '入門', type: 'truefalse',
        prompt: 'GETでフォームを送信すると、入力内容はURLの後ろに付いて送られる。',
        choices: TF, answer: '正しい',
        exp: 'GET送信では入力内容がURLのクエリ文字列として付きます。POSTでは本文に入ります。' }),
      q({ id: 'c2-l10-q3', mode: 'knowledge', diff: '基礎', type: 'choice',
        prompt: 'サーバー側が入力値を受け取るときに使う、入力欄に付ける属性はどれですか。',
        choices: ['name', 'placeholder', 'type', 'class'],
        answer: 'name',
        exp: 'name="title" のように付けた名前で、サーバー側が値を受け取ります。' }),
      q({ id: 'c2-l10-q4', mode: 'reading', diff: '基礎', type: 'choice',
        prompt: '教材のフォームを送信すると、リクエストはどうなりますか。',
        choices: ['POST /todos に title の値が送られる', 'GET /todos に送られる', 'POST / に送られる', '送信されない'],
        answer: 'POST /todos に title の値が送られる',
        exp: 'method="post" action="/todos" なので、POSTで /todos に、name="title" の値が送られます。' }),
      q({ id: 'c2-l10-q5', mode: 'reading', diff: '応用', type: 'choice',
        prompt: '次のコードを実行すると、何が表示されますか。',
        code: `public class Main {
    public static void main(String[] args) {
        String title = "  買い物  ";
        String trimmed = title.trim();
        System.out.println("[" + trimmed + "] " + trimmed.length());
    }
}`,
        choices: ['[買い物] 3', '[  買い物  ] 7', '[買い物] 7', '[] 0'],
        answer: '[買い物] 3',
        exp: 'trim() は前後の空白を取り除きます。「買い物」は3文字です。入力値の整形によく使われます。' }),
      q({ id: 'c2-l10-q6', mode: 'create', diff: '基礎', type: 'fill',
        prompt: 'フォームの送信方法を指定する属性名を答えてください。',
        code: `<form ____="post" action="/todos">`,
        answer: 'method',
        exp: '送信方法は method 属性、送信先は action 属性で指定します。' }),
      q({ id: 'c2-l10-q7', mode: 'knowledge', diff: '発展', type: 'choice',
        prompt: '送信後に一覧画面へリダイレクトする理由として最も適切なものはどれですか。',
        choices: ['ブラウザの再読み込みで同じ送信が繰り返されるのを防ぐため', '画面を速く表示するためだけ', 'POSTをGETに変えるため', 'データを消すため'],
        answer: 'ブラウザの再読み込みで同じ送信が繰り返されるのを防ぐため',
        exp: 'POSTの結果をそのまま表示すると、再読み込みで再送信されて二重登録になることがあります。送信後は一覧へリダイレクトするのが一般的な流れです。' }),
    ],
    challenge: {
      title: '入力値のチェックを作ろう',
      description:
        'フォームで受け取ったタイトルを検証する static メソッド validate を作ってください。前後の空白を取り除いた結果が空なら「タイトルを入力してください」、そうでなければ「登録: タイトル」と返してください。main で "  買い物  " と "   " の2つを試して表示してください。出力には「登録: 買い物」と「タイトルを入力してください」が含まれるようにしてください。',
      starter: `public class Main {
    static String validate(String title) {
        // 空白を取り除いて判定してください
        return "未実装";
    }

    public static void main(String[] args) {
        System.out.println(validate("  買い物  "));
        System.out.println(validate("   "));
    }
}`,
      expectedIncludes: ['登録: 買い物', 'タイトルを入力してください'],
    },
  },
  {
    id: 'c2-l11',
    title: 'データ追加',
    material: {
      overview:
        'フォームで受け取った値をTODOとしてデータに追加し、一覧に反映させます。入力チェックと、追加後の一覧への戻り方がポイントです。',
      explanation:
        'データ追加の流れは、フォームからPOSTで値を受け取り、空でないかなどの入力チェックをして、問題なければTODOを作成して保存し、一覧画面へリダイレクトする、という順序です。入力チェックで問題があれば、エラーメッセージとともに入力画面に戻します。保存先は最初はメモリ上のリストでも構いませんが、アプリを再起動すると消えてしまいます。永続化は後の項目で扱います。下のコードは、配列にTODOを追加する処理をコンソールで再現したものです。実際のアプリではリストやRepositoryを使って件数の増減に対応します。',
      analogy:
        'データ追加は、申込書を受け付けて名簿に書き加える作業のようなものです。記入漏れ（入力チェック）があれば差し戻し、問題なければ名簿に追加して一覧を見せます。',
      diagram: `POST /todos（title=買い物）
   ▼
入力チェック（空でないか）
   ▼ OK
TODOを作成して保存
   ▼
一覧画面へリダイレクト`,
      code: `class Todo {
    String title;

    Todo(String title) {
        this.title = title;
    }
}

class TodoStore {
    Todo[] todos = new Todo[10];
    int count = 0;

    void add(String title) {
        todos[count] = new Todo(title);
        count++;
    }

    void showAll() {
        for (int i = 0; i < count; i++) {
            System.out.println((i + 1) + ". " + todos[i].title);
        }
    }
}

public class Main {
    public static void main(String[] args) {
        TodoStore store = new TodoStore();
        store.add("買い物");
        store.add("宿題");
        store.showAll();
        System.out.println("全" + store.count + "件");
    }
}`,
      runnable: true,
      result: `1. 買い物
2. 宿題
全2件`,
      points: [
        '追加の流れは「受け取る→入力チェック→保存→一覧へリダイレクト」',
        '空入力などのチェックで問題があればエラーとともに戻す',
        'メモリ上の保存は再起動で消える。永続化は後の項目で扱う',
        '件数が変わるデータは、件数を数えながら管理する',
        '二重登録を防ぐため、送信後はリダイレクトするのが一般的',
      ],
    },
    questions: [
      q({ id: 'c2-l11-q1', mode: 'knowledge', diff: '入門', type: 'choice',
        prompt: 'データ追加の流れとして正しい順序はどれですか。',
        choices: ['受け取る → 入力チェック → 保存 → 一覧へ戻る', '保存 → 受け取る → 入力チェック → 一覧へ戻る', '一覧へ戻る → 保存 → 受け取る', '入力チェック → 一覧へ戻る → 保存'],
        answer: '受け取る → 入力チェック → 保存 → 一覧へ戻る',
        exp: '値を受け取り、チェックしてから保存し、一覧画面へリダイレクトします。' }),
      q({ id: 'c2-l11-q2', mode: 'knowledge', diff: '入門', type: 'truefalse',
        prompt: 'メモリ上にだけ保存したデータは、アプリを再起動すると消えてしまう。',
        choices: TF, answer: '正しい',
        exp: 'メモリ上のデータはプロセス終了で消えます。残すにはファイルやデータベースへの永続化が必要です。' }),
      q({ id: 'c2-l11-q3', mode: 'knowledge', diff: '基礎', type: 'choice',
        prompt: '入力チェックでタイトルが空だったときの対応として適切なものはどれですか。',
        choices: ['エラーメッセージとともに入力画面に戻す', '空のまま保存する', 'アプリを終了する', '一覧を全部消す'],
        answer: 'エラーメッセージとともに入力画面に戻す',
        exp: '問題のある入力は保存せず、理由を表示して入力し直してもらいます。' }),
      q({ id: 'c2-l11-q4', mode: 'reading', diff: '基礎', type: 'choice',
        prompt: '教材のコードの実行結果の最後の行はどれですか。',
        choices: ['全2件', '全10件', '全0件', '2. 宿題'],
        answer: '全2件',
        exp: 'addが2回呼ばれて count が2になるので、「全2件」と表示されます。配列の大きさ10とは別です。' }),
      q({ id: 'c2-l11-q5', mode: 'reading', diff: '応用', type: 'choice',
        prompt: '次のコードを実行すると、何が表示されますか。',
        code: `public class Main {
    public static void main(String[] args) {
        String[] titles = new String[5];
        int count = 0;
        titles[count++] = "A";
        titles[count++] = "B";
        titles[count++] = "C";
        System.out.println(count + "," + titles[1]);
    }
}`,
        choices: ['3,B', '2,B', '3,A', '5,C'],
        answer: '3,B',
        exp: 'count++ は「今のcountの位置に入れてから1増やす」動きです。3件入って count は3、titles[1] は "B" です。' }),
      q({ id: 'c2-l11-q6', mode: 'create', diff: '基礎', type: 'fill',
        prompt: '件数を1増やすコードを完成させてください。空欄に入る演算子を答えてください。',
        code: `todos[count] = new Todo(title);
count____;`,
        answer: '++',
        exp: 'count++ で件数が1増えます。次の追加は次の位置に入ります。' }),
      q({ id: 'c2-l11-q7', mode: 'knowledge', diff: '発展', type: 'choice',
        prompt: '配列でデータを管理するときの注意点として正しいものはどれですか。',
        choices: ['あらかじめ決めた大きさを超えると追加できない', '要素は自動で並び替わる', '文字列は入れられない', '件数は数えられない'],
        answer: 'あらかじめ決めた大きさを超えると追加できない',
        exp: '配列は大きさが固定です。実際のアプリでは、件数に応じて伸びるリスト（コレクション）を使うことが多いです。' }),
    ],
    challenge: {
      title: 'TODOを追加して一覧表示しよう',
      description:
        '配列と件数でTODOを管理する TodoStore クラスを作ってください。add メソッドでタイトルを追加し、showAll メソッドで番号付き一覧を表示してください。main で「買い物」「宿題」「掃除」の3件を追加して表示し、最後に「全3件」と表示してください。出力には「1. 買い物」「3. 掃除」「全3件」が含まれるようにしてください。',
      starter: `class TodoStore {
    String[] titles = new String[10];
    int count = 0;

    void add(String title) {
        // titles に追加して count を増やしてください
    }

    void showAll() {
        // 番号付きで表示してください
    }
}

public class Main {
    public static void main(String[] args) {
        TodoStore store = new TodoStore();
        store.add("買い物");
        store.add("宿題");
        store.add("掃除");
        store.showAll();
        System.out.println("全" + store.count + "件");
    }
}`,
      expectedIncludes: ['1. 買い物', '3. 掃除', '全3件'],
    },
  },
  {
    id: 'c2-l12',
    title: 'Model・Repository',
    material: {
      overview:
        'Repositoryは、データの保存と取得を担当するクラスです。ControllerやViewから保存の仕組みを切り離すことで、保存方法の変更に強くなります。',
      explanation:
        'Repositoryパターンは、データの保存・取得・検索といった操作を1つのクラスにまとめる考え方です。Controllerは「全件ください」「これを保存してください」とRepositoryに頼むだけで、内部がメモリ上のリストなのかファイルなのかデータベースなのかを知る必要がありません。Modelは、データそのものとその処理を表す層で、Repositoryはその中でも保存・取得の担当です。保存方法を変えたくなったときは、Repositoryの中身だけを書き換えれば済みます。下のコードは、配列を使ったRepositoryの例です。',
      analogy:
        'Repositoryは図書館の司書のようなものです。本を探す人は「この本が欲しい」と頼むだけで、書庫のどこにあるかを知らなくても受け取れます。書庫の配置が変わっても、頼み方は変わりません。',
      diagram: `Controller ──保存して/全件ください──▶ Repository
                                        │ 内部の仕組みは隠す
                                        ▼
                              メモリ / ファイル / DB`,
      code: `class Todo {
    String title;

    Todo(String title) {
        this.title = title;
    }
}

class TodoRepository {
    Todo[] todos = new Todo[10];
    int count = 0;

    void save(Todo todo) {
        todos[count] = todo;
        count++;
    }

    Todo[] findAll() {
        Todo[] result = new Todo[count];
        for (int i = 0; i < count; i++) {
            result[i] = todos[i];
        }
        return result;
    }
}

public class Main {
    public static void main(String[] args) {
        TodoRepository repository = new TodoRepository();
        repository.save(new Todo("買い物"));
        repository.save(new Todo("宿題"));
        Todo[] all = repository.findAll();
        for (int i = 0; i < all.length; i++) {
            System.out.println(all[i].title);
        }
    }
}`,
      runnable: true,
      result: `買い物
宿題`,
      points: [
        'Repositoryはデータの保存・取得を担当するクラス',
        'Controllerは内部の保存方法を知らなくてよい',
        '保存方法を変えるときはRepositoryの中身だけ書き換える',
        'save（保存）や findAll（全件取得）のような操作をメソッドにする',
        'Modelの中でも保存・取得の担当がRepository',
      ],
    },
    questions: [
      q({ id: 'c2-l12-q1', mode: 'knowledge', diff: '入門', type: 'choice',
        prompt: 'Repositoryの役割として正しいものはどれですか。',
        choices: ['データの保存と取得を担当する', '画面のデザインをする', 'リクエストを受け付ける', 'HTMLを生成する'],
        answer: 'データの保存と取得を担当する',
        exp: '保存・取得・検索などの操作をRepositoryにまとめます。' }),
      q({ id: 'c2-l12-q2', mode: 'knowledge', diff: '入門', type: 'truefalse',
        prompt: 'Repositoryを使うと、Controllerは内部の保存方法を知らなくてよくなる。',
        choices: TF, answer: '正しい',
        exp: '保存方法の詳細はRepositoryの中に隠れるため、Controllerは頼むだけです。' }),
      q({ id: 'c2-l12-q3', mode: 'knowledge', diff: '基礎', type: 'choice',
        prompt: '保存方法をメモリからファイルに変えるとき、主に書き換える場所はどこですか。',
        choices: ['Repositoryの中身', 'すべてのController', 'すべてのテンプレート', 'ブラウザの設定'],
        answer: 'Repositoryの中身',
        exp: '保存の仕組みはRepositoryに集まっているので、そこだけを書き換えれば済みます。' }),
      q({ id: 'c2-l12-q4', mode: 'reading', diff: '基礎', type: 'choice',
        prompt: '教材のコードで findAll() が返す配列の長さはどれですか。',
        choices: ['2', '10', '0', '1'],
        answer: '2',
        exp: '保存されたのは2件なので、findAllは長さ2の配列を返します。内部配列の大きさ10とは別です。' }),
      q({ id: 'c2-l12-q5', mode: 'reading', diff: '応用', type: 'choice',
        prompt: '次のコードを実行すると、何が表示されますか。',
        code: `class Box {
    String[] items = new String[10];
    int count = 0;

    void save(String item) {
        items[count] = item;
        count++;
    }

    String findFirst() {
        if (count == 0) {
            return "なし";
        }
        return items[0];
    }
}

public class Main {
    public static void main(String[] args) {
        Box box = new Box();
        System.out.println(box.findFirst());
        box.save("本");
        System.out.println(box.findFirst());
    }
}`,
        choices: ['なし\n本', '本\n本', 'なし\nなし', '本\nなし'],
        answer: 'なし\n本',
        exp: '最初は0件なので「なし」、保存後は先頭の「本」が返ります。' }),
      q({ id: 'c2-l12-q6', mode: 'create', diff: '基礎', type: 'fill',
        prompt: 'RepositoryにTODOを保存する呼び出しを完成させてください。空欄に入るメソッド名を答えてください。',
        code: `repository.____(new Todo("買い物"));`,
        answer: 'save',
        exp: '保存は save メソッドに頼みます。全件取得は findAll です。' }),
      q({ id: 'c2-l12-q7', mode: 'knowledge', diff: '発展', type: 'choice',
        prompt: 'Repositoryパターンの利点として最も適切なものはどれですか。',
        choices: ['保存方法の変更やテストがしやすくなる', '画面が自動で綺麗になる', 'Javaが不要になる', '通信が不要になる'],
        answer: '保存方法の変更やテストがしやすくなる',
        exp: '保存の仕組みが切り離されるため、変更の影響が小さく、偽のRepositoryを使ったテストもしやすくなります。' }),
    ],
    challenge: {
      title: 'Repositoryを作ろう',
      description:
        'タイトルを保存・取得できる TodoRepository クラスを作ってください。save メソッドで文字列を保存し、findAll メソッドで保存済みの分だけの配列を返してください。main で「買い物」「宿題」を保存し、findAll の結果を表示してください。出力には「買い物」「宿題」「全2件」が含まれるようにしてください。',
      starter: `class TodoRepository {
    String[] titles = new String[10];
    int count = 0;

    void save(String title) {
        // 保存してください
    }

    String[] findAll() {
        // 保存済みの分だけの配列を返してください
        return new String[0];
    }
}

public class Main {
    public static void main(String[] args) {
        TodoRepository repository = new TodoRepository();
        repository.save("買い物");
        repository.save("宿題");
        String[] all = repository.findAll();
        for (int i = 0; i < all.length; i++) {
            System.out.println(all[i]);
        }
        System.out.println("全" + all.length + "件");
    }
}`,
      expectedIncludes: ['買い物', '宿題', '全2件'],
    },
  },
  {
    id: 'c2-l13',
    title: 'Entity',
    material: {
      overview:
        'Entityは、アプリで扱うデータ1件分を表すクラスです。TODOなら、ID・タイトル・完了状態などをフィールドに持ちます。',
      explanation:
        'Entity（エンティティ）は、データベースやファイルに保存されるデータ1件分に対応するクラスです。TODOアプリなら、1件のTODOを表す Todo クラスがEntityになります。各データを区別するためのID、タイトル、完了状態といったフィールドを持ち、フィールドは private にして getter / setter 経由で扱うカプセル化と組み合わせることが多いです。IDがあることで、「どのTODOを完了にするか」「どのTODOを削除するか」を正確に指定できます。下のコードは、IDを持つTodo Entityの例です。',
      analogy:
        'Entityは名簿の1行のようなものです。1人分（1件分）の情報がまとまっていて、出席番号（ID）で誰のことか特定できます。',
      diagram: `Todo（Entity）1件分
  id: 1
  title: 買い物
  done: false

IDで「どのTODOか」を特定できる`,
      code: `class Todo {
    private int id;
    private String title;
    private boolean done;

    Todo(int id, String title) {
        this.id = id;
        this.title = title;
        this.done = false;
    }

    int getId() {
        return id;
    }

    String getTitle() {
        return title;
    }

    boolean isDone() {
        return done;
    }

    void finish() {
        done = true;
    }
}

public class Main {
    public static void main(String[] args) {
        Todo todo = new Todo(1, "買い物");
        System.out.println(todo.getId() + ": " + todo.getTitle() + " 完了=" + todo.isDone());
        todo.finish();
        System.out.println(todo.getId() + ": " + todo.getTitle() + " 完了=" + todo.isDone());
    }
}`,
      runnable: true,
      result: `1: 買い物 完了=false
1: 買い物 完了=true`,
      points: [
        'Entityはデータ1件分を表すクラス',
        'IDで各データを区別・特定できる',
        'フィールドは private にし、getter / setter 経由で扱うことが多い',
        '完了や削除の対象指定にはIDを使う',
        '保存されるデータの形をEntityが決める',
      ],
    },
    questions: [
      q({ id: 'c2-l13-q1', mode: 'knowledge', diff: '入門', type: 'choice',
        prompt: 'Entityの説明として正しいものはどれですか。',
        choices: ['データ1件分を表すクラス', '画面を表示するクラス', 'リクエストを受け付けるクラス', 'ビルドを行う道具'],
        answer: 'データ1件分を表すクラス',
        exp: 'TODO1件分なら Todo クラスがEntityです。IDやタイトルなどのフィールドを持ちます。' }),
      q({ id: 'c2-l13-q2', mode: 'knowledge', diff: '入門', type: 'truefalse',
        prompt: 'IDがあると、どのデータを完了や削除の対象にするか特定できる。',
        choices: TF, answer: '正しい',
        exp: '同じタイトルのTODOが複数あっても、IDで正確に区別できます。' }),
      q({ id: 'c2-l13-q3', mode: 'knowledge', diff: '基礎', type: 'choice',
        prompt: 'Entityのフィールドを private にして getter で読む理由として適切なものはどれですか。',
        choices: ['外部から勝手に書き換えられないようにするため', '実行を速くするためだけ', 'フィールドを増やすため', 'ブラウザに表示するため'],
        answer: '外部から勝手に書き換えられないようにするため',
        exp: 'カプセル化により、データの変更方法をクラス側で管理できます。' }),
      q({ id: 'c2-l13-q4', mode: 'reading', diff: '基礎', type: 'choice',
        prompt: '教材のコードの実行結果の1行目はどれですか。',
        choices: ['1: 買い物 完了=false', '1: 買い物 完了=true', '買い物', '0: 買い物 完了=false'],
        answer: '1: 買い物 完了=false',
        exp: '作った直後は done が false なので、完了=false と表示されます。' }),
      q({ id: 'c2-l13-q5', mode: 'reading', diff: '応用', type: 'choice',
        prompt: '次のコードを実行すると、何が表示されますか。',
        code: `class Todo {
    private int id;
    private String title;

    Todo(int id, String title) {
        this.id = id;
        this.title = title;
    }

    int getId() {
        return id;
    }

    String getTitle() {
        return title;
    }
}

public class Main {
    public static void main(String[] args) {
        Todo a = new Todo(1, "買い物");
        Todo b = new Todo(2, "買い物");
        System.out.println(a.getId() == b.getId());
        System.out.println(a.getTitle().equals(b.getTitle()));
    }
}`,
        choices: ['false\ntrue', 'true\ntrue', 'false\nfalse', 'true\nfalse'],
        answer: 'false\ntrue',
        exp: 'タイトルは同じでもIDが違うので、別のデータとして区別できます。' }),
      q({ id: 'c2-l13-q6', mode: 'create', diff: '基礎', type: 'fill',
        prompt: 'タイトルを返すgetterを完成させてください。空欄に入るキーワードを答えてください。',
        code: `String getTitle() {
    ____ title;
}`,
        answer: 'return',
        exp: 'getterはフィールドの値を return で返します。' }),
      q({ id: 'c2-l13-q7', mode: 'knowledge', diff: '発展', type: 'choice',
        prompt: '新しいTODOにIDを付ける方法として一般的なものはどれですか。',
        choices: ['保存時に連番などで自動的に採番する', 'タイトルをそのままIDにする', 'IDは付けない', 'ブラウザが決める'],
        answer: '保存時に連番などで自動的に採番する',
        exp: 'IDは重複しないよう、保存する側（Repositoryやデータベース）が採番するのが一般的です。' }),
    ],
    challenge: {
      title: 'Todo Entityを作ろう',
      description:
        'id（int）、title（String）、done（boolean）を private フィールドに持つ Todo クラスを作ってください。コンストラクタで id と title を受け取り、getId / getTitle / isDone と、完了にする finish メソッドを用意してください。main で id=1「買い物」を作って表示し、finish してからもう一度表示してください。出力には「1: 買い物 完了=false」と「1: 買い物 完了=true」が含まれるようにしてください。',
      starter: `class Todo {
    private int id;
    private String title;
    private boolean done;

    Todo(int id, String title) {
        this.id = id;
        this.title = title;
        this.done = false;
    }

    int getId() {
        // id を返してください
        return 0;
    }

    String getTitle() {
        // title を返してください
        return "";
    }

    boolean isDone() {
        // done を返してください
        return false;
    }

    void finish() {
        // done を true にしてください
    }
}

public class Main {
    public static void main(String[] args) {
        Todo todo = new Todo(1, "買い物");
        System.out.println(todo.getId() + ": " + todo.getTitle() + " 完了=" + todo.isDone());
        todo.finish();
        System.out.println(todo.getId() + ": " + todo.getTitle() + " 完了=" + todo.isDone());
    }
}`,
      expectedIncludes: ['1: 買い物 完了=false', '1: 買い物 完了=true'],
    },
  },
  {
    id: 'c2-l14',
    title: 'ファイル永続化',
    material: {
      overview:
        '永続化は、アプリを終了してもデータが残るように保存することです。ここではファイルに保存する方式の考え方と、保存形式の設計を学びます。',
      explanation:
        'メモリ上のデータはアプリ終了で消えるため、ファイルやデータベースに保存して残すことを永続化と言います。ファイル保存では、Entityのデータを1行1件のようなテキスト形式に変換して書き出し、起動時に読み戻してEntityに戻します。例えば「1,買い物,false」のように、ID・タイトル・完了状態をカンマで区切る形式が考えられます。タイトルにカンマや改行が含まれる場合の扱いなど、形式の設計には注意が必要です。保存と読み込みはRepositoryの中に閉じ込めると、Controller側は変更せずに済みます。このアプリのシミュレーターはファイル操作に未対応のため、実際のファイル書き込みは実行できません。下の例は保存形式のイメージです。課題では、文字列化と復元のロジックだけをシミュレーターで練習します。',
      analogy:
        '永続化は、メモをノートに書き写して残すようなものです。頭の中（メモリ）の記憶は寝て起きたら消えるかもしれませんが、ノート（ファイル）に書いておけば後から読み返せます。',
      diagram: `Entity（Todo）
   │ 文字列化
   ▼
"1,買い物,false" ──ファイルに保存──▶ todos.txt
   ▲ 読み込み・復元
Entity（Todo）`,
      codeTitle: '保存形式のイメージ（ファイルの中身）',
      code: `1,買い物,true
2,宿題,false
3,掃除,false`,
      runnable: false,
      codeNote:
        '※ このアプリのシミュレーターはファイル操作に未対応のため、実際のファイル保存・読み込みは実行できません（実際の開発環境用です）。課題では文字列化と復元のロジックを練習します。',
      points: [
        '永続化はアプリ終了後もデータが残るように保存すること',
        'Entityをテキスト形式に変換して書き出し、起動時に読み戻す',
        '1行1件、カンマ区切りなどの保存形式を設計する',
        'タイトルに区切り文字が含まれる場合の扱いに注意する',
        '保存・読み込みはRepositoryの中に閉じ込める',
        'このアプリのシミュレーターはファイル操作に未対応',
      ],
    },
    questions: [
      q({ id: 'c2-l14-q1', mode: 'knowledge', diff: '入門', type: 'choice',
        prompt: '永続化の説明として正しいものはどれですか。',
        choices: ['アプリを終了してもデータが残るように保存すること', 'データをメモリに置くこと', '画面を表示し続けること', 'プログラムを速くすること'],
        answer: 'アプリを終了してもデータが残るように保存すること',
        exp: 'ファイルやデータベースに保存することで、再起動後もデータを読み戻せます。' }),
      q({ id: 'c2-l14-q2', mode: 'knowledge', diff: '入門', type: 'truefalse',
        prompt: 'このアプリのシミュレーターでは、実際のファイル保存・読み込みを実行できる。',
        choices: TF, answer: '誤り',
        exp: 'シミュレーターはファイル操作に未対応です。実際のファイル操作は開発環境で行います。' }),
      q({ id: 'c2-l14-q3', mode: 'knowledge', diff: '基礎', type: 'choice',
        prompt: 'ファイル保存・読み込みの処理を置く場所として最も適切なのはどれですか。',
        choices: ['Repositoryの中', 'テンプレートの中', 'ブラウザの中', 'CSSの中'],
        answer: 'Repositoryの中',
        exp: '保存方法の詳細はRepositoryに閉じ込めることで、Controller側を変更せずに済みます。' }),
      q({ id: 'c2-l14-q4', mode: 'reading', diff: '基礎', type: 'choice',
        prompt: '保存形式「2,宿題,false」が表すデータとして正しいものはどれですか。',
        choices: ['ID=2、タイトル=宿題、未完了', 'ID=宿題、タイトル=false', '2件目の宿題が完了', 'タイトルが「2,宿題,false」'],
        answer: 'ID=2、タイトル=宿題、未完了',
        exp: 'ID・タイトル・完了状態の順にカンマで区切った形式です。falseは未完了を表します。' }),
      q({ id: 'c2-l14-q5', mode: 'reading', diff: '応用', type: 'choice',
        prompt: '次のコードを実行すると、何が表示されますか。',
        code: `public class Main {
    public static void main(String[] args) {
        String line = "1,買い物,true";
        int first = line.indexOf(",");
        String idText = line.substring(0, first);
        int id = Integer.parseInt(idText);
        System.out.println(id + 1);
    }
}`,
        choices: ['2', '1', '買い物', 'エラーになる'],
        answer: '2',
        exp: '最初のカンマより前を取り出すと "1" で、数値に変換して1を足すと2になります。' }),
      q({ id: 'c2-l14-q6', mode: 'create', diff: '基礎', type: 'fill',
        prompt: 'Entityを保存用の文字列にするコードを完成させてください。空欄に入る文字列連結の演算子を答えてください。',
        code: `String line = id ____ "," + title + "," + done;`,
        answer: '+',
        exp: '文字列連結の + で「1,買い物,false」のような1行を作ります。' }),
      q({ id: 'c2-l14-q7', mode: 'knowledge', diff: '発展', type: 'choice',
        prompt: 'カンマ区切りの保存形式で注意すべきことはどれですか。',
        choices: ['タイトルにカンマや改行が含まれると、読み戻すときに区切りを誤る', 'ファイルが自動で暗号化される', 'IDが使えなくなる', '日本語が保存できない'],
        answer: 'タイトルにカンマや改行が含まれると、読み戻すときに区切りを誤る',
        exp: '区切り文字がデータ内に含まれると復元が壊れます。エスケープや別の形式の検討が必要です。' }),
    ],
    challenge: {
      title: '保存文字列の作成と復元を練習しよう',
      description:
        'ファイル操作はシミュレーター未対応のため、文字列化と復元のロジックを練習します。id・title・done から「1,買い物,false」のような文字列を作る static メソッド toLine と、その文字列からタイトルを取り出す static メソッド parseTitle を作ってください。main で toLine(1, "買い物", false) の結果と、parseTitle("2,宿題,true") の結果を表示してください。出力には「1,買い物,false」と「宿題」が含まれるようにしてください。',
      starter: `public class Main {
    static String toLine(int id, String title, boolean done) {
        // カンマ区切りの文字列を作って返してください
        return "未実装";
    }

    static String parseTitle(String line) {
        // 1つ目と2つ目のカンマの間を取り出してください
        // ヒント: indexOf と substring を使います
        return "未実装";
    }

    public static void main(String[] args) {
        System.out.println(toLine(1, "買い物", false));
        System.out.println(parseTitle("2,宿題,true"));
    }
}`,
      expectedIncludes: ['1,買い物,false', '宿題'],
    },
  },
  {
    id: 'c2-l15',
    title: 'TODOアプリ完成',
    material: {
      overview:
        'これまでの部品を組み合わせてTODOアプリを完成させます。Entity・Repository・Controller・Viewの役割分担と、一覧・追加の流れを総復習します。',
      explanation:
        '完成形のTODOアプリは、ブラウザからのリクエストをControllerが受け取り、Repositoryを通じてEntity（TODO）を保存・取得し、テンプレート（View）で一覧を表示する、という流れで動きます。一覧表示はGET /todos、追加はPOST /todos のように、パスとメソッドで処理を振り分けます。入力チェック、追加後の一覧へのリダイレクト、ファイルへの永続化まで含めると、再起動してもデータが残るアプリになります。下のコードは、EntityとRepositoryを組み合わせた中核部分をコンソールで再現したものです。実際のWebアプリでは、これにControllerとテンプレートが加わります。',
      analogy:
        '完成したアプリは、役割分担の決まった店のようなものです。店員（Controller）、名簿（Entity）、書庫係（Repository）、掲示板（View）が連携して、注文から提供までが回ります。',
      diagram: `ブラウザ ─GET /todos─▶ Controller ─全件取得─▶ Repository
ブラウザ ◀─ 一覧HTML ─ テンプレート        （Entityを保存）
ブラウザ ─POST /todos▶ Controller ─保存────▶ Repository
                        └ 一覧へリダイレクト`,
      code: `class Todo {
    private int id;
    private String title;
    private boolean done;

    Todo(int id, String title) {
        this.id = id;
        this.title = title;
        this.done = false;
    }

    int getId() {
        return id;
    }

    String getTitle() {
        return title;
    }

    boolean isDone() {
        return done;
    }

    void finish() {
        done = true;
    }
}

class TodoRepository {
    Todo[] todos = new Todo[10];
    int count = 0;
    int nextId = 1;

    Todo save(String title) {
        Todo todo = new Todo(nextId, title);
        nextId++;
        todos[count] = todo;
        count++;
        return todo;
    }

    Todo[] findAll() {
        Todo[] result = new Todo[count];
        for (int i = 0; i < count; i++) {
            result[i] = todos[i];
        }
        return result;
    }
}

public class Main {
    public static void main(String[] args) {
        TodoRepository repository = new TodoRepository();
        repository.save("買い物");
        Todo homework = repository.save("宿題");
        homework.finish();
        Todo[] all = repository.findAll();
        for (int i = 0; i < all.length; i++) {
            String mark = all[i].isDone() ? "[x]" : "[ ]";
            System.out.println(all[i].getId() + ". " + mark + " " + all[i].getTitle());
        }
    }
}`,
      runnable: true,
      result: `1. [ ] 買い物
2. [x] 宿題`,
      points: [
        '完成形は Controller / Repository / Entity / View の役割分担で動く',
        '一覧はGET、追加はPOSTのようにパスとメソッドで振り分ける',
        '入力チェックと追加後のリダイレクトまで含める',
        '永続化すると再起動してもデータが残る',
        'IDは保存時に採番し、各データを特定できるようにする',
      ],
    },
    questions: [
      q({ id: 'c2-l15-q1', mode: 'knowledge', diff: '入門', type: 'choice',
        prompt: '完成形のTODOアプリで、一覧表示のリクエストとして適切なものはどれですか。',
        choices: ['GET /todos', 'POST /todos', 'GET /delete', 'リクエストは不要'],
        answer: 'GET /todos',
        exp: '取得はGET、追加はPOSTです。一覧表示はGET /todos が一般的です。' }),
      q({ id: 'c2-l15-q2', mode: 'knowledge', diff: '入門', type: 'truefalse',
        prompt: 'ControllerはRepositoryを通じてTODOを保存・取得する。',
        choices: TF, answer: '正しい',
        exp: '保存・取得の詳細はRepositoryが担当し、Controllerは依頼するだけです。' }),
      q({ id: 'c2-l15-q3', mode: 'knowledge', diff: '基礎', type: 'choice',
        prompt: 'TODOアプリの部品と役割の組み合わせとして正しいものはどれですか。',
        choices: ['Entity=データ1件分、Repository=保存・取得、Controller=受け付け、View=表示', 'Entity=表示、Repository=受け付け、Controller=保存、View=データ', 'Entity=保存、Repository=表示、Controller=データ、View=受け付け', 'すべて同じ役割'],
        answer: 'Entity=データ1件分、Repository=保存・取得、Controller=受け付け、View=表示',
        exp: 'この役割分担がMVCとRepositoryの考え方のまとめです。' }),
      q({ id: 'c2-l15-q4', mode: 'reading', diff: '基礎', type: 'choice',
        prompt: '教材のコードの実行結果の2行目はどれですか。',
        choices: ['2. [x] 宿題', '2. [ ] 宿題', '1. [x] 買い物', '2. [x] 買い物'],
        answer: '2. [x] 宿題',
        exp: '宿題はID=2で、finish() により完了になっているので [x] と表示されます。' }),
      q({ id: 'c2-l15-q5', mode: 'reading', diff: '応用', type: 'choice',
        prompt: '次のコードを実行すると、何が表示されますか。',
        code: `class IdGenerator {
    int nextId = 1;

    int next() {
        int id = nextId;
        nextId++;
        return id;
    }
}

public class Main {
    public static void main(String[] args) {
        IdGenerator gen = new IdGenerator();
        System.out.println(gen.next() + "," + gen.next() + "," + gen.next());
    }
}`,
        choices: ['1,2,3', '0,1,2', '1,1,1', '3,2,1'],
        answer: '1,2,3',
        exp: '呼ぶたびに今のIDを返してから1増やすので、1、2、3の順に採番されます。' }),
      q({ id: 'c2-l15-q6', mode: 'create', diff: '基礎', type: 'fill',
        prompt: 'Repositoryに新しいTODOを保存する呼び出しを完成させてください。空欄に入るメソッド名を答えてください。',
        code: `Todo todo = repository.____("買い物");`,
        answer: 'save',
        exp: 'save がIDを採番して保存し、作られたTodoを返します。' }),
      q({ id: 'c2-l15-q7', mode: 'knowledge', diff: '発展', type: 'choice',
        prompt: '完成したTODOアプリをさらに発展させる方向として適切なものはどれですか。',
        choices: ['完了・削除の機能や、データベースへの永続化を追加する', 'Controllerに全部の処理を移す', '入力チェックをなくす', 'IDをなくす'],
        answer: '完了・削除の機能や、データベースへの永続化を追加する',
        exp: '役割分担を保ったまま、機能追加や保存方法の変更ができます。' }),
    ],
    challenge: {
      title: 'TODOアプリの中核を完成させよう',
      description:
        'EntityとRepositoryを組み合わせたTODOアプリの中核を作ってください。Todo クラス（id・title・done、getter、finish）と TodoRepository クラス（save でIDを採番して保存、findAll で全件取得）を用意し、main で「買い物」「宿題」「掃除」を保存して、宿題を完了にしてから一覧を表示してください。出力には「1. [ ] 買い物」「2. [x] 宿題」「3. [ ] 掃除」が含まれるようにしてください。',
      starter: `class Todo {
    private int id;
    private String title;
    private boolean done;

    Todo(int id, String title) {
        this.id = id;
        this.title = title;
        this.done = false;
    }

    int getId() {
        return id;
    }

    String getTitle() {
        return title;
    }

    boolean isDone() {
        return done;
    }

    void finish() {
        done = true;
    }
}

class TodoRepository {
    Todo[] todos = new Todo[10];
    int count = 0;
    int nextId = 1;

    Todo save(String title) {
        // IDを採番して保存し、作ったTodoを返してください
        // （下は仮の実装です。保存と採番を完成させてください）
        return new Todo(nextId, title);
    }

    Todo[] findAll() {
        // 保存済みの分だけの配列を返してください
        return new Todo[0];
    }
}

public class Main {
    public static void main(String[] args) {
        TodoRepository repository = new TodoRepository();
        repository.save("買い物");
        Todo homework = repository.save("宿題");
        repository.save("掃除");
        homework.finish();
        Todo[] all = repository.findAll();
        for (int i = 0; i < all.length; i++) {
            String mark = all[i].isDone() ? "[x]" : "[ ]";
            System.out.println(all[i].getId() + ". " + mark + " " + all[i].getTitle());
        }
    }
}`,
      expectedIncludes: ['1. [ ] 買い物', '2. [x] 宿題', '3. [ ] 掃除'],
    },
  },
];
