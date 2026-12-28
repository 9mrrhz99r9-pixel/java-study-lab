// コース1 項目5〜15の教材・問題・課題データ。
// 既存の項目1〜4（data.js）と同じ形式。問題ID・レッスンIDは追加のみで変更しない。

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

export const COURSE1_LESSONS_05_08 = [
  {
    id: 'c1-l05',
    title: '引数付きコンストラクタ・オーバーロード',
    material: {
      overview:
        '同じ名前でも引数の型・個数・順番が違えば、コンストラクタやメソッドを複数定義できます。これをオーバーロードと言います。作り方の選択肢を増やせます。',
      explanation:
        'オーバーロードでは、呼び出し時に渡した引数に合う定義が自動で選ばれます。区別できるのは引数の型・個数・順番だけで、戻り値の型だけが違う定義は作れません。コンストラクタを1つでも定義すると、引数なしのコンストラクタは自動では用意されなくなるため、必要なら自分で書きます。別のコンストラクタを呼ぶ this(...) は、コンストラクタの最初の文に書きます。これを使うと初期化処理を1か所にまとめられます。',
      analogy:
        'オーバーロードは、同じ「注文」という名前でも「注文（商品名）」「注文（商品名、個数）」のように、伝える情報の量で受け付け方が変わる窓口のようなものです。',
      diagram: `new Book()                → Book()
new Book("Java入門")      → Book(String)
new Book("Java入門", 2500) → Book(String, int)
        引数の型・個数で呼ばれる定義が決まる`,
      code: `class Book {
    String title;
    int price;

    Book() {
        this("無題", 0);
    }

    Book(String title) {
        this(title, 1000);
    }

    Book(String title, int price) {
        this.title = title;
        this.price = price;
    }

    void show() {
        System.out.println(title + "は" + price + "円");
    }
}

public class Main {
    public static void main(String[] args) {
        Book a = new Book();
        Book b = new Book("Java入門");
        Book c = new Book("Python入門", 2000);
        a.show();
        b.show();
        c.show();
    }
}`,
      result: `無題は0円
Java入門は1000円
Python入門は2000円`,
      points: [
        'オーバーロードは、引数の型・個数・順番が違う同名の定義を複数作ること',
        '戻り値の型だけが違う定義はオーバーロードにならない',
        'コンストラクタを定義すると、引数なしコンストラクタは自動で用意されなくなる',
        'this(...) で別のコンストラクタを呼べる。書く位置は最初の文',
        'メソッドも同じルールでオーバーロードできる',
      ],
    },
    questions: [
      q({ id: 'c1-l05-q1', mode: 'knowledge', diff: '入門', type: 'choice',
        prompt: 'オーバーロードの説明として正しいものはどれですか。',
        choices: ['同じ名前で引数の異なるメソッドやコンストラクタを複数定義すること', 'メソッドを何度も呼び出すこと', 'クラスを複数作ること', '変数に何度も代入すること'],
        answer: '同じ名前で引数の異なるメソッドやコンストラクタを複数定義すること',
        exp: '引数の型・個数・順番が違えば、同じ名前の定義を複数持てます。呼び出し時の引数で、使う定義が決まります。' }),
      q({ id: 'c1-l05-q2', mode: 'knowledge', diff: '入門', type: 'truefalse',
        prompt: '戻り値の型だけが違う2つのメソッドは、オーバーロードとして両方定義できる。',
        choices: TF, answer: '誤り',
        exp: '呼び出し側からは戻り値の型だけでは区別できないため、戻り値の型だけが違う定義は作れません。引数の違いが必要です。' }),
      q({ id: 'c1-l05-q3', mode: 'knowledge', diff: '基礎', type: 'choice',
        prompt: 'Book(String title) というコンストラクタだけを定義したクラスで、new Book() と書くとどうなりますか。',
        choices: ['自動で用意された引数なしコンストラクタが呼ばれる', 'エラーになる（引数なしコンストラクタが存在しない）', 'Book(String) が null で呼ばれる', '何も起きない'],
        answer: 'エラーになる（引数なしコンストラクタが存在しない）',
        exp: 'コンストラクタを1つでも定義すると、引数なしコンストラクタは自動で用意されなくなります。必要なら自分で定義します。' }),
      q({ id: 'c1-l05-q4', mode: 'reading', diff: '基礎', type: 'choice',
        prompt: '次のコードを実行すると、何が表示されますか。',
        code: `class Calc {
    int add(int a, int b) { return a + b; }
    int add(int a, int b, int c) { return a + b + c; }
}

public class Main {
    public static void main(String[] args) {
        Calc calc = new Calc();
        System.out.println(calc.add(1, 2) + "," + calc.add(1, 2, 3));
    }
}`,
        choices: ['3,6', '6,3', '3,3', 'エラーになる'],
        answer: '3,6',
        exp: '引数が2つの呼び出しでは add(int, int)、3つの呼び出しでは add(int, int, int) が選ばれます。' }),
      q({ id: 'c1-l05-q5', mode: 'reading', diff: '応用', type: 'choice',
        prompt: '次のコードを実行すると、何が表示されますか。',
        code: `class Item {
    String name;
    int price;

    Item(String name) {
        this(name, 500);
    }

    Item(String name, int price) {
        this.name = name;
        this.price = price;
    }
}

public class Main {
    public static void main(String[] args) {
        Item item = new Item("ペン");
        System.out.println(item.name + "は" + item.price + "円");
    }
}`,
        choices: ['ペンは500円', 'ペンは0円', 'nullは500円', 'エラーになる'],
        answer: 'ペンは500円',
        exp: 'this(name, 500) で引数2つのコンストラクタが呼ばれ、name に「ペン」、price に 500 が入ります。' }),
      q({ id: 'c1-l05-q6', mode: 'knowledge', diff: '発展', type: 'choice',
        prompt: 'void show(int a) と void show(double a) を定義し、show(10) と呼ぶとどちらが呼ばれますか。',
        choices: ['show(double)', 'show(int)', '両方呼ばれる', 'あいまいでエラーになる'],
        answer: 'show(int)',
        exp: '10 は int 型のリテラルなので、型がぴったり合う show(int) が選ばれます。show(10.0) なら show(double) です。' }),
      q({ id: 'c1-l05-q7', mode: 'create', diff: '応用', type: 'fill',
        prompt: '引数1つのコンストラクタから、引数2つのコンストラクタを呼ぶコードを完成させてください。空欄に入るキーワードを答えてください。',
        code: `Book(String title) {
    ____(title, 1000);
}`,
        answer: 'this',
        exp: '同じクラスの別のコンストラクタは this(...) で呼びます。コンストラクタの最初の文に書く必要があります。' }),
    ],
    challenge: {
      title: '作り方を選べる商品クラスを作ろう',
      description:
        'Product クラスに、引数なし・名前だけ・名前と価格の3つのコンストラクタをオーバーロードで作ってください。名前だけの場合は価格を 1000 円とし、引数なしの場合は名前を「未定」、価格を 0 円としてください。main では3つの作り方でインスタンスを作り、「名前は価格円」の形で表示してください。出力には「未定は0円」「ノートは1000円」「ペンは150円」が含まれるようにしてください。',
      starter: `class Product {
    String name;
    int price;

    // ここに3つのコンストラクタを作ってください

    void show() {
        System.out.println(name + "は" + price + "円");
    }
}

public class Main {
    public static void main(String[] args) {
        // 3つの作り方で作って表示してください
        System.out.println("まだできていません");
    }
}`,
      expectedIncludes: ['未定は0円', 'ノートは1000円', 'ペンは150円'],
    },
  },
  {
    id: 'c1-l06',
    title: 'カプセル化',
    material: {
      overview:
        'カプセル化は、フィールドを private にして外部から直接触れないようにし、メソッド経由でだけ読み書きさせる設計です。不正な値が入るのを防げます。',
      explanation:
        'フィールドに private を付けると、そのクラスの中からしかアクセスできません。値を読むための getter（get〜）と、値を設定するための setter（set〜）を用意し、setter の中で値のチェックを行います。例えば残高が負にならないよう、入金・出金メソッドで金額を確認してから変更します。こうすると、インスタンスが常に正しい状態を保ちやすくなり、内部の持ち方を変えても外側のコードを直さずに済みます。',
      analogy:
        'カプセル化は銀行口座のようなものです。金庫（フィールド）を直接開けることはできず、窓口（メソッド）を通して入金・出金します。窓口で金額を確認するので、残高がおかしな値になりません。',
      diagram: `外部のコード ──→ deposit(1000) ──→ [private int balance]
              ──→ getBalance()  ──→ 値を読むだけ
外部から balance に直接代入することはできない`,
      code: `class BankAccount {
    private int balance;

    BankAccount(int balance) {
        this.balance = balance;
    }

    int getBalance() {
        return balance;
    }

    void deposit(int amount) {
        if (amount > 0) {
            balance += amount;
        }
    }

    void withdraw(int amount) {
        if (amount > 0 && amount <= balance) {
            balance -= amount;
        } else {
            System.out.println("引き出せません");
        }
    }
}

public class Main {
    public static void main(String[] args) {
        BankAccount account = new BankAccount(1000);
        account.deposit(500);
        account.withdraw(300);
        account.withdraw(5000);
        System.out.println("残高は" + account.getBalance() + "円");
    }
}`,
      result: `引き出せません
残高は1200円`,
      points: [
        'private を付けたフィールドは、そのクラスの中からしかアクセスできない',
        'getter で値を読み、setter や操作メソッドで値を変更する',
        'メソッドの中で値のチェックをすることで、不正な状態を防げる',
        '内部の実装を変えても、メソッドの使い方さえ同じなら外側は影響を受けない',
        'フィールドを public にして自由に書き換えられる状態は避ける',
      ],
    },
    questions: [
      q({ id: 'c1-l06-q1', mode: 'knowledge', diff: '入門', type: 'choice',
        prompt: 'フィールドに private を付けるとどうなりますか。',
        choices: ['そのクラスの中からしかアクセスできなくなる', '値が自動で暗号化される', 'どこからでもアクセスできるようになる', 'フィールドが削除される'],
        answer: 'そのクラスの中からしかアクセスできなくなる',
        exp: 'private はアクセスをそのクラス内に限定します。外部からは getter / setter などのメソッド経由で扱います。' }),
      q({ id: 'c1-l06-q2', mode: 'knowledge', diff: '入門', type: 'truefalse',
        prompt: 'カプセル化では、フィールドを隠してメソッド経由で操作させることで、不正な値が入るのを防ぎやすくする。',
        choices: TF, answer: '正しい',
        exp: 'メソッドの中で値の範囲などをチェックできるため、インスタンスが常に正しい状態を保ちやすくなります。' }),
      q({ id: 'c1-l06-q3', mode: 'knowledge', diff: '基礎', type: 'choice',
        prompt: 'getter と setter の役割として正しいものはどれですか。',
        choices: ['getter は値を読み、setter は値を設定する', 'getter は値を設定し、setter は値を読む', 'どちらも値を削除する', 'どちらもコンストラクタの一種である'],
        answer: 'getter は値を読み、setter は値を設定する',
        exp: 'getBalance() のように値を返すのが getter、setBalance(int) のように値を受け取って設定するのが setter です。' }),
      q({ id: 'c1-l06-q4', mode: 'reading', diff: '基礎', type: 'choice',
        prompt: '次のコードを実行すると、何が表示されますか。',
        code: `class Counter {
    private int count = 0;

    void increment() {
        count++;
    }

    int getCount() {
        return count;
    }
}

public class Main {
    public static void main(String[] args) {
        Counter c = new Counter();
        c.increment();
        c.increment();
        System.out.println(c.getCount());
    }
}`,
        choices: ['2', '0', '1', 'エラーになる'],
        answer: '2',
        exp: 'increment() が2回呼ばれて count は 2 になり、getCount() がその値を返します。' }),
      q({ id: 'c1-l06-q5', mode: 'reading', diff: '応用', type: 'choice',
        prompt: '次のコードを実行すると、何が表示されますか。',
        code: `class BankAccount {
    private int balance = 1000;

    void deposit(int amount) {
        if (amount > 0) {
            balance += amount;
        }
    }

    int getBalance() {
        return balance;
    }
}

public class Main {
    public static void main(String[] args) {
        BankAccount a = new BankAccount();
        a.deposit(-500);
        a.deposit(200);
        System.out.println(a.getBalance());
    }
}`,
        choices: ['1200', '700', '1000', '500'],
        answer: '1200',
        exp: '負の入金 -500 はチェックで弾かれ、200 の入金だけが反映されます。1000 + 200 = 1200 です。' }),
      q({ id: 'c1-l06-q6', mode: 'knowledge', diff: '発展', type: 'choice',
        prompt: 'private なフィールド balance を持つ BankAccount に対して、Main クラスから account.balance = -100; と書くとどうなりますか。',
        choices: ['コンパイルエラーになる', '残高が -100 になる', '自動で 0 に直される', '警告が出るが実行できる'],
        answer: 'コンパイルエラーになる',
        exp: 'private フィールドにはクラスの外からアクセスできません。値を変えるには、チェック付きのメソッドを用意します。' }),
      q({ id: 'c1-l06-q7', mode: 'create', diff: '応用', type: 'fill',
        prompt: 'フィールドを外部から直接触れないようにするコードを完成させてください。空欄に入るキーワードを答えてください。',
        code: `class BankAccount {
    ____ int balance;
}`,
        answer: 'private',
        exp: 'private を付けると、そのクラスの中からしかアクセスできなくなります。' }),
    ],
    challenge: {
      title: '不正な値を防ぐ口座クラスを作ろう',
      description:
        'BankAccount クラスを作り、private な balance フィールド、コンストラクタ、getBalance メソッド、deposit メソッド（0以下の金額は無視）、withdraw メソッド（残高を超える金額は引き出さず「引き出せません」と表示）を実装してください。main では残高1000円で作り、500円入金、2000円出金を試し、最後に「残高は1500円」と表示してください。出力には「引き出せません」と「残高は1500円」が含まれるようにしてください。',
      starter: `class BankAccount {
    private int balance;

    // コンストラクタ、getBalance、deposit、withdraw を作ってください
}

public class Main {
    public static void main(String[] args) {
        // 残高1000円で作り、500円入金、2000円出金を試してください
        System.out.println("まだできていません");
    }
}`,
      expectedIncludes: ['引き出せません', '残高は1500円'],
    },
  },
  {
    id: 'c1-l07',
    title: 'カプセル化の演習',
    material: {
      overview:
        'カプセル化を実際のクラス設計で練習します。値の範囲チェックや、状態に応じた判定メソッドを組み合わせます。',
      explanation:
        '設計の手順は、まず守りたいデータを private フィールドにし、次に読み取り用の getter と、チェック付きの setter・操作メソッドを用意することです。点数のように範囲が決まっている値は、setter で 0〜100 の範囲に収めます。また「合格かどうか」のような判定は、フィールドを外に公開せず、判定メソッドとしてクラスの中に置くと、判定ルールを1か所で管理できます。',
      analogy:
        '温度設定付きのエアコンのようなものです。設定温度はリモコン（setter）で変えますが、16度〜30度の範囲外は受け付けません。内部の仕組みを知らなくても安全に使えます。',
      diagram: `setScore(120) → setter が範囲チェック → score は 100 に収まる
isPassed()    → クラスの中で判定 → true / false を返す`,
      code: `class Student {
    private String name;
    private int score;

    Student(String name) {
        this.name = name;
        this.score = 0;
    }

    String getName() {
        return name;
    }

    int getScore() {
        return score;
    }

    void setScore(int score) {
        if (score < 0) {
            this.score = 0;
        } else if (score > 100) {
            this.score = 100;
        } else {
            this.score = score;
        }
    }

    boolean isPassed() {
        return score >= 60;
    }
}

public class Main {
    public static void main(String[] args) {
        Student s = new Student("佐藤");
        s.setScore(120);
        System.out.println(s.getName() + "さんは" + s.getScore() + "点");
        System.out.println(s.isPassed() ? "合格" : "不合格");
    }
}`,
      result: `佐藤さんは100点
合格`,
      points: [
        '守りたいデータは private フィールドにする',
        'setter で値の範囲をチェックし、不正な値を収めるか弾く',
        '判定ルールはクラス内のメソッドに置き、1か所で管理する',
        'getter だけ用意して setter を用意しなければ、読み取り専用にできる',
        'コンストラクタでも初期値のチェックを行うと安全',
      ],
    },
    questions: [
      q({ id: 'c1-l07-q1', mode: 'knowledge', diff: '入門', type: 'choice',
        prompt: '点数（0〜100点）を管理するクラスで、最も安全な設計はどれですか。',
        choices: ['フィールドを public にして自由に代入させる', 'フィールドを private にし、範囲チェック付きの setter で設定させる', '点数を文字列で持つ', '点数を static にする'],
        answer: 'フィールドを private にし、範囲チェック付きの setter で設定させる',
        exp: 'private にして setter でチェックすれば、120点や -10点のような不正な値が入るのを防げます。' }),
      q({ id: 'c1-l07-q2', mode: 'knowledge', diff: '基礎', type: 'truefalse',
        prompt: 'getter だけを用意し setter を用意しなければ、そのフィールドは外部から読み取り専用にできる。',
        choices: TF, answer: '正しい',
        exp: '外部から値を変える手段がなければ読み取り専用になります。コンストラクタでだけ初期値を決める設計もよく使われます。' }),
      q({ id: 'c1-l07-q3', mode: 'reading', diff: '基礎', type: 'choice',
        prompt: '教材の Student クラスで setScore(-30) を呼んだ後、getScore() は何を返しますか。',
        choices: ['0', '-30', '30', '100'],
        answer: '0',
        exp: 'setter が負の値を 0 に収めるため、score は 0 になります。' }),
      q({ id: 'c1-l07-q4', mode: 'reading', diff: '応用', type: 'choice',
        prompt: '次のコードを実行すると、何が表示されますか。',
        code: `class Student {
    private int score;

    void setScore(int score) {
        if (score >= 0 && score <= 100) {
            this.score = score;
        }
    }

    int getScore() {
        return score;
    }
}

public class Main {
    public static void main(String[] args) {
        Student s = new Student();
        s.setScore(80);
        s.setScore(150);
        System.out.println(s.getScore());
    }
}`,
        choices: ['80', '150', '100', '0'],
        answer: '80',
        exp: '150 は範囲外なので setter が代入しません。前に設定した 80 のままです。「収める」方式と「弾く」方式の違いに注意しましょう。' }),
      q({ id: 'c1-l07-q5', mode: 'knowledge', diff: '応用', type: 'choice',
        prompt: '「合格かどうか」の判定を isPassed() メソッドとしてクラス内に置く利点はどれですか。',
        choices: ['判定ルールを変更するとき、直す場所が1か所で済む', 'プログラムが必ず高速になる', 'フィールドが不要になる', 'コンストラクタが不要になる'],
        answer: '判定ルールを変更するとき、直す場所が1か所で済む',
        exp: '合格ラインを 60 点から 70 点に変える場合も、isPassed() の中だけを直せば済みます。' }),
      q({ id: 'c1-l07-q6', mode: 'knowledge', diff: '発展', type: 'choice',
        prompt: 'コンストラクタで受け取った初期値にもチェックを入れる理由として最も適切なものはどれですか。',
        choices: ['作られた直後から不正な状態のインスタンスを防ぐため', 'コンストラクタを速くするため', 'getter を不要にするため', 'フィールドを public にするため'],
        answer: '作られた直後から不正な状態のインスタンスを防ぐため',
        exp: 'setter だけでなくコンストラクタでもチェックすれば、どの経路で作っても正しい状態から始まります。' }),
      q({ id: 'c1-l07-q7', mode: 'create', diff: '基礎', type: 'fill',
        prompt: 'score フィールドの getter を完成させてください。空欄に入るキーワードを答えてください。',
        code: `int getScore() {
    ____ score;
}`,
        answer: 'return',
        exp: 'getter はフィールドの値を return で返します。' }),
    ],
    challenge: {
      title: '在庫を守る商品クラスを作ろう',
      description:
        'Product クラスを作り、private な name と stock フィールド、名前と在庫数を受け取るコンストラクタ（在庫が負なら 0 にする）、getStock メソッド、sell メソッド（在庫以上の個数は売らず「在庫が足りません」と表示し、売れたら在庫を減らす）を実装してください。main では在庫5個の「ペン」を作り、3個売り、次に4個売ろうとして、最後に「在庫は2個」と表示してください。出力には「在庫が足りません」と「在庫は2個」が含まれるようにしてください。',
      starter: `class Product {
    private String name;
    private int stock;

    // コンストラクタ、getStock、sell を作ってください
}

public class Main {
    public static void main(String[] args) {
        // 在庫5個のペンを作り、3個売り、4個売ろうとしてください
        System.out.println("まだできていません");
    }
}`,
      expectedIncludes: ['在庫が足りません', '在庫は2個'],
    },
  },
  {
    id: 'c1-l08',
    title: 'クラスの総合演習',
    material: {
      overview:
        'クラス・インスタンス・コンストラクタ・カプセル化・メソッドを組み合わせて、少し大きなプログラムを作る練習をします。',
      explanation:
        '総合演習では、1つのクラスに「データ（private フィールド）」「初期化（コンストラクタ）」「操作と判定（メソッド）」をそろえ、複数のインスタンスを配列に入れて繰り返し処理します。設計のコツは、クラスが責任を持つ処理をそのクラスの中に置くことです。例えば平均点の計算は Student クラスの中に置き、Main はインスタンスを作って結果を表示するだけにします。',
      analogy:
        'クラスは部品、プログラム全体は部品を組み合わせた機械です。部品ごとに役割がはっきりしていれば、機械が大きくなっても見通しがよくなります。',
      diagram: `Student[] students = { 佐藤, 鈴木, 高橋 }
   ↓ for文で1人ずつ
各 Student が自分の平均点を計算して表示する`,
      code: `class Student {
    private String name;
    private int[] scores;

    Student(String name, int[] scores) {
        this.name = name;
        this.scores = scores;
    }

    String getName() {
        return name;
    }

    double average() {
        int sum = 0;
        for (int score : scores) {
            sum += score;
        }
        return (double) sum / scores.length;
    }
}

public class Main {
    public static void main(String[] args) {
        Student[] students = {
            new Student("佐藤", new int[]{80, 90, 70}),
            new Student("鈴木", new int[]{60, 75, 85}),
            new Student("高橋", new int[]{100, 95, 90})
        };
        for (Student s : students) {
            System.out.println(s.getName() + "さんの平均は" + s.average() + "点");
        }
    }
}`,
      result: `佐藤さんの平均は80.0点
鈴木さんの平均は73.33333333333333点
高橋さんの平均は95.0点`,
      points: [
        'クラスにデータ・初期化・操作をそろえて責任を持たせる',
        'インスタンスを配列に入れると、繰り返しでまとめて処理できる',
        '平均の計算のような処理は、そのデータを持つクラスの中に置く',
        'Main はインスタンスの作成と表示など、全体の流れを担当する',
        '小数で割り算したいときは (double) にキャストしてから割る',
      ],
    },
    questions: [
      q({ id: 'c1-l08-q1', mode: 'knowledge', diff: '入門', type: 'choice',
        prompt: 'Student クラスのインスタンスを複数まとめて扱う書き方として正しいものはどれですか。',
        choices: ['Student[] students = new Student[3];', 'Student students = new Student[3];', 'array Student students;', 'Student<3> students;'],
        answer: 'Student[] students = new Student[3];',
        exp: 'クラス型の配列も、int[] と同じ書き方で作れます。各要素に new Student(...) で作ったインスタンスを入れます。' }),
      q({ id: 'c1-l08-q2', mode: 'reading', diff: '基礎', type: 'choice',
        prompt: '次のコードを実行すると、何が表示されますか。',
        code: `class Item {
    String name;
    int price;

    Item(String name, int price) {
        this.name = name;
        this.price = price;
    }
}

public class Main {
    public static void main(String[] args) {
        Item[] items = {
            new Item("ペン", 100),
            new Item("ノート", 200)
        };
        int total = 0;
        for (Item item : items) {
            total += item.price;
        }
        System.out.println(total);
    }
}`,
        choices: ['300', '200', '100', '2'],
        answer: '300',
        exp: '配列の各要素の price（100 と 200）を合計するので 300 になります。' }),
      q({ id: 'c1-l08-q3', mode: 'knowledge', diff: '基礎', type: 'truefalse',
        prompt: '平均点の計算は、点数データを持つ Student クラスの中にメソッドとして置くのが自然な設計である。',
        choices: TF, answer: '正しい',
        exp: 'データと、そのデータを使う処理を同じクラスに置くと、責任がはっきりして修正しやすくなります。' }),
      q({ id: 'c1-l08-q4', mode: 'reading', diff: '応用', type: 'choice',
        prompt: 'int sum = 7; int count = 2; のとき、(double) sum / count の値はいくつですか。',
        choices: ['3.5', '3.0', '3', 'エラーになる'],
        answer: '3.5',
        exp: 'sum を double にキャストしてから割るので、小数の割り算になり 3.5 です。キャストしないと整数の割り算で 3 になります。' }),
      q({ id: 'c1-l08-q5', mode: 'knowledge', diff: '応用', type: 'choice',
        prompt: 'new Student[3] で配列を作った直後、各要素には何が入っていますか。',
        choices: ['null（まだインスタンスは作られていない）', '空の Student インスタンス', '0', '空文字列'],
        answer: 'null（まだインスタンスは作られていない）',
        exp: '配列を作っただけでは要素のインスタンスは作られません。各要素に new で作ったインスタンスを入れる必要があります。' }),
      q({ id: 'c1-l08-q6', mode: 'knowledge', diff: '発展', type: 'choice',
        prompt: '要素が null のまま students[0].getName() を呼ぶとどうなりますか。',
        choices: ['NullPointerException が発生する', '空文字列が返る', '自動でインスタンスが作られる', '何も起きない'],
        answer: 'NullPointerException が発生する',
        exp: 'null に対してメソッドを呼ぶと NullPointerException という実行時エラーになります。要素にインスタンスを入れてから使いましょう。' }),
      q({ id: 'c1-l08-q7', mode: 'create', diff: '基礎', type: 'fill',
        prompt: 'Student の配列を拡張for文で回すコードを完成させてください。空欄に入る記号を答えてください。',
        code: `for (Student s ____ students) {
    System.out.println(s.getName());
}`,
        answer: ':',
        exp: '拡張for文は for (型 変数名 : 配列) の形で書きます。' }),
    ],
    challenge: {
      title: '買い物かごの合計を計算しよう',
      description:
        'Item クラス（private な name と price、コンストラクタ、getName と getPrice）を用意したうえで、main で「ペン」100円、「ノート」200円、「消しゴム」80円の3つのインスタンスを配列に入れ、各商品を「名前: 価格円」の形で表示し、最後に「合計は380円」と表示してください。出力には「ペン: 100円」「ノート: 200円」「消しゴム: 80円」「合計は380円」が含まれるようにしてください。',
      starter: `class Item {
    private String name;
    private int price;

    // コンストラクタ、getName、getPrice を作ってください
}

public class Main {
    public static void main(String[] args) {
        // 3つの商品を配列に入れて表示し、合計を出してください
        System.out.println("まだできていません");
    }
}`,
      expectedIncludes: ['ペン: 100円', 'ノート: 200円', '消しゴム: 80円', '合計は380円'],
    },
  },
];

