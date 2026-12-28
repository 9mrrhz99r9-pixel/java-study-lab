// 教材データ整合性・固定形式模擬試験のテスト
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { COURSES, COMPREHENSIVE_TASKS, DIFFICULTIES } from '../src/learning/data.js';
import { FIXED_EXAMS, resolveFixedExam, gradeAnswers } from '../src/learning/fixed-exam.js';
import { runJavaSync } from '../src/simulator/java-sim.js';

const course1 = COURSES[0];
const course2 = COURSES[1];

test('コース1は全15項目に教材があり、コース2は準備中のまま', () => {
  assert.equal(course1.lessons.length, 15);
  for (const lesson of course1.lessons) {
    assert.ok(lesson.material, `${lesson.id} に教材がない`);
    assert.ok(lesson.material.overview && lesson.material.explanation);
    assert.ok(lesson.material.code && lesson.material.result);
    assert.ok(lesson.material.points.length > 0);
  }
  // 項目1〜14には問題とチャレンジ課題がある
  for (const lesson of course1.lessons.slice(0, 14)) {
    assert.ok(lesson.questions.length >= 6, `${lesson.id} の問題が少ない`);
    assert.ok(lesson.challenge, `${lesson.id} に課題がない`);
    assert.ok(lesson.challenge.expectedIncludes.length > 0);
  }
  // コース2は次回対応のため準備中
  for (const lesson of course2.lessons) {
    assert.equal(lesson.material, null);
    assert.equal(lesson.questions.length, 0);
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
