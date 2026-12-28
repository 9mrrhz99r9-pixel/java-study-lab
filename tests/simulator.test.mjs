import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  runJava,
  runJavaSync,
  SUPPORTED_FEATURES,
  UNSUPPORTED_FEATURES,
  FEATURE_CATEGORIES,
} from '../src/simulator/java-sim.js';
import { simulatorScopeHtml } from '../src/components/console-runner.js';
import { COURSES } from '../src/learning/data.js';
import { TEMPLATES } from '../src/sandbox/projects.js';

/** 1ファイルの Main クラスで包むヘルパー */
function runMain(body, inputs = [], options = {}) {
  const content = `
public class Main {
  public static void main(String[] args) {
${body}
  }
}`;
  return runJavaSync([{ name: 'Main.java', content }], inputs, options);
}

function runSource(content, inputs = [], options = {}) {
  return runJavaSync([{ name: 'Main.java', content }], inputs, options);
}

test('対応・未対応範囲が公開されている', () => {
  assert.ok(SUPPORTED_FEATURES.length > 0);
  // オブジェクト指向は対応済みとして表示される
  assert.ok(SUPPORTED_FEATURES.some((s) => s.includes('コンストラクタ')));
  assert.ok(SUPPORTED_FEATURES.some((s) => s.includes('継承')));
  assert.ok(SUPPORTED_FEATURES.some((s) => s.includes('switch')));
  assert.ok(!UNSUPPORTED_FEATURES.some((s) => s.includes('継承（extends')));
  // 未対応のものは未対応として表示される
  assert.ok(UNSUPPORTED_FEATURES.some((s) => s.includes('interface')));
  assert.ok(UNSUPPORTED_FEATURES.some((s) => s.includes('例外処理')));
  assert.ok(UNSUPPORTED_FEATURES.some((s) => s.includes('コレクション')));
});

test('対応範囲データがカテゴリ付きで総数が従来と一致する', () => {
  // 従来の表示は対応18件・未対応10件。カテゴリ分けで増減していないこと
  assert.equal(SUPPORTED_FEATURES.length, 18);
  assert.equal(UNSUPPORTED_FEATURES.length, 10);
  assert.ok(FEATURE_CATEGORIES.length >= 4);
  const ids = new Set();
  for (const cat of FEATURE_CATEGORIES) {
    assert.ok(cat.id && !ids.has(cat.id), `カテゴリIDが一意: ${cat.id}`);
    ids.add(cat.id);
    assert.ok(cat.title.length > 0);
    assert.ok(cat.supported.length + cat.unsupported.length > 0, `${cat.title} に項目がある`);
    for (const item of [...cat.supported, ...cat.unsupported]) {
      assert.ok(typeof item === 'string' && item.length > 0);
    }
  }
  // 平坦な一覧はカテゴリデータから導出され、全項目がちょうど1回ずつ現れる
  assert.deepEqual(FEATURE_CATEGORIES.flatMap((c) => c.supported), SUPPORTED_FEATURES);
  assert.deepEqual(FEATURE_CATEGORIES.flatMap((c) => c.unsupported), UNSUPPORTED_FEATURES);
  const all = [...SUPPORTED_FEATURES, ...UNSUPPORTED_FEATURES];
  assert.equal(new Set(all).size, all.length, '項目の重複がない');
});

test('対応範囲表示は要約＋折りたたみ＋カテゴリ見出しと✓/×を含む', () => {
  const html = simulatorScopeHtml();
  assert.ok(html.includes('クラス・継承・配列・Scanner等に対応／例外処理・コレクション等は未対応'));
  assert.ok(html.includes('<details'));
  assert.ok(html.includes('対応範囲の詳細を見る（対応18件・未対応10件）'));
  for (const cat of FEATURE_CATEGORIES) {
    assert.ok(html.includes(`<h4>${cat.title}</h4>`), `見出し: ${cat.title}`);
  }
  assert.equal((html.match(/aria-label="対応"/g) || []).length, 18);
  assert.equal((html.match(/aria-label="未対応"/g) || []).length, 10);
  // 誠実な注記が残っている
  assert.ok(html.includes('本物のJava仮想マシンではなく'));
  assert.ok(html.includes('無限ループは自動で停止'));
  // GUIヘルプ併記でも壊れない
  const withGui = simulatorScopeHtml({ guiHelp: true });
  assert.ok(withGui.includes('GUIシミュレーターの使い方'));
  assert.ok(withGui.includes('<details'));
});

