// 知識定着の追加問題（各項目5問）。既存問題の後ろに追加されます。
// 既存問題のID・内容・順序は変更しないでください（学習履歴・復習・固定式模擬試験の互換のため）。

export const KNOWLEDGE_EXTRA = {
  "c1-l01": [
    {
      "id": "c1-l01-q9",
      "mode": "knowledge",
      "difficulty": "入門",
      "type": "choice",
      "prompt": "メソッドを呼び出すときに渡す値（例：add(3, 5) の 3 や 5）を何と呼びますか。",
      "choices": [
        "実引数",
        "戻り値",
        "フィールド",
        "仮引数"
      ],
      "answer": "実引数",
      "explanation": "呼び出し側で実際に渡す値が実引数、メソッド定義側で受け取る変数（int a など）が仮引数です。戻り値はメソッドから返ってくる値のことです。"
    },
    {
      "id": "c1-l01-q10",
      "mode": "knowledge",
      "difficulty": "基礎",
      "type": "choice",
      "prompt": "次のコードを実行すると、何が表示されますか。",
      "code": "public class Main {\n    static int max(int a, int b) {\n        if (a > b) {\n            return a;\n        }\n        return b;\n    }\n\n    public static void main(String[] args) {\n        System.out.println(max(7, 4));\n    }\n}",
      "choices": [
        "4",
        "7",
        "11",
        "何も表示されない"
      ],
      "answer": "7",
      "explanation": "a=7、b=4 なので a > b が成り立ち、return a; で 7 が返ります。return が実行されるとその時点でメソッドは終了するので、下の return b; は実行されません。"
    },
    {
      "id": "c1-l01-q11",
      "mode": "knowledge",
      "difficulty": "基礎",
      "type": "truefalse",
      "prompt": "void show(String name, int age) というメソッドに show(20, \"佐藤\") と順番を入れ替えて渡しても、型を見て自動で並べ替えてくれる。",
      "choices": [
        "正しい",
        "誤り"
      ],
      "answer": "誤り",
      "explanation": "引数は定義された順番どおりに渡す必要があります。1番目に int、2番目に String を渡すと型が合わずコンパイルエラーになります。自動で並べ替える機能はありません。"
    },
    {
      "id": "c1-l01-q12",
      "mode": "knowledge",
      "difficulty": "応用",
      "type": "fill",
      "prompt": "main メソッドから直接呼び出すメソッドの定義を完成させてください。空欄に入るキーワードを答えてください。",
      "code": "____ int add(int a, int b) {\n    return a + b;\n}",
      "answer": "static",
      "explanation": "main メソッドは static なので、そこから直接呼ぶメソッドにも static を付けます。static がないメソッドは、インスタンスを作ってからでないと呼び出せません。"
    },
    {
      "id": "c1-l01-q13",
      "mode": "knowledge",
      "difficulty": "発展",
      "type": "choice",
      "prompt": "次のコードを実行すると、何が表示されますか。",
      "code": "public class Main {\n    static void change(int x) {\n        x = 99;\n    }\n\n    public static void main(String[] args) {\n        int a = 1;\n        change(a);\n        System.out.println(a);\n    }\n}",
      "choices": [
        "99",
        "0",
        "1",
        "コンパイルエラーになる"
      ],
      "answer": "1",
      "explanation": "int のような基本型の引数は「値のコピー」が渡されます。メソッドの中で仮引数 x を 99 に変えても、呼び出し側の変数 a は変わらないので 1 が表示されます。"
    }
  ],
  "c1-l02": [
    {
      "id": "c1-l02-q9",
      "mode": "knowledge",
      "difficulty": "入門",
      "type": "choice",
      "prompt": "Dog クラスのインスタンスを入れる変数を宣言するとき、型として書くものはどれですか。",
      "code": "____ pochi = new Dog();",
      "choices": [
        "void",
        "int",
        "String",
        "Dog"
      ],
      "answer": "Dog",
      "explanation": "インスタンスを入れる変数の型には、そのクラス名を書きます。Dog pochi = new Dog(); のように、左側の型と右側で作るクラスをそろえるのが基本です。"
    },
    {
      "id": "c1-l02-q10",
      "mode": "knowledge",
      "difficulty": "基礎",
      "type": "truefalse",
      "prompt": "クラスを定義しただけではインスタンスはまだ作られておらず、new を実行して初めてインスタンスができる。",
      "choices": [
        "正しい",
        "誤り"
      ],
      "answer": "正しい",
      "explanation": "クラスは設計図にすぎません。new Dog() のように new を実行したときに、初めて実物であるインスタンスが作られます。"
    },
    {
      "id": "c1-l02-q11",
      "mode": "knowledge",
      "difficulty": "基礎",
      "type": "choice",
      "prompt": "次のコードを実行すると、何が表示されますか。",
      "code": "class Cat {\n    String name;\n    int age;\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        Cat cat = new Cat();\n        cat.name = \"タマ\";\n        System.out.println(cat.age);\n    }\n}",
      "choices": [
        "0",
        "何も表示されない",
        "コンパイルエラーになる",
        "null"
      ],
      "answer": "0",
      "explanation": "フィールドは初期値を書かなくても自動で初期化されます。int 型のフィールドの初期値は 0 です（String のような参照型は null になります）。"
    },
    {
      "id": "c1-l02-q12",
      "mode": "knowledge",
      "difficulty": "応用",
      "type": "fill",
      "prompt": "Dog という名前のクラスを定義するコードを完成させてください。空欄に入るキーワードを答えてください。",
      "code": "____ Dog {\n    String name;\n    int age;\n}",
      "answer": "class",
      "explanation": "クラスを定義するときは class キーワードの後にクラス名を書き、{ } の中にフィールドやメソッドを書きます。"
    },
    {
      "id": "c1-l02-q13",
      "mode": "knowledge",
      "difficulty": "発展",
      "type": "choice",
      "prompt": "次のコードを実行すると、何が表示されますか。",
      "code": "class Dog {\n    String name;\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        Dog a = new Dog();\n        a.name = \"ポチ\";\n        Dog b = a;\n        b.name = \"ハチ\";\n        System.out.println(a.name);\n    }\n}",
      "choices": [
        "ポチ",
        "ハチ",
        "null",
        "コンパイルエラーになる"
      ],
      "answer": "ハチ",
      "explanation": "Dog b = a; はインスタンスのコピーではなく、同じインスタンスを指すようにする代入です。そのため b.name を変えると、a から見ても同じインスタンスの名前が「ハチ」に変わっています。"
    }
  ],
  "c1-l03": [
    {
      "id": "c1-l03-q9",
      "mode": "knowledge",
      "difficulty": "入門",
      "type": "choice",
      "prompt": "counter.increment(); という呼び出しで、counter は何を表していますか。",
      "choices": [
        "戻り値",
        "メソッド名",
        "メソッドを呼び出す対象のインスタンスを入れた変数",
        "クラス名"
      ],
      "answer": "メソッドを呼び出す対象のインスタンスを入れた変数",
      "explanation": "インスタンスメソッドは「変数名.メソッド名()」で呼び出します。ドットの左側の counter が、どのインスタンスに対して increment を実行するかを表しています。"
    },
    {
      "id": "c1-l03-q10",
      "mode": "knowledge",
      "difficulty": "基礎",
      "type": "choice",
      "prompt": "次のコードを実行すると、何が表示されますか。",
      "code": "class Rectangle {\n    int width = 3;\n    int height = 4;\n\n    int area() {\n        return width * height;\n    }\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        Rectangle r = new Rectangle();\n        System.out.println(r.area());\n    }\n}",
      "choices": [
        "34",
        "何も表示されない",
        "7",
        "12"
      ],
      "answer": "12",
      "explanation": "area() はそのインスタンスのフィールド width（3）と height（4）を使って 3 × 4 = 12 を返します。インスタンスメソッドは戻り値を返すこともできます。"
    },
    {
      "id": "c1-l03-q11",
      "mode": "knowledge",
      "difficulty": "基礎",
      "type": "truefalse",
      "prompt": "インスタンスメソッドは、インスタンスを作らなくても「クラス名.メソッド名()」で呼び出せる。",
      "choices": [
        "正しい",
        "誤り"
      ],
      "answer": "誤り",
      "explanation": "インスタンスメソッドは、new で作ったインスタンスに対して「変数名.メソッド名()」で呼び出すものです。インスタンスなしでクラス名から呼べるのは static メソッドです。"
    },
    {
      "id": "c1-l03-q12",
      "mode": "knowledge",
      "difficulty": "応用",
      "type": "fill",
      "prompt": "引数 n の分だけフィールド count を増やすインスタンスメソッドを完成させてください。空欄に入る演算子を答えてください。",
      "code": "void add(int n) {\n    count ____ n;\n}",
      "answer": "+=",
      "explanation": "count += n; は count = count + n; の省略形で、現在の count に n を足して代入し直します。= だけだと count が n で上書きされてしまいます。"
    },
    {
      "id": "c1-l03-q13",
      "mode": "knowledge",
      "difficulty": "発展",
      "type": "choice",
      "prompt": "次のコードを実行すると、何が表示されますか。",
      "code": "class Greeter {\n    String name = \"佐藤\";\n\n    void hello() {\n        System.out.println(\"こんにちは、\" + name);\n    }\n\n    void helloTwice() {\n        hello();\n        hello();\n    }\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        Greeter g = new Greeter();\n        g.helloTwice();\n    }\n}",
      "choices": [
        "こんにちは、佐藤 が2行",
        "何も表示されない",
        "コンパイルエラーになる",
        "こんにちは、佐藤（1回だけ）"
      ],
      "answer": "こんにちは、佐藤 が2行",
      "explanation": "インスタンスメソッドの中から、同じインスタンスの別のインスタンスメソッドを名前だけで呼び出せます。helloTwice() の中で hello() が2回呼ばれるので、同じ行が2行表示されます。"
    }
  ],
  "c1-l04": [
    {
      "id": "c1-l04-q9",
      "mode": "knowledge",
      "difficulty": "入門",
      "type": "choice",
      "prompt": "コンストラクタの主な役割として最も適切なものはどれですか。",
      "choices": [
        "インスタンスを削除すること",
        "インスタンスを作るときにフィールドの初期値を設定すること",
        "画面に文字を表示すること",
        "クラスを定義すること"
      ],
      "answer": "インスタンスを作るときにフィールドの初期値を設定すること",
      "explanation": "コンストラクタは new のときに自動で実行され、フィールドに初期値を入れてインスタンスをすぐ使える状態にします。削除や表示のための仕組みではありません。"
    },
    {
      "id": "c1-l04-q10",
      "mode": "knowledge",
      "difficulty": "基礎",
      "type": "choice",
      "prompt": "次のコードを実行すると、何が表示されますか。",
      "code": "class Counter {\n    int count;\n\n    Counter() {\n        count = 10;\n    }\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        Counter c = new Counter();\n        System.out.println(c.count);\n    }\n}",
      "choices": [
        "コンパイルエラーになる",
        "0",
        "10",
        "null"
      ],
      "answer": "10",
      "explanation": "引数なしのコンストラクタでも、new のときに実行されて count に 10 が入ります。初期化しなければ 0 になりますが、ここではコンストラクタが上書きしています。"
    },
    {
      "id": "c1-l04-q11",
      "mode": "knowledge",
      "difficulty": "基礎",
      "type": "truefalse",
      "prompt": "コンストラクタは、インスタンスを作った後であれば、通常のメソッドのように何度でも呼び出せる。",
      "choices": [
        "正しい",
        "誤り"
      ],
      "answer": "誤り",
      "explanation": "コンストラクタは new でインスタンスを作るときに自動で1回だけ実行される特別なもので、後からメソッドのように呼び出すことはできません。"
    },
    {
      "id": "c1-l04-q12",
      "mode": "knowledge",
      "difficulty": "応用",
      "type": "fill",
      "prompt": "Book クラスのコンストラクタ定義を完成させてください。空欄に入る名前を答えてください。",
      "code": "class Book {\n    String title;\n\n    ____(String title) {\n        this.title = title;\n    }\n}",
      "answer": "Book",
      "explanation": "コンストラクタの名前はクラス名とまったく同じにし、戻り値の型は書きません。ここではクラス名が Book なので、コンストラクタも Book(...) となります。"
    },
    {
      "id": "c1-l04-q13",
      "mode": "knowledge",
      "difficulty": "発展",
      "type": "choice",
      "prompt": "次のコードを実行すると、何が表示されますか。",
      "code": "class Person {\n    String name;\n\n    Person(String name) {\n        name = name;\n    }\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        Person p = new Person(\"山田\");\n        System.out.println(p.name);\n    }\n}",
      "choices": [
        "何も表示されない",
        "コンパイルエラーになる",
        "山田",
        "null"
      ],
      "answer": "null",
      "explanation": "name = name; は両方とも引数の name を指すので、引数に自分自身を代入しているだけです。フィールドには何も入らないため初期値の null のままになります。フィールドを指すには this.name と書く必要があります。"
    }
  ],
  "c1-l05": [
    {
      "id": "c1-l05-q8",
      "mode": "knowledge",
      "difficulty": "入門",
      "type": "choice",
      "prompt": "オーバーロードとして認められるのは、同じ名前の定義のどこが違う場合ですか。",
      "choices": [
        "引数の型・個数・順番が違う",
        "メソッドの中身だけが違う",
        "引数の名前だけが違う",
        "戻り値の型だけが違う"
      ],
      "answer": "引数の型・個数・順番が違う",
      "explanation": "オーバーロードを区別できるのは引数の型・個数・順番だけです。引数名や戻り値の型だけが違う定義は、呼び出し時に区別できないため作れません。"
    },
    {
      "id": "c1-l05-q9",
      "mode": "knowledge",
      "difficulty": "基礎",
      "type": "choice",
      "prompt": "次のコードを実行すると、何が表示されますか。",
      "code": "class Printer {\n    void print(String s, int n) {\n        System.out.println(s + \"が\" + n + \"個\");\n    }\n\n    void print(int n, String s) {\n        System.out.println(n + \"個の\" + s);\n    }\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        Printer p = new Printer();\n        p.print(3, \"りんご\");\n    }\n}",
      "choices": [
        "りんごが3個",
        "3個のりんご",
        "両方表示される",
        "コンパイルエラーになる"
      ],
      "answer": "3個のりんご",
      "explanation": "引数の順番が（int, String）なので、2つ目の print(int, String) が選ばれます。引数の順番が違えば、同じ名前でも別の定義として区別できます。"
    },
    {
      "id": "c1-l05-q10",
      "mode": "knowledge",
      "difficulty": "基礎",
      "type": "truefalse",
      "prompt": "別のコンストラクタを呼ぶ this(...) は、コンストラクタの最初の文に書かなければならない。",
      "choices": [
        "正しい",
        "誤り"
      ],
      "answer": "正しい",
      "explanation": "this(...) はコンストラクタの最初の文に書く決まりです。先に別の処理を書いてから this(...) を書くとコンパイルエラーになります。"
    },
    {
      "id": "c1-l05-q11",
      "mode": "knowledge",
      "difficulty": "応用",
      "type": "fill",
      "prompt": "同じ名前で引数の型や個数が異なるメソッドやコンストラクタを複数定義することを何と言いますか。カタカナで答えてください。",
      "answer": "オーバーロード",
      "explanation": "同名で引数の異なる定義を複数作ることをオーバーロードと言います。呼び出し時の引数に合う定義が自動で選ばれます。"
    },
    {
      "id": "c1-l05-q12",
      "mode": "knowledge",
      "difficulty": "発展",
      "type": "choice",
      "prompt": "add(int, double) と add(double, int) の2つが定義されているとき、add(1, 2) と呼ぶとどうなりますか。",
      "choices": [
        "add(double, int) が呼ばれる",
        "両方順番に呼ばれる",
        "どちらとも決められずコンパイルエラーになる",
        "add(int, double) が呼ばれる"
      ],
      "answer": "どちらとも決められずコンパイルエラーになる",
      "explanation": "int は double に自動変換できるため、add(1, 2) はどちらの定義にも当てはまってしまいます。どちらが優先か決められないので、曖昧な呼び出しとしてコンパイルエラーになります。"
    }
  ],
  "c1-l06": [
    {
      "id": "c1-l06-q8",
      "mode": "knowledge",
      "difficulty": "入門",
      "type": "choice",
      "prompt": "フィールドに public を付けるとどうなりますか。",
      "choices": [
        "そのクラスの中からしかアクセスできなくなる",
        "値が自動でチェックされるようになる",
        "インスタンスを作れなくなる",
        "外部のクラスから自由に読み書きできるようになる"
      ],
      "answer": "外部のクラスから自由に読み書きできるようになる",
      "explanation": "public はどこからでもアクセスできるという意味です。フィールドを public にすると、外部から不正な値も自由に入れられてしまうため、カプセル化では private にしてメソッド経由で操作させます。"
    },
    {
      "id": "c1-l06-q9",
      "mode": "knowledge",
      "difficulty": "基礎",
      "type": "choice",
      "prompt": "private int balance; というフィールドの getter の書き方として正しいものはどれですか。",
      "choices": [
        "int getBalance() { return balance; }",
        "int getBalance(int balance) { return balance; }",
        "String getBalance() { return balance; }",
        "void getBalance() { return balance; }"
      ],
      "answer": "int getBalance() { return balance; }",
      "explanation": "getter はフィールドの値を返すので、戻り値の型はフィールドと同じ int にし、引数は取りません。void では値を返せず、String では型が合いません。"
    },
    {
      "id": "c1-l06-q10",
      "mode": "knowledge",
      "difficulty": "基礎",
      "type": "truefalse",
      "prompt": "private フィールドには、同じクラスの別インスタンスのメソッドからもアクセスできない。",
      "choices": [
        "正しい",
        "誤り"
      ],
      "answer": "誤り",
      "explanation": "private は「同じクラスの中からならアクセスできる」という意味です。同じクラスのメソッドであれば、別インスタンスの private フィールドにもアクセスできます。アクセスできないのは別のクラスからです。"
    },
    {
      "id": "c1-l06-q11",
      "mode": "knowledge",
      "difficulty": "応用",
      "type": "fill",
      "prompt": "フィールド balance の getter（get の後にフィールド名を大文字で始めてつなげた名前）を完成させてください。空欄に入るメソッド名を答えてください。",
      "code": "int ____() {\n    return balance;\n}",
      "answer": "getBalance",
      "explanation": "getter は get + フィールド名（先頭を大文字）という命名が慣習です。balance なら getBalance になります。"
    },
    {
      "id": "c1-l06-q12",
      "mode": "knowledge",
      "difficulty": "発展",
      "type": "choice",
      "prompt": "BankAccount クラスで、private フィールドの名前を balance から amount に変更しました。getter や deposit メソッドの名前と使い方は変えていません。このとき Main 側のコードはどうなりますか。",
      "choices": [
        "フィールド名を使っているので全部書き直す必要がある",
        "メソッド経由でしか触っていないので、Main 側は変更しなくてよい",
        "コンパイルエラーになるので Main も同時に直す必要がある",
        "実行時にエラーになる"
      ],
      "answer": "メソッド経由でしか触っていないので、Main 側は変更しなくてよい",
      "explanation": "カプセル化により、Main はフィールドを直接触らずメソッドだけを使っています。内部の持ち方（フィールド名など）を変えても、メソッドの使い方が同じなら外側のコードは影響を受けません。"
    }
  ],
  "c1-l07": [
    {
      "id": "c1-l07-q8",
      "mode": "knowledge",
      "difficulty": "入門",
      "type": "choice",
      "prompt": "カプセル化を意識してクラスを設計するとき、まず行うことはどれですか。",
      "choices": [
        "Main クラスに判定処理を書く",
        "すべてのフィールドを public にする",
        "守りたいデータを private フィールドにする",
        "getter と setter をすべてのフィールドに必ず作る"
      ],
      "answer": "守りたいデータを private フィールドにする",
      "explanation": "まず守りたいデータを private にして外部から直接触れなくし、そのうえで必要な getter やチェック付きの setter・操作メソッドを用意します。全部に setter を作る必要はありません。"
    },
    {
      "id": "c1-l07-q9",
      "mode": "knowledge",
      "difficulty": "基礎",
      "type": "choice",
      "prompt": "教材の Student クラス（isPassed() は score >= 60 で判定）で、setScore(60) を呼んだ後の isPassed() は何を返しますか。",
      "choices": [
        "false",
        "60",
        "コンパイルエラーになる",
        "true"
      ],
      "answer": "true",
      "explanation": "判定は score >= 60（60以上）なので、ちょうど60点でも合格となり true が返ります。境界値（60そのもの）を含むかどうかがポイントです。"
    },
    {
      "id": "c1-l07-q10",
      "mode": "knowledge",
      "difficulty": "基礎",
      "type": "truefalse",
      "prompt": "チェック付きの setter を用意してあれば、フィールド自体は public のままでも安全性は同じである。",
      "choices": [
        "正しい",
        "誤り"
      ],
      "answer": "誤り",
      "explanation": "フィールドが public だと、setter を通さずに直接不正な値を代入できてしまいます。チェックを効かせるには、フィールドを private にして setter 経由でしか変えられないようにする必要があります。"
    },
    {
      "id": "c1-l07-q11",
      "mode": "knowledge",
      "difficulty": "応用",
      "type": "fill",
      "prompt": "合格かどうかを true / false で返す判定メソッドの定義を完成させてください。空欄に入る型を答えてください。",
      "code": "____ isPassed() {\n    return score >= 60;\n}",
      "answer": "boolean",
      "explanation": "score >= 60 の結果は true か false なので、戻り値の型は boolean です。判定メソッドの名前は is〜 という形がよく使われます。"
    },
    {
      "id": "c1-l07-q12",
      "mode": "knowledge",
      "difficulty": "発展",
      "type": "choice",
      "prompt": "次のコードを実行すると、何が表示されますか。",
      "code": "class Student {\n    private int score;\n\n    Student(int score) {\n        setScore(score);\n    }\n\n    void setScore(int score) {\n        if (score < 0) {\n            this.score = 0;\n        } else if (score > 100) {\n            this.score = 100;\n        } else {\n            this.score = score;\n        }\n    }\n\n    int getScore() {\n        return score;\n    }\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        Student s = new Student(150);\n        System.out.println(s.getScore());\n    }\n}",
      "choices": [
        "100",
        "0",
        "コンパイルエラーになる",
        "150"
      ],
      "answer": "100",
      "explanation": "コンストラクタがチェック付きの setScore を呼んでいるので、初期値150も範囲チェックを受けて上限の100に収まります。コンストラクタで直接代入すると、このチェックをすり抜けてしまいます。"
    }
  ],
  "c1-l08": [
    {
      "id": "c1-l08-q8",
      "mode": "knowledge",
      "difficulty": "入門",
      "type": "choice",
      "prompt": "総合演習の設計で、Main クラスの主な役割として適切なものはどれですか。",
      "choices": [
        "平均点の計算方法を決めること",
        "インスタンスを作って全体の流れを進め、結果を表示すること",
        "点数の範囲チェックを行うこと",
        "フィールドの値を直接書き換えること"
      ],
      "answer": "インスタンスを作って全体の流れを進め、結果を表示すること",
      "explanation": "平均の計算やチェックのような処理は、そのデータを持つクラスの中に置きます。Main はインスタンスの作成や表示など、全体の流れを担当する役目にすると設計がすっきりします。"
    },
    {
      "id": "c1-l08-q9",
      "mode": "knowledge",
      "difficulty": "基礎",
      "type": "choice",
      "prompt": "次のコードを実行すると、何が表示されますか。",
      "code": "class Student {\n    String name;\n\n    Student(String name) {\n        this.name = name;\n    }\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        Student[] students = {\n            new Student(\"佐藤\"),\n            new Student(\"鈴木\"),\n            new Student(\"高橋\")\n        };\n        System.out.println(students.length);\n    }\n}",
      "choices": [
        "コンパイルエラーになる",
        "2",
        "3",
        "佐藤"
      ],
      "answer": "3",
      "explanation": "配列の length は要素の個数を表します。students には Student のインスタンスが3つ入っているので 3 が表示されます。"
    },
    {
      "id": "c1-l08-q10",
      "mode": "knowledge",
      "difficulty": "基礎",
      "type": "truefalse",
      "prompt": "int 同士の割り算では小数部分が切り捨てられるため、小数で平均を求めたいときは (double) にキャストしてから割る。",
      "choices": [
        "正しい",
        "誤り"
      ],
      "answer": "正しい",
      "explanation": "例えば 7 / 2 は int 同士なので 3 になります。(double) 7 / 2 とキャストしてから割ると 3.5 が得られます。平均計算でよく使う書き方です。"
    },
    {
      "id": "c1-l08-q11",
      "mode": "knowledge",
      "difficulty": "応用",
      "type": "fill",
      "prompt": "Student の配列 students の要素の個数を表示するコードを完成させてください。空欄に入る名前を答えてください。",
      "code": "System.out.println(students.____);",
      "answer": "length",
      "explanation": "配列の要素数は length で取得します。メソッドではないので () は付けません。students.length と書きます。"
    },
    {
      "id": "c1-l08-q12",
      "mode": "knowledge",
      "difficulty": "発展",
      "type": "choice",
      "prompt": "次のコードを実行すると、何が表示されますか。",
      "code": "class Student {\n    String name;\n    int score;\n\n    Student(String name, int score) {\n        this.name = name;\n        this.score = score;\n    }\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        Student[] students = {\n            new Student(\"佐藤\", 80),\n            new Student(\"鈴木\", 95),\n            new Student(\"高橋\", 70)\n        };\n        Student top = students[0];\n        for (Student s : students) {\n            if (s.score > top.score) {\n                top = s;\n            }\n        }\n        System.out.println(top.name);\n    }\n}",
      "choices": [
        "高橋",
        "95",
        "佐藤",
        "鈴木"
      ],
      "answer": "鈴木",
      "explanation": "top に「今のところ最高点の学生」を入れて配列を回し、より高い点数の学生がいたら top を入れ替えます。最高点は95点の鈴木なので「鈴木」が表示されます。"
    }
  ],
  "c1-l09": [
    {
      "id": "c1-l09-q8",
      "mode": "knowledge",
      "difficulty": "入門",
      "type": "choice",
      "prompt": "継承で、引き継ぐ側のクラス（例：Animal に対する Dog）を何と呼びますか。",
      "choices": [
        "サブクラス",
        "メインクラス",
        "抽象クラス",
        "スーパークラス"
      ],
      "answer": "サブクラス",
      "explanation": "引き継ぐ側が子クラス（サブクラス）、引き継がれる側が親クラス（スーパークラス）です。Dog は Animal のサブクラス、Animal は Dog のスーパークラスです。"
    },
    {
      "id": "c1-l09-q9",
      "mode": "knowledge",
      "difficulty": "基礎",
      "type": "choice",
      "prompt": "次のコードを実行すると、何が表示されますか。",
      "code": "class Person {\n    protected String name;\n\n    void introduce() {\n        System.out.println(\"私は\" + name + \"です\");\n    }\n}\n\nclass Student extends Person {\n    Student(String name) {\n        this.name = name;\n    }\n\n    void study() {\n        System.out.println(name + \"は勉強しています\");\n    }\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        Student s = new Student(\"佐藤\");\n        s.introduce();\n        s.study();\n    }\n}",
      "choices": [
        "コンパイルエラーになる",
        "私は佐藤です\n佐藤は勉強しています",
        "佐藤は勉強しています\n私は佐藤です",
        "私はnullです\n佐藤は勉強しています"
      ],
      "answer": "私は佐藤です\n佐藤は勉強しています",
      "explanation": "Student は Person を継承しているので、Person の introduce() をそのまま使えます。name は protected なので子クラスから代入でき、「私は佐藤です」の後に study() の表示が続きます。"
    },
    {
      "id": "c1-l09-q10",
      "mode": "knowledge",
      "difficulty": "基礎",
      "type": "truefalse",
      "prompt": "子クラスで新しく追加したメソッドは、親クラスのインスタンスからは呼び出せない。",
      "choices": [
        "正しい",
        "誤り"
      ],
      "answer": "正しい",
      "explanation": "継承は親から子へ引き継ぐ一方向の仕組みです。Dog に追加した fetch() は Dog のインスタンスからしか呼べず、Animal のインスタンスからは呼べません。"
    },
    {
      "id": "c1-l09-q11",
      "mode": "knowledge",
      "difficulty": "応用",
      "type": "fill",
      "prompt": "子クラスからは使えるようにしたいが、関係ない外部のクラスには公開したくないフィールドの定義を完成させてください。空欄に入るキーワードを答えてください。",
      "code": "class Animal {\n    ____ String name;\n}",
      "answer": "protected",
      "explanation": "protected を付けると、同じパッケージ内と子クラスからアクセスできます。private だと子クラスからも触れず、public だとどこからでも触れてしまうので、この条件には protected が合います。"
    },
    {
      "id": "c1-l09-q12",
      "mode": "knowledge",
      "difficulty": "発展",
      "type": "choice",
      "prompt": "Animal を継承した Dog、さらに Dog を継承した Puppy があるとき、Puppy のインスタンスについて正しいものはどれですか。",
      "choices": [
        "Animal のメソッドは使えない",
        "Dog のメソッドだけ使えて、Animal のメソッドは使えない",
        "Dog のメソッドも Animal のメソッドも使える",
        "継承を2段階重ねることはできない"
      ],
      "answer": "Dog のメソッドも Animal のメソッドも使える",
      "explanation": "継承は段階を重ねられます。Puppy は Dog を通して Animal のメンバーも引き継ぐので、どちらのメソッドも使えます。Puppy は Dog の一種であり、Animal の一種でもあります。"
    }
  ],
  "c1-l10": [
    {
      "id": "c1-l10-q8",
      "mode": "knowledge",
      "difficulty": "入門",
      "type": "choice",
      "prompt": "super というキーワードは何を指しますか。",
      "choices": [
        "子クラス",
        "main メソッド",
        "自分自身のインスタンス",
        "親クラス"
      ],
      "answer": "親クラス",
      "explanation": "super は親クラスを指すキーワードです。super.メソッド名() で親のメソッドを、super(...) で親のコンストラクタを呼べます。自分自身を指すのは this です。"
    },
    {
      "id": "c1-l10-q9",
      "mode": "knowledge",
      "difficulty": "基礎",
      "type": "choice",
      "prompt": "次のコードを実行すると、何が表示されますか。",
      "code": "class Animal {\n    void speak() {\n        System.out.println(\"鳴きます\");\n    }\n}\n\nclass Dog extends Animal {\n    void speak(String word) {\n        System.out.println(word);\n    }\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        Dog dog = new Dog();\n        dog.speak();\n    }\n}",
      "choices": [
        "鳴きます",
        "何も表示されない",
        "コンパイルエラーになる",
        "ワン！"
      ],
      "answer": "鳴きます",
      "explanation": "Dog の speak(String) は引数が違うのでオーバーライドではなくオーバーロードです。引数なしの speak() は親のものがそのまま呼ばれるため「鳴きます」と表示されます。"
    },
    {
      "id": "c1-l10-q10",
      "mode": "knowledge",
      "difficulty": "基礎",
      "type": "truefalse",
      "prompt": "子クラスのコンストラクタの中で、super(...) と this(...) の両方を書くことができる。",
      "choices": [
        "正しい",
        "誤り"
      ],
      "answer": "誤り",
      "explanation": "super(...) も this(...) もコンストラクタの最初の文に書く決まりなので、両方を書くことはできません。どちらか一方だけを書きます。"
    },
    {
      "id": "c1-l10-q11",
      "mode": "knowledge",
      "difficulty": "応用",
      "type": "fill",
      "prompt": "親クラスの speak メソッドをオーバーライドしていることを示す印を付けるコードを完成させてください。空欄に入るものを答えてください。",
      "code": "____\nvoid speak() {\n    System.out.println(\"ワン！\");\n}",
      "answer": "@Override",
      "explanation": "@Override を付けると、親に同じ名前・同じ引数のメソッドが本当にあるかをコンパイル時に確認してもらえます。名前の書き間違いによる「オーバーライドしたつもり」を防げます。"
    },
    {
      "id": "c1-l10-q12",
      "mode": "knowledge",
      "difficulty": "発展",
      "type": "choice",
      "prompt": "次のコードを実行すると、何が表示されますか。",
      "code": "class Animal {\n    void speak() {\n        System.out.println(\"鳴きます\");\n    }\n}\n\nclass Dog extends Animal {\n    @Override\n    void speak() {\n        System.out.println(\"ワン！\");\n        super.speak();\n    }\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        Dog dog = new Dog();\n        dog.speak();\n    }\n}",
      "choices": [
        "鳴きます\nワン！",
        "ワン！\n鳴きます",
        "ワン！（1行だけ）",
        "鳴きます（1行だけ）"
      ],
      "answer": "ワン！\n鳴きます",
      "explanation": "Dog の speak() が呼ばれ、まず「ワン！」を表示してから super.speak() で親の処理が実行されます。super を呼ぶ位置によって、親の処理が前後どちらに入るかが変わります。"
    }
  ],
  "c1-l11": [
    {
      "id": "c1-l11-q8",
      "mode": "knowledge",
      "difficulty": "入門",
      "type": "choice",
      "prompt": "toString() メソッドの戻り値の型はどれですか。",
      "choices": [
        "void",
        "int",
        "String",
        "boolean"
      ],
      "answer": "String",
      "explanation": "toString() はインスタンスを表す文字列を返すメソッドなので、戻り値の型は String です。public String toString() の形でオーバーライドします。"
    },
    {
      "id": "c1-l11-q9",
      "mode": "knowledge",
      "difficulty": "基礎",
      "type": "choice",
      "prompt": "次のコードを実行すると、何が表示されますか。",
      "code": "class Animal {\n}\n\nclass Dog extends Animal {\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        Animal a = new Animal();\n        System.out.println(a instanceof Dog);\n        System.out.println(a instanceof Animal);\n    }\n}",
      "choices": [
        "true\nfalse",
        "false\nfalse",
        "true\ntrue",
        "false\ntrue"
      ],
      "answer": "false\ntrue",
      "explanation": "a に入っているのは Animal そのもののインスタンスなので、Dog の一種ではなく a instanceof Dog は false です。Animal の一種ではあるので、2行目は true になります。"
    },
    {
      "id": "c1-l11-q10",
      "mode": "knowledge",
      "difficulty": "基礎",
      "type": "truefalse",
      "prompt": "Manager が Employee を継承しているとき、Manager のインスタンスは Employee 型の変数に入れることができる。",
      "choices": [
        "正しい",
        "誤り"
      ],
      "answer": "正しい",
      "explanation": "子クラスのインスタンスは「親クラスの一種」なので、親クラスの型の変数に入れられます。Employee e = new Manager(...); のような書き方ができます。"
    },
    {
      "id": "c1-l11-q11",
      "mode": "knowledge",
      "difficulty": "応用",
      "type": "fill",
      "prompt": "m が Employee の一種かどうかを調べるコードを完成させてください。空欄に入るキーワードを答えてください。",
      "code": "System.out.println(m ____ Employee);",
      "answer": "instanceof",
      "explanation": "instanceof は「左のインスタンスが右のクラスの一種かどうか」を true / false で返します。m instanceof Employee の形で使います。"
    },
    {
      "id": "c1-l11-q12",
      "mode": "knowledge",
      "difficulty": "発展",
      "type": "choice",
      "prompt": "教材の Employee / Manager クラスで、次のコードを実行すると何が表示されますか。",
      "code": "Employee e = new Manager(\"鈴木\", 300000, 50000);\nSystem.out.println(e);",
      "choices": [
        "鈴木さん（給与350000円）",
        "Manager@1a2b3c のような文字列",
        "コンパイルエラーになる",
        "鈴木さん（給与300000円）"
      ],
      "answer": "鈴木さん（給与350000円）",
      "explanation": "変数の型は Employee でも、実際に入っているのは Manager です。println は toString() を呼び、その中で呼ばれる salary() も Manager でオーバーライドされた版（手当込み）が使われるため、350000円と表示されます。"
    }
  ],
  "c1-l12": [
    {
      "id": "c1-l12-q8",
      "mode": "knowledge",
      "difficulty": "入門",
      "type": "choice",
      "prompt": "ポリモーフィズムを実現するために組み合わせる仕組みはどれですか。",
      "choices": [
        "カプセル化とコンストラクタ",
        "継承とオーバーライド",
        "オーバーロードと配列",
        "private と getter"
      ],
      "answer": "継承とオーバーライド",
      "explanation": "親クラスの型で子クラスのインスタンスを受け取る「継承」と、子クラスごとに処理を書き換える「オーバーライド」の組み合わせで、同じ呼び出しでも動作が変わるようになります。"
    },
    {
      "id": "c1-l12-q9",
      "mode": "knowledge",
      "difficulty": "基礎",
      "type": "choice",
      "prompt": "次のコードを実行すると、何が表示されますか。",
      "code": "class Animal {\n    void speak() {\n        System.out.println(\"鳴きます\");\n    }\n}\n\nclass Dog extends Animal {\n    @Override\n    void speak() {\n        System.out.println(\"ワン！\");\n    }\n}\n\nclass Cat extends Animal {\n    @Override\n    void speak() {\n        System.out.println(\"ニャー\");\n    }\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        Animal a = new Dog();\n        a = new Cat();\n        a.speak();\n    }\n}",
      "choices": [
        "コンパイルエラーになる",
        "ワン！",
        "ニャー",
        "鳴きます"
      ],
      "answer": "ニャー",
      "explanation": "a には最後に Cat のインスタンスが代入し直されているので、a.speak() では Cat の speak() が呼ばれます。呼ばれるメソッドは、その時点で実際に入っているインスタンスで決まります。"
    },
    {
      "id": "c1-l12-q10",
      "mode": "knowledge",
      "difficulty": "基礎",
      "type": "truefalse",
      "prompt": "親クラスの型の変数からメソッドを呼ぶとき、実行されるのは変数の型のクラスで定義されたメソッドである。",
      "choices": [
        "正しい",
        "誤り"
      ],
      "answer": "誤り",
      "explanation": "実行されるメソッドは変数の型ではなく、実際に入っているインスタンスのクラスで決まります。Animal 型の変数に Dog が入っていれば、Dog でオーバーライドされたメソッドが実行されます。"
    },
    {
      "id": "c1-l12-q11",
      "mode": "knowledge",
      "difficulty": "応用",
      "type": "fill",
      "prompt": "同じメソッド呼び出しでも、実際のインスタンスの種類によって動作が変わる仕組み（多態性）をカタカナで何と言いますか。",
      "answer": "ポリモーフィズム",
      "explanation": "この仕組みをポリモーフィズム（多態性）と言います。親クラスの配列に違う子クラスをまとめて、同じ呼び出しでそれぞれの動作をさせることができます。"
    },
    {
      "id": "c1-l12-q12",
      "mode": "knowledge",
      "difficulty": "発展",
      "type": "choice",
      "prompt": "次のコードを実行すると、何が表示されますか。",
      "code": "class Animal {\n    void speak() {\n        System.out.println(\"鳴きます\");\n    }\n}\n\nclass Dog extends Animal {\n    @Override\n    void speak() {\n        System.out.println(\"ワン！\");\n    }\n\n    void fetch() {\n        System.out.println(\"ボールを取ってきた\");\n    }\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        Animal a = new Dog();\n        if (a instanceof Dog) {\n            Dog d = (Dog) a;\n            d.fetch();\n        }\n    }\n}",
      "choices": [
        "何も表示されない",
        "コンパイルエラーになる",
        "ワン！",
        "ボールを取ってきた"
      ],
      "answer": "ボールを取ってきた",
      "explanation": "Animal 型の変数からは Dog だけの fetch() を直接呼べませんが、instanceof で Dog であることを確認して (Dog) a とキャストすれば、Dog 型として fetch() を呼べます。"
    }
  ],
  "c1-l13": [
    {
      "id": "c1-l13-q8",
      "mode": "knowledge",
      "difficulty": "入門",
      "type": "choice",
      "prompt": "教材の Shape クラスの area() の戻り値の型が double になっている理由として適切なものはどれですか。",
      "choices": [
        "円の面積のように小数になる計算があるから",
        "double の方が速く計算できるから",
        "int では負の数を表せないから",
        "面積は必ず整数になるから"
      ],
      "answer": "円の面積のように小数になる計算があるから",
      "explanation": "円の面積（3.14 × 半径 × 半径）は小数になります。親クラスの area() の戻り値を double にしておくことで、子クラスごとに違う計算でも同じ型で返せます。"
    },
    {
      "id": "c1-l13-q9",
      "mode": "knowledge",
      "difficulty": "基礎",
      "type": "choice",
      "prompt": "教材の Rectangle クラス（area() は width * height を返す）で、次のコードを実行すると何が表示されますか。",
      "code": "Shape s = new Rectangle(2.5, 4);\nSystem.out.println(s.area());",
      "choices": [
        "6.5",
        "10.0",
        "10",
        "コンパイルエラーになる"
      ],
      "answer": "10.0",
      "explanation": "2.5 × 4 = 10.0 です。area() の戻り値は double 型なので、結果が整数の値でも 10.0 と小数で表示されます。"
    },
    {
      "id": "c1-l13-q10",
      "mode": "knowledge",
      "difficulty": "基礎",
      "type": "truefalse",
      "prompt": "半径や幅・高さのような図形ごとのデータは、親クラス Shape ではなく、それぞれの子クラス側に持たせる。",
      "choices": [
        "正しい",
        "誤り"
      ],
      "answer": "正しい",
      "explanation": "共通の操作（area）は親クラスに置き、半径は Circle、幅と高さは Rectangle というように、種類ごとのデータと計算は子クラスに書きます。これがポリモーフィズムの典型的な分け方です。"
    },
    {
      "id": "c1-l13-q11",
      "mode": "knowledge",
      "difficulty": "応用",
      "type": "fill",
      "prompt": "図形の面積を合計 total に足し込むコードを完成させてください。空欄に入る演算子を答えてください。",
      "code": "for (Shape shape : shapes) {\n    total ____ shape.area();\n}",
      "answer": "+=",
      "explanation": "total += shape.area(); で、それまでの合計に各図形の面積を足し込んでいきます。= だけだと前の合計が上書きされてしまいます。"
    },
    {
      "id": "c1-l13-q12",
      "mode": "knowledge",
      "difficulty": "発展",
      "type": "choice",
      "prompt": "教材の Shape / Rectangle クラスで、次のコードを実行すると何が表示されますか。",
      "code": "Shape[] shapes = {new Shape(), new Rectangle(3, 4)};\ndouble total = 0;\nfor (Shape shape : shapes) {\n    total += shape.area();\n}\nSystem.out.println(total);",
      "choices": [
        "コンパイルエラーになる",
        "0.0",
        "12.0",
        "7.0"
      ],
      "answer": "12.0",
      "explanation": "Shape そのもののインスタンスでは area() が 0 を返し、Rectangle(3, 4) の面積は 12.0 なので、合計は 12.0 です。親クラスの area() はオーバーライドされる前提の置き方になっている点に注意しましょう。"
    }
  ],
  "c1-l14": [
    {
      "id": "c1-l14-q8",
      "mode": "knowledge",
      "difficulty": "入門",
      "type": "choice",
      "prompt": "教材の Item クラスで、インスタンスを作った直後に status() を呼ぶと何が返りますか。",
      "choices": [
        "null",
        "true",
        "貸出中",
        "貸出可能"
      ],
      "answer": "貸出可能",
      "explanation": "コンストラクタで borrowed が false（貸し出されていない状態）に初期化されるので、status() は「貸出可能」を返します。borrow() を呼ぶと「貸出中」に変わります。"
    },
    {
      "id": "c1-l14-q9",
      "mode": "knowledge",
      "difficulty": "基礎",
      "type": "choice",
      "prompt": "次のコードを実行すると、何が表示されますか。",
      "code": "class Item {\n    protected String title;\n    private boolean borrowed;\n\n    Item(String title) {\n        this.title = title;\n        this.borrowed = false;\n    }\n\n    void borrow() {\n        if (!borrowed) {\n            borrowed = true;\n        }\n    }\n\n    void returnItem() {\n        borrowed = false;\n    }\n\n    String status() {\n        return borrowed ? \"貸出中\" : \"貸出可能\";\n    }\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        Item item = new Item(\"Java入門\");\n        item.borrow();\n        item.returnItem();\n        System.out.println(item.status());\n    }\n}",
      "choices": [
        "貸出可能",
        "Java入門",
        "コンパイルエラーになる",
        "貸出中"
      ],
      "answer": "貸出可能",
      "explanation": "borrow() で貸出中になった後、returnItem() で borrowed が false に戻るため、status() は「貸出可能」を返します。状態の変更はメソッド経由で行うのがこの設計のポイントです。"
    },
    {
      "id": "c1-l14-q10",
      "mode": "knowledge",
      "difficulty": "基礎",
      "type": "truefalse",
      "prompt": "教材の Book クラスの show() は、Item クラスの show() をオーバーロードしている。",
      "choices": [
        "正しい",
        "誤り"
      ],
      "answer": "誤り",
      "explanation": "Book の show() は親の show() と同じ名前・同じ引数で書き換えているのでオーバーライドです。オーバーロードは引数の型や個数が違う同名メソッドを複数作ることを指します。"
    },
    {
      "id": "c1-l14-q11",
      "mode": "knowledge",
      "difficulty": "応用",
      "type": "fill",
      "prompt": "貸出中かどうかを true / false で保持するフィールドの定義を完成させてください。空欄に入る型を答えてください。",
      "code": "private ____ borrowed;",
      "answer": "boolean",
      "explanation": "「貸出中かどうか」のような2択の状態は boolean 型（true / false）で表します。private にして、borrow() などのメソッド経由でだけ変更できるようにします。"
    },
    {
      "id": "c1-l14-q12",
      "mode": "knowledge",
      "difficulty": "発展",
      "type": "choice",
      "prompt": "次のコードを実行すると、何が表示されますか。",
      "code": "class Item {\n    protected String title;\n    private boolean borrowed;\n\n    Item(String title) {\n        this.title = title;\n        this.borrowed = false;\n    }\n\n    void borrow() {\n        if (!borrowed) {\n            borrowed = true;\n        }\n    }\n\n    boolean isBorrowed() {\n        return borrowed;\n    }\n}\n\nclass Book extends Item {\n    Book(String title) {\n        super(title);\n    }\n}\n\nclass Dvd extends Item {\n    Dvd(String title) {\n        super(title);\n    }\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        Item[] items = {\n            new Book(\"Java入門\"),\n            new Dvd(\"映画A\"),\n            new Book(\"Python入門\")\n        };\n        items[0].borrow();\n        items[2].borrow();\n        int count = 0;\n        for (Item item : items) {\n            if (item.isBorrowed()) {\n                count++;\n            }\n        }\n        System.out.println(count);\n    }\n}",
      "choices": [
        "1",
        "2",
        "3",
        "コンパイルエラーになる"
      ],
      "answer": "2",
      "explanation": "Book と Dvd を Item の配列にまとめて同じように処理できます。borrow() を呼んだのは items[0] と items[2] の2つなので、貸出中の数は 2 です。"
    }
  ],
  "c2-l01": [
    {
      "id": "c2-l01-q8",
      "mode": "knowledge",
      "difficulty": "入門",
      "type": "choice",
      "prompt": "拡張子が .java のファイルに入っているものはどれですか。",
      "choices": [
        "人間が書いたソースコード",
        "コンパイル済みのバイトコード",
        "WebページのHTML",
        "Gradleの設定"
      ],
      "answer": "人間が書いたソースコード",
      "explanation": ".javaファイルは人間が書くソースコードです。コンパイルすると .classファイル（バイトコード）になり、それをJVMが実行します。HTMLやGradle設定は別のファイルです。"
    },
    {
      "id": "c2-l01-q9",
      "mode": "knowledge",
      "difficulty": "基礎",
      "type": "truefalse",
      "prompt": "VSCodeをインストールすれば、JDKがなくてもJavaプログラムをコンパイルして実行できる。",
      "choices": [
        "正しい",
        "誤り"
      ],
      "answer": "誤り",
      "explanation": "VSCodeはコードを書くエディターで、コンパイラや実行環境そのものではありません。コンパイルと実行にはJDKが必要です。Java用拡張機能は補完やエラー表示を助けるもので、JDKの代わりにはなりません。"
    },
    {
      "id": "c2-l01-q10",
      "mode": "knowledge",
      "difficulty": "基礎",
      "type": "choice",
      "prompt": "Main.java の内容を修正したあと、変更を反映して実行するために必要な手順はどれですか。",
      "choices": [
        "VSCodeを再インストールする",
        "もう一度コンパイルしてから実行する",
        "ブラウザを再読み込みする",
        "ファイル名を .class に変える"
      ],
      "answer": "もう一度コンパイルしてから実行する",
      "explanation": "実行されるのはコンパイル済みの .classファイルです。ソースコードを直しただけでは古い .class が残るため、再コンパイルしてから実行します。拡張子を手で変えてもバイトコードにはなりません。"
    },
    {
      "id": "c2-l01-q11",
      "mode": "knowledge",
      "difficulty": "応用",
      "type": "fill",
      "prompt": "Main.java をコンパイルするコマンドを完成させてください。空欄に入るコマンド名を答えてください。",
      "code": "____ Main.java",
      "answer": "javac",
      "explanation": "コンパイルには javac コマンドを使い、.javaファイルから .classファイル（バイトコード）を作ります。実行に使う java コマンドとは役割が違います。"
    },
    {
      "id": "c2-l01-q12",
      "mode": "knowledge",
      "difficulty": "発展",
      "type": "choice",
      "prompt": "同じ .classファイルが、JVMのある別のOSでも実行できる理由として最も適切なものはどれですか。",
      "choices": [
        ".classファイルの中にすべてのOSが入っているから",
        "VSCodeがOSの違いを吸収するから",
        "バイトコードを、それぞれのOS用のJVMが実行するから",
        "ブラウザがJavaを実行するから"
      ],
      "answer": "バイトコードを、それぞれのOS用のJVMが実行するから",
      "explanation": "コンパイル結果のバイトコードは特定のOS専用ではなく、各OS向けのJVMがそれを読み取って実行します。そのため、JVMが用意された環境では同じ .classファイルを使えます。"
    }
  ],
  "c2-l02": [
    {
      "id": "c2-l02-q8",
      "mode": "knowledge",
      "difficulty": "入門",
      "type": "choice",
      "prompt": "ターミナルで今いるフォルダの中身を一覧表示するコマンドはどれですか。",
      "choices": [
        "cd",
        "java",
        "javac",
        "dir（Windows）／ ls（macOS・Linux）"
      ],
      "answer": "dir（Windows）／ ls（macOS・Linux）",
      "explanation": "中身の一覧表示はWindowsでは dir、macOS/Linuxでは ls です。cd はフォルダの移動、java は実行、javac はコンパイルのコマンドです。"
    },
    {
      "id": "c2-l02-q9",
      "mode": "knowledge",
      "difficulty": "基礎",
      "type": "truefalse",
      "prompt": "Gradleでは、必要なライブラリを設定ファイルに書いておくと、自動で取得させることができる。",
      "choices": [
        "正しい",
        "誤り"
      ],
      "answer": "正しい",
      "explanation": "Gradleはビルドツールで、build.gradle などの設定に必要なライブラリを書くと自動で取得し、コンパイルや実行、テストといった作業もタスクとしてまとめて行えます。"
    },
    {
      "id": "c2-l02-q10",
      "mode": "knowledge",
      "difficulty": "基礎",
      "type": "choice",
      "prompt": "build.gradle に書く内容として適切なものはどれですか。",
      "choices": [
        "使うプラグインや必要なライブラリなどのビルド設定",
        "TODOのタイトル一覧",
        "画面のHTMLそのもの",
        "ユーザーのパスワード"
      ],
      "answer": "使うプラグインや必要なライブラリなどのビルド設定",
      "explanation": "build.gradle はGradleの設定ファイルで、Javaプラグインの使用や dependencies へのライブラリ指定などを書きます。アプリのデータやHTML、パスワードを書く場所ではありません。"
    },
    {
      "id": "c2-l02-q11",
      "mode": "knowledge",
      "difficulty": "応用",
      "type": "fill",
      "prompt": "Gradleの設定を書く代表的なファイル名を答えてください。",
      "answer": "build.gradle",
      "explanation": "Gradleの設定は build.gradle などのファイルに書きます。プラグインや必要なライブラリ、実行するメインクラスなどをここで指定します。"
    },
    {
      "id": "c2-l02-q12",
      "mode": "knowledge",
      "difficulty": "発展",
      "type": "choice",
      "prompt": "ライブラリを手作業で集める代わりにGradleに取得させる利点として最も適切なものはどれですか。",
      "choices": [
        "Javaのコードを書かなくてよくなる",
        "必要なライブラリを設定に宣言するだけで、取得からビルドまでの手順をそろえられる",
        "インターネットが一切不要になる",
        "画面のデザインが自動で決まる"
      ],
      "answer": "必要なライブラリを設定に宣言するだけで、取得からビルドまでの手順をそろえられる",
      "explanation": "設定ファイルに必要なライブラリを書いておけば、Gradleが取得し、コンパイルやテストまで決まった手順で進められます。コードを書く作業や画面デザインが不要になるわけではありません。"
    }
  ],
  "c2-l03": [
    {
      "id": "c2-l03-q8",
      "mode": "knowledge",
      "difficulty": "入門",
      "type": "choice",
      "prompt": "メソッドの戻り値の型が void のとき、その意味はどれですか。",
      "choices": [
        "文字列を返す",
        "必ず数値を返す",
        "値を返さない",
        "引数を受け取れない"
      ],
      "answer": "値を返さない",
      "explanation": "void は「戻り値を返さない」という意味です。教材の finish() や show() のように、処理だけを行うメソッドに使います。引数を受け取ることはできます。"
    },
    {
      "id": "c2-l03-q9",
      "mode": "knowledge",
      "difficulty": "基礎",
      "type": "truefalse",
      "prompt": "同じクラスから作ったインスタンスどうしは、フィールドの値を常に共有するので、1つを変更すると全部が変わる。",
      "choices": [
        "正しい",
        "誤り"
      ],
      "answer": "誤り",
      "explanation": "インスタンスごとにフィールドの値を持ちます。教材でも、買い物を完了にしても宿題は未完了のままです。1つのインスタンスの変更が他に自動で広がることはありません。"
    },
    {
      "id": "c2-l03-q10",
      "mode": "knowledge",
      "difficulty": "基礎",
      "type": "choice",
      "prompt": "Todo a = new Todo(\"買い物\"); Todo b = new Todo(\"宿題\"); のあと a.finish(); を実行したとき、b の完了状態はどうなりますか。",
      "choices": [
        "bも完了になる",
        "bが削除される",
        "エラーになる",
        "bは未完了のままである"
      ],
      "answer": "bは未完了のままである",
      "explanation": "finish() は呼ばれたインスタンス（a）の done を true にします。b は別のインスタンスなので、b の done は初期値の false（未完了）のままです。"
    },
    {
      "id": "c2-l03-q11",
      "mode": "knowledge",
      "difficulty": "応用",
      "type": "fill",
      "prompt": "TODOの完了状態（true／false）を保持するフィールドの型を答えてください。",
      "code": "____ done;",
      "answer": "boolean",
      "explanation": "完了したかどうかは true か false の2択なので boolean 型で表します。教材のTodoクラスでも done フィールドは boolean です。"
    },
    {
      "id": "c2-l03-q12",
      "mode": "knowledge",
      "difficulty": "発展",
      "type": "choice",
      "prompt": "TODOのデータを表すクラスと、保存を担当するクラスを分けておく利点として最も適切なものはどれですか。",
      "choices": [
        "保存方法を変えるとき、データの表し方まで全部書き直さずに済む",
        "クラス数が減ってコードが短くなる",
        "new を使わなくてよくなる",
        "ブラウザが不要になる"
      ],
      "answer": "保存方法を変えるとき、データの表し方まで全部書き直さずに済む",
      "explanation": "役割ごとにクラスを分けると、変更の影響範囲を担当クラスに絞れます。保存方法の変更は保存担当の修正で済み、データのクラスはそのまま使えます。"
    }
  ],
  "c2-l04": [
    {
      "id": "c2-l04-q8",
      "mode": "knowledge",
      "difficulty": "入門",
      "type": "choice",
      "prompt": "MVCで作ったアプリで、一覧画面の見た目（並び方や文字の大きさ）だけを変えたいとき、主に修正する場所はどこですか。",
      "choices": [
        "Model",
        "View",
        "Controller",
        "JDK"
      ],
      "answer": "View",
      "explanation": "Viewは画面の表示を担当します。見た目だけの変更はViewの修正で済み、データ処理のModelや振り分けのControllerには触れずに済むのが役割分担の利点です。"
    },
    {
      "id": "c2-l04-q9",
      "mode": "knowledge",
      "difficulty": "基礎",
      "type": "truefalse",
      "prompt": "MVCでは、ControllerがHTMLの細かいデザインまで含めて画面表示のすべてを担当すべきである。",
      "choices": [
        "正しい",
        "誤り"
      ],
      "answer": "誤り",
      "explanation": "画面の表示はViewの役割です。Controllerはリクエストを受け取り、Modelに処理を頼み、結果をViewに渡す受け付け・振り分けを担当します。"
    },
    {
      "id": "c2-l04-q10",
      "mode": "knowledge",
      "difficulty": "基礎",
      "type": "choice",
      "prompt": "/todos では一覧画面、/todos/new では新規作成画面、というように画面を切り替える仕組みの説明として正しいものはどれですか。",
      "choices": [
        "ブラウザが勝手に画面を作る",
        "Modelが画面を描く",
        "リクエストのパスによってControllerが処理を振り分ける",
        "ファイル名で画面が決まる"
      ],
      "answer": "リクエストのパスによってControllerが処理を振り分ける",
      "explanation": "Controllerはリクエストのパス（URLの部分）を見て、どの処理をするか振り分けます。教材のコードでもパスごとに返す画面名を変えています。"
    },
    {
      "id": "c2-l04-q11",
      "mode": "knowledge",
      "difficulty": "応用",
      "type": "fill",
      "prompt": "MVCの「V」は何の略ですか。英単語で答えてください。",
      "answer": "View",
      "explanation": "MVCは Model（データと処理）・View（表示）・Controller（受け付けと振り分け）の略です。Vは表示担当の View です。"
    },
    {
      "id": "c2-l04-q12",
      "mode": "knowledge",
      "difficulty": "発展",
      "type": "choice",
      "prompt": "Model側の保存方法を変更しても、Viewの修正がほとんど不要で済むのはなぜですか。",
      "choices": [
        "Viewが保存方法を知っていて自動で合わせるから",
        "ブラウザが保存方法を変換するから",
        "保存方法は変更できないから",
        "Controllerが間に入り、Viewには表示用の結果だけが渡されるから"
      ],
      "answer": "Controllerが間に入り、Viewには表示用の結果だけが渡されるから",
      "explanation": "Viewは渡された結果を表示するだけなので、Modelの内部（保存方法）が変わっても影響を受けにくくなります。これが役割を分ける利点の1つです。"
    }
  ],
  "c2-l05": [
    {
      "id": "c2-l05-q8",
      "mode": "knowledge",
      "difficulty": "入門",
      "type": "choice",
      "prompt": "GUIアプリで、ラベル・入力欄・ボタンなどをまとめて何と呼びますか。",
      "choices": [
        "画面の部品",
        "バイトコード",
        "リクエスト",
        "テンプレート"
      ],
      "answer": "画面の部品",
      "explanation": "GUIはラベル・テキスト入力欄・ボタンなどの部品を画面に置いて作ります。バイトコードはコンパイル結果、リクエストはWebの用語です。"
    },
    {
      "id": "c2-l05-q9",
      "mode": "knowledge",
      "difficulty": "基礎",
      "type": "truefalse",
      "prompt": "教材のGUI版TODOコードでは、追加が終わったあと入力欄を空に戻している。",
      "choices": [
        "正しい",
        "誤り"
      ],
      "answer": "正しい",
      "explanation": "addTodo の最後で field.setText(\"\") と入力欄を空にしています。こうすると次のTODOをすぐ入力できます。"
    },
    {
      "id": "c2-l05-q10",
      "mode": "knowledge",
      "difficulty": "基礎",
      "type": "choice",
      "prompt": "教材のコード（アプリ独自GUI API）で addButton.onClick(\"addTodo\"); と書く意味はどれですか。",
      "choices": [
        "ボタンを今すぐクリックする",
        "ボタンがクリックされたときに addTodo メソッドを実行するよう登録する",
        "addTodo という名前のボタンを作る",
        "入力欄の値を消す"
      ],
      "answer": "ボタンがクリックされたときに addTodo メソッドを実行するよう登録する",
      "explanation": "onClick は、クリックというイベントが起きたときに実行するメソッドを登録する書き方です。登録した時点ではまだ実行されません。"
    },
    {
      "id": "c2-l05-q11",
      "mode": "knowledge",
      "difficulty": "応用",
      "type": "fill",
      "prompt": "教材のコード（アプリ独自GUI API）で、入力欄 field に入力された文字列を取得するメソッド名を答えてください。",
      "code": "String title = field.____();",
      "answer": "getText",
      "explanation": "教材のコードでは field.getText() で入力欄の値を取得しています。実際のGUIライブラリではAPIが異なる場合がありますが、「入力欄から値を取得する」という考え方は共通です。"
    },
    {
      "id": "c2-l05-q12",
      "mode": "knowledge",
      "difficulty": "発展",
      "type": "choice",
      "prompt": "GUIアプリの処理の進み方として最も適切な説明はどれですか。",
      "choices": [
        "プログラムが決めた順番どおりに最後まで一気に進む",
        "ブラウザからのリクエストでだけ動く",
        "ユーザーの操作（イベント）を待ち、操作に応じて処理が実行される",
        "コンパイルのときに処理が実行される"
      ],
      "answer": "ユーザーの操作（イベント）を待ち、操作に応じて処理が実行される",
      "explanation": "GUIアプリはボタンクリックなどのイベントを待ち受け、起きたイベントに応じてメソッドを実行します。操作の順番はユーザーが決めるため、処理の順序もそれに応じて変わります。"
    }
  ],
  "c2-l06": [
    {
      "id": "c2-l06-q8",
      "mode": "knowledge",
      "difficulty": "入門",
      "type": "choice",
      "prompt": "サーバーがブラウザへ返すレスポンスに含まれるものはどれですか。",
      "choices": [
        "コンパイラとJDK",
        "入力欄とボタン",
        "build.gradle の設定",
        "ステータスコードと、HTMLなどの本文"
      ],
      "answer": "ステータスコードと、HTMLなどの本文",
      "explanation": "レスポンスには、成功を表す200や見つからないことを表す404などのステータスコードと、HTMLなどの本文が含まれます。"
    },
    {
      "id": "c2-l06-q9",
      "mode": "knowledge",
      "difficulty": "基礎",
      "type": "truefalse",
      "prompt": "ステータスコード200は「対象が見つからない」ことを表す。",
      "choices": [
        "正しい",
        "誤り"
      ],
      "answer": "誤り",
      "explanation": "200は成功を表します。「見つからない」は404です。ステータスコードはリクエストの結果を表します。"
    },
    {
      "id": "c2-l06-q10",
      "mode": "knowledge",
      "difficulty": "基礎",
      "type": "choice",
      "prompt": "リクエスト「GET /todos」のうち、/todos の部分を何と呼びますか。",
      "choices": [
        "パス",
        "メソッド",
        "ステータスコード",
        "レスポンス"
      ],
      "answer": "パス",
      "explanation": "/todos のように対象を指定する部分がパスです。GETはメソッドで、取得を表します。ステータスコードはレスポンス側に含まれます。"
    },
    {
      "id": "c2-l06-q11",
      "mode": "knowledge",
      "difficulty": "応用",
      "type": "fill",
      "prompt": "リクエストが成功したことを表すステータスコードを数字で答えてください。",
      "answer": "200",
      "explanation": "成功を表すステータスコードは200です。見つからない場合は404が返ります。"
    },
    {
      "id": "c2-l06-q12",
      "mode": "knowledge",
      "difficulty": "発展",
      "type": "choice",
      "prompt": "同じ /todos というパスでも、GETでは一覧表示、POSTでは追加、と別の処理にできるのはなぜですか。",
      "choices": [
        "ブラウザが処理を決めるから",
        "ルーティングはパスだけでなくメソッドとの組み合わせで処理を対応付けるから",
        "パスが自動で変わるから",
        "ステータスコードで処理が決まるから"
      ],
      "answer": "ルーティングはパスだけでなくメソッドとの組み合わせで処理を対応付けるから",
      "explanation": "ルーティングはパスとメソッドの組み合わせごとに処理を対応付けます。そのため同じパスでも、取得のGETと送信のPOSTで別の処理を実行できます。"
    }
  ],
  "c2-l07": [
    {
      "id": "c2-l07-q8",
      "mode": "knowledge",
      "difficulty": "入門",
      "type": "choice",
      "prompt": "GUI版TODOアプリの「追加」ボタンは、Web版では何に置き換わりますか。",
      "choices": [
        "JDK",
        "Gradleのタスク",
        "フォームの送信ボタン",
        "ステータスコード"
      ],
      "answer": "フォームの送信ボタン",
      "explanation": "Web化ではGUIの部品がHTMLの要素に置き換わります。入力欄はフォーム、追加ボタンは送信ボタン、一覧はHTMLのリストになります。"
    },
    {
      "id": "c2-l07-q9",
      "mode": "knowledge",
      "difficulty": "基礎",
      "type": "truefalse",
      "prompt": "Web版では、画面（HTML）は最初に一度作れば、リクエストのたびにサーバーが作り直す必要はないのが基本である。",
      "choices": [
        "正しい",
        "誤り"
      ],
      "answer": "誤り",
      "explanation": "Web版では、画面はリクエストのたびにサーバーが作って返すのが基本です。だからこそ、最新のTODOデータが一覧に反映されます。"
    },
    {
      "id": "c2-l07-q10",
      "mode": "knowledge",
      "difficulty": "基礎",
      "type": "choice",
      "prompt": "教材のコードで renderList メソッドが返しているものはどれですか。",
      "choices": [
        "TODOの件数",
        "ブラウザの画面そのもの",
        "保存用ファイル",
        "一覧を表すHTML文字列"
      ],
      "answer": "一覧を表すHTML文字列",
      "explanation": "renderList は <ul> と <li> を組み立てたHTML文字列を返します。実際のWebアプリでは、このHTMLがレスポンスとしてブラウザに返され、表示されます。"
    },
    {
      "id": "c2-l07-q11",
      "mode": "knowledge",
      "difficulty": "応用",
      "type": "fill",
      "prompt": "HTMLのリストで、項目1つ分を表すタグ名を答えてください。",
      "code": "html += \"<____>\" + todos[i].title + \"</____>\";",
      "answer": "li",
      "explanation": "リスト全体は <ul>、項目1つ分は <li> で表します。教材のコードでもTODO1件ごとに <li>タイトル</li> を組み立てています。"
    },
    {
      "id": "c2-l07-q12",
      "mode": "knowledge",
      "difficulty": "発展",
      "type": "choice",
      "prompt": "Web版TODOアプリで、サーバーとブラウザの役割分担として正しいものはどれですか。",
      "choices": [
        "サーバーがHTMLを作って返し、ブラウザがそれを表示する",
        "ブラウザがJavaコードを実行してデータを取得する",
        "サーバーがブラウザの画面を直接操作する",
        "どちらも画面を作らない"
      ],
      "answer": "サーバーがHTMLを作って返し、ブラウザがそれを表示する",
      "explanation": "ControllerがModelからデータを取得し、HTMLを組み立ててレスポンスとして返します。ブラウザは受け取ったHTMLを表示する役割です。"
    }
  ],
  "c2-l08": [
    {
      "id": "c2-l08-q8",
      "mode": "knowledge",
      "difficulty": "入門",
      "type": "choice",
      "prompt": "Thymeleafで使う「テンプレート」とは何ですか。",
      "choices": [
        "Javaのコンパイラ",
        "データを差し込むためのHTMLのひな形",
        "データを保存するファイル",
        "ブラウザの種類"
      ],
      "answer": "データを差し込むためのHTMLのひな形",
      "explanation": "テンプレートはHTMLのひな形で、そこにデータを差し込んで完成したHTMLを作るのがテンプレートエンジンです。Thymeleafはその1つです。"
    },
    {
      "id": "c2-l08-q9",
      "mode": "knowledge",
      "difficulty": "基礎",
      "type": "truefalse",
      "prompt": "th:text は、要素をデータの件数だけ繰り返すための属性である。",
      "choices": [
        "正しい",
        "誤り"
      ],
      "answer": "誤り",
      "explanation": "繰り返しは th:each の役割です。th:text は要素の文字をデータの値に置き換えます。2つの属性の役割を取り違えないようにしましょう。"
    },
    {
      "id": "c2-l08-q10",
      "mode": "knowledge",
      "difficulty": "基礎",
      "type": "choice",
      "prompt": "Controllerがテンプレートにデータを「名前付き」で渡す理由として最も適切なものはどれですか。",
      "choices": [
        "データの件数を増やすため",
        "HTMLを暗号化するため",
        "テンプレート側で、その名前を使ってデータを参照できるようにするため",
        "ブラウザに名前を表示するため"
      ],
      "answer": "テンプレート側で、その名前を使ってデータを参照できるようにするため",
      "explanation": "教材のテンプレートでは ${todos} のように名前でデータを参照します。Controller側で付けた名前と、テンプレート側で使う名前を対応させる必要があります。"
    },
    {
      "id": "c2-l08-q11",
      "mode": "knowledge",
      "difficulty": "応用",
      "type": "fill",
      "prompt": "要素の文字をデータの値に置き換えるThymeleafの属性を完成させてください。空欄に入る語を答えてください。",
      "code": "<span th:____=\"${todo.title}\">タイトル</span>",
      "answer": "text",
      "explanation": "th:text は要素の文字をデータの値に置き換えます。繰り返しの th:each と組み合わせて一覧表示を作ります。"
    },
    {
      "id": "c2-l08-q12",
      "mode": "knowledge",
      "difficulty": "発展",
      "type": "choice",
      "prompt": "教材のテンプレートで、todos が0件のとき <li> はどうなりますか。",
      "choices": [
        "1つだけ空の項目が表示される",
        "エラーで画面全体が表示されない",
        "無限に表示される",
        "1つも表示されない"
      ],
      "answer": "1つも表示されない",
      "explanation": "th:each はデータの件数だけ要素を繰り返すので、0件なら <li> は1つも作られません。そのため、0件のときの案内表示を別に用意すると分かりやすくなります。"
    }
  ],
  "c2-l09": [
    {
      "id": "c2-l09-q8",
      "mode": "knowledge",
      "difficulty": "入門",
      "type": "choice",
      "prompt": "一覧表示で、TODOを全件取得する処理を担当するのは主にどこですか。",
      "choices": [
        "Model（Repositoryなど）",
        "テンプレート",
        "ブラウザ",
        "CSS"
      ],
      "answer": "Model（Repositoryなど）",
      "explanation": "全件取得はModel（Repositoryなど）の担当です。Controllerが受け取ってテンプレートに渡し、テンプレートが繰り返し表示します。"
    },
    {
      "id": "c2-l09-q9",
      "mode": "knowledge",
      "difficulty": "基礎",
      "type": "truefalse",
      "prompt": "th:each を使った一覧表示は、データの件数が増えても同じ書き方のまま対応できる。",
      "choices": [
        "正しい",
        "誤り"
      ],
      "answer": "正しい",
      "explanation": "th:each は件数分だけ要素を繰り返すので、件数が変わってもテンプレートの書き方を変える必要がありません。これが繰り返し表示の利点です。"
    },
    {
      "id": "c2-l09-q10",
      "mode": "knowledge",
      "difficulty": "基礎",
      "type": "choice",
      "prompt": "一覧で完了済みのTODOにチェック印を付けて表示を変えるために使うデータはどれですか。",
      "choices": [
        "タイトル",
        "完了状態（done）",
        "ブラウザの種類",
        "ステータスコード"
      ],
      "answer": "完了状態（done）",
      "explanation": "教材のコードでは done が true なら [x]、false なら [ ] と印を変えています。完了状態のデータを使って表示を切り替えます。"
    },
    {
      "id": "c2-l09-q11",
      "mode": "knowledge",
      "difficulty": "応用",
      "type": "fill",
      "prompt": "教材の一覧表示の流れで、Controllerが全件データをテンプレートに渡すときに付ける名前を答えてください。",
      "answer": "todos",
      "explanation": "教材では \"todos\" という名前でデータを渡し、テンプレート側で ${todos} として参照します。渡す側と受け取る側で名前をそろえることが大切です。"
    },
    {
      "id": "c2-l09-q12",
      "mode": "knowledge",
      "difficulty": "発展",
      "type": "choice",
      "prompt": "Controllerが渡すデータの名前と、テンプレート側で参照する名前が食い違っているとどうなりますか。",
      "choices": [
        "自動で正しい名前に直る",
        "データが2倍に表示される",
        "テンプレートがそのデータを参照できず、一覧が表示されない",
        "保存データが消える"
      ],
      "answer": "テンプレートがそのデータを参照できず、一覧が表示されない",
      "explanation": "データは名前で対応付けられるため、名前が食い違うとテンプレート側で参照できません。一覧が空のときは、渡す名前と参照する名前が一致しているか確認しましょう。"
    }
  ],
  "c2-l10": [
    {
      "id": "c2-l10-q8",
      "mode": "knowledge",
      "difficulty": "入門",
      "type": "choice",
      "prompt": "フォームの action 属性で指定するものはどれですか。",
      "choices": [
        "送信方法",
        "入力欄の名前",
        "ボタンの文字",
        "送信先"
      ],
      "answer": "送信先",
      "explanation": "action は送信先（パス）、method は送信方法（GET／POST）を指定します。入力欄の名前は name 属性です。"
    },
    {
      "id": "c2-l10-q9",
      "mode": "knowledge",
      "difficulty": "基礎",
      "type": "truefalse",
      "prompt": "POSTでフォームを送信すると、入力内容はURLの後ろに付いて送られる。",
      "choices": [
        "正しい",
        "誤り"
      ],
      "answer": "誤り",
      "explanation": "入力内容がURLの後ろに付くのはGETです。POSTでは入力内容はリクエストの本文に入れて送られます。"
    },
    {
      "id": "c2-l10-q10",
      "mode": "knowledge",
      "difficulty": "基礎",
      "type": "choice",
      "prompt": "教材のフォームで placeholder=\"やること\" の役割はどれですか。",
      "choices": [
        "入力欄に薄く表示される入力例・案内になる",
        "サーバーが値を受け取る名前になる",
        "送信先を指定する",
        "送信方法を指定する"
      ],
      "answer": "入力欄に薄く表示される入力例・案内になる",
      "explanation": "placeholder は入力欄に表示される案内文です。サーバーが値を受け取る名前は name 属性で、placeholder の内容が送信されるわけではありません。"
    },
    {
      "id": "c2-l10-q11",
      "mode": "knowledge",
      "difficulty": "応用",
      "type": "fill",
      "prompt": "フォームを送信するボタンの type 属性の値を答えてください。",
      "code": "<button type=\"____\">追加</button>",
      "answer": "submit",
      "explanation": "type=\"submit\" のボタンを押すと、フォームの内容が action で指定した送信先へ method の方法で送られます。"
    },
    {
      "id": "c2-l10-q12",
      "mode": "knowledge",
      "difficulty": "発展",
      "type": "choice",
      "prompt": "入力欄に name 属性を付け忘れた場合に起きることとして最も適切なものはどれですか。",
      "choices": [
        "フォームが自動でGETに変わる",
        "サーバー側がその入力値を名前で受け取れない",
        "ボタンが押せなくなる",
        "入力欄が表示されなくなる"
      ],
      "answer": "サーバー側がその入力値を名前で受け取れない",
      "explanation": "サーバーは name 属性の名前で値を受け取ります。name がない入力欄の値は、名前で取り出せません。表示やボタンの動作には影響しません。"
    }
  ],
  "c2-l11": [
    {
      "id": "c2-l11-q8",
      "mode": "knowledge",
      "difficulty": "入門",
      "type": "choice",
      "prompt": "データ追加のときに入力チェックを行う目的として最も適切なものはどれですか。",
      "choices": [
        "画面の色を決めるため",
        "通信を速くするため",
        "空のタイトルなど、不正なデータを保存しないため",
        "IDを消すため"
      ],
      "answer": "空のタイトルなど、不正なデータを保存しないため",
      "explanation": "受け取った値をそのまま保存せず、空でないかなどを確認してから保存します。問題があればエラーメッセージとともに入力画面に戻します。"
    },
    {
      "id": "c2-l11-q9",
      "mode": "knowledge",
      "difficulty": "基礎",
      "type": "truefalse",
      "prompt": "入力チェックで問題が見つかったときは、データを保存せずにエラーメッセージとともに入力画面へ戻すのが適切である。",
      "choices": [
        "正しい",
        "誤り"
      ],
      "answer": "正しい",
      "explanation": "チェックで問題があれば保存せず、どこが悪いか分かるエラーメッセージとともに入力画面に戻します。空のまま保存してしまうのは避けましょう。"
    },
    {
      "id": "c2-l11-q10",
      "mode": "knowledge",
      "difficulty": "基礎",
      "type": "choice",
      "prompt": "教材のコードで count 変数が表しているものはどれですか。",
      "choices": [
        "配列の大きさ（10）",
        "完了したTODOの件数",
        "IDの最大値",
        "現在保存されているTODOの件数"
      ],
      "answer": "現在保存されているTODOの件数",
      "explanation": "count は保存済みの件数を数えており、次に追加する位置も表します。配列の大きさは10ですが、件数は追加のたびに1ずつ増えます。"
    },
    {
      "id": "c2-l11-q11",
      "mode": "knowledge",
      "difficulty": "応用",
      "type": "fill",
      "prompt": "データ追加が成功したあと、リダイレクトで戻る画面の名前を答えてください（「○○画面」の○○の部分）。",
      "answer": "一覧",
      "explanation": "追加後は一覧画面へリダイレクトします。こうすると追加結果を確認でき、ブラウザの再読み込みで同じ送信が繰り返される二重登録も防げます。"
    },
    {
      "id": "c2-l11-q12",
      "mode": "knowledge",
      "difficulty": "発展",
      "type": "choice",
      "prompt": "タイトルが空白だけ（例：スペース3つ）の入力を、空入力として弾くのが望ましい理由はどれですか。",
      "choices": [
        "見た目が空のTODOが保存されてしまうから",
        "空白はJavaで扱えないから",
        "空白があると通信できないから",
        "IDが付けられなくなるから"
      ],
      "answer": "見た目が空のTODOが保存されてしまうから",
      "explanation": "空白だけのタイトルは、文字数は0でなくても実質は空です。前後の空白を取り除いてから空かどうかを調べると、見た目が空のTODOの登録を防げます。"
    }
  ],
  "c2-l12": [
    {
      "id": "c2-l12-q8",
      "mode": "knowledge",
      "difficulty": "入門",
      "type": "choice",
      "prompt": "教材のRepositoryにある findAll メソッドの役割はどれですか。",
      "choices": [
        "TODOを1件削除する",
        "保存されているTODOを全件取得する",
        "画面を表示する",
        "リクエストを受け付ける"
      ],
      "answer": "保存されているTODOを全件取得する",
      "explanation": "findAll は保存済みのTODOを全件返すメソッドです。保存は save が担当し、画面表示やリクエストの受け付けはRepositoryの仕事ではありません。"
    },
    {
      "id": "c2-l12-q9",
      "mode": "knowledge",
      "difficulty": "基礎",
      "type": "truefalse",
      "prompt": "Repositoryを使う場合でも、Controllerは保存先がファイルかメモリかといった内部の仕組みを詳しく知る必要がある。",
      "choices": [
        "正しい",
        "誤り"
      ],
      "answer": "誤り",
      "explanation": "Controllerは「保存して」「全件ください」とRepositoryに頼むだけです。内部がメモリ上のリストかファイルかデータベースかを知る必要はありません。"
    },
    {
      "id": "c2-l12-q10",
      "mode": "knowledge",
      "difficulty": "基礎",
      "type": "choice",
      "prompt": "教材のコードで repository.save(...) に渡しているものはどれですか。",
      "choices": [
        "タイトルの文字列だけ",
        "HTML文字列",
        "Todoクラスのインスタンス",
        "ステータスコード"
      ],
      "answer": "Todoクラスのインスタンス",
      "explanation": "教材では save(new Todo(\"買い物\")) のように、Todoのインスタンスを渡して保存します。Repositoryはデータ1件分（Entity）を受け取って保存する設計です。"
    },
    {
      "id": "c2-l12-q11",
      "mode": "knowledge",
      "difficulty": "応用",
      "type": "fill",
      "prompt": "RepositoryからTODOを全件取得するメソッド名を、教材のコードに合わせて答えてください。",
      "code": "Todo[] all = repository.____();",
      "answer": "findAll",
      "explanation": "教材のRepositoryでは findAll() が全件取得、save(...) が保存のメソッドです。操作ごとに名前の付いたメソッドを用意するのがRepositoryの考え方です。"
    },
    {
      "id": "c2-l12-q12",
      "mode": "knowledge",
      "difficulty": "発展",
      "type": "choice",
      "prompt": "保存・取得をRepositoryにまとめておくとテストがしやすくなる理由として最も適切なものはどれですか。",
      "choices": [
        "ブラウザが不要になるから",
        "Javaコードが自動で生成されるから",
        "入力チェックが不要になるから",
        "保存の仕組みを差し替えたり、Repository単体で保存・取得を確認したりできるから"
      ],
      "answer": "保存の仕組みを差し替えたり、Repository単体で保存・取得を確認したりできるから",
      "explanation": "保存・取得の担当が1つのクラスにまとまっていると、その部分だけを取り出して動作を確認したり、テスト用の保存方法に差し替えたりできます。"
    }
  ],
  "c2-l13": [
    {
      "id": "c2-l13-q8",
      "mode": "knowledge",
      "difficulty": "入門",
      "type": "choice",
      "prompt": "TODOアプリのEntity（Todoクラス）が持つフィールドの組み合わせとして適切なものはどれですか。",
      "choices": [
        "id・title・done",
        "action・method・name",
        "GET・POST・404",
        "plugins・dependencies"
      ],
      "answer": "id・title・done",
      "explanation": "Entityはデータ1件分を表すので、TODOならID・タイトル・完了状態（done）といったフィールドを持ちます。他の選択肢はフォームやHTTP、Gradleの用語です。"
    },
    {
      "id": "c2-l13-q9",
      "mode": "knowledge",
      "difficulty": "基礎",
      "type": "truefalse",
      "prompt": "タイトルが同じTODOが2件あっても、IDが違えば別のデータとして区別できる。",
      "choices": [
        "正しい",
        "誤り"
      ],
      "answer": "正しい",
      "explanation": "IDは各データを区別するためのものです。タイトルが重なっても、IDで「どのTODOか」を正確に特定できます。"
    },
    {
      "id": "c2-l13-q10",
      "mode": "knowledge",
      "difficulty": "基礎",
      "type": "choice",
      "prompt": "教材のTodoクラスで isDone() メソッドが返すものはどれですか。",
      "choices": [
        "タイトルの文字列",
        "完了状態を表す true／false",
        "IDの数値",
        "新しいTodoインスタンス"
      ],
      "answer": "完了状態を表す true／false",
      "explanation": "isDone() は private な done フィールドの値を返すgetterです。タイトルは getTitle()、IDは getId() で取得します。"
    },
    {
      "id": "c2-l13-q11",
      "mode": "knowledge",
      "difficulty": "応用",
      "type": "fill",
      "prompt": "Entityのフィールドを外部から直接触れないようにする修飾子を答えてください。",
      "code": "____ String title;",
      "answer": "private",
      "explanation": "フィールドを private にし、getter／setter経由で扱うのがカプセル化の基本です。外部から勝手に書き換えられるのを防げます。"
    },
    {
      "id": "c2-l13-q12",
      "mode": "knowledge",
      "difficulty": "発展",
      "type": "choice",
      "prompt": "done フィールドを直接書き換えるのではなく finish() メソッド経由で完了にする利点として最も適切なものはどれですか。",
      "choices": [
        "フィールドが不要になる",
        "IDが自動で増える",
        "状態の変更方法をクラスの中に閉じ込め、不正な状態を作りにくくできる",
        "画面表示が速くなる"
      ],
      "answer": "状態の変更方法をクラスの中に閉じ込め、不正な状態を作りにくくできる",
      "explanation": "変更の入口をメソッドに絞ると、クラス側で変更のルールを管理できます。privateなフィールドと組み合わせることで、外部から勝手に状態を壊されにくくなります。"
    }
  ],
  "c2-l14": [
    {
      "id": "c2-l14-q8",
      "mode": "knowledge",
      "difficulty": "入門",
      "type": "choice",
      "prompt": "ファイルに永続化したTODOアプリを起動したとき、最初に行う処理はどれですか。",
      "choices": [
        "ファイルを削除する",
        "ブラウザを起動する",
        "コンパイルし直す",
        "ファイルの内容を読み戻してEntityに戻す"
      ],
      "answer": "ファイルの内容を読み戻してEntityに戻す",
      "explanation": "保存時はEntityをテキスト形式に変換して書き出し、起動時はファイルから読み戻してEntityに復元します。これで再起動してもデータが残ります。"
    },
    {
      "id": "c2-l14-q9",
      "mode": "knowledge",
      "difficulty": "基礎",
      "type": "truefalse",
      "prompt": "「1行1件」の保存形式では、ファイルの行数と保存されているデータの件数が対応する。",
      "choices": [
        "正しい",
        "誤り"
      ],
      "answer": "正しい",
      "explanation": "教材の形式では1行がTODO1件分なので、行数がそのまま件数に対応します。読み込み時も1行ずつEntityに戻せます。"
    },
    {
      "id": "c2-l14-q10",
      "mode": "knowledge",
      "difficulty": "基礎",
      "type": "choice",
      "prompt": "ファイル保存における「文字列化」とはどういう処理ですか。",
      "choices": [
        "Entityのデータを保存用のテキスト形式に変換すること",
        "画面の文字を大きくすること",
        "タイトルをすべて大文字にすること",
        "ファイルを圧縮すること"
      ],
      "answer": "Entityのデータを保存用のテキスト形式に変換すること",
      "explanation": "例えばID・タイトル・完了状態を「1,買い物,false」のような1行のテキストに変換するのが文字列化です。読み込み時は逆にテキストからEntityへ復元します。"
    },
    {
      "id": "c2-l14-q11",
      "mode": "knowledge",
      "difficulty": "応用",
      "type": "fill",
      "prompt": "教材の保存形式「1,買い物,false」で、項目と項目の区切りに使われている文字の名前をカタカナで答えてください。",
      "answer": "カンマ",
      "explanation": "教材の形式はID・タイトル・完了状態をカンマで区切っています。タイトル自体にカンマが含まれると区切りを誤るため、形式の設計には注意が必要です。"
    },
    {
      "id": "c2-l14-q12",
      "mode": "knowledge",
      "difficulty": "発展",
      "type": "choice",
      "prompt": "保存形式にIDも含めておく理由として最も適切なものはどれですか。",
      "choices": [
        "ファイルの行数を増やすため",
        "読み戻したあとも、どのデータかを特定して完了・削除の対象にできるため",
        "タイトルを短くするため",
        "ブラウザに表示するためだけ"
      ],
      "answer": "読み戻したあとも、どのデータかを特定して完了・削除の対象にできるため",
      "explanation": "IDも保存しておけば、再起動して読み戻したあとも各データを区別できます。タイトルだけでは同じ名前のデータを取り違えるおそれがあります。"
    }
  ],
  "c2-l15": [
    {
      "id": "c2-l15-q8",
      "mode": "knowledge",
      "difficulty": "入門",
      "type": "choice",
      "prompt": "完成形のTODOアプリで、新しいTODOを追加するリクエストとして適切なものはどれですか。",
      "choices": [
        "GET /todos",
        "GET /delete",
        "POST /todos",
        "リクエストは不要"
      ],
      "answer": "POST /todos",
      "explanation": "一覧表示（取得）はGET /todos、追加（状態を変える送信）はPOST /todos です。同じパスでもメソッドで処理を振り分けます。"
    },
    {
      "id": "c2-l15-q9",
      "mode": "knowledge",
      "difficulty": "基礎",
      "type": "truefalse",
      "prompt": "永続化をしなくても、メモリ上に保存したTODOはアプリを再起動したあとに残る。",
      "choices": [
        "正しい",
        "誤り"
      ],
      "answer": "誤り",
      "explanation": "メモリ上のデータはアプリ終了で消えます。再起動しても残すには、ファイルなどへの永続化が必要です。"
    },
    {
      "id": "c2-l15-q10",
      "mode": "knowledge",
      "difficulty": "基礎",
      "type": "choice",
      "prompt": "教材のコードで TodoRepository の nextId 変数の役割はどれですか。",
      "choices": [
        "現在保存されている件数を数える",
        "完了した件数を数える",
        "配列の大きさを表す",
        "次に保存するTODOに付けるIDを保持する"
      ],
      "answer": "次に保存するTODOに付けるIDを保持する",
      "explanation": "save のたびに nextId をIDとして使い、1増やして次回に備えます。これにより各TODOに重ならない連番のIDが付きます。件数を数えるのは count です。"
    },
    {
      "id": "c2-l15-q11",
      "mode": "knowledge",
      "difficulty": "応用",
      "type": "fill",
      "prompt": "TODO一覧を表示するリクエストのHTTPメソッドを答えてください。",
      "code": "____ /todos",
      "answer": "GET",
      "explanation": "一覧表示はデータの取得なのでGETを使います。追加のように状態を変える操作はPOSTです。"
    },
    {
      "id": "c2-l15-q12",
      "mode": "knowledge",
      "difficulty": "発展",
      "type": "choice",
      "prompt": "完成したTODOアプリに「削除」機能を追加するときの設計として最も適切なものはどれですか。",
      "choices": [
        "IDで対象を特定し、状態を変える操作としてPOSTで受け付けてRepositoryで削除する",
        "タイトルが一致するものをすべて消す",
        "一覧表示のGETでついでに削除する",
        "Controllerにファイル操作を直接書く"
      ],
      "answer": "IDで対象を特定し、状態を変える操作としてPOSTで受け付けてRepositoryで削除する",
      "explanation": "削除対象はIDで正確に特定し、状態を変える操作なのでPOSTで受け付け、保存・取得の担当であるRepositoryに削除を任せるのが、これまでの役割分担に沿った設計です。"
    }
  ]
};
