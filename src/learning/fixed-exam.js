// 固定形式の模擬試験の定義と採点ロジック。
// 問題・順序・制限時間・合格基準を固定し、繰り返し受験して比較できるようにする。

import { normalizeAnswer } from '../utils/ui.js';

export const FIXED_EXAMS = [
  {
    id: 'fixed-course1',
    title: 'コース1 固定形式模擬試験',
    courseId: 'course1',
    description:
      'コース1「Java基礎・オブジェクト指向」の項目1〜14の全範囲から、固定の20問を固定の順序で出題します。',
    minutes: 30,
    passPercent: 70,
    questionIds: [
      'c1-l01-q4',
      'c1-l02-q5',
      'c1-l03-q5',
      'c1-l04-q6',
      'c1-l05-q3',
      'c1-l05-q7',
      'c1-l06-q5',
      'c1-l06-q6',
      'c1-l07-q4',
      'c1-l08-q2',
      'c1-l08-q5',
      'c1-l09-q3',
      'c1-l09-q5',
      'c1-l10-q4',
      'c1-l10-q7',
      'c1-l11-q4',
      'c1-l12-q3',
      'c1-l12-q7',
      'c1-l13-q2',
      'c1-l14-q4',
    ],
  },
];

// 固定模擬試験の問題IDを、コースデータから {course, lesson, question} に解決する。
// 見つからない問題IDがあれば例外を投げる（データ不整合を隠さない）。
export function resolveFixedExam(exam, courses) {
  const byId = new Map();
  for (const course of courses) {
    for (const lesson of course.lessons) {
      for (const question of lesson.questions) {
        byId.set(question.id, { course, lesson, question });
      }
    }
  }
  return exam.questionIds.map((id) => {
    const found = byId.get(id);
    if (!found) throw new Error(`固定模擬試験の問題が見つかりません: ${id}`);
    return found;
  });
}

export function isCorrectAnswer(question, value) {
  if (question.type === 'fill') {
    const accepted = [question.answer, ...(question.answers || [])].map(normalizeAnswer);
    return accepted.includes(normalizeAnswer(value ?? ''));
  }
  return value === question.answer;
}

// picked: [{course, lesson, question}], answers: Map<questionId, value>
export function gradeAnswers(picked, answers, passPercent) {
  const results = picked.map(({ question }) => ({
    questionId: question.id,
    correct: isCorrectAnswer(question, answers.get(question.id)),
  }));
  const correctCount = results.filter((r) => r.correct).length;
  const scorePercent = picked.length
    ? Math.round((correctCount / picked.length) * 100)
    : 0;
  return {
    results,
    correctCount,
    total: picked.length,
    scorePercent,
    passPercent,
    passed: scorePercent >= passPercent,
    wrongQuestionIds: results.filter((r) => !r.correct).map((r) => r.questionId),
  };
}