test('println / print / 引数なし println で出力できる', () => {
  const { output, error } = runMain(`
    System.out.println("Hello");
    System.out.print("A");
    System.out.print("B");
    System.out.println();
    System.out.println(42);
  `);
  assert.equal(error, null);
  assert.equal(output, 'Hello\nAB\n42\n');
});

test('変数と演算（整数除算・文字列連結・複合代入・++/--）', () => {
  const { output, error } = runMain(`
    int a = 7;
    int b = 2;
    System.out.println(a / b);        // 整数除算で 3
    System.out.println(a % b);        // 1
    double d = 7.0 / 2;
    System.out.println(d);            // 3.5
    System.out.println("答えは" + a + "です");
    a += 3;
    System.out.println(a);            // 10
    System.out.println(a++);          // 10
    System.out.println(++a);          // 12
    boolean ok = a > 10 && b < 5;
    System.out.println(ok);
    System.out.println(ok ? "yes" : "no");
    char c = 'A';
    System.out.println(c);
  `);
  assert.equal(error, null);
  assert.equal(output, '3\n1\n3.5\n答えは7です\n10\n10\n12\ntrue\nyes\nA\n');
});

test('if / else if / else が動く', () => {
  const { output, error } = runMain(`
    int score = 75;
    if (score >= 80) {
      System.out.println("A");
    } else if (score >= 60) {
      System.out.println("B");
    } else {
      System.out.println("C");
    }
    if (score < 60) System.out.println("不合格");
    else System.out.println("合格");
  `);
  assert.equal(error, null);
  assert.equal(output, 'B\n合格\n');
});

test('for / while / do-while / break / continue が動く', () => {
  const { output, error } = runMain(`
    int sum = 0;
    for (int i = 1; i <= 5; i++) {
      if (i == 3) continue;
      sum += i;
    }
    System.out.println(sum); // 1+2+4+5=12
    int n = 0;
    while (true) {
      n++;
      if (n >= 3) break;
    }
    System.out.println(n);
    int m = 10;
    do {
      System.out.println(m);
      m++;
    } while (m < 10);
  `);
  assert.equal(error, null);
  assert.equal(output, '12\n3\n10\n');
});

test('配列と拡張 for が動く', () => {
  const { output, error } = runMain(`
    int[] a = {1, 2, 3};
    System.out.println(a.length);
    System.out.println(a[0] + a[2]);
    a[1] = 20;
    int sum = 0;
    for (int x : a) {
      sum += x;
    }
    System.out.println(sum); // 1+20+3=24
    String[] names = new String[2];
    names[0] = "太郎";
    names[1] = "花子";
    for (int i = 0; i < names.length; i++) {
      System.out.println(names[i]);
    }
    int[] zeros = new int[3];
    System.out.println(zeros[2]);
  `);
  assert.equal(error, null);
  assert.equal(output, '3\n4\n24\n太郎\n花子\n0\n');
});

test('static メソッドと再帰が動く', () => {
  const { output, error } = runSource(`
public class Main {
  public static void main(String[] args) {
    System.out.println(factorial(5));
    greet("世界");
    System.out.println(add(2, 3));
  }
  static int factorial(int n) {
    if (n <= 1) return 1;
    return n * factorial(n - 1);
  }
  static void greet(String name) {
    System.out.println("こんにちは、" + name);
  }
  static int add(int a, int b) {
    return a + b;
  }
}`);
  assert.equal(error, null);
  assert.equal(output, '120\nこんにちは、世界\n5\n');
});

