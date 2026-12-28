// 保存層: LocalStorage へのアクセスを一元管理する。
// 将来 Supabase 等へ差し替える場合は、このモジュールと同じ
// get/set/remove/keys のインターフェースを持つ実装に置き換える。
// 画面・学習ロジックは localStorage を直接触らない。

export const STORAGE_VERSION = 1;
const PREFIX = `java-study-lab:v${STORAGE_VERSION}:`;

export const KEYS = {
  progress: `${PREFIX}progress`,
  projects: `${PREFIX}projects`,
  settings: `${PREFIX}settings`,
};

// テスト用・非ブラウザ環境用のメモリバックエンド
export function createMemoryBackend() {
  const map = new Map();
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: (k) => map.delete(k),
    keys: () => [...map.keys()],
  };
}

function localStorageBackend() {
  return {
    getItem: (k) => window.localStorage.getItem(k),
    setItem: (k, v) => window.localStorage.setItem(k, v),
    removeItem: (k) => window.localStorage.removeItem(k),
    keys: () => Object.keys(window.localStorage),
  };
}

export function createStorage(backend) {
  const be = backend
    || (typeof window !== 'undefined' && window.localStorage
      ? localStorageBackend()
      : createMemoryBackend());

  return {
    // JSON として読み込む。壊れたデータ・未保存なら fallback を返す。
    get(key, fallback) {
      try {
        const raw = be.getItem(key);
        if (raw === null || raw === undefined) return structuredClone(fallback);
        return JSON.parse(raw);
      } catch {
        return structuredClone(fallback);
      }
    },
    // 保存に成功したら true。容量超過などで失敗したら false（例外は投げない）。
    set(key, value) {
      try {
        be.setItem(key, JSON.stringify(value));
        return true;
      } catch {
        return false;
      }
    },
    remove(key) {
      try { be.removeItem(key); } catch { /* ignore */ }
    },
    // このアプリのキーだけを列挙する
    appKeys() {
      return be.keys().filter((k) => k.startsWith(PREFIX));
    },
    rawGet(key) { return be.getItem(key); },
    rawSet(key, value) {
      try { be.setItem(key, value); return true; } catch { return false; }
    },
  };
}

export const storage = createStorage();

// ---- バックアップ・復元 ----

export const BACKUP_FORMAT = 'java-study-lab-backup';

// 全データをバージョン付きオブジェクトとして書き出す
export function exportBackup(store = storage) {
  const data = {};
  for (const key of store.appKeys()) {
    try { data[key] = JSON.parse(store.rawGet(key)); } catch { /* 壊れたキーは含めない */ }
  }
  return {
    format: BACKUP_FORMAT,
    version: STORAGE_VERSION,
    exportedAt: new Date().toISOString(),
    data,
  };
}

// バックアップの形式を検証する。問題なければ {ok:true, summary}、
// 問題があれば {ok:false, error} を返す。検証だけでは何も書き換えない。
export function validateBackup(obj) {
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) {
    return { ok: false, error: 'バックアップファイルの形式が正しくありません（オブジェクトではありません）。' };
  }
  if (obj.format !== BACKUP_FORMAT) {
    return { ok: false, error: 'Java Study Lab のバックアップファイルではありません。' };
  }
  if (!Number.isInteger(obj.version) || obj.version < 1 || obj.version > STORAGE_VERSION) {
    return { ok: false, error: `対応していないバックアップバージョンです（version: ${obj.version}）。` };
  }
  if (!obj.data || typeof obj.data !== 'object' || Array.isArray(obj.data)) {
    return { ok: false, error: 'バックアップ内にデータがありません。' };
  }
  const known = new Set(Object.values(KEYS));
  const entries = Object.entries(obj.data);
  if (entries.length === 0) {
    // 空のバックアップで既存データを全消去しない
    return { ok: false, error: 'バックアップ内にデータがありません。' };
  }
  for (const [key, value] of entries) {
    if (!known.has(key)) {
      return { ok: false, error: `不明なデータキー「${key}」が含まれています。安全のため復元を中止しました。` };
    }
    if (value === null || typeof value !== 'object' || Array.isArray(value)) {
      return { ok: false, error: `データ「${key}」の形式が正しくありません。` };
    }
  }
  const labels = {
    [KEYS.progress]: '学習進捗・履歴・復習・模擬試験結果',
    [KEYS.projects]: 'サンドボックスのプロジェクト・ゴミ箱',
    [KEYS.settings]: 'アプリ設定',
  };
  return {
    ok: true,
    exportedAt: obj.exportedAt || null,
    summary: entries.map(([key]) => labels[key] || key),
  };
}

// 検証済みバックアップを適用する（既存のアプリデータを置き換える）。
// 途中で保存に失敗したら、元のデータへ戻す（中途半端な状態にしない）。
export function applyBackup(obj, store = storage) {
  const check = validateBackup(obj);
  if (!check.ok) return check;
  const previous = new Map();
  for (const key of store.appKeys()) previous.set(key, store.rawGet(key));
  const rollback = () => {
    for (const key of store.appKeys()) store.remove(key);
    for (const [key, raw] of previous) {
      if (raw !== null && raw !== undefined) store.rawSet(key, raw);
    }
  };
  for (const key of store.appKeys()) store.remove(key);
  for (const [key, value] of Object.entries(obj.data)) {
    if (!store.set(key, value)) {
      rollback();
      return { ok: false, error: '保存容量が不足しているため復元できませんでした。元のデータはそのまま残っています。' };
    }
  }
  return { ok: true, summary: check.summary };
}