export const COURSE1_LESSONS_09_11 = [
  {
    id: 'c1-l09',
    title: '継承・extends',
    material: {
      overview:
        '継承は、既にあるクラスのフィールドやメソッドを引き継いで、新しいクラスを作る仕組みです。共通部分を親クラスにまとめられます。',
      explanation:
        'class Dog extends Animal と書くと、Dog は Animal のフィールドやメソッドを引き継ぎます。引き継ぐ側を子クラス（サブクラス）、引き継がれる側を親クラス（スーパークラス）と呼びます。「Dog は Animal の一種である（is-a関係）」ときに使うのが基本です。Javaでは親クラスは1つだけ指定できます。親クラスの private なメンバーには子クラスから直接アクセスできないため、子クラスでも使いたいものは protected や public にするか、getter を用意します。',
      analogy:
        '継承は「動物」という大きな分類の中に「犬」という分類があるようなものです。犬は動物としての性質（名前がある、鳴く）を引き継ぎつつ、犬ならではの性質を追加できます。',
      diagram: `Animal（親クラス）: name、introduce()
   ↑ extends
Dog（子クラス）: name と introduce() を引き継ぐ ＋ fetch() を追加`,
      code: `class Animal {
    protected String name;

    void introduce() {
        System.out.println("私は" + name + "です");
    }
}

class Dog extends Animal {
    Dog(String name) {
        this.name = name;
    }

    void fetch() {
        System.out.println(name + "がボールを取ってきた");
    }
}

public class Main {
    public static void main(String[] args) {
        Dog dog = new Dog("ポチ");
        dog.introduce();
        dog.fetch();
    }
}`,
      result: `私はポチです
ポチがボールを取ってきた`,
      points: [
        'extends で親クラスを指定して継承する',
        '子クラスは親クラスのフィールドやメソッドを引き継ぐ',
        '「子は親の一種である（is-a関係）」ときに使う',
        'Javaで指定できる親クラスは1つだけ',
        '親クラスの private メンバーには子クラスから直接アクセスできない',
      ],
    },
    questions: [
      q({ id: 'c1-l09-q1', mode: 'knowledge', diff: '入門', type: 'choice',
        prompt: 'Dog クラスが Animal クラスを継承する書き方はどれですか。',
        choices: ['class Dog extends Animal', 'class Dog inherits Animal', 'class Animal extends Dog', 'class Dog : Animal'],
        answer: 'class Dog extends Animal',
        exp: '子クラス名の後に extends と親クラス名を書きます。' }),
      q({ id: 'c1-l09-q2', mode: 'knowledge', diff: '入門', type: 'truefalse',
        prompt: 'Javaでは、1つのクラスが複数のクラスを同時に継承できる。',
        choices: TF, answer: '誤り',
        exp: 'Javaのクラス継承は単一継承で、親クラスは1つだけ指定できます。' }),
      q({ id: 'c1-l09-q3', mode: 'knowledge', diff: '基礎', type: 'choice',
        prompt: '継承を使うのが適切な関係はどれですか。',
        choices: ['Dog は Animal の一種である', 'Dog は Owner を持っている', 'Dog は Ball を使う', 'Dog と Cat はどちらもペットである'],
        answer: 'Dog は Animal の一種である',
        exp: '「子は親の一種である」という is-a関係のときに継承を使います。「持っている」関係はフィールドで表します。' }),
      q({ id: 'c1-l09-q4', mode: 'reading', diff: '基礎', type: 'choice',
        prompt: '次のコードを実行すると、何が表示されますか。',
        code: `class Vehicle {
    void run() {
        System.out.println("走ります");
    }
}

class Car extends Vehicle {
    void honk() {
        System.out.println("クラクションを鳴らします");
    }
}

public class Main {
    public static void main(String[] args) {
        Car car = new Car();
        car.run();
        car.honk();
    }
}`,
        choices: ['走ります\nクラクションを鳴らします', 'クラクションを鳴らします\n走ります', '走ります', 'エラーになる'],
        answer: '走ります\nクラクションを鳴らします',
        exp: 'Car は Vehicle の run() を引き継いでいるので、car.run() が呼べます。続けて Car 自身の honk() が呼ばれます。' }),
      q({ id: 'c1-l09-q5', mode: 'knowledge', diff: '応用', type: 'choice',
        prompt: '親クラスの private フィールドについて正しい説明はどれですか。',
        choices: ['子クラスから直接アクセスできない', '子クラスから自由にアクセスできる', '子クラスにコピーされて別物になる', '継承すると public になる'],
        answer: '子クラスから直接アクセスできない',
        exp: 'private メンバーはそのクラス内だけのものです。子クラスでも使いたい場合は protected にするか、getter などを用意します。' }),
      q({ id: 'c1-l09-q6', mode: 'knowledge', diff: '発展', type: 'choice',
        prompt: 'Javaで、親クラスを指定していないクラスは自動的にどのクラスを継承しますか。',
        choices: ['Object', 'String', 'Main', '継承しない'],
        answer: 'Object',
        exp: 'すべてのクラスは Object クラスを継承します。そのため toString() などのメソッドをどのクラスでも使えます。' }),
      q({ id: 'c1-l09-q7', mode: 'create', diff: '基礎', type: 'fill',
        prompt: 'Cat クラスが Animal クラスを継承するコードを完成させてください。空欄に入るキーワードを答えてください。',
        code: `class Cat ____ Animal {
}`,
        answer: 'extends',
        exp: '継承には extends キーワードを使います。' }),
    ],
    challenge: {
      title: '乗り物クラスを継承しよう',
      description:
        'Vehicle クラスに protected な name フィールドと「名前が走ります」と表示する run メソッドを作り、Car クラスが Vehicle を継承して、コンストラクタで名前を受け取り、honk メソッドで「名前がクラクションを鳴らします」と表示できるようにしてください。main では名前「マイカー」の Car を作り、run と honk を呼んでください。出力には「マイカーが走ります」と「マイカーがクラクションを鳴らします」が含まれるようにしてください。',
      starter: `class Vehicle {
    protected String name;

    // run メソッドを作ってください
}

class Car extends Vehicle {
    // コンストラクタと honk メソッドを作ってください
}

public class Main {
    public static void main(String[] args) {
        // Car を作って run と honk を呼んでください
        System.out.println("まだできていません");
    }
}`,
      expectedIncludes: ['マイカーが走ります', 'マイカーがクラクションを鳴らします'],
    },
  },
  {
    id: 'c1-l10',
    title: 'オーバーライド・super',
    material: {
      overview:
        'オーバーライドは、親クラスから引き継いだメソッドを子クラスで書き換えることです。super を使うと親クラスのメソッドやコンストラクタを呼べます。',
      explanation:
        '親クラスと同じ名前・同じ引数のメソッドを子クラスに書くと、そのメソッドが優先して呼ばれます。これがオーバーライドです。メソッドの前に @Override と付けると、書き間違いをコンパイル時に見つけてもらえます。親クラスのメソッドも使いたいときは super.メソッド名() と書きます。また、子クラスのコンストラクタでは super(...) で親クラスのコンストラクタを呼べます。super(...) はコンストラクタの最初の文に書く必要があり、書かない場合は親の引数なしコンストラクタが自動で呼ばれます。',
      analogy:
        'オーバーライドは、親から受け継いだレシピを自分の好みに書き換えるようなものです。元のレシピも残っていて、super と言えば元の作り方も使えます。',
      diagram: `Animal.speak() → 「鳴きます」
Dog.speak()    → super.speak() の後に「ワン！」を追加
dog.speak() を呼ぶと Dog 側が実行される`,
      code: `class Animal {
    protected String name;

    Animal(String name) {
        this.name = name;
    }

    void speak() {
        System.out.println(name + "が鳴きます");
    }
}

class Dog extends Animal {
    Dog(String name) {
        super(name);
    }

    @Override
    void speak() {
        super.speak();
        System.out.println("ワン！");
    }
}

public class Main {
    public static void main(String[] args) {
        Dog dog = new Dog("ポチ");
        dog.speak();
    }
}`,
      result: `ポチが鳴きます
ワン！`,
      points: [
        'オーバーライドは、親と同じ名前・同じ引数のメソッドを子で書き換えること',
        '@Override を付けると書き間違いを検出できる',
        'super.メソッド名() で親クラスのメソッドを呼べる',
        'super(...) で親クラスのコンストラクタを呼ぶ。書く位置は最初の文',
        '引数が違う同名メソッドはオーバーライドではなくオーバーロードになる',
      ],
    },
    questions: [
      q({ id: 'c1-l10-q1', mode: 'knowledge', diff: '入門', type: 'choice',
        prompt: 'オーバーライドの説明として正しいものはどれですか。',
        choices: ['親クラスから引き継いだメソッドを、子クラスで同じ名前・同じ引数で書き換えること', '同じ名前で引数の違うメソッドを複数作ること', 'メソッドを何度も呼び出すこと', '親クラスを削除すること'],
        answer: '親クラスから引き継いだメソッドを、子クラスで同じ名前・同じ引数で書き換えること',
        exp: '引数が違う同名メソッドはオーバーロードです。オーバーライドは親のメソッドを書き換えることです。' }),
      q({ id: 'c1-l10-q2', mode: 'knowledge', diff: '入門', type: 'truefalse',
        prompt: '@Override を付けると、オーバーライドになっていない書き間違いをコンパイル時に見つけてもらえる。',
        choices: TF, answer: '正しい',
        exp: '@Override は「親のメソッドを書き換えている」ことを宣言する注釈で、名前や引数が合っていないとエラーになります。' }),
      q({ id: 'c1-l10-q3', mode: 'knowledge', diff: '基礎', type: 'choice',
        prompt: '子クラスから親クラスの speak メソッドを呼ぶ書き方はどれですか。',
        choices: ['super.speak()', 'parent.speak()', 'this.speak()', 'Animal.speak()'],
        answer: 'super.speak()',
        exp: 'super は親クラスを指します。this.speak() は自分（子クラス）のメソッドを呼びます。' }),
      q({ id: 'c1-l10-q4', mode: 'reading', diff: '基礎', type: 'choice',
        prompt: '次のコードを実行すると、何が表示されますか。',
        code: `class Animal {
    void speak() {
        System.out.println("鳴きます");
    }
}

class Cat extends Animal {
    @Override
    void speak() {
        System.out.println("ニャー");
    }
}

public class Main {
    public static void main(String[] args) {
        Cat cat = new Cat();
        cat.speak();
    }
}`,
        choices: ['ニャー', '鳴きます', '鳴きます\nニャー', 'エラーになる'],
        answer: 'ニャー',
        exp: 'Cat が speak() をオーバーライドしているので、cat.speak() では Cat 側の処理が実行されます。' }),
      q({ id: 'c1-l10-q5', mode: 'reading', diff: '応用', type: 'choice',
        prompt: '次のコードを実行すると、何が表示されますか。',
        code: `class Parent {
    Parent() {
        System.out.println("親のコンストラクタ");
    }
}

class Child extends Parent {
    Child() {
        System.out.println("子のコンストラクタ");
    }
}

public class Main {
    public static void main(String[] args) {
        Child c = new Child();
    }
}`,
        choices: ['親のコンストラクタ\n子のコンストラクタ', '子のコンストラクタ\n親のコンストラクタ', '子のコンストラクタ', '何も表示されない'],
        answer: '親のコンストラクタ\n子のコンストラクタ',
        exp: '子クラスのコンストラクタでは、まず親クラスのコンストラクタが呼ばれてから、子側の処理が実行されます。' }),
      q({ id: 'c1-l10-q6', mode: 'knowledge', diff: '発展', type: 'choice',
        prompt: '親クラスに引数付きコンストラクタしかない場合、子クラスのコンストラクタで必要なことはどれですか。',
        choices: ['super(...) で親のコンストラクタを明示的に呼ぶ', '何も書かなくてよい', 'this(...) を必ず2回書く', '親クラスを継承できない'],
        answer: 'super(...) で親のコンストラクタを明示的に呼ぶ',
        exp: '書かない場合は親の引数なしコンストラクタが自動で呼ばれますが、それが存在しないとエラーになるため、super(...) で明示的に呼びます。' }),
      q({ id: 'c1-l10-q7', mode: 'create', diff: '応用', type: 'fill',
        prompt: '子クラスのコンストラクタから、親クラスのコンストラクタに名前を渡すコードを完成させてください。空欄に入るキーワードを答えてください。',
        code: `Dog(String name) {
    ____(name);
}`,
        answer: 'super',
        exp: '親クラスのコンストラクタは super(...) で呼びます。コンストラクタの最初の文に書きます。' }),
    ],
    challenge: {
      title: '鳴き声を書き換えよう',
      description:
        'Animal クラスに名前を受け取るコンストラクタと「名前が鳴きます」と表示する speak メソッドを作り、Cat クラスが継承して speak をオーバーライドし、親の speak を呼んだ後に「ニャー」と表示するようにしてください。main では名前「タマ」の Cat を作って speak を呼んでください。出力には「タマが鳴きます」と「ニャー」が含まれるようにしてください。',
      starter: `class Animal {
    protected String name;

    // コンストラクタと speak メソッドを作ってください
}

class Cat extends Animal {
    // コンストラクタと、speak のオーバーライドを作ってください
}

public class Main {
    public static void main(String[] args) {
        // Cat を作って speak を呼んでください
        System.out.println("まだできていません");
    }
}`,
      expectedIncludes: ['タマが鳴きます', 'ニャー'],
    },
  },
  {
    id: 'c1-l11',
    title: '継承の応用',
    material: {
      overview:
        '継承を使って、共通部分を親クラスにまとめ、違う部分だけを子クラスで書き換える設計を練習します。toString のオーバーライドも扱います。',
      explanation:
        '例えば従業員には共通して名前と基本給があり、管理職には役職手当が追加されます。共通の計算を親クラスに置き、管理職クラスでオーバーライドして手当を足すと、変更が1か所で済みます。protected は、同じパッケージ内と子クラスからアクセスできる修飾子です。また、Object クラスから引き継いだ toString() をオーバーライドすると、インスタンスを println したときの表示を分かりやすくできます。instanceof を使うと、インスタンスが特定のクラスかどうかを調べられます。',
      analogy:
        '継承の応用は、共通の制服（親クラス）に、役職ごとのバッジ（子クラスの追加部分）を付けるようなものです。制服を変えれば全員に反映されます。',
      diagram: `Employee: name、baseSalary、salary()、toString()
   ↑ extends
Manager: salary() をオーバーライドして手当を加算`,
      code: `class Employee {
    protected String name;
    protected int baseSalary;

    Employee(String name, int baseSalary) {
        this.name = name;
        this.baseSalary = baseSalary;
    }

    int salary() {
        return baseSalary;
    }

    @Override
    public String toString() {
        return name + "さん（給与" + salary() + "円）";
    }
}

class Manager extends Employee {
    private int allowance;

    Manager(String name, int baseSalary, int allowance) {
        super(name, baseSalary);
        this.allowance = allowance;
    }

    @Override
    int salary() {
        return super.salary() + allowance;
    }
}

public class Main {
    public static void main(String[] args) {
        Employee e = new Employee("佐藤", 300000);
        Manager m = new Manager("鈴木", 300000, 50000);
        System.out.println(e);
        System.out.println(m);
        System.out.println(m instanceof Employee);
    }
}`,
      result: `佐藤さん（給与300000円）
鈴木さん（給与350000円）
true`,
      points: [
        '共通部分は親クラス、違う部分は子クラスのオーバーライドで表す',
        'protected は同じパッケージ内と子クラスからアクセスできる',
        'toString() をオーバーライドすると表示内容を分かりやすくできる',
        'instanceof でインスタンスが特定のクラスかどうか調べられる',
        '子クラスのインスタンスは、親クラスの型としても扱える',
      ],
    },
    questions: [
      q({ id: 'c1-l11-q1', mode: 'knowledge', diff: '入門', type: 'choice',
        prompt: 'protected を付けたメンバーにアクセスできる範囲として正しいものはどれですか。',
        choices: ['同じパッケージ内と子クラス', 'そのクラスの中だけ', 'どこからでも', '子クラスだけ'],
        answer: '同じパッケージ内と子クラス',
        exp: 'protected は、同じパッケージ内と、別のパッケージでも子クラスからアクセスできます。' }),
      q({ id: 'c1-l11-q2', mode: 'knowledge', diff: '基礎', type: 'truefalse',
        prompt: 'toString() をオーバーライドすると、System.out.println(インスタンス) の表示内容を変えられる。',
        choices: TF, answer: '正しい',
        exp: 'println はオブジェクトの toString() の結果を表示します。オーバーライドすれば分かりやすい文字列にできます。' }),
      q({ id: 'c1-l11-q3', mode: 'reading', diff: '基礎', type: 'choice',
        prompt: '教材の Manager クラスで、基本給300000円・手当50000円の salary() はいくらを返しますか。',
        choices: ['350000', '300000', '50000', '250000'],
        answer: '350000',
        exp: 'super.salary() の 300000 に手当 50000 を足すので 350000 です。' }),
      q({ id: 'c1-l11-q4', mode: 'reading', diff: '応用', type: 'choice',
        prompt: '次のコードを実行すると、何が表示されますか。',
        code: `class Animal {
}

class Dog extends Animal {
}

public class Main {
    public static void main(String[] args) {
        Animal a = new Dog();
        System.out.println(a instanceof Dog);
        System.out.println(a instanceof Animal);
    }
}`,
        choices: ['true\ntrue', 'true\nfalse', 'false\ntrue', 'false\nfalse'],
        answer: 'true\ntrue',
        exp: '実際に作られたのは Dog なので instanceof Dog は true です。Dog は Animal の一種でもあるので、instanceof Animal も true です。' }),
      q({ id: 'c1-l11-q5', mode: 'knowledge', diff: '応用', type: 'choice',
        prompt: '共通の計算を親クラスに置き、子クラスで差分だけをオーバーライドする利点はどれですか。',
        choices: ['共通部分を変更するとき、直す場所が1か所で済む', 'クラス数が必ず減る', 'コンストラクタが不要になる', 'フィールドが自動で private になる'],
        answer: '共通部分を変更するとき、直す場所が1か所で済む',
        exp: '共通処理を親にまとめると、修正や仕様変更を1か所で行えます。' }),
      q({ id: 'c1-l11-q6', mode: 'knowledge', diff: '発展', type: 'choice',
        prompt: 'Animal 型の変数 a に Dog のインスタンスが入っているとき、a.fetch()（Dog だけにあるメソッド）を呼ぶとどうなりますか。',
        choices: ['コンパイルエラーになる', 'Dog の fetch が呼ばれる', '何も起きない', '実行時に自動で呼ばれる'],
        answer: 'コンパイルエラーになる',
        exp: '変数の型が Animal だと、Animal にあるメソッドしか呼べません。Dog 固有のメソッドには、instanceof で確認してキャストするなどの対応が必要です。' }),
      q({ id: 'c1-l11-q7', mode: 'create', diff: '基礎', type: 'fill',
        prompt: 'インスタンスの表示内容を決めるメソッドをオーバーライドするコードを完成させてください。空欄に入るメソッド名を答えてください。',
        code: `@Override
public String ____() {
    return name + "さん";
}`,
        answer: 'toString',
        exp: 'Object クラスから引き継いだ toString() をオーバーライドします。' }),
    ],
    challenge: {
      title: '給与計算を継承で表そう',
      description:
        'Employee クラス（protected な name と baseSalary、コンストラクタ、salary メソッド、toString のオーバーライドで「名前さん（給与○円）」を返す）と、それを継承する PartTime クラス（時給と時間を受け取り、salary で時給×時間を返す）を作ってください。main では基本給280000円の「高橋」と、時給1200円・80時間の「田中」を表示してください。出力には「高橋さん（給与280000円）」と「田中さん（給与96000円）」が含まれるようにしてください。',
      starter: `class Employee {
    protected String name;
    protected int baseSalary;

    // コンストラクタ、salary、toString を作ってください
}

class PartTime extends Employee {
    // 時給と時間を持ち、salary をオーバーライドしてください
}

public class Main {
    public static void main(String[] args) {
        // 2人を作って表示してください
        System.out.println("まだできていません");
    }
}`,
      expectedIncludes: ['高橋さん（給与280000円）', '田中さん（給与96000円）'],
    },
  },
];