test('複数ファイル連携（別クラスの static メソッド）', () => {
  const files = [
    {
      name: 'Main.java',
      content: `
public class Main {
  public static void main(String[] args) {
    System.out.println(Calc.square(4));
    System.out.println(Calc.PI_APPROX);
  }
}`,
    },
    {
      name: 'Calc.java',
      content: `
public class Calc {
  static final double PI_APPROX = 3.14;
  static int square(int x) {
    return x * x;
  }
}`,
    },
  ];
  const { output, error } = runJavaSync(files);
  assert.equal(error, null);
  assert.equal(output, '16\n3.14\n');
});

test('Scanner 入力（nextInt / nextLine / nextDouble / next）', () => {
  const { output, error, inputsUsed } = runMain(`
    java.util.Scanner sc = new java.util.Scanner(System.in);
    int age = sc.nextInt();
    String name = sc.nextLine();
    double height = sc.nextDouble();
    String word = sc.next();
    System.out.println(name + "さんは" + age + "歳");
    System.out.println(height);
    System.out.println(word);
  `, ['20', '太郎', '170.5', 'hello world']);
  assert.equal(error, null);
  assert.equal(output, '太郎さんは20歳\n170.5\nhello\n');
  assert.equal(inputsUsed, 4);
});

test('import / package 文は読み飛ばされる', () => {
  const { output, error } = runSource(`
package lesson1;
import java.util.Scanner;
public class Main {
  public static void main(String[] args) {
    Scanner sc = new Scanner(System.in);
    int n = sc.nextInt();
    System.out.println(n * 2);
  }
}`, ['21']);
  assert.equal(error, null);
  assert.equal(output, '42\n');
});

test('ジェネレーター API で入力イベントを受け取れる', () => {
  const gen = runJava([{
    name: 'Main.java',
    content: `
import java.util.Scanner;
public class Main {
  public static void main(String[] args) {
    Scanner sc = new Scanner(System.in);
    System.out.println("数を入力:");
    int n = sc.nextInt();
    System.out.println(n + 1);
  }
}`,
  }]);
  let step = gen.next();
  assert.deepEqual(step.value, { type: 'output', text: '数を入力:\n' });
  step = gen.next();
  assert.deepEqual(step.value, { type: 'input', kind: 'int' });
  step = gen.next('41');
  assert.deepEqual(step.value, { type: 'output', text: '42\n' });
  step = gen.next();
  assert.equal(step.done, true);
  assert.deepEqual(step.value, { type: 'done' });
});

test('入力が型に合わない・不足すると runtime エラー', () => {
  const bad = runMain(`
    java.util.Scanner sc = new java.util.Scanner(System.in);
    int n = sc.nextInt();
    System.out.println(n);
  `, ['abc']);
  assert.equal(bad.error.kind, 'runtime');

  const short = runMain(`
    java.util.Scanner sc = new java.util.Scanner(System.in);
    int n = sc.nextInt();
    System.out.println(n);
  `, []);
  assert.equal(short.error.kind, 'runtime');
  assert.equal(short.inputsUsed, 0);
});

test('文字列メソッドと組み込みクラスが動く', () => {
  const { output, error } = runMain(`
    String s = "Hello";
    System.out.println(s.length());
    System.out.println(s.charAt(1));
    System.out.println(s.substring(1, 3));
    System.out.println(s.toUpperCase());
    System.out.println(s.toLowerCase());
    System.out.println(s.equals("Hello"));
    System.out.println(s.contains("ell"));
    System.out.println(s.indexOf("l"));
    System.out.println(Integer.parseInt("123") + 1);
    System.out.println(Double.parseDouble("1.5") + 1);
    System.out.println(String.valueOf(99) + "円");
    System.out.println(Math.max(3, 7));
    System.out.println(Math.min(3, 7));
    System.out.println(Math.abs(-5));
    System.out.println(Math.sqrt(16));
    System.out.println(Math.pow(2, 10));
    System.out.println(Math.floor(1.9));
    System.out.println(Math.ceil(1.1));
  `);
  assert.equal(error, null);
  assert.equal(
    output,
    '5\ne\nel\nHELLO\nhello\ntrue\ntrue\n2\n124\n2.5\n99円\n7\n3\n5\n4.0\n1024.0\n1.0\n2.0\n',
  );
});

