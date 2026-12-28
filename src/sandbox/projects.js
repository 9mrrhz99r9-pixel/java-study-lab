// サンドボックスのプロジェクト管理ロジック（テンプレート・制限・ゴミ箱）。
// 状態オブジェクトを引数に取る純粋な関数群（保存は storage 層が担当）。

import { uid } from '../utils/ui.js';

export const LIMITS = {
  maxActiveProjects: 10,
  maxFilesPerProject: 20,
  maxLinesPerFile: 1000,
  maxBytesPerProject: 1024 * 1024, // 1MB
  trashRetentionDays: 30,
  warnRatio: 0.8, // 制限の80%で警告
};

export function defaultProjectsState() {
  return { version: 1, projects: [] };
}

const encoder = new TextEncoder();

// プロジェクトの保存容量（実際の保存データ量 = JSON化したバイト数）
export function projectBytes(project) {
  return encoder.encode(JSON.stringify(project)).length;
}

export function fileLines(content) {
  if (!content) return 0;
  return content.split('\n').length;
}

// 保存可否を検証する。{ok, errors:[], warnings:[]} を返す。
export function validateProject(project) {
  const errors = [];
  const warnings = [];
  if (!project.name || typeof project.name !== 'string' || !project.name.trim()) {
    errors.push('プロジェクト名を入力してください。');
  }
  if (!Array.isArray(project.files) || project.files.length === 0) {
    // ファイルが無いプロジェクトはエディターで開けない（読み込み時の不正データ対策）
    errors.push('ファイルが1つもありません。Javaファイルを1つ以上含めてください。');
    return { ok: false, errors, warnings };
  }
  if (project.files.length > LIMITS.maxFilesPerProject) {
    errors.push(`ファイル数は最大${LIMITS.maxFilesPerProject}個までです（現在${project.files.length}個）。`);
  } else if (project.files.length >= LIMITS.maxFilesPerProject * LIMITS.warnRatio) {
    warnings.push(`ファイル数が上限（${LIMITS.maxFilesPerProject}個）に近づいています（現在${project.files.length}個）。`);
  }
  const names = new Set();
  for (const file of project.files) {
    if (!file || typeof file.name !== 'string' || !file.name.trim()
      || typeof file.content !== 'string') {
      errors.push('ファイル名または内容の形式が正しくないファイルがあります。');
      continue;
    }
    if (names.has(file.name)) errors.push(`ファイル名「${file.name}」が重複しています。`);
    names.add(file.name);
    const lines = fileLines(file.content);
    if (lines > LIMITS.maxLinesPerFile) {
      errors.push(`「${file.name}」は${lines}行あり、上限${LIMITS.maxLinesPerFile}行を超えています。`);
    } else if (lines >= LIMITS.maxLinesPerFile * LIMITS.warnRatio) {
      warnings.push(`「${file.name}」が上限${LIMITS.maxLinesPerFile}行に近づいています（現在${lines}行）。`);
    }
  }
  const bytes = projectBytes(project);
  if (bytes > LIMITS.maxBytesPerProject) {
    errors.push(`保存容量が上限1MBを超えています（現在${(bytes / 1024).toFixed(0)}KB）。コードを減らしてください。`);
  } else if (bytes >= LIMITS.maxBytesPerProject * LIMITS.warnRatio) {
    warnings.push(`保存容量が上限1MBに近づいています（現在${(bytes / 1024).toFixed(0)}KB）。`);
  }
  return { ok: errors.length === 0, errors, warnings };
}

export function activeProjects(state) {
  return state.projects.filter((p) => !p.deletedAt);
}

export function trashedProjects(state) {
  return state.projects.filter((p) => p.deletedAt);
}

// 30日を過ぎたゴミ箱プロジェクトを自動削除する。削除した件数を返す。
export function purgeExpiredTrash(state, now = new Date()) {
  const cutoff = now.getTime() - LIMITS.trashRetentionDays * 24 * 60 * 60 * 1000;
  const before = state.projects.length;
  state.projects = state.projects.filter(
    (p) => !p.deletedAt || new Date(p.deletedAt).getTime() > cutoff,
  );
  return before - state.projects.length;
}

