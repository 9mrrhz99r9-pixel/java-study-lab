// 教材データ整合性・固定形式模擬試験のテスト
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { COURSES, COMPREHENSIVE_TASKS, DIFFICULTIES } from '../src/learning/data.js';
import { KNOWLEDGE_EXTRA } from '../src/learning/knowledge-extra.js';
import { FIXED_EXAMS, resolveFixedExam, gradeAnswers } from '../src/learning/fixed-exam.js';
import { runJava, runJavaSync } from '../src/simulator/java-sim.js';

const course1 = COURSES[0];
const course2 = COURSES[1];

test('全30項目に教材があり、準備中の項目がない', () => {
  assert.equal(course1.lessons.length, 15);
  assert.equal(course2.lessons.length, 15);
  for (const lesson of course1.lessons) {
    assert.ok(lesson.material, `${lesson.id} に教材がない`);
    assert.ok(lesson.material.overview && lesson.material.explanation);
    assert.ok(lesson.material.code && lesson.material.result);
    assert.ok(lesson.material.points.length > 0);
  }
  // コース1項目1〜14には問題とチャレンジ課題がある
  for (const lesson of course1.lessons.slice(0, 14)) {
    assert.ok(lesson.questions.length >= 6, `${lesson.id} の問題が少ない`);
    assert.ok(lesson.challenge, `${lesson.id} に課題がない`);
    assert.ok(lesson.challenge.expectedIncludes.length > 0);
  }
  // コース2全15項目に教材・問題・課題がある
  for (const lesson of course2.lessons) {
    assert.ok(lesson.material, `${lesson.id} に教材がない`);
    assert.ok(lesson.material.overview && lesson.material.explanation);
    assert.ok(lesson.material.analogy && lesson.material.diagram, `${lesson.id} に例え/図解がない`);
    assert.ok(lesson.material.code, `${lesson.id} にコード例がない`);
    assert.ok(lesson.material.points.length > 0);
    assert.ok(lesson.questions.length >= 6, `${lesson.id} の問題が少ない`);
    assert.ok(lesson.challenge, `${lesson.id} に課題がない`);
    assert.ok(lesson.challenge.expectedIncludes.length > 0);
  }
});

test('コース2は形式・難易度が分布している', () => {
  for (const lesson of course2.lessons) {
    const modes = new Set(lesson.questions.map((q) => q.mode));
    assert.ok(modes.has('knowledge'), `${lesson.id} に知識定着がない`);
    assert.ok(modes.has('reading'), `${lesson.id} にコード読解がない`);
    assert.ok(modes.has('create'), `${lesson.id} にコード作成がない`);
    const diffs = new Set(lesson.questions.map((q) => q.difficulty));
    assert.equal(diffs.size, DIFFICULTIES.length, `${lesson.id} の難易度分布が不足`);
  }
});

test('コース2の実行可能なコード例は実行結果と一致し、実行できない例は明記されている', () => {
  let runnableCount = 0;
  let notRunnableCount = 0;
  for (const lesson of course2.lessons) {
    const m = lesson.material;
    if (m.runnable === false) {
      notRunnableCount++;
      // 実行できない例には実行結果を付けず、理由を明記する
      assert.equal(m.result, undefined, `${lesson.id} の実行できない例に実行結果がある`);
      assert.ok(m.codeNote && (m.codeNote.includes('実行できません')
        || m.codeNote.includes('未対応') || m.codeNote.includes('独自')),
        `${lesson.id} に実行できない旨の明記がない`);
    } else {
      runnableCount++;
      const { output, error } = runJavaSync([
        { name: 'Main.java', content: m.code },
      ]);
      assert.equal(error, null, `${lesson.id} のコード例でエラー: ${error?.message}`);
      assert.equal(output.trim(), m.result.trim(),
        `${lesson.id} の実行結果が教材と一致しない`);
    }
  }
  assert.ok(runnableCount >= 5 && notRunnableCount >= 5,
    `実行可 ${runnableCount} / 実行不可 ${notRunnableCount} の分布が想定と違う`);
});