test('コメントと文字列エスケープが動く', () => {
  const { output, error } = runMain(`
    // 行コメント
    /* ブロック
       コメント */
    System.out.println("a\\tb");
    System.out.println("引用符\\"と\\\\");
    System.out.print("改行\\n");
  `);
  assert.equal(error, null);
  assert.equal(output, 'a\tb\n引用符"と\\\n改行\n');
});

test('無限ループがステップ上限で止まる', () => {
  const { error } = runMain(`
    while (true) {
    }
  `, [], { stepLimit: 1000 });
  assert.equal(error.kind, 'limit');
});

test('無限再帰が上限で止まる', () => {
  const { error } = runSource(`
public class Main {
  public static void main(String[] args) {
    loop();
  }
  static void loop() {
    loop();
  }
}`);
  assert.equal(error.kind, 'limit');
});

test('出力上限で止まる', () => {
  const { output, error } = runMain(`
    for (int i = 0; i < 100; i++) {
      System.out.println(i);
    }
  `, [], { outputLimit: 5 });
  assert.equal(error.kind, 'limit');
  assert.equal(output, '0\n1\n2\n3\n4\n');
});

test('new によるクラス生成とフィールドの独立性', () => {
  const { output, error } = runSource(`
class Dog {
  String name;
  int age;
}
public class Main {
  public static void main(String[] args) {
    Dog pochi = new Dog();
    pochi.name = "ポチ";
    pochi.age = 3;
    Dog hachi = new Dog();
    hachi.name = "ハチ";
    hachi.age = 5;
    pochi.age++;
    pochi.age += 10;
    System.out.println(pochi.name + "は" + pochi.age + "歳");
    System.out.println(hachi.name + "は" + hachi.age + "歳");
  }
}`);
  assert.equal(error, null);
  assert.equal(output, 'ポチは14歳\nハチは5歳\n');
});

test('インスタンスメソッド（戻り値・フィールド変更）', () => {
  const { output, error } = runSource(`
class Counter {
  int count = 0;
  void increment() { count++; }
  int getCount() { return count; }
  int addAndGet(int n) {
    count += n;
    return count;
  }
}
public class Main {
  public static void main(String[] args) {
    Counter a = new Counter();
    Counter b = new Counter();
    a.increment();
    a.increment();
    b.increment();
    System.out.println(a.getCount() + "," + b.getCount());
    System.out.println(a.addAndGet(10));
  }
}`);
  assert.equal(error, null);
  assert.equal(output, '2,1\n12\n');
});

test('コンストラクタ・オーバーロード・this(...) 委譲・デフォルトコンストラクタ', () => {
  const { output, error } = runSource(`
class Book {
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
class Empty {
  int x = 42;
}
public class Main {
  public static void main(String[] args) {
    new Book().show();
    new Book("Java入門").show();
    new Book("応用編", 2500).show();
    System.out.println(new Empty().x);
  }
}`);
  assert.equal(error, null);
  assert.equal(output, '無題は0円\nJava入門は1000円\n応用編は2500円\n42\n');
});

test('引数付きコンストラクタのみのクラスを引数なしで作ると型エラー＋ヒント', () => {
  const { error } = runSource(`
class Book {
  Book(String title) { }
}
public class Main {
  public static void main(String[] args) {
    Book b = new Book();
  }
}`);
  assert.equal(error.kind, 'type');
  assert.ok(error.hint.includes('デフォルトコンストラクタ'));
  assert.equal(error.lesson, '#/lesson/course1/c1-l04');
});

test('フィールド初期化子と初期化ブロックの実行順序', () => {
  const { output, error } = runSource(`
class Order {
  int a = log("field a");
  {
    System.out.println("init block");
    a = 10;
  }
  int b = log("field b");
  Order() {
    System.out.println("constructor a=" + a + " b=" + b);
  }
  static int log(String s) {
    System.out.println(s);
    return 1;
  }
}
public class Main {
  public static void main(String[] args) {
    new Order();
  }
}`);
  assert.equal(error, null);
  assert.equal(output, 'field a\ninit block\nfield b\nconstructor a=10 b=1\n');
});