export function trashDaysLeft(project, now = new Date()) {
  if (!project.deletedAt) return null;
  const elapsed = now.getTime() - new Date(project.deletedAt).getTime();
  const left = LIMITS.trashRetentionDays - Math.floor(elapsed / (24 * 60 * 60 * 1000));
  return Math.max(0, left);
}

// 復元できるかどうか。できない場合は理由と対処方法を返す。
export function canRestore(state, project) {
  if (activeProjects(state).length >= LIMITS.maxActiveProjects) {
    return {
      ok: false,
      reason: `アクティブなプロジェクトが上限の${LIMITS.maxActiveProjects}個に達しているため復元できません。`,
      remedy: '不要なプロジェクトをゴミ箱へ移動してから、もう一度復元してください。',
    };
  }
  const check = validateProject(project);
  if (!check.ok) {
    return { ok: false, reason: check.errors.join(' '), remedy: 'プロジェクトの内容を見直してください。' };
  }
  return { ok: true };
}

export function createProject(state, { name, type, templateId }, now = new Date()) {
  if (activeProjects(state).length >= LIMITS.maxActiveProjects) {
    return {
      ok: false,
      error: `アクティブなプロジェクトは最大${LIMITS.maxActiveProjects}個までです。不要なプロジェクトをゴミ箱へ移動してください。`,
    };
  }
  const template = TEMPLATES.find((t) => t.id === templateId) || null;
  const project = {
    id: uid('project'),
    name: (name || template?.name || '新しいプロジェクト').trim(),
    type: type || template?.type || 'console',
    files: template
      ? template.files.map((f) => ({ ...f }))
      : [{ name: 'Main.java', content: EMPTY_MAIN }],
    createdAt: now.toISOString(),
    updatedAt: now.toISOString(),
    runCount: 0,
    deletedAt: null,
  };
  const check = validateProject(project);
  if (!check.ok) return { ok: false, error: check.errors.join(' ') };
  state.projects.push(project);
  return { ok: true, project };
}

export const EMPTY_MAIN = `public class Main {
    public static void main(String[] args) {
        System.out.println("Hello, Java!");
    }
}
`;