test('自由設定模擬試験でコース2範囲の問題プールが使える', () => {
  const pool = course2.lessons.flatMap((l) => l.questions);
  assert.ok(pool.length >= 90, `コース2の問題プールが少ない: ${pool.length}`);
  for (const diff of DIFFICULTIES) {
    assert.ok(pool.some((q) => q.difficulty === diff), `難易度 ${diff} の問題がない`);
  }
});

test('新規レッスン（5〜14）は形式・難易度が分布している', () => {
  for (const lesson of course1.lessons.slice(4, 14)) {
    const modes = new Set(lesson.questions.map((q) => q.mode));
    assert.ok(modes.has('knowledge'), `${lesson.id} に知識定着がない`);
    assert.ok(modes.has('reading'), `${lesson.id} にコード読解がない`);
    assert.ok(modes.has('create'), `${lesson.id} にコード作成がない`);
    const diffs = new Set(lesson.questions.map((q) => q.difficulty));
    assert.equal(diffs.size, DIFFICULTIES.length, `${lesson.id} の難易度分布が不足`);
    assert.ok(lesson.material.diagram, `${lesson.id} に図解がない`);
  }
});

test('問題ID・レッスンIDに重複がなく、答えが選択肢に含まれる', () => {
  const lessonIds = new Set();
  const questionIds = new Set();
  for (const course of COURSES) {
    for (const lesson of course.lessons) {
      assert.ok(!lessonIds.has(lesson.id), `レッスンID重複: ${lesson.id}`);
      lessonIds.add(lesson.id);
      for (const q of lesson.questions) {
        assert.ok(!questionIds.has(q.id), `問題ID重複: ${q.id}`);
        questionIds.add(q.id);
        assert.ok(q.prompt && q.explanation && q.answer);
        assert.ok(DIFFICULTIES.includes(q.difficulty));
        if (q.type !== 'fill') {
          assert.ok(Array.isArray(q.choices) && q.choices.includes(q.answer),
            `${q.id} の答えが選択肢にない`);
        }
      }
    }
  }
});

test('コース1の教材コード例はシミュレーターで実行結果と一致する', () => {
  for (const lesson of course1.lessons) {
    const { output, error } = runJavaSync([
      { name: 'Main.java', content: lesson.material.code },
    ]);
    assert.equal(error, null, `${lesson.id} のコード例でエラー: ${error?.message}`);
    assert.equal(output.trim(), lesson.material.result.trim(),
      `${lesson.id} の実行結果が教材と一致しない`);
  }
});

test('チャレンジ課題と総合演習課題の雛形コードが実行できる', () => {
  const challenges = [
    ...course1.lessons.filter((l) => l.challenge).map((l) => l.challenge),
    ...course2.lessons.filter((l) => l.challenge).map((l) => l.challenge),
    ...COMPREHENSIVE_TASKS,
  ];
  assert.ok(COMPREHENSIVE_TASKS.length >= 3);
  for (const challenge of challenges) {
    const { error } = runJavaSync([{ name: 'Main.java', content: challenge.starter }]);
    assert.equal(error, null, `${challenge.title} の雛形でエラー: ${error?.message}`);
    assert.ok(challenge.expectedIncludes.length > 0);
  }
});

test('固定形式模擬試験: 20問・30分・70%合格で全問題が解決できる', () => {
  assert.equal(FIXED_EXAMS.length, 1);
  const exam = FIXED_EXAMS[0];
  assert.equal(exam.questionIds.length, 20);
  assert.equal(new Set(exam.questionIds).size, 20);
  assert.equal(exam.minutes, 30);
  assert.equal(exam.passPercent, 70);
  const picked = resolveFixedExam(exam, COURSES);
  assert.equal(picked.length, 20);
  // 順序が定義どおり固定されている
  assert.deepEqual(picked.map((p) => p.question.id), exam.questionIds);
  // コース1の全範囲（項目1〜14）から出題される
  const lessonIds = new Set(picked.map((p) => p.lesson.id));
  assert.ok(lessonIds.size >= 12);
  for (const p of picked) assert.equal(p.course.id, 'course1');
});