test('this による同名フィールドと引数の区別、this の返却', () => {
  const { output, error } = runSource(`
class Person {
  String name;
  Person(String name) {
    this.name = name;
  }
  Person rename(String name) {
    this.name = name;
    return this;
  }
}
public class Main {
  public static void main(String[] args) {
    Person p = new Person("山田");
    System.out.println(p.rename("佐藤").name);
  }
}`);
  assert.equal(error, null);
  assert.equal(output, '佐藤\n');
});

test('カプセル化: private フィールドへの他クラスからのアクセスは型エラー＋修正例', () => {
  const { error } = runSource(`
class Account {
  private int balance = 1000;
  int getBalance() { return balance; }
  void deposit(int amount) { balance += amount; }
}
public class Main {
  public static void main(String[] args) {
    Account a = new Account();
    System.out.println(a.balance);
  }
}`);
  assert.equal(error.kind, 'type');
  assert.ok(error.message.includes('private'));
  assert.ok(error.hint.includes('getter'));
  assert.equal(error.lesson, '#/lesson/course1/c1-l06');
});

test('カプセル化: getter / setter 経由なら正常動作し、private メソッドも守られる', () => {
  const ok = runSource(`
class Account {
  private int balance = 1000;
  public int getBalance() { return balance; }
  public void setBalance(int balance) { this.balance = balance; }
  private void secret() { System.out.println("secret"); }
  public void reveal() { secret(); }
}
public class Main {
  public static void main(String[] args) {
    Account a = new Account();
    a.setBalance(500);
    System.out.println(a.getBalance());
    a.reveal();
  }
}`);
  assert.equal(ok.error, null);
  assert.equal(ok.output, '500\nsecret\n');

  const ng = runSource(`
class Account {
  private void secret() { }
}
public class Main {
  public static void main(String[] args) {
    new Account().secret();
  }
}`);
  assert.equal(ng.error.kind, 'type');
  assert.ok(ng.error.message.includes('private'));
});

test('継承・オーバーライド・ポリモーフィズム・super', () => {
  const { output, error } = runSource(`
class Animal {
  String name;
  Animal(String name) { this.name = name; }
  void speak() { System.out.println(name + "が鳴いた"); }
  String kind() { return "動物"; }
}
class Dog extends Animal {
  Dog(String name) { super(name); }
  @Override
  void speak() {
    super.speak();
    System.out.println(name + "がワンと鳴いた");
  }
  @Override
  String kind() { return "犬"; }
}
public class Main {
  static void introduce(Animal a) {
    System.out.println(a.kind() + ": " + a.name);
    a.speak();
  }
  public static void main(String[] args) {
    Animal a = new Dog("ポチ");
    introduce(a);
    introduce(new Animal("名無し"));
  }
}`);
  assert.equal(error, null);
  assert.equal(
    output,
    '犬: ポチ\nポチが鳴いた\nポチがワンと鳴いた\n動物: 名無し\n名無しが鳴いた\n',
  );
});

test('super.フィールドで隠蔽された親フィールドを参照できる', () => {
  const { output, error } = runSource(`
class Parent {
  String label = "親";
}
class Child extends Parent {
  String label = "子";
  void show() {
    System.out.println(label);
    System.out.println(super.label);
    System.out.println(this.label);
  }
}
public class Main {
  public static void main(String[] args) {
    Child c = new Child();
    c.show();
    Parent p = c;
    System.out.println(p.label);
  }
}`);
  assert.equal(error, null);
  assert.equal(output, '子\n親\n子\n親\n');
});

