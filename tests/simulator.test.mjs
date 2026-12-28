import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  runJava,
  runJavaSync,
  SUPPORTED_FEATURES,
  UNSUPPORTED_FEATURES,
} from '../src/simulator/java-sim.js';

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
  assert.ok(UNSUPPORTED_FEATURES.some((s) => s.includes('インスタンス')));
  assert.ok(UNSUPPORTED_FEATURES.some((s) => s.includes('継承')));
  assert.ok(UNSUPPORTED_FEATURES.some((s) => s.includes('switch')));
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

test('new によるクラス生成は unsupported', () => {
  const { error } = runSource(`
public class Main {
  public static void main(String[] args) {
    Dog dog = new Dog();
    System.out.println(dog);
  }
}
class Dog {
}`);
  assert.equal(error.kind, 'unsupported');
});

test('extends は unsupported', () => {
  const { error } = runSource(`
public class Main {
  public static void main(String[] args) {
    System.out.println("hi");
  }
}
class Puppy extends Dog {
}
class Dog {
}`);
  assert.equal(error.kind, 'unsupported');
});

test('その他の未対応構文も unsupported になる', () => {
  const cases = [
    // switch
    `int x = 1; switch (x) { case 1: System.out.println(1); break; }`,
    // try / catch
    `try { System.out.println(1); } catch (Exception e) { }`,
    // コレクション
    `java.util.ArrayList<String> list = new java.util.ArrayList<>();`,
    // ラムダ
    `int x = 1; System.out.println(x); Runnable r = () -> System.out.println(1);`,
  ];
  for (const body of cases) {
    const { error } = runMain(body);
    assert.equal(error?.kind, 'unsupported', `body: ${body}`);
  }

  // コンストラクタ定義
  const ctor = runSource(`
public class Main {
  Main() {
  }
  public static void main(String[] args) {
  }
}`);
  assert.equal(ctor.error.kind, 'unsupported');

  // 非 static メソッド
  const instanceMethod = runSource(`
public class Main {
  void hello() {
    System.out.println("hi");
  }
  public static void main(String[] args) {
  }
}`);
  assert.equal(instanceMethod.error.kind, 'unsupported');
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
