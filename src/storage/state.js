// アプリ状態の読み書き（storage 層の上に載る薄い層）

import { storage, KEYS } from './storage.js';
import { defaultProgress } from '../learning/progress.js';
import { defaultProjectsState, purgeExpiredTrash } from '../sandbox/projects.js';

export function defaultSettings() {
  return {
    version: 1,
    sidebarCollapsed: false,
    defaultDifficulty: '基礎',
    editorFontSize: 14,
  };
}

export function loadProgress() {
  const p = storage.get(KEYS.progress, defaultProgress());
  // 旧形式・欠けた項目を補う
  return { ...defaultProgress(), ...p };
}

export function saveProgress(progress) {
  return storage.set(KEYS.progress, progress);
}

export function loadProjects() {
  const s = storage.get(KEYS.projects, defaultProjectsState());
  const state = { ...defaultProjectsState(), ...s };
  if (!Array.isArray(state.projects)) state.projects = [];
  // ゴミ箱の30日経過分を自動削除する
  if (purgeExpiredTrash(state) > 0) saveProjects(state);
  return state;
}

export function saveProjects(state) {
  return storage.set(KEYS.projects, state);
}

export function loadSettings() {
  return { ...defaultSettings(), ...storage.get(KEYS.settings, defaultSettings()) };
}

export function saveSettings(settings) {
  return storage.set(KEYS.settings, settings);
}