test('instanceof・Object 型・ダウンキャスト（成功と失敗）', () => {
  const ok = runSource(`
class Animal { }
class Dog extends Animal {
  void bark() { System.out.println("ワン"); }
}
public class Main {
  public static void main(String[] args) {
    Object o = new Dog();
    System.out.println(o instanceof Dog);
    System.out.println(o instanceof Animal);
    System.out.println(o instanceof String);
    Animal a = null;
    System.out.println(a instanceof Dog);
    if (o instanceof Dog) {
      Dog d = (Dog) o;
      d.bark();
    }
  }
}`);
  assert.equal(ok.error, null);
  assert.equal(ok.output, 'true\ntrue\nfalse\nfalse\nワン\n');

  const ng = runSource(`
class Animal { }
class Dog extends Animal { }
class Cat extends Animal { }
public class Main {
  public static void main(String[] args) {
    Animal a = new Cat();
    Dog d = (Dog) a;
    System.out.println(d);
  }
}`);
  assert.equal(ng.error.kind, 'runtime');
  assert.ok(ng.error.message.includes('ClassCastException'));
  assert.ok(ng.error.hint.includes('instanceof'));
});

test('オブジェクト配列と共変・拡張 for', () => {
  const { output, error } = runSource(`
class Animal {
  String name;
  Animal(String name) { this.name = name; }
}
class Dog extends Animal {
  Dog(String name) { super(name); }
}
public class Main {
  public static void main(String[] args) {
    Dog[] dogs = {new Dog("ポチ"), new Dog("ハチ")};
    Animal[] animals = dogs;
    Object[] objects = dogs;
    System.out.println(animals.length + "," + objects.length);
    for (Animal a : animals) {
      System.out.println(a.name);
    }
    Dog[] empty = new Dog[2];
    System.out.println(empty[0]);
    empty[1] = new Dog("シロ");
    System.out.println(empty[1].name);
  }
}`);
  assert.equal(error, null);
  assert.equal(output, '2,2\nポチ\nハチ\nnull\nシロ\n');
});

test('null 参照は実行時エラーでヒント付き', () => {
  const { error } = runSource(`
class Dog {
  String name;
  void bark() { System.out.println("ワン"); }
}
public class Main {
  public static void main(String[] args) {
    Dog dog = null;
    dog.bark();
  }
}`);
  assert.equal(error.kind, 'runtime');
  assert.ok(error.message.includes('NullPointerException'));
  assert.ok(error.hint.includes('new'));
  assert.equal(error.lesson, '#/lesson/course1/c1-l02');
});

test('未定義クラス・未定義メソッド・引数不一致は型エラー', () => {
  const undefClass = runMain('Foo f = new Foo();');
  assert.equal(undefClass.error.kind, 'type');
  assert.ok(undefClass.error.message.includes('Foo'));

  const undefMethod = runSource(`
class Dog { }
public class Main {
  public static void main(String[] args) {
    new Dog().bark();
  }
}`);
  assert.equal(undefMethod.error.kind, 'type');
  assert.ok(undefMethod.error.message.includes('bark'));

  const argMismatch = runSource(`
class Calc {
  int add(int a, int b) { return a + b; }
}
public class Main {
  public static void main(String[] args) {
    System.out.println(new Calc().add(1));
  }
}`);
  assert.equal(argMismatch.error.kind, 'type');
  assert.ok(argMismatch.error.hint.includes('add(int, int)'));

  const argType = runSource(`
class Calc {
  int add(int a, int b) { return a + b; }
}
public class Main {
  public static void main(String[] args) {
    System.out.println(new Calc().add("x", 2));
  }
}`);
  assert.equal(argType.error.kind, 'type');
});

test('複数ファイル連携（クラス生成・継承）', () => {
  const files = [
    {
      name: 'Main.java',
      content: `
public class Main {
  public static void main(String[] args) {
    Animal a = new Dog("ポチ");
    a.speak();
  }
}`,
    },
    {
      name: 'Animal.java',
      content: `
public class Animal {
  String name;
  Animal(String name) { this.name = name; }
  void speak() { System.out.println(name + "が鳴いた"); }
}`,
    },
    {
      name: 'Dog.java',
      content: `
public class Dog extends Animal {
  Dog(String name) { super(name); }
  @Override
  void speak() { System.out.println(name + "がワンと鳴いた"); }
}`,
    },
  ];
  const { output, error } = runJavaSync(files);
  assert.equal(error, null);
  assert.equal(output, 'ポチがワンと鳴いた\n');
});

