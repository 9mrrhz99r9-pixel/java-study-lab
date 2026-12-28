// アプリ状態の読み書き（storage 層の上に載る薄い層）

import { storage, KEYS } from './storage.js';
import { defaultProgress } from '../learning/progress.js';
import {
  defaultProjectsState, purgeExpiredTrash, EMPTY_MAIN,
} from '../sandbox/projects.js';

export function defaultSettings() {
  return {
    version: 1,
    sidebarCollapsed: false,
    defaultDifficulty: '基礎',
    editorFontSize: 14,
  };
}

// 保存データが壊れている（型が違う等）場合でも画面が落ちないよう、
// 読み込み時に形を整える。正常なデータはそのまま通る。
function isPlainObject(v) {
  return v !== null && typeof v === 'object' && !Array.isArray(v);
}

function objectOr(v, fallback) {
  return isPlainObject(v) ? v : fallback;
}

function objectArrayOr(v) {
  return Array.isArray(v) ? v.filter(isPlainObject) : [];
}

export function loadProgress() {
  const raw = storage.get(KEYS.progress, defaultProgress());
  const p = isPlainObject(raw) ? raw : {};
  // 旧形式・欠けた項目・型の違う項目を補う
  return {
    ...defaultProgress(),
    ...p,
    lessons: objectOr(p.lessons, {}),
    answers: objectArrayOr(p.answers),
    review: objectOr(p.review, {}),
    exams: objectArrayOr(p.exams),
    studyLog: objectArrayOr(p.studyLog),
  };
}

export function saveProgress(progress) {
  return storage.set(KEYS.progress, progress);
}

function sanitizeProject(p) {
  if (!isPlainObject(p)) return null;
  if (typeof p.id !== 'string' || !p.id) return null;
  const files = (Array.isArray(p.files) ? p.files : [])
    .filter((f) => isPlainObject(f)
      && typeof f.name === 'string' && f.name
      && typeof f.content === 'string')
    .map((f) => ({ name: f.name, content: f.content }));
  return {
    ...p,
    name: typeof p.name === 'string' && p.name ? p.name : '名前のないプロジェクト',
    type: p.type === 'gui' ? 'gui' : 'console',
    // ファイルが無いとエディターが開けないため、空の Main.java を補う
    files: files.length ? files : [{ name: 'Main.java', content: EMPTY_MAIN }],
    runCount: Number.isFinite(p.runCount) ? p.runCount : 0,
    createdAt: typeof p.createdAt === 'string' ? p.createdAt : new Date().toISOString(),
    updatedAt: typeof p.updatedAt === 'string' ? p.updatedAt : new Date().toISOString(),
    deletedAt: typeof p.deletedAt === 'string' ? p.deletedAt : null,
  };
}

export function loadProjects() {
  const raw = storage.get(KEYS.projects, defaultProjectsState());
  const s = isPlainObject(raw) ? raw : {};
  const state = {
    ...defaultProjectsState(),
    ...s,
    projects: (Array.isArray(s.projects) ? s.projects : [])
      .map(sanitizeProject)
      .filter(Boolean),
  };
  // ゴミ箱の30日経過分を自動削除する
  if (purgeExpiredTrash(state) > 0) saveProjects(state);
  return state;
}

export function saveProjects(state) {
  return storage.set(KEYS.projects, state);
}

export function loadSettings() {
  const raw = storage.get(KEYS.settings, defaultSettings());
  const s = isPlainObject(raw) ? raw : {};
  const merged = { ...defaultSettings(), ...s };
  if (typeof merged.sidebarCollapsed !== 'boolean') merged.sidebarCollapsed = false;
  if (typeof merged.defaultDifficulty !== 'string') merged.defaultDifficulty = '基礎';
  if (!Number.isFinite(merged.editorFontSize)) merged.editorFontSize = 14;
  merged.editorFontSize = Math.min(22, Math.max(11, merged.editorFontSize));
  return merged;
}

export function saveSettings(settings) {
  return storage.set(KEYS.settings, settings);
}