export const COURSE1_LESSONS_12_14 = [
  {
    id: 'c1-l12',
    title: 'ポリモーフィズム',
    material: {
      overview:
        'ポリモーフィズム（多態性）は、同じ呼び出しでも、実際のインスタンスの種類によって違う動作をさせる仕組みです。継承とオーバーライドの組み合わせで実現します。',
      explanation:
        '親クラスの型の変数には、子クラスのインスタンスを入れることができます。メソッドを呼ぶと、変数の型ではなく、実際に入っているインスタンスのクラスでオーバーライドされたメソッドが実行されます。これにより、Dog や Cat を Animal の配列にまとめて、同じ speak() の呼び出しでそれぞれの鳴き声を出せます。新しい子クラスを追加しても、呼び出す側のコードを変えずに済むのが大きな利点です。',
      analogy:
        'ポリモーフィズムは「鳴いて」と声をかける飼い主のようなものです。相手が犬ならワン、猫ならニャーと、相手によって反応が変わります。声のかけ方は同じです。',
      diagram: `Animal[] animals = { Dog, Cat, Dog }
for で speak() を呼ぶ
  → ワン！ / ニャー / ワン！（実際のクラスで動作が決まる）`,
      code: `class Animal {
    void speak() {
        System.out.println("鳴きます");
    }
}

class Dog extends Animal {
    @Override
    void speak() {
        System.out.println("ワン！");
    }
}

class Cat extends Animal {
    @Override
    void speak() {
        System.out.println("ニャー");
    }
}

public class Main {
    public static void main(String[] args) {
        Animal[] animals = {new Dog(), new Cat(), new Dog()};
        for (Animal animal : animals) {
            animal.speak();
        }
    }
}`,
      result: `ワン！
ニャー
ワン！`,
      points: [
        '親クラスの型の変数に、子クラスのインスタンスを入れられる',
        '呼ばれるメソッドは、実際のインスタンスのクラスで決まる',
        '違う子クラスを親クラスの配列にまとめて同じように処理できる',
        '新しい子クラスを追加しても、呼び出す側のコードを変えずに済む',
        '親クラスの型の変数からは、親クラスにあるメソッドだけ呼べる',
      ],
    },
    questions: [
      q({ id: 'c1-l12-q1', mode: 'knowledge', diff: '入門', type: 'choice',
        prompt: 'ポリモーフィズムの説明として正しいものはどれですか。',
        choices: ['同じメソッド呼び出しでも、実際のインスタンスの種類によって動作が変わること', 'クラスを複数作ること', 'メソッドを何度も呼び出すこと', '変数の型を変えること'],
        answer: '同じメソッド呼び出しでも、実際のインスタンスの種類によって動作が変わること',
        exp: '継承とオーバーライドにより、animal.speak() のような同じ呼び出しで、犬ならワン、猫ならニャーと動作が変わります。' }),
      q({ id: 'c1-l12-q2', mode: 'knowledge', diff: '入門', type: 'truefalse',
        prompt: 'Animal 型の変数には、Animal を継承した Dog のインスタンスを入れることができる。',
        choices: TF, answer: '正しい',
        exp: '子クラスのインスタンスは、親クラスの型として扱えます。これがポリモーフィズムの土台です。' }),
      q({ id: 'c1-l12-q3', mode: 'reading', diff: '基礎', type: 'choice',
        prompt: '次のコードを実行すると、何が表示されますか。',
        code: `class Shape {
    void draw() {
        System.out.println("図形を描きます");
    }
}

class Circle extends Shape {
    @Override
    void draw() {
        System.out.println("円を描きます");
    }
}

public class Main {
    public static void main(String[] args) {
        Shape s = new Circle();
        s.draw();
    }
}`,
        choices: ['円を描きます', '図形を描きます', '両方表示される', 'エラーになる'],
        answer: '円を描きます',
        exp: '変数の型は Shape ですが、実際に入っているのは Circle なので、Circle の draw() が呼ばれます。' }),
      q({ id: 'c1-l12-q4', mode: 'reading', diff: '応用', type: 'choice',
        prompt: '教材のコードで、animals 配列の要素を Cat、Dog、Cat の順に変えると、出力はどうなりますか。',
        choices: ['ニャー\nワン！\nニャー', 'ワン！\nニャー\nワン！', '鳴きます\n鳴きます\n鳴きます', 'エラーになる'],
        answer: 'ニャー\nワン！\nニャー',
        exp: '各要素の実際のクラスに応じて speak() の動作が決まります。' }),
      q({ id: 'c1-l12-q5', mode: 'knowledge', diff: '応用', type: 'choice',
        prompt: 'ポリモーフィズムを使う利点として最も適切なものはどれですか。',
        choices: ['新しい子クラスを追加しても、呼び出す側のコードを変えずに済む', 'クラスが不要になる', 'コンストラクタが自動で作られる', 'フィールドが自動で初期化される'],
        answer: '新しい子クラスを追加しても、呼び出す側のコードを変えずに済む',
        exp: '例えば Bird クラスを追加しても、Animal の配列に入れるだけで同じループで処理できます。' }),
      q({ id: 'c1-l12-q6', mode: 'knowledge', diff: '発展', type: 'choice',
        prompt: 'Animal a = new Animal(); の後に Dog d = (Dog) a; と書いて実行するとどうなりますか。',
        choices: ['ClassCastException が発生する', 'Dog に変換されて使える', '自動で Dog が作られる', 'コンパイルエラーになる'],
        answer: 'ClassCastException が発生する',
        exp: '実際に入っているのは Animal なので、Dog へのキャストは実行時に失敗します。キャスト前には instanceof で確認するのが安全です。' }),
      q({ id: 'c1-l12-q7', mode: 'create', diff: '基礎', type: 'fill',
        prompt: 'Animal 型の変数に Dog のインスタンスを入れるコードを完成させてください。空欄に入るクラス名を答えてください。',
        code: `Animal animal = new ____();`,
        answer: 'Dog',
        exp: '子クラス Dog のインスタンスは、親クラス Animal の型の変数に入れられます。' }),
    ],
    challenge: {
      title: '動物園の鳴き声をまとめよう',
      description:
        'Animal クラスと、それを継承して speak をオーバーライドする Dog クラス（「ワン！」）と Bird クラス（「ピヨピヨ」）を作ってください。main では Animal 型の配列に Dog、Bird、Dog の順で入れ、for文で speak を呼んでください。出力には「ワン！」「ピヨピヨ」が含まれ、順番はワン→ピヨピヨ→ワンになるようにしてください。',
      starter: `class Animal {
    void speak() {
        System.out.println("鳴きます");
    }
}

// Dog クラスと Bird クラスを作ってください

public class Main {
    public static void main(String[] args) {
        // Animal の配列に入れて for文で speak を呼んでください
        System.out.println("まだできていません");
    }
}`,
      expectedIncludes: ['ワン！', 'ピヨピヨ'],
    },
  },
  {
    id: 'c1-l13',
    title: 'ポリモーフィズムの演習',
    material: {
      overview:
        'ポリモーフィズムを使って、種類の違う図形の面積を同じ方法で計算するプログラムを作る練習をします。',
      explanation:
        '図形ごとに面積の計算方法は違いますが、「面積を求める」という操作は共通です。親クラス Shape に area() メソッドを用意し、Circle や Rectangle がオーバーライドしてそれぞれの計算を書きます。呼び出す側は Shape の配列を回して area() を呼ぶだけなので、図形の種類が増えても合計計算のコードは変わりません。このように「共通の操作を親に、具体的な計算を子に」分けるのがポリモーフィズムの典型的な使い方です。',
      analogy:
        'レジで商品のバーコードを読むようなものです。商品の種類ごとに価格の決まり方は違っても、レジ側は「価格を聞く」という同じ操作で合計を出せます。',
      diagram: `Shape[] shapes = { Circle(半径10), Rectangle(3×4) }
合計 = shapes[0].area() + shapes[1].area()
     = 314.0 + 12.0 = 326.0`,
      code: `class Shape {
    double area() {
        return 0;
    }
}

class Circle extends Shape {
    private double radius;

    Circle(double radius) {
        this.radius = radius;
    }

    @Override
    double area() {
        return 3.14 * radius * radius;
    }
}

class Rectangle extends Shape {
    private double width;
    private double height;

    Rectangle(double width, double height) {
        this.width = width;
        this.height = height;
    }

    @Override
    double area() {
        return width * height;
    }
}

public class Main {
    public static void main(String[] args) {
        Shape[] shapes = {new Circle(10), new Rectangle(3, 4)};
        double total = 0;
        for (Shape shape : shapes) {
            total += shape.area();
        }
        System.out.println("合計面積は" + total);
    }
}`,
      result: `合計面積は326.0`,
      points: [
        '共通の操作（area）を親クラスに、具体的な計算を子クラスに書く',
        '呼び出す側は種類を意識せず、同じメソッドを呼ぶだけ',
        '図形の種類が増えても、合計計算のコードは変わらない',
        '親クラスの area() は、子クラスでオーバーライドされる前提の置き方もできる',
        '半径や幅などのデータは private にしてカプセル化する',
      ],
    },
    questions: [
      q({ id: 'c1-l13-q1', mode: 'reading', diff: '入門', type: 'choice',
        prompt: '教材の Circle クラスで、半径が 1 の円の area() はいくつを返しますか。',
        choices: ['3.14', '1.0', '6.28', '0'],
        answer: '3.14',
        exp: '3.14 × 1 × 1 = 3.14 です。' }),
      q({ id: 'c1-l13-q2', mode: 'knowledge', diff: '基礎', type: 'choice',
        prompt: 'Shape の配列に新しい図形 Triangle を追加するとき、合計計算のループはどうなりますか。',
        choices: ['変更しなくてよい（area() を呼ぶだけのため）', 'Triangle 用の分岐を追加する必要がある', 'ループを書き直す必要がある', '配列が使えなくなる'],
        answer: '変更しなくてよい（area() を呼ぶだけのため）',
        exp: 'Triangle が area() をオーバーライドしていれば、同じループで合計に含められます。これがポリモーフィズムの利点です。' }),
      q({ id: 'c1-l13-q3', mode: 'reading', diff: '基礎', type: 'choice',
        prompt: '次のコードを実行すると、何が表示されますか。',
        code: `class Shape {
    double area() {
        return 0;
    }
}

class Square extends Shape {
    private double side;

    Square(double side) {
        this.side = side;
    }

    @Override
    double area() {
        return side * side;
    }
}

public class Main {
    public static void main(String[] args) {
        Shape s = new Square(5);
        System.out.println(s.area());
    }
}`,
        choices: ['25.0', '0.0', '10.0', '20.0'],
        answer: '25.0',
        exp: '実際に入っているのは Square なので、Square の area() が呼ばれ、5 × 5 = 25.0 になります。' }),
      q({ id: 'c1-l13-q4', mode: 'knowledge', diff: '応用', type: 'truefalse',
        prompt: '親クラスの area() が 0 を返すだけでも、子クラスがオーバーライドしていれば正しい面積が計算できる。',
        choices: TF, answer: '正しい',
        exp: '呼ばれるのは実際のインスタンスのクラスの area() です。親の実装は「共通の操作がある」ことを示す役割を持ちます。' }),
      q({ id: 'c1-l13-q5', mode: 'reading', diff: '応用', type: 'choice',
        prompt: '教材のコードで shapes を {new Rectangle(2, 5), new Rectangle(1, 3)} に変えると、合計面積はいくつになりますか。',
        choices: ['13.0', '10.0', '16.0', '30.0'],
        answer: '13.0',
        exp: '2×5=10.0 と 1×3=3.0 の合計で 13.0 です。' }),
      q({ id: 'c1-l13-q6', mode: 'knowledge', diff: '発展', type: 'choice',
        prompt: 'Shape クラスを「area() の実装を持たず、子クラスに必ず実装させる」形にしたい場合に使う仕組みはどれですか。',
        choices: ['abstract（抽象クラス・抽象メソッド）', 'private', 'static', 'final'],
        answer: 'abstract（抽象クラス・抽象メソッド）',
        exp: 'abstract メソッドは実装を持たず、子クラスにオーバーライドを強制します。なお、このアプリのシミュレーターでは abstract メソッドは未対応です。' }),
      q({ id: 'c1-l13-q7', mode: 'create', diff: '基礎', type: 'fill',
        prompt: 'Circle クラスが Shape クラスを継承するコードを完成させてください。空欄に入るキーワードを答えてください。',
        code: `class Circle ____ Shape {
}`,
        answer: 'extends',
        exp: '継承には extends を使います。' }),
    ],
    challenge: {
      title: '支払い方法をポリモーフィズムで表そう',
      description:
        'Payment クラスに金額を受け取って「○円を支払いました」と表示する pay メソッドを作り、Cash クラスはそのまま、Card クラスは pay をオーバーライドして「カードで○円を支払いました」と表示するようにしてください。main では Payment 型の配列に Cash と Card を入れ、どちらも 1000 円で pay を呼んでください。出力には「1000円を支払いました」と「カードで1000円を支払いました」が含まれるようにしてください。',
      starter: `class Payment {
    // pay メソッドを作ってください
}

// Cash クラスと Card クラスを作ってください

public class Main {
    public static void main(String[] args) {
        // Payment の配列に入れて pay を呼んでください
        System.out.println("まだできていません");
    }
}`,
      expectedIncludes: ['1000円を支払いました', 'カードで1000円を支払いました'],
    },
  },
  {
    id: 'c1-l14',
    title: '継承・ポリモーフィズムの総合演習',
    material: {
      overview:
        'カプセル化・コンストラクタ・継承・オーバーライド・ポリモーフィズムをすべて組み合わせて、図書館の貸出管理を表すプログラムを作ります。',
      explanation:
        '共通の性質を持つ Item クラス（タイトル、貸出中かどうか）を親にし、Book と DVD が継承して、種類ごとの表示をオーバーライドします。貸出状態は private にして borrow() / returnItem() 経由でだけ変えることで、不正な状態遷移を防ぎます。呼び出す側は Item の配列を回して show() を呼ぶだけで、種類ごとの表示が得られます。これまでの学習内容が、1つのプログラムの中でどう組み合わさるかを確認しましょう。',
      analogy:
        '図書館の蔵書管理のようなものです。本もDVDも「貸し出せる資料」という共通の性質を持ちつつ、表示される情報は種類ごとに違います。',
      diagram: `Item（親）: title、borrowed（private）、borrow()、show()
 ├ Book: show() で「本: タイトル（貸出中/貸出可能）」
 └ DVD : show() で「DVD: タイトル（貸出中/貸出可能）」`,
      code: `class Item {
    protected String title;
    private boolean borrowed;

    Item(String title) {
        this.title = title;
        this.borrowed = false;
    }

    void borrow() {
        if (!borrowed) {
            borrowed = true;
        }
    }

    String status() {
        return borrowed ? "貸出中" : "貸出可能";
    }

    void show() {
        System.out.println(title + "（" + status() + "）");
    }
}

class Book extends Item {
    Book(String title) {
        super(title);
    }

    @Override
    void show() {
        System.out.println("本: " + title + "（" + status() + "）");
    }
}

class Dvd extends Item {
    Dvd(String title) {
        super(title);
    }

    @Override
    void show() {
        System.out.println("DVD: " + title + "（" + status() + "）");
    }
}

public class Main {
    public static void main(String[] args) {
        Item[] items = {new Book("Java入門"), new Dvd("映画A")};
        items[0].borrow();
        for (Item item : items) {
            item.show();
        }
    }
}`,
      result: `本: Java入門（貸出中）
DVD: 映画A（貸出可能）`,
      points: [
        '共通の性質と操作は親クラスにまとめ、種類ごとの違いはオーバーライドで表す',
        '状態（貸出中かどうか）は private にし、メソッド経由でだけ変更する',
        '子クラスのコンストラクタでは super(...) で親の初期化を行う',
        '親クラスの配列にまとめることで、種類を意識せず同じ処理ができる',
        '設計では「共通部分」と「違う部分」を分けることが大切',
      ],
    },
    questions: [
      q({ id: 'c1-l14-q1', mode: 'reading', diff: '入門', type: 'choice',
        prompt: '教材のコードで items[1].borrow() も呼ぶと、2行目の表示はどうなりますか。',
        choices: ['DVD: 映画A（貸出中）', 'DVD: 映画A（貸出可能）', '本: 映画A（貸出中）', 'エラーになる'],
        answer: 'DVD: 映画A（貸出中）',
        exp: 'borrow() で borrowed が true になり、status() が「貸出中」を返します。表示の接頭辞は Dvd の show() によるものです。' }),
      q({ id: 'c1-l14-q2', mode: 'knowledge', diff: '基礎', type: 'choice',
        prompt: 'borrowed フィールドを private にして borrow() 経由で変更する設計の利点はどれですか。',
        choices: ['不正な状態変更を防ぎ、貸出ルールを1か所で管理できる', 'プログラムが短くなる', '継承が不要になる', 'コンストラクタが不要になる'],
        answer: '不正な状態変更を防ぎ、貸出ルールを1か所で管理できる',
        exp: '「貸出中のものは借りられない」などのルールを borrow() の中に集約できます。これがカプセル化の考え方です。' }),
      q({ id: 'c1-l14-q3', mode: 'reading', diff: '応用', type: 'choice',
        prompt: '教材の Item クラスで、borrow() を2回呼んだ後の status() は何を返しますか。',
        choices: ['貸出中', '貸出可能', 'エラーになる', 'null'],
        answer: '貸出中',
        exp: '1回目で borrowed が true になり、2回目は if の条件で弾かれるため、状態は貸出中のままです。' }),
      q({ id: 'c1-l14-q4', mode: 'knowledge', diff: '応用', type: 'choice',
        prompt: 'Book と Dvd の共通部分を Item にまとめる設計の利点として最も適切なものはどれですか。',
        choices: ['貸出管理のルール変更を Item の1か所で済ませられる', 'クラス数が必ず1つになる', 'フィールドが自動で初期化される', '配列が不要になる'],
        answer: '貸出管理のルール変更を Item の1か所で済ませられる',
        exp: '共通部分を親に置くことで、修正箇所が集約されます。種類ごとの違いだけを子クラスに書きます。' }),
      q({ id: 'c1-l14-q5', mode: 'knowledge', diff: '発展', type: 'choice',
        prompt: '新しい資料の種類 Magazine を追加するとき、必要な作業として正しいものはどれですか。',
        choices: ['Item を継承して show() をオーバーライドし、配列に入れるだけ', '表示ループに Magazine 用の分岐を追加する', 'Item クラスを作り直す', 'borrow() を全クラスに書き直す'],
        answer: 'Item を継承して show() をオーバーライドし、配列に入れるだけ',
        exp: 'ポリモーフィズムにより、表示ループは変更不要です。新しい種類は子クラスとして追加できます。' }),
      q({ id: 'c1-l14-q6', mode: 'create', diff: '基礎', type: 'fill',
        prompt: 'Book クラスのコンストラクタから親クラスのコンストラクタを呼ぶコードを完成させてください。空欄に入るキーワードを答えてください。',
        code: `Book(String title) {
    ____(title);
}`,
        answer: 'super',
        exp: '親クラスのコンストラクタは super(...) で呼びます。' }),
      q({ id: 'c1-l14-q7', mode: 'create', diff: '応用', type: 'fill',
        prompt: 'Item 型の配列の各要素について show メソッドを呼ぶコードを完成させてください。空欄に入るメソッド名を答えてください。',
        code: `for (Item item : items) {
    item.____();
}`,
        answer: 'show',
        exp: '実際のクラス（Book / Dvd）でオーバーライドされた show() が呼ばれます。' }),
    ],
    challenge: {
      title: '従業員の給与をまとめて表示しよう',
      description:
        'Employee クラス（protected な name、コンストラクタ、salary メソッドは 0 を返す、show メソッドで「名前さん（給与○円）」と表示）と、それを継承する FullTime クラス（月給を受け取り salary で返す）と PartTime クラス（時給と時間を受け取り salary で時給×時間を返す）を作ってください。main では Employee 型の配列に月給300000円の「佐藤」と、時給1100円・100時間の「鈴木」を入れ、for文で show を呼んでください。出力には「佐藤さん（給与300000円）」と「鈴木さん（給与110000円）」が含まれるようにしてください。',
      starter: `class Employee {
    protected String name;

    // コンストラクタ、salary、show を作ってください
}

// FullTime クラスと PartTime クラスを作ってください

public class Main {
    public static void main(String[] args) {
        // Employee の配列に入れて show を呼んでください
        System.out.println("まだできていません");
    }
}`,
      expectedIncludes: ['佐藤さん（給与300000円）', '鈴木さん（給与110000円）'],
    },
  },
];