test('toString オーバーライドと既定表示、equals', () => {
  const { output, error } = runSource(`
class Point {
  int x;
  int y;
  Point(int x, int y) { this.x = x; this.y = y; }
  @Override
  public String toString() { return "(" + x + ", " + y + ")"; }
  @Override
  public boolean equals(Object other) {
    if (!(other instanceof Point)) return false;
    Point p = (Point) other;
    return x == p.x && y == p.y;
  }
}
class Plain { }
public class Main {
  public static void main(String[] args) {
    Point p = new Point(1, 2);
    System.out.println(p);
    System.out.println("点は" + p + "です");
    System.out.println(String.valueOf(p));
    System.out.println(p.equals(new Point(1, 2)));
    System.out.println(p.equals(new Point(3, 4)));
    Plain a = new Plain();
    Plain b = a;
    System.out.println(a.equals(b));
    System.out.println(a.equals(new Plain()));
    System.out.println(a.toString().startsWith("Plain@"));
  }
}`);
  assert.equal(error, null);
  assert.equal(
    output,
    '(1, 2)\n点は(1, 2)です\n(1, 2)\ntrue\nfalse\ntrue\nfalse\ntrue\n',
  );
});

test('static メソッドからインスタンスメンバーを直接使うと分かりやすい型エラー', () => {
  const fieldError = runSource(`
class Counter {
  int count;
  public static void main(String[] args) {
    System.out.println(count);
  }
}`);
  assert.equal(fieldError.error.kind, 'type');
  assert.ok(fieldError.error.hint.includes('new Counter()'));

  const methodError = runSource(`
class Counter {
  void increment() { }
  public static void main(String[] args) {
    increment();
  }
}`);
  assert.equal(methodError.error.kind, 'type');
  assert.ok(methodError.error.message.includes('static'));

  const classCallError = runSource(`
class Counter {
  void increment() { }
}
public class Main {
  public static void main(String[] args) {
    Counter.increment();
  }
}`);
  assert.equal(classCallError.error.kind, 'type');
  assert.ok(classCallError.error.hint.includes('new Counter()'));
});

test('無限再帰生成（フィールド初期化子・コンストラクタ）が上限で止まる', () => {
  const fieldRecursion = runSource(`
class Node {
  Node next = new Node();
}
public class Main {
  public static void main(String[] args) {
    new Node();
  }
}`);
  assert.equal(fieldRecursion.error.kind, 'limit');

  const ctorRecursion = runSource(`
class Node {
  Node() {
    Node n = new Node();
  }
}
public class Main {
  public static void main(String[] args) {
    new Node();
  }
}`);
  assert.equal(ctorRecursion.error.kind, 'limit');
});

test('switch 文（フォールスルー・文字列・default）', () => {
  const { output, error } = runMain(`
    int x = 2;
    switch (x) {
      case 1:
        System.out.println("one");
        break;
      case 2:
        System.out.println("two");
      case 3:
        System.out.println("two or three");
        break;
      default:
        System.out.println("other");
    }
    String day = "土";
    switch (day) {
      case "土":
      case "日":
        System.out.println("休み");
        break;
      default:
        System.out.println("平日");
    }
  `);
  assert.equal(error, null);
  assert.equal(output, 'two\ntwo or three\n休み\n');
});

test('その他の未対応構文も unsupported になる', () => {
  const cases = [
    // try / catch
    `try { System.out.println(1); } catch (Exception e) { }`,
    // コレクション
    `java.util.ArrayList<String> list = new java.util.ArrayList<>();`,
    // ラムダ
    `int x = 1; System.out.println(x); Runnable r = () -> System.out.println(1);`,
    // interface
    null,
  ];
  for (const body of cases) {
    if (body === null) continue;
    const { error } = runMain(body);
    assert.equal(error?.kind, 'unsupported', `body: ${body}`);
  }

  const iface = runSource(`
interface Runner {
  void run();
}
public class Main {
  public static void main(String[] args) { }
}`);
  assert.equal(iface.error.kind, 'unsupported');

  const annotation = runSource(`
public class Main {
  @Deprecated
  static void old() { }
  public static void main(String[] args) { }
}`);
  assert.equal(annotation.error.kind, 'unsupported');
});