test('固定形式模擬試験: 採点と合格判定（14問正解で合格、13問で不合格）', () => {
  const exam = FIXED_EXAMS[0];
  const picked = resolveFixedExam(exam, COURSES);

  const answersFor = (correctUpTo) => new Map(picked.map(({ question }, i) => [
    question.id,
    i < correctUpTo ? question.answer : '（不正解）',
  ]));

  const pass = gradeAnswers(picked, answersFor(14), exam.passPercent);
  assert.equal(pass.correctCount, 14);
  assert.equal(pass.scorePercent, 70);
  assert.equal(pass.passed, true);
  assert.equal(pass.wrongQuestionIds.length, 6);

  const fail = gradeAnswers(picked, answersFor(13), exam.passPercent);
  assert.equal(fail.correctCount, 13);
  assert.equal(fail.scorePercent, 65);
  assert.equal(fail.passed, false);

  const perfect = gradeAnswers(picked, answersFor(20), exam.passPercent);
  assert.equal(perfect.scorePercent, 100);
  assert.equal(perfect.passed, true);

  const blank = gradeAnswers(picked, new Map(), exam.passPercent);
  assert.equal(blank.correctCount, 0);
  assert.equal(blank.passed, false);
});

test('コース2項目5のGUI版TODO教材コードが独自GUI APIで動作する', () => {
  const lesson = course2.lessons.find((l) => l.id === 'c2-l05');
  assert.equal(lesson.material.gui, true);
  const gen = runJava([{ name: 'Main.java', content: lesson.material.code }]);
  let step = gen.next();
  let snapshot = null;
  while (!step.done) {
    if (step.value.type === 'gui') { snapshot = step.value.snapshot; break; }
    assert.notEqual(step.value.type, 'error', `GUI教材コードでエラー: ${step.value.message}`);
    step = gen.next();
  }
  assert.ok(snapshot, 'GUIが表示される');
  const win = snapshot.windows.find((w) => w.shown && !w.closed);
  const screen = win.screens.find((sc) => sc.id === win.currentScreenId) ?? win.screens[0];
  const kinds = screen.widgets.map((w) => w.kind);
  assert.ok(kinds.includes('TextField') && kinds.includes('Button') && kinds.includes('Label'),
    `部品がそろっていない: ${kinds}`);
  gen.return();
});

test('知識定着は各項目8〜10問で、問題文＋コードの重複がない', () => {
  let knowledgeTotal = 0;
  let total = 0;
  const seen = new Set();
  const extraIds = new Set(Object.values(KNOWLEDGE_EXTRA).flat().map((q) => q.id));
  assert.equal(extraIds.size, 145);
  const targets = [
    ...course1.lessons.slice(0, 14),
    ...course2.lessons,
  ];
  assert.equal(targets.length, 29);
  for (const lesson of targets) {
    const knowledge = lesson.questions.filter((q) => q.mode === 'knowledge');
    assert.ok(knowledge.length >= 8 && knowledge.length <= 10,
      `${lesson.id} の知識定着が ${knowledge.length} 問`);
    knowledgeTotal += knowledge.length;
    for (const q of lesson.questions) {
      total++;
      assert.ok(q.prompt && q.answer && q.explanation, `${q.id} に必須項目がない`);
      assert.ok(DIFFICULTIES.includes(q.difficulty), `${q.id} の難易度が不正`);
      assert.ok(['choice', 'truefalse', 'fill'].includes(q.type), `${q.id} の形式が不正`);
      if (q.type === 'choice') {
        assert.equal(q.choices.length, 4, `${q.id} の選択肢が4つでない`);
        assert.ok(q.choices.includes(q.answer), `${q.id} の正解が選択肢にない`);
        assert.equal(new Set(q.choices).size, 4, `${q.id} の選択肢に重複がある`);
      }
      if (q.type === 'truefalse') {
        assert.deepEqual(q.choices, ['正しい', '誤り']);
        assert.ok(q.choices.includes(q.answer));
      }
      // 汎用的な問題文（「次のコードを実行すると…」等）は既存問題同士でも重なるため、
      // 重複チェックは追加問題が既存・追加の他問題と重なっていないかを見る
      const key = `${q.prompt}\n${q.code ?? ''}`;
      if (extraIds.has(q.id)) {
        assert.ok(!seen.has(key), `${q.id} の問題文＋コードが重複している`);
      }
      seen.add(key);
    }
  }
  assert.equal(knowledgeTotal, 256);
  assert.equal(total, 352);
});
