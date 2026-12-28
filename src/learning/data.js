// Java Study Lab 学習データ
// material が null、questions が空配列、challenge が null のレッスンは「準備中」として表示する想定です。

export const DIFFICULTIES = ['入門', '基礎', '応用', '発展'];

export const MODES = [
  { id: 'material', label: '基礎学習' },
  { id: 'knowledge', label: '知識定着' },
  { id: 'reading', label: 'コード読解' },
  { id: 'create', label: 'コード作成' },
  { id: 'challenge', label: 'プログラミングチャレンジ' },
  { id: 'comprehensive', label: '総合演習' },
  { id: 'exam', label: '模擬試験' },
];

const emptyLesson = (id, title) => ({
  id,
  title,
  material: null,
  questions: [],
  challenge: null,
});

export const COURSES = [
  {
    id: 'course1',
    title: 'Java基礎・オブジェクト指向',
    description:
      'メソッドの復習からクラス、インスタンス、カプセル化、継承、ポリモーフィズムまで、Javaのオブジェクト指向の基礎を段階的に学びます。',
    lessons: [
      {
        id: 'c1-l01',
        title: 'メソッドの復習',
        material: {
          overview:
            'メソッドは、処理をひとまとまりにして名前を付けたものです。同じ処理を何度も書かずに、名前を呼ぶだけで実行できます。',
          explanation:
            'メソッドを定義するときは、戻り値の型、メソッド名、引数の順に書きます。例えば int add(int a, int b) は、int型の引数を2つ受け取り、int型の値を返すメソッドです。値を返すときは return 文を使います。値を返さないメソッドの戻り値の型は void です。main メソッドから直接呼ぶメソッドには、ここでは static を付けています。メソッドを呼ぶことを「メソッドの呼び出し」と言い、呼び出し時に渡す値を「実引数」、メソッド側で受け取る変数を「仮引数」と呼びます。',
          analogy:
            'メソッドは自動販売機のようなものです。お金やボタンの選択（引数）を入れると、決まった手順で飲み物（戻り値）が出てきます。中でどう動いているかを知らなくても、使い方さえ分かれば何度でも使えます。',
          code: `public class Main {
    static int add(int a, int b) {
        return a + b;
    }

    static void greet(String name) {
        System.out.println("こんにちは、" + name + "さん");
    }

    public static void main(String[] args) {
        int result = add(3, 5);
        System.out.println(result);
        greet("佐藤");
    }
}`,
          result: `8
こんにちは、佐藤さん`,
          points: [
            'メソッドは「戻り値の型 メソッド名(引数)」の形で定義する',
            '値を返すメソッドでは return で値を返す',
            '値を返さないメソッドの戻り値の型は void',
            '引数の型・個数・順番が、呼び出し側と定義側で合っている必要がある',
            '同じ処理をメソッドにまとめると、再利用できて修正も1か所で済む',
          ],
        },
        questions: [
          {
            id: 'c1-l01-q1',
            mode: 'knowledge',
            difficulty: '入門',
            type: 'choice',
            prompt: '値を返さないメソッドの戻り値の型として書くものはどれですか。',
            choices: ['void', 'null', 'none', 'return'],
            answer: 'void',
            explanation:
              '値を返さないメソッドは、戻り値の型に void と書きます。null は「参照先がない」ことを表す値で、型ではありません。',
          },
          {
            id: 'c1-l01-q2',
            mode: 'knowledge',
            difficulty: '入門',
            type: 'truefalse',
            prompt: 'メソッドを使うと、同じ処理を何度も書かずに呼び出して再利用できる。',
            choices: ['正しい', '誤り'],
            answer: '正しい',
            explanation:
              '処理に名前を付けてまとめることで、必要な場所から名前で呼び出せます。これがメソッドを使う大きな理由の1つです。',
          },
          {
            id: 'c1-l01-q3',
            mode: 'knowledge',
            difficulty: '基礎',
            type: 'choice',
            prompt: 'int add(int a, int b) というメソッド定義について、正しい説明はどれですか。',
            choices: [
              'int型の引数を2つ受け取り、int型の値を返す',
              'int型の引数を1つ受け取り、値を返さない',
              '引数を受け取らず、int型の値を2つ返す',
              '文字列を2つ受け取り、int型の値を返す',
            ],
            answer: 'int型の引数を2つ受け取り、int型の値を返す',
            explanation:
              '先頭の int が戻り値の型、かっこの中の int a と int b が引数です。メソッドが返せる値は1つだけです。',
          },
          {
            id: 'c1-l01-q4',
            mode: 'reading',
            difficulty: '基礎',
            type: 'choice',
            prompt: '次のコードを実行すると、何が表示されますか。',
            code: `static int multiply(int a, int b) {
    return a * b;
}

public static void main(String[] args) {
    System.out.println(multiply(4, 3));
}`,
            choices: ['12', '7', '43', 'multiply(4, 3)'],
            answer: '12',
            explanation:
              'multiply(4, 3) は 4 * 3 を計算して 12 を返します。その値が println で表示されます。',
          },
          {
            id: 'c1-l01-q5',
            mode: 'reading',
            difficulty: '応用',
            type: 'choice',
            prompt: '次のコードを実行すると、何が表示されますか。',
            code: `static int calc(int x) {
    return x + 1;
}

public static void main(String[] args) {
    int a = 5;
    int b = calc(a);
    System.out.println(a + "," + b);
}`,
            choices: ['5,6', '6,6', '5,5', '6,5'],
            answer: '5,6',
            explanation:
              '引数に渡されるのは a の値 5 のコピーです。メソッドの中で x を使っても、呼び出し側の a は変わりません。b には戻り値 6 が入ります。',
          },
          {
            id: 'c1-l01-q6',
            mode: 'reading',
            difficulty: '応用',
            type: 'truefalse',
            prompt: '戻り値の型が int のメソッドでは、return で文字列を返してもよい。',
            choices: ['正しい', '誤り'],
            answer: '誤り',
            explanation:
              'return で返す値の型は、宣言した戻り値の型と合っていなければなりません。int と宣言したら int の値を返します。',
          },
          {
            id: 'c1-l01-q7',
            mode: 'create',
            difficulty: '基礎',
            type: 'fill',
            prompt:
              '2つの整数の合計を返すメソッドを完成させてください。空欄に入るキーワードを答えてください。',
            code: `static int add(int a, int b) {
    ____ a + b;
}`,
            answer: 'return',
            explanation:
              'メソッドから値を返すときは return 文を使います。return a + b; と書くと、合計が呼び出し側に返ります。',
          },
          {
            id: 'c1-l01-q8',
            mode: 'create',
            difficulty: '応用',
            type: 'fill',
            prompt:
              '名前を受け取って挨拶を表示する、値を返さないメソッドの定義を完成させてください。空欄に入る型を答えてください。',
            code: `static ____ greet(String name) {
    System.out.println("こんにちは、" + name + "さん");
}`,
            answer: 'void',
            explanation:
              '表示だけをして値を返さないメソッドなので、戻り値の型は void です。',
          },
        ],
        challenge: {
          title: '合計と平均を求めるメソッドを作ろう',
          description:
            '2つの整数を受け取って合計を返す static メソッド add と、2つの整数を受け取って平均（小数）を返す static メソッド average を作ってください。main メソッドでは add(10, 20) と average(10, 20) の結果を表示してください。出力には「30」と「15.0」が含まれるようにしてください。',
          starter: `public class Main {
    // ここに add メソッドと average メソッドを作ってください

    public static void main(String[] args) {
        // add(10, 20) と average(10, 20) の結果を表示してください
        System.out.println("まだできていません");
    }
}`,
          expectedIncludes: ['30', '15.0'],
        },
      },
      {
        id: 'c1-l02',
        title: 'クラスとインスタンス',
        material: {
          overview:
            'クラスは「設計図」、インスタンスはその設計図から作られた「実物」です。1つのクラスから、値の違うインスタンスをいくつも作れます。',
          explanation:
            'クラスの中には、そのものが持つデータ（フィールド）と、できる動作（メソッド）を書きます。インスタンスは new クラス名() で作ります。作ったインスタンスは変数に入れて扱い、フィールドやメソッドには「変数名.フィールド名」「変数名.メソッド名()」のようにドットでアクセスします。同じクラスから作っても、インスタンスごとにフィールドの値は別々に保持されます。',
          analogy:
            'クラスは「犬」という設計図、インスタンスは実際にいる1匹1匹の犬です。ポチとハチはどちらも犬（同じクラス）ですが、名前や年齢（フィールドの値）はそれぞれ違います。',
          code: `class Dog {
    String name;
    int age;

    void bark() {
        System.out.println(name + "がワンと鳴いた");
    }
}

public class Main {
    public static void main(String[] args) {
        Dog pochi = new Dog();
        pochi.name = "ポチ";
        pochi.age = 3;

        Dog hachi = new Dog();
        hachi.name = "ハチ";
        hachi.age = 5;

        pochi.bark();
        System.out.println(hachi.name + "は" + hachi.age + "歳");
    }
}`,
          result: `ポチがワンと鳴いた
ハチは5歳`,
          points: [
            'クラスは設計図、インスタンスは new で作る実物',
            'クラスにはフィールド（データ）とメソッド（動作）を書く',
            'フィールドやメソッドには「変数名.名前」でアクセスする',
            'インスタンスごとにフィールドの値は別々に保持される',
            '1つのクラスからインスタンスを何個でも作れる',
          ],
        },
        questions: [
          {
            id: 'c1-l02-q1',
            mode: 'knowledge',
            difficulty: '入門',
            type: 'choice',
            prompt: 'クラスとインスタンスの関係として正しいものはどれですか。',
            choices: [
              'クラスは設計図で、インスタンスはその設計図から作られた実物',
              'インスタンスは設計図で、クラスはその実物',
              'クラスとインスタンスはまったく同じもの',
              'インスタンスは1つのクラスから1つしか作れない',
            ],
            answer: 'クラスは設計図で、インスタンスはその設計図から作られた実物',
            explanation:
              'クラスにデータと動作の形を定義し、new で実物であるインスタンスを作ります。インスタンスは複数作れます。',
          },
          {
            id: 'c1-l02-q2',
            mode: 'knowledge',
            difficulty: '入門',
            type: 'choice',
            prompt: 'Dog クラスのインスタンスを作る書き方はどれですか。',
            choices: ['new Dog()', 'Dog.new()', 'make Dog', 'Dog() new'],
            answer: 'new Dog()',
            explanation:
              'インスタンスは new クラス名() で作ります。例えば Dog pochi = new Dog(); と書きます。',
          },
          {
            id: 'c1-l02-q3',
            mode: 'knowledge',
            difficulty: '基礎',
            type: 'truefalse',
            prompt: '同じクラスから作った2つのインスタンスは、フィールドの値をそれぞれ別々に持つ。',
            choices: ['正しい', '誤り'],
            answer: '正しい',
            explanation:
              'ポチの name とハチの name が違うように、フィールドの値はインスタンスごとに保持されます。',
          },
          {
            id: 'c1-l02-q4',
            mode: 'reading',
            difficulty: '基礎',
            type: 'choice',
            prompt: '次のコードを実行すると、何が表示されますか。',
            code: `class Cat {
    String name;
}

public class Main {
    public static void main(String[] args) {
        Cat tama = new Cat();
        tama.name = "タマ";
        Cat mike = new Cat();
        mike.name = "ミケ";
        System.out.println(tama.name);
    }
}`,
            choices: ['タマ', 'ミケ', 'name', '何も表示されない'],
            answer: 'タマ',
            explanation:
              'tama と mike は別のインスタンスです。tama.name には「タマ」が入っているので、それが表示されます。',
          },
          {
            id: 'c1-l02-q5',
            mode: 'reading',
            difficulty: '応用',
            type: 'choice',
            prompt: '次のコードを実行すると、何が表示されますか。',
            code: `class Counter {
    int count;
}

public class Main {
    public static void main(String[] args) {
        Counter a = new Counter();
        Counter b = new Counter();
        a.count = 10;
        b.count = a.count + 5;
        System.out.println(a.count + "," + b.count);
    }
}`,
            choices: ['10,15', '15,15', '10,10', '15,10'],
            answer: '10,15',
            explanation:
              'a.count は 10 のままです。b.count には a.count + 5、つまり 15 が入ります。',
          },
          {
            id: 'c1-l02-q6',
            mode: 'knowledge',
            difficulty: '応用',
            type: 'choice',
            prompt: 'クラスの中に書く「そのものが持つデータ」を何と呼びますか。',
            choices: ['フィールド', '引数', '戻り値', 'ローカル変数'],
            answer: 'フィールド',
            explanation:
              'クラスに宣言するデータ用の変数をフィールド（メンバー変数とも言います）と呼びます。メソッドの中で宣言する変数はローカル変数です。',
          },
          {
            id: 'c1-l02-q7',
            mode: 'create',
            difficulty: '基礎',
            type: 'fill',
            prompt: 'Book クラスのインスタンスを作って変数 book に入れるコードを完成させてください。空欄に入るキーワードを答えてください。',
            code: `Book book = ____ Book();`,
            answer: 'new',
            explanation:
              'インスタンスを作るときは new を使います。Book book = new Book(); が正しい書き方です。',
          },
          {
            id: 'c1-l02-q8',
            mode: 'create',
            difficulty: '応用',
            type: 'fill',
            prompt:
              'Dog クラスのインスタンス pochi の name フィールドに「ポチ」を入れるコードを完成させてください。空欄に入る記号を答えてください。',
            code: `pochi____name = "ポチ";`,
            answer: '.',
            explanation:
              'インスタンスのフィールドには「変数名.フィールド名」のようにドットでアクセスします。',
          },
        ],
        challenge: {
          title: '2匹の犬の情報を表示しよう',
          description:
            'この課題では、インスタンスの代わりに変数と配列を使ってデータを表します。名前の配列 names に「ポチ」「ハチ」、年齢の配列 ages に 3、5 を入れ、for文で「ポチは3歳」「ハチは5歳」のように1行ずつ表示してください。出力には「ポチは3歳」と「ハチは5歳」が含まれるようにしてください。',
          starter: `public class Main {
    public static void main(String[] args) {
        String[] names = {"ポチ", "ハチ"};
        int[] ages = {3, 5};
        // for文を使って「名前は年齢歳」の形で表示してください
        System.out.println("まだできていません");
    }
}`,
          expectedIncludes: ['ポチは3歳', 'ハチは5歳'],
        },
      },
      {
        id: 'c1-l03',
        title: 'インスタンスメソッド',
        material: {
          overview:
            'インスタンスメソッドは、インスタンスに対して呼び出すメソッドです。そのインスタンスのフィールドを使って処理できます。',
          explanation:
            'static を付けずにクラスの中に書いたメソッドがインスタンスメソッドです。「変数名.メソッド名()」で呼び出します。メソッドの中では、そのインスタンスのフィールドを名前だけで参照できます。同じメソッドでも、呼び出したインスタンスによってフィールドの値が違うため、結果が変わります。フィールドの値を変更するメソッドを作れば、インスタンスの状態を変化させることもできます。',
          analogy:
            'インスタンスメソッドは「その犬自身ができる動作」です。「ポチ、鳴いて」と頼むとポチが鳴き、「ハチ、鳴いて」と頼むとハチが鳴きます。同じ「鳴く」という動作でも、誰に頼むかで主語が変わります。',
          code: `class Counter {
    int count = 0;

    void increment() {
        count++;
    }

    void show() {
        System.out.println("現在の値: " + count);
    }
}

public class Main {
    public static void main(String[] args) {
        Counter counter = new Counter();
        counter.increment();
        counter.increment();
        counter.increment();
        counter.show();
    }
}`,
          result: `現在の値: 3`,
          points: [
            'static を付けないメソッドがインスタンスメソッド',
            '「変数名.メソッド名()」で呼び出す',
            'メソッドの中ではそのインスタンスのフィールドを名前だけで使える',
            '呼び出したインスタンスによって、使うフィールドの値が変わる',
            'メソッドでフィールドを変更すると、インスタンスの状態が変わる',
          ],
        },
        questions: [
          {
            id: 'c1-l03-q1',
            mode: 'knowledge',
            difficulty: '入門',
            type: 'choice',
            prompt: 'インスタンスメソッドの呼び出し方として正しいものはどれですか。',
            choices: [
              '変数名.メソッド名()',
              'メソッド名.変数名()',
              'new メソッド名()',
              'クラス名.変数名()',
            ],
            answer: '変数名.メソッド名()',
            explanation:
              'インスタンスメソッドは、インスタンスを入れた変数に対して「変数名.メソッド名()」と呼び出します。',
          },
          {
            id: 'c1-l03-q2',
            mode: 'knowledge',
            difficulty: '入門',
            type: 'truefalse',
            prompt: 'インスタンスメソッドの中では、そのインスタンスのフィールドを名前だけで参照できる。',
            choices: ['正しい', '誤り'],
            answer: '正しい',
            explanation:
              'メソッドが呼び出されたインスタンスのフィールドを、count のように名前だけで読み書きできます。',
          },
          {
            id: 'c1-l03-q3',
            mode: 'knowledge',
            difficulty: '基礎',
            type: 'choice',
            prompt: 'インスタンスメソッドと static メソッドの違いとして正しいものはどれですか。',
            choices: [
              'インスタンスメソッドはインスタンスに対して呼び出し、そのフィールドを使える',
              'static メソッドはインスタンスを作らないと呼び出せない',
              'インスタンスメソッドには引数を渡せない',
              'static メソッドは値を返せない',
            ],
            answer: 'インスタンスメソッドはインスタンスに対して呼び出し、そのフィールドを使える',
            explanation:
              'static メソッドはクラス名で呼び出すことができ、特定のインスタンスのフィールドは直接使えません。引数や戻り値はどちらにも使えます。',
          },
          {
            id: 'c1-l03-q4',
            mode: 'reading',
            difficulty: '基礎',
            type: 'choice',
            prompt: '次のコードを実行すると、何が表示されますか。',
            code: `class Greeter {
    String name;

    void hello() {
        System.out.println("こんにちは、" + name);
    }
}

public class Main {
    public static void main(String[] args) {
        Greeter g = new Greeter();
        g.name = "田中";
        g.hello();
    }
}`,
            choices: ['こんにちは、田中', 'こんにちは、name', 'こんにちは、null', '何も表示されない'],
            answer: 'こんにちは、田中',
            explanation:
              'g.name に「田中」が入っているので、hello メソッドの中の name は「田中」として使われます。',
          },
          {
            id: 'c1-l03-q5',
            mode: 'reading',
            difficulty: '応用',
            type: 'choice',
            prompt: '次のコードを実行すると、何が表示されますか。',
            code: `class Wallet {
    int money = 1000;

    void pay(int amount) {
        money -= amount;
    }
}

public class Main {
    public static void main(String[] args) {
        Wallet w = new Wallet();
        w.pay(300);
        w.pay(200);
        System.out.println(w.money);
    }
}`,
            choices: ['500', '700', '800', '1000'],
            answer: '500',
            explanation:
              '最初は1000円です。300円払って700円、さらに200円払って500円になります。メソッドでフィールドの状態が変わっていきます。',
          },
          {
            id: 'c1-l03-q6',
            mode: 'reading',
            difficulty: '応用',
            type: 'choice',
            prompt: '次のコードを実行すると、何が表示されますか。',
            code: `class Counter {
    int count = 0;

    void increment() {
        count++;
    }
}

public class Main {
    public static void main(String[] args) {
        Counter a = new Counter();
        Counter b = new Counter();
        a.increment();
        a.increment();
        b.increment();
        System.out.println(a.count + "," + b.count);
    }
}`,
            choices: ['2,1', '3,3', '2,2', '1,2'],
            answer: '2,1',
            explanation:
              'a は2回、b は1回 increment されています。フィールドはインスタンスごとに別々なので、a.count は2、b.count は1です。',
          },
          {
            id: 'c1-l03-q7',
            mode: 'create',
            difficulty: '基礎',
            type: 'fill',
            prompt:
              'Counter クラスのインスタンス counter の increment メソッドを呼び出すコードを完成させてください。空欄に入るメソッド名を答えてください。',
            code: `counter.____();`,
            answer: 'increment',
            explanation:
              '「変数名.メソッド名()」の形で呼び出すので、counter.increment(); となります。',
          },
          {
            id: 'c1-l03-q8',
            mode: 'create',
            difficulty: '応用',
            type: 'fill',
            prompt:
              'フィールド count を1増やすインスタンスメソッドを完成させてください。空欄に入る演算子を答えてください。',
            code: `void increment() {
    count____;
}`,
            answer: '++',
            answers: ['++', '+= 1', '+=1'],
            explanation:
              'count++; で count が1増えます。count += 1; と書いても同じ意味です。',
          },
        ],
        challenge: {
          title: 'カウンターの動作を再現しよう',
          description:
            'この課題では、インスタンスの代わりに変数と static メソッドを使って動作を表します。int型の変数 count を 0 で初期化し、for文で3回 count を1ずつ増やしてください。その後「現在の値: 3」と表示してください。出力には「現在の値: 3」が含まれるようにしてください。',
          starter: `public class Main {
    public static void main(String[] args) {
        int count = 0;
        // for文で3回 count を増やし、結果を表示してください
        System.out.println("現在の値: " + count);
    }
}`,
          expectedIncludes: ['現在の値: 3'],
        },
      },
      {
        id: 'c1-l04',
        title: 'コンストラクタ',
        material: {
          overview:
            'コンストラクタは、インスタンスを作るときに自動で実行される特別なメソッドです。フィールドの初期値を設定するのに使います。',
          explanation:
            'コンストラクタは、クラス名と同じ名前で、戻り値の型を書かないメソッドです。new でインスタンスを作るときに自動で呼ばれます。引数を受け取るコンストラクタを作ると、new Book("Java入門", 2500) のように、作る時点で値を渡して初期化できます。引数の名前とフィールドの名前が同じときは、this.フィールド名 と書いてフィールドの方を指します。コンストラクタを1つも書かない場合は、引数なしのコンストラクタが自動で用意されます。',
          analogy:
            'コンストラクタは、新しいスマートフォンの初期設定のようなものです。電源を入れた瞬間（new した瞬間）に、言語や名前などの初期値がセットされて、すぐ使える状態になります。',
          code: `class Book {
    String title;
    int price;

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
        Book book = new Book("Java入門", 2500);
        book.show();
    }
}`,
          result: `Java入門は2500円`,
          points: [
            'コンストラクタはクラス名と同じ名前で、戻り値の型を書かない',
            'new でインスタンスを作るときに自動で実行される',
            '引数を受け取って、フィールドの初期値を設定できる',
            '引数とフィールドが同名のときは this.フィールド名 で区別する',
            'コンストラクタを書かない場合は引数なしのものが自動で用意される',
          ],
        },
        questions: [
          {
            id: 'c1-l04-q1',
            mode: 'knowledge',
            difficulty: '入門',
            type: 'choice',
            prompt: 'コンストラクタが実行されるのはいつですか。',
            choices: [
              'new でインスタンスを作るとき',
              'プログラムが終了するとき',
              'メソッドを呼び出すたび',
              'クラスを定義したとき',
            ],
            answer: 'new でインスタンスを作るとき',
            explanation:
              'コンストラクタは new でインスタンスが作られるタイミングで自動的に実行されます。自分で名前を呼んで実行するものではありません。',
          },
          {
            id: 'c1-l04-q2',
            mode: 'knowledge',
            difficulty: '入門',
            type: 'truefalse',
            prompt: 'コンストラクタには戻り値の型を書かない。',
            choices: ['正しい', '誤り'],
            answer: '正しい',
            explanation:
              'コンストラクタはクラス名と同じ名前で、void を含め戻り値の型は書きません。void を書くと通常のメソッドになってしまいます。',
          },
          {
            id: 'c1-l04-q3',
            mode: 'knowledge',
            difficulty: '基礎',
            type: 'choice',
            prompt: 'Book クラスのコンストラクタの書き方として正しいものはどれですか。',
            choices: [
              'Book(String title) { }',
              'void Book(String title) { }',
              'Book book(String title) { }',
              'constructor Book(String title) { }',
            ],
            answer: 'Book(String title) { }',
            explanation:
              'コンストラクタはクラス名と同じ名前で、戻り値の型を書きません。void を付けると通常のメソッドとして扱われます。',
          },
          {
            id: 'c1-l04-q4',
            mode: 'reading',
            difficulty: '基礎',
            type: 'choice',
            prompt: '次のコードを実行すると、何が表示されますか。',
            code: `class Person {
    String name;

    Person(String name) {
        this.name = name;
    }
}

public class Main {
    public static void main(String[] args) {
        Person p = new Person("山田");
        System.out.println(p.name);
    }
}`,
            choices: ['山田', 'name', 'null', '何も表示されない'],
            answer: '山田',
            explanation:
              'new Person("山田") でコンストラクタが呼ばれ、引数の「山田」が this.name、つまりフィールドに代入されます。',
          },
          {
            id: 'c1-l04-q5',
            mode: 'reading',
            difficulty: '応用',
            type: 'choice',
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
        Item a = new Item("ペン", 100);
        Item b = new Item("ノート", 200);
        System.out.println(a.name + "," + b.price);
    }
}`,
            choices: ['ペン,200', 'ノート,100', 'ペン,100', 'ノート,200'],
            answer: 'ペン,200',
            explanation:
              'a.name は「ペン」、b.price は 200 です。コンストラクタで渡した値が、それぞれのインスタンスに初期値として入っています。',
          },
          {
            id: 'c1-l04-q6',
            mode: 'knowledge',
            difficulty: '応用',
            type: 'choice',
            prompt: 'コンストラクタの中で this.title = title; と書く理由として正しいものはどれですか。',
            choices: [
              '左辺がフィールド、右辺が引数であることを区別するため',
              'title を2回代入するため',
              '文字列を数値に変換するため',
              'コンストラクタをもう一度呼ぶため',
            ],
            answer: '左辺がフィールド、右辺が引数であることを区別するため',
            explanation:
              '引数とフィールドが同じ名前のとき、this. を付けるとフィールドを指します。付けないと引数に引数を代入することになり、フィールドは初期化されません。',
          },
          {
            id: 'c1-l04-q7',
            mode: 'create',
            difficulty: '基礎',
            type: 'fill',
            prompt:
              '引数で受け取った name をフィールド name に代入するコードを完成させてください。空欄に入るキーワードを答えてください。',
            code: `Person(String name) {
    ____.name = name;
}`,
            answer: 'this',
            explanation:
              'this は「このインスタンス自身」を指します。this.name がフィールド、右辺の name が引数です。',
          },
          {
            id: 'c1-l04-q8',
            mode: 'create',
            difficulty: '応用',
            type: 'fill',
            prompt:
              'タイトル「Java入門」、価格2500円で Book のインスタンスを作るコードを完成させてください。空欄に入るキーワードを答えてください。',
            code: `Book book = ____ Book("Java入門", 2500);`,
            answer: 'new',
            explanation:
              'new Book("Java入門", 2500) と書くと、インスタンスが作られ、引数付きコンストラクタで初期化されます。',
          },
        ],
        challenge: {
          title: '初期値を渡して表示しよう',
          description:
            'この課題では、コンストラクタの代わりに static メソッドを使って初期値の受け渡しを表します。名前と価格を受け取って「名前は価格円」と表示する static メソッド showBook を作り、main メソッドから showBook("Java入門", 2500) と showBook("Python入門", 2000) を呼んでください。出力には「Java入門は2500円」と「Python入門は2000円」が含まれるようにしてください。',
          starter: `public class Main {
    // ここに showBook メソッドを作ってください

    public static void main(String[] args) {
        // showBook を2回呼んでください
        System.out.println("まだできていません");
    }
}`,
          expectedIncludes: ['Java入門は2500円', 'Python入門は2000円'],
        },
      },
      emptyLesson('c1-l05', '引数付きコンストラクタ・オーバーロード'),
      emptyLesson('c1-l06', 'カプセル化'),
      emptyLesson('c1-l07', 'カプセル化の演習'),
      emptyLesson('c1-l08', 'クラスの総合演習'),
      emptyLesson('c1-l09', '継承・extends'),
      emptyLesson('c1-l10', 'オーバーライド・super'),
      emptyLesson('c1-l11', '継承の応用'),
      emptyLesson('c1-l12', 'ポリモーフィズム'),
      emptyLesson('c1-l13', 'ポリモーフィズムの演習'),
      emptyLesson('c1-l14', '継承・ポリモーフィズムの総合演習'),
      emptyLesson('c1-l15', '模擬試験'),
    ],
  },
  {
    id: 'course2',
    title: 'Java Webアプリ開発',
    description:
      '開発環境の準備からMVC、Javalin、Thymeleafを使ったTODOアプリのWeb化、データの永続化まで、JavaでWebアプリを作る流れを学びます。',
    lessons: [
      emptyLesson('c2-l01', 'JDK・VSCode・開発環境の準備'),
      emptyLesson('c2-l02', 'コマンドプロンプト・Gradle'),
      emptyLesson('c2-l03', 'クラスとメソッド'),
      emptyLesson('c2-l04', 'MVCとController'),
      emptyLesson('c2-l05', 'GUI版TODOアプリ'),
      emptyLesson('c2-l06', 'HTTP通信・Javalin'),
      emptyLesson('c2-l07', 'TODOアプリのWeb化'),
      emptyLesson('c2-l08', 'Thymeleaf・一覧表示'),
      emptyLesson('c2-l09', '一覧表示の実装'),
      emptyLesson('c2-l10', 'フォーム送信・POST'),
      emptyLesson('c2-l11', 'データ追加'),
      emptyLesson('c2-l12', 'Model・Repository'),
      emptyLesson('c2-l13', 'Entity'),
      emptyLesson('c2-l14', 'ファイル永続化'),
      emptyLesson('c2-l15', 'TODOアプリ完成'),
    ],
  },
];