test('教材コード例（コース1レッスン2〜4）が実行できて実行結果と一致する', () => {
  const course1 = COURSES.find((c) => c.id === 'course1');
  for (const lessonId of ['c1-l02', 'c1-l03', 'c1-l04']) {
    const lesson = course1.lessons.find((l) => l.id === lessonId);
    assert.ok(lesson?.material, `${lessonId} の教材がある`);
    const { output, error } = runJavaSync([
      { name: 'Main.java', content: lesson.material.code },
    ]);
    assert.equal(error, null, `${lessonId}: ${error?.message}`);
    assert.equal(output, `${lesson.material.result}\n`, lessonId);
  }
});

test('成績管理システムテンプレートがクラスを使って実行できる', () => {
  const template = TEMPLATES.find((t) => t.id === 'grades');
  assert.ok(template.files[0].content.includes('class Student'));
  const { output, error } = runJavaSync(template.files);
  assert.equal(error, null);
  assert.equal(
    output,
    'Aさん: 85点\nBさん: 92点\nCさん: 67点\nDさん: 78点\n平均: 80.5点\n最高点: 92点\n',
  );
});

test('構文エラーは行番号付き syntax エラー', () => {
  const { error } = runSource(`public class Main {
  public static void main(String[] args) {
    int x = ;
  }
}`);
  assert.equal(error.kind, 'syntax');
  assert.equal(error.line, 3);
  assert.equal(error.file, 'Main.java');
});

test('0 除算と配列範囲外は runtime エラー', () => {
  const div = runMain(`System.out.println(1 / 0);`);
  assert.equal(div.error.kind, 'runtime');

  const oob = runMain(`
    int[] a = {1, 2};
    System.out.println(a[5]);
  `);
  assert.equal(oob.error.kind, 'runtime');
});

test('スコープが分かれている', () => {
  const { output, error } = runMain(`
    int x = 1;
    {
      int y = 2;
      x = x + y;
    }
    System.out.println(x);
    for (int i = 0; i < 2; i++) {
      int z = i * 10;
      System.out.println(z);
    }
  `);
  assert.equal(error, null);
  assert.equal(output, '3\n0\n10\n');
});

test('記号だけの文字列リテラルを演算子と誤認しない', () => {
  const code = `
    public class Main {
      public static void main(String[] args) {
        String op = "+";
        System.out.println(op);
        System.out.println("-");
        System.out.println(";");
        System.out.println("(");
        System.out.println("true");
        if (op.equals("+")) {
          System.out.println("plus");
        }
      }
    }`;
  const r = runJavaSync([{ name: 'Main.java', content: code }]);
  assert.equal(r.error, null);
  assert.equal(r.output, '+\n-\n;\n(\ntrue\nplus\n');
});

test('オーバーロード解決は宣言型で行われ、親型から子型への代入は型エラー', () => {
  const { output, error } = runSource(`
class Animal { }
class Dog extends Animal { }
class Printer {
  String label(Animal a) { return "動物"; }
  String label(Dog d) { return "犬"; }
}
public class Main {
  public static void main(String[] args) {
    Printer p = new Printer();
    Animal a = new Dog();
    System.out.println(p.label(a));
    System.out.println(p.label(new Dog()));
  }
}`);
  assert.equal(error, null);
  assert.equal(output, '動物\n犬\n');

  const ng = runSource(`
class Animal { }
class Dog extends Animal { }
public class Main {
  public static void main(String[] args) {
    Animal a = new Dog();
    Dog d = a;
  }
}`);
  assert.equal(ng.error.kind, 'type');
  assert.ok(ng.error.hint.includes('キャスト'));
});