export const COURSE1_LESSON_15 = {
  id: 'c1-l15',
  title: '模擬試験',
  material: {
    overview:
      'コース1「Java基礎・オブジェクト指向」の総仕上げとして、固定形式の模擬試験を受けます。全範囲から固定の20問が出題され、制限時間は30分、合格基準は正答率70%以上です。',
    explanation:
      '固定形式の模擬試験は、問題・順序・制限時間・合格基準が固定されているため、繰り返し受験して点数の変化を比べられます。出題範囲は項目1〜14の全範囲で、知識定着・コード読解・コード作成の問題が混ざっています。受験は模擬試験画面の「固定形式の模擬試験」から開始できます。自由に範囲や難易度を設定できる自由設定形式も同じ画面で使えます。間違えた問題は復習リストに自動で登録され、結果は履歴に保存されます。',
    analogy:
      '固定形式の模擬試験は、本番と同じ形式で受ける模試のようなものです。毎回同じ条件で受けることで、自分の成長を測れます。',
    diagram: `固定形式の模擬試験（コース1）
  問題数: 20問（固定・順序も固定）
  制限時間: 30分
  合格基準: 正答率70%以上（14問以上正解）
  範囲: 項目1〜14の全範囲`,
    code: `class Dog {
    private String name;

    Dog(String name) {
        this.name = name;
    }

    void bark() {
        System.out.println(name + "がワンと鳴いた");
    }
}

public class Main {
    public static void main(String[] args) {
        Dog dog = new Dog("ポチ");
        dog.bark();
    }
}`,
    result: `ポチがワンと鳴いた`,
    points: [
      '固定形式は20問・30分・正答率70%以上で合格（問題と順序は固定）',
      '出題範囲はコース1の項目1〜14の全範囲',
      '受験は模擬試験画面の「固定形式の模擬試験」から開始する',
      '間違えた問題は復習リストに登録され、結果は履歴に保存される',
      '自由設定形式では範囲・難易度・問題数・制限時間・合格基準を変更できる',
    ],
  },
  questions: [],
  challenge: null,
};

