// 学習進捗・履歴・復習・模擬試験結果のロジック。
// 状態オブジェクトを引数に取る純粋な関数群（保存は storage 層が担当）。

export function defaultProgress() {
  return {
    version: 1,
    lessons: {}, // lessonId -> {status:'not-started'|'in-progress'|'completed', startedAt, completedAt, studySeconds}
    answers: [], // {questionId, lessonId, courseId, mode, difficulty, correct, at}
    review: {}, // questionId -> {lessonId, courseId, wrongCount, correctStreak, lastWrongAt, lastAnsweredAt}
    exams: [], // {id, at, courseId, difficulty, total, correct, scorePercent, passPercent, passed, durationSeconds, wrongQuestionIds}
    studyLog: [], // {at, courseId, lessonId, seconds, kind}
  };
}

export function lessonStatus(progress, lessonId) {
  return progress.lessons[lessonId]?.status || 'not-started';
}

export const STATUS_LABELS = {
  'not-started': '未学習',
  'in-progress': '学習中',
  completed: '完了',
};

export function markLessonStarted(progress, lessonId, now = new Date()) {
  const entry = progress.lessons[lessonId]
    || { status: 'not-started', startedAt: null, completedAt: null, studySeconds: 0 };
  if (entry.status === 'not-started') {
    entry.status = 'in-progress';
    entry.startedAt = now.toISOString();
  }
  progress.lessons[lessonId] = entry;
  return progress;
}

export function markLessonCompleted(progress, lessonId, now = new Date()) {
  markLessonStarted(progress, lessonId, now);
  const entry = progress.lessons[lessonId];
  entry.status = 'completed';
  entry.completedAt = now.toISOString();
  return progress;
}

export function addStudyTime(progress, { courseId, lessonId, seconds, kind }, now = new Date()) {
  if (!seconds || seconds <= 0) return progress;
  progress.studyLog.push({
    at: now.toISOString(), courseId: courseId || null, lessonId: lessonId || null,
    seconds: Math.round(seconds), kind: kind || 'study',
  });
  if (lessonId) {
    markLessonStarted(progress, lessonId, now);
    progress.lessons[lessonId].studySeconds += Math.round(seconds);
  }
  return progress;
}

// 回答を記録する。間違えた問題は復習リストへ自動登録し、
// 正解が続くと優先度が下がる（correctStreak が増える）。
export function recordAnswer(progress, answer, now = new Date()) {
  const at = now.toISOString();
  progress.answers.push({ ...answer, at });
  if (answer.lessonId) markLessonStarted(progress, answer.lessonId, now);

  const entry = progress.review[answer.questionId] || {
    lessonId: answer.lessonId || null,
    courseId: answer.courseId || null,
    wrongCount: 0,
    correctStreak: 0,
    lastWrongAt: null,
    lastAnsweredAt: null,
  };
  entry.lastAnsweredAt = at;
  if (answer.correct) {
    entry.correctStreak += 1;
  } else {
    entry.wrongCount += 1;
    entry.correctStreak = 0;
    entry.lastWrongAt = at;
  }
  // 一度でも間違えた問題だけ復習リストに残す
  if (entry.wrongCount > 0) progress.review[answer.questionId] = entry;
  return progress;
}

// 復習優先度: 高いほど先に出す。間違い回数が多く、正解が続いていないものを優先。
export function reviewPriority(entry) {
  return entry.wrongCount * 10 - entry.correctStreak * 3;
}

export function reviewList(progress) {
  return Object.entries(progress.review)
    .map(([questionId, entry]) => ({ questionId, ...entry, priority: reviewPriority(entry) }))
    // 正解が3回続いた問題は「定着」として通常の復習対象から外す
    .filter((e) => e.correctStreak < 3)
    .sort((a, b) => b.priority - a.priority
      || String(b.lastWrongAt).localeCompare(String(a.lastWrongAt)));
}

export function settledReviewCount(progress) {
  return Object.values(progress.review).filter((e) => e.correctStreak >= 3).length;
}

export function answerStats(progress, filter = {}) {
  const list = progress.answers.filter((a) => (
    (!filter.courseId || a.courseId === filter.courseId)
    && (!filter.lessonId || a.lessonId === filter.lessonId)
  ));
  const correct = list.filter((a) => a.correct).length;
  return {
    total: list.length,
    correct,
    accuracy: list.length ? Math.round((correct / list.length) * 100) : null,
  };
}

export function courseProgressPercent(progress, course) {
  if (!course.lessons.length) return 0;
  const done = course.lessons.filter(
    (l) => lessonStatus(progress, l.id) === 'completed',
  ).length;
  return Math.round((done / course.lessons.length) * 100);
}

// 苦手テーマ: 間違いの多いレッスン順
export function weakLessons(progress) {
  const byLesson = new Map();
  for (const a of progress.answers) {
    if (!a.lessonId) continue;
    const e = byLesson.get(a.lessonId)
      || { lessonId: a.lessonId, courseId: a.courseId, total: 0, wrong: 0 };
    e.total += 1;
    if (!a.correct) e.wrong += 1;
    byLesson.set(a.lessonId, e);
  }
  return [...byLesson.values()]
    .filter((e) => e.wrong > 0)
    .map((e) => ({ ...e, accuracy: Math.round(((e.total - e.wrong) / e.total) * 100) }))
    .sort((a, b) => a.accuracy - b.accuracy || b.wrong - a.wrong);
}

export function recordExam(progress, exam, now = new Date()) {
  const entry = { ...exam, at: now.toISOString() };
  progress.exams.push(entry);
  return entry;
}

// 履歴を日付別にまとめる（新しい順）
export function historyByDate(progress) {
  const groups = new Map();
  const push = (iso, item) => {
    const date = String(iso).slice(0, 10);
    if (!groups.has(date)) groups.set(date, []);
    groups.get(date).push(item);
  };
  for (const a of progress.answers) push(a.at, { kind: 'answer', ...a });
  for (const e of progress.exams) push(e.at, { kind: 'exam', ...e });
  for (const s of progress.studyLog) push(s.at, { kind: 'study', ...s });
  return [...groups.entries()]
    .sort((a, b) => b[0].localeCompare(a[0]))
    .map(([date, items]) => ({
      date,
      items: items.sort((a, b) => String(b.at).localeCompare(String(a.at))),
    }));
}

export function totalStudySeconds(progress) {
  return progress.studyLog.reduce((sum, s) => sum + (s.seconds || 0), 0);
}