// 初期テンプレート6種類。コンソール系はシミュレーターの対応範囲内で動く。
// GUIテンプレートは独自GUI API（実際のJava標準APIとは別仕様）で実際に動く。
export const TEMPLATES = [
  {
    id: 'console',
    name: 'コンソールアプリ',
    type: 'console',
    description: 'System.out.println と変数・繰り返しの基本形',
    files: [{
      name: 'Main.java',
      content: `public class Main {
    public static void main(String[] args) {
        String name = "Java";
        for (int i = 1; i <= 3; i++) {
            System.out.println(name + " 学習 " + i + "日目");
        }
    }
}
`,
    }],
  },
  {
    id: 'gui',
    name: 'GUIアプリ',
    type: 'gui',
    description: '独自GUI APIのカウンター＋画面切り替え（実際に操作できます）',
    files: [{
      name: 'Main.java',
      content: `// GUIアプリのテンプレートです。
// アプリ独自のGUI API（実際のJava標準APIとは別仕様）を使います。
// 部品はドラッグ&ドロップではなく、Javaコードで作成します。
// イベントはメソッド名の文字列で登録します（ラムダは未対応）。
//   button.onClick("increment");  // 同じクラスの static メソッド
// インスタンスメソッドの場合は onClick(this, "メソッド名") と書きます。

public class Main {
    static Window window;
    static Label countLabel;
    static Label messageLabel;
    static TextField nameField;
    static int count = 0;

    public static void main(String[] args) {
        window = new Window("カウンター");

        // 1つ目の画面: カウンター
        Screen home = new Screen("home", "ホーム");
        countLabel = new Label("回数: 0");
        Button plusButton = new Button("＋1 する");
        plusButton.onClick("increment");
        Button toInputButton = new Button("名前入力画面へ");
        toInputButton.onClick("goInput");
        home.add(countLabel);
        home.add(plusButton);
        home.add(toInputButton);

        // 2つ目の画面: 名前入力（画面を切り替えても入力内容は保持されます）
        Screen input = new Screen("input", "名前入力");
        nameField = new TextField();
        nameField.setPlaceholder("名前を入力してください");
        nameField.onChange("nameChanged");
        messageLabel = new Label("名前を入力するとここに表示されます");
        Button backButton = new Button("ホームに戻る");
        backButton.onClick("goHome");
        input.add(nameField);
        input.add(messageLabel);
        input.add(backButton);

        window.add(home);
        window.add(input);
        window.show();
        System.out.println("GUIを表示しました");
    }

    public static void increment() {
        count++;
        countLabel.setText("回数: " + count);
        System.out.println("カウント: " + count);
    }

    public static void nameChanged(String value) {
        if (value.equals("")) {
            messageLabel.setText("名前を入力するとここに表示されます");
        } else {
            messageLabel.setText("こんにちは、" + value + "さん！（" + count + "回押しました）");
        }
    }

    public static void goInput() {
        window.showScreen("input");
    }

    public static void goHome() {
        window.showScreen("home");
    }
}
`,
    }],
  },
  {
    id: 'number-game',
    name: '数当てゲーム',
    type: 'console',
    description: 'Scannerで入力を受け取り、条件分岐で判定するゲーム',
    files: [{
      name: 'Main.java',
      content: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int answer = 7;
        int guess = 0;
        int count = 0;
        System.out.println("1から10の数を当ててください");
        while (guess != answer) {
            System.out.print("予想: ");
            guess = sc.nextInt();
            count++;
            if (guess < answer) {
                System.out.println("もっと大きいです");
            } else if (guess > answer) {
                System.out.println("もっと小さいです");
            }
        }
        System.out.println("正解！" + count + "回で当てました");
    }
}
`,
    }],
  },
  {
    id: 'calculator',
    name: '電卓',
    type: 'console',
    description: '2つの数と演算子を入力して計算する',
    files: [{
      name: 'Main.java',
      content: `import java.util.Scanner;

public class Main {
    public static double calc(double a, double b, String op) {
        if (op.equals("+")) {
            return a + b;
        } else if (op.equals("-")) {
            return a - b;
        } else if (op.equals("*")) {
            return a * b;
        } else if (op.equals("/")) {
            return a / b;
        }
        return 0;
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        System.out.print("1つ目の数: ");
        double a = sc.nextDouble();
        System.out.print("演算子 (+ - * /): ");
        String op = sc.next();
        System.out.print("2つ目の数: ");
        double b = sc.nextDouble();
        System.out.println("結果: " + calc(a, b, op));
    }
}
`,
    }],
  },
  {
    id: 'todo',
    name: 'TODOリスト',
    type: 'console',
    description: '配列でタスクを管理し、一覧表示する',
    files: [{
      name: 'Main.java',
      content: `public class Main {
    public static void main(String[] args) {
        String[] tasks = {"Javaの復習", "問題演習", "サンドボックスで実験"};
        boolean[] done = {true, false, false};
        for (int i = 0; i < tasks.length; i++) {
            String mark = "[ ]";
            if (done[i]) {
                mark = "[x]";
            }
            System.out.println(mark + " " + tasks[i]);
        }
    }
}
`,
    }],
  },
  {
    id: 'grades',
    name: '成績管理システム',
    type: 'console',
    description: 'Studentクラスとオブジェクト配列で成績を管理する',
    files: [{
      name: 'Main.java',
      content: `class Student {
    private String name;
    private int score;

    Student(String name, int score) {
        this.name = name;
        this.score = score;
    }

    String getName() {
        return name;
    }

    int getScore() {
        return score;
    }
}

public class Main {
    public static void main(String[] args) {
        Student[] students = {
            new Student("Aさん", 85),
            new Student("Bさん", 92),
            new Student("Cさん", 67),
            new Student("Dさん", 78),
        };
        int sum = 0;
        int max = students[0].getScore();
        for (int i = 0; i < students.length; i++) {
            System.out.println(students[i].getName() + ": " + students[i].getScore() + "点");
            sum += students[i].getScore();
            if (students[i].getScore() > max) {
                max = students[i].getScore();
            }
        }
        double average = sum * 1.0 / students.length;
        System.out.println("平均: " + average + "点");
        System.out.println("最高点: " + max + "点");
    }
}
`,
    }],
  },
];

export const TYPE_LABELS = { console: 'コンソールアプリ', gui: 'GUIアプリ' };