// 総合演習: 複数テーマを組み合わせた課題。
// lessonId は進捗記録と関連教材リンクに使う代表レッスン。
export const COMPREHENSIVE_TASKS = [
  {
    id: 'comp-1',
    lessonId: 'c1-l08',
    title: '図書館の貸出管理システム',
    description:
      'Book クラスを作ってください。private な title と borrowed フィールド、タイトルを受け取るコンストラクタ（borrowed は false）、getTitle メソッド、borrow メソッド（貸出中でなければ貸し出し、貸出中なら「貸出中です」と表示）、status メソッド（貸出中なら「貸出中」、そうでなければ「貸出可能」を返す）を実装します。main では「Java入門」と「Python入門」の2冊を配列に入れ、1冊目を2回借りようとしてから、全ての本を「タイトル（状態）」の形で表示してください。出力には「貸出中です」「Java入門（貸出中）」「Python入門（貸出可能）」が含まれるようにしてください。',
    starter: `class Book {
    private String title;
    private boolean borrowed;

    // コンストラクタ、getTitle、borrow、status を作ってください
}

public class Main {
    public static void main(String[] args) {
        // 2冊を配列に入れ、1冊目を2回借りようとして表示してください
        System.out.println("まだできていません");
    }
}`,
    expectedIncludes: ['貸出中です', 'Java入門（貸出中）', 'Python入門（貸出可能）'],
  },
  {
    id: 'comp-2',
    lessonId: 'c1-l14',
    title: '動物園の動物紹介',
    description:
      'Animal クラス（protected な name、コンストラクタ、speak メソッドで「名前が鳴きます」と表示）と、それを継承する Dog クラス（speak をオーバーライドして「名前: ワン！」と表示）と Cat クラス（「名前: ニャー」と表示）を作ってください。main では Animal 型の配列に名前「ポチ」の Dog、名前「タマ」の Cat、名前「ハチ」の Dog を入れ、for文で speak を呼んでください。出力には「ポチ: ワン！」「タマ: ニャー」「ハチ: ワン！」が含まれるようにしてください。',
    starter: `class Animal {
    protected String name;

    // コンストラクタと speak メソッドを作ってください
}

// Dog クラスと Cat クラスを作ってください

public class Main {
    public static void main(String[] args) {
        // Animal の配列に入れて speak を呼んでください
        System.out.println("まだできていません");
    }
}`,
    expectedIncludes: ['ポチ: ワン！', 'タマ: ニャー', 'ハチ: ワン！'],
  },
  {
    id: 'comp-3',
    lessonId: 'c1-l14',
    title: '給与計算システム',
    description:
      'Employee クラス（protected な name、コンストラクタ、salary メソッドは 0 を返す、show メソッドで「名前さん（給与○円）」と表示）と、それを継承する Manager クラス（基本給と手当を受け取り、salary で合計を返す）と PartTime クラス（時給と時間を受け取り、salary で時給×時間を返す）を作ってください。main では Employee 型の配列に、基本給320000円・手当40000円の「佐藤」と、時給1250円・80時間の「鈴木」を入れ、for文で show を呼んでください。出力には「佐藤さん（給与360000円）」と「鈴木さん（給与100000円）」が含まれるようにしてください。',
    starter: `class Employee {
    protected String name;

    // コンストラクタ、salary、show を作ってください
}

// Manager クラスと PartTime クラスを作ってください

public class Main {
    public static void main(String[] args) {
        // Employee の配列に入れて show を呼んでください
        System.out.println("まだできていません");
    }
}`,
    expectedIncludes: ['佐藤さん（給与360000円）', '鈴木さん（給与100000円）'],
  },
];
