// 保存・バックアップ・プロジェクト制限・進捗ロジックのテスト
import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
  createStorage, createMemoryBackend, KEYS,
  exportBackup, validateBackup, applyBackup,
} from '../src/storage/storage.js';
import {
  LIMITS, defaultProjectsState, createProject, validateProject,
  purgeExpiredTrash, canRestore, activeProjects,
} from '../src/sandbox/projects.js';
import {
  defaultProgress, recordAnswer, reviewList, answerStats,
  markLessonCompleted, courseProgressPercent,
} from '../src/learning/progress.js';
import { COURSES } from '../src/learning/data.js';

test('storage: 保存と読み込み、壊れたデータはフォールバック', () => {
  const backend = createMemoryBackend();
  const store = createStorage(backend);
  assert.equal(store.set(KEYS.progress, { a: 1 }), true);
  assert.deepEqual(store.get(KEYS.progress, {}), { a: 1 });
  backend.setItem(KEYS.progress, '{broken json');
  assert.deepEqual(store.get(KEYS.progress, { fallback: true }), { fallback: true });
  assert.deepEqual(store.get('java-study-lab:v1:missing', []), []);
});

test('backup: 書き出し→検証→復元、不正データは拒否', () => {
  const store = createStorage(createMemoryBackend());
  store.set(KEYS.progress, { version: 1, answers: [1] });
  store.set(KEYS.projects, { version: 1, projects: [] });
  const backup = exportBackup(store);
  assert.equal(validateBackup(backup).ok, true);

  const store2 = createStorage(createMemoryBackend());
  store2.set(KEYS.settings, { version: 1, old: true });
  assert.equal(applyBackup(backup, store2).ok, true);
  assert.deepEqual(store2.get(KEYS.progress, null), { version: 1, answers: [1] });
  assert.equal(store2.get(KEYS.settings, null), null); // 上書きで消える

  assert.equal(validateBackup(null).ok, false);
  assert.equal(validateBackup({ format: 'other', version: 1, data: {} }).ok, false);
  assert.equal(validateBackup({
    format: 'java-study-lab-backup', version: 999, data: {},
  }).ok, false);
  assert.equal(validateBackup({
    format: 'java-study-lab-backup', version: 1,
    data: { 'evil:key': {} },
  }).ok, false);
  // 不正データで既存データが壊れない
  const before = store2.get(KEYS.progress, null);
  assert.equal(applyBackup({ format: 'x' }, store2).ok, false);
  assert.deepEqual(store2.get(KEYS.progress, null), before);
});

test('projects: テンプレート作成と個数制限', () => {
  const state = defaultProjectsState();
  const r1 = createProject(state, { templateId: 'calculator' });
  assert.equal(r1.ok, true);
  assert.equal(r1.project.files.length, 1);
  for (let i = 0; i < LIMITS.maxActiveProjects - 1; i++) {
    assert.equal(createProject(state, { name: `p${i}` }).ok, true);
  }
  const over = createProject(state, { name: 'over' });
  assert.equal(over.ok, false);
  assert.match(over.error, /最大10個/);
});

test('projects: ファイル数・行数・容量の制限と警告', () => {
  const many = {
    name: 'x', type: 'console',
    files: Array.from({ length: 21 }, (_, i) => ({ name: `F${i}.java`, content: '' })),
  };
  assert.equal(validateProject(many).ok, false);

  const long = {
    name: 'x', type: 'console',
    files: [{ name: 'Main.java', content: 'a\n'.repeat(1001) }],
  };
  assert.equal(validateProject(long).ok, false);

  const big = {
    name: 'x', type: 'console',
    files: [{ name: 'Main.java', content: 'x'.repeat(1024 * 1024) }],
  };
  assert.equal(validateProject(big).ok, false);

  const nearLimit = {
    name: 'x', type: 'console',
    files: [{ name: 'Main.java', content: 'a\n'.repeat(850) }],
  };
  const check = validateProject(nearLimit);
  assert.equal(check.ok, true);
  assert.ok(check.warnings.length > 0);
});

test('trash: 30日経過で自動削除、復元可否', () => {
  const state = defaultProjectsState();
  const { project } = createProject(state, { name: 'old' });
  project.deletedAt = new Date(Date.now() - 31 * 24 * 3600 * 1000).toISOString();
  assert.equal(purgeExpiredTrash(state), 1);
  assert.equal(state.projects.length, 0);

  // アクティブ10個では復元できない
  const s2 = defaultProjectsState();
  for (let i = 0; i < 10; i++) createProject(s2, { name: `p${i}` });
  const trashed = { ...structuredClone(s2.projects[0]), id: 'trashed', deletedAt: new Date().toISOString() };
  s2.projects.push(trashed);
  const check = canRestore(s2, trashed);
  assert.equal(check.ok, false);
  assert.match(check.reason, /上限/);
  assert.equal(activeProjects(s2).length, 10);
});

test('progress: 回答記録・復習登録・定着・正答率', () => {
  const p = defaultProgress();
  const base = { questionId: 'q1', lessonId: 'c1-l01', courseId: 'course1', mode: 'knowledge', difficulty: '基礎' };
  recordAnswer(p, { ...base, correct: false });
  assert.equal(reviewList(p).length, 1);
  recordAnswer(p, { ...base, correct: true });
  recordAnswer(p, { ...base, correct: true });
  assert.equal(reviewList(p).length, 1); // 連続正解2回ではまだ残る
  recordAnswer(p, { ...base, correct: true });
  assert.equal(reviewList(p).length, 0); // 3回続いて定着
  const stats = answerStats(p);
  assert.equal(stats.total, 4);
  assert.equal(stats.correct, 3);
  assert.equal(stats.accuracy, 75);
});

test('data: 2コース×15項目、全30項目の教材が公開済み', () => {
  assert.equal(COURSES.length, 2);
  for (const course of COURSES) assert.equal(course.lessons.length, 15);
  const ready = COURSES.flatMap((c) => c.lessons).filter((l) => l.material);
  assert.equal(ready.length, 30);
  const pending = COURSES.flatMap((c) => c.lessons).filter((l) => !l.material);
  assert.equal(pending.length, 0);

  const p = defaultProgress();
  markLessonCompleted(p, COURSES[0].lessons[0].id);
  assert.ok(courseProgressPercent(p, COURSES[0]) > 0);
});
