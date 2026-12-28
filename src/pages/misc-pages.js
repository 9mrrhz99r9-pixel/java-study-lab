// その他ページ: ホーム・学習履歴・苦手分野/復習・設定・バックアップ・アプリ情報・モード入口

import { COURSES, DIFFICULTIES, MODES } from '../learning/data.js';
import {
  answerStats, courseProgressPercent, reviewList, settledReviewCount,
  weakLessons, historyByDate, totalStudySeconds, lessonStatus, STATUS_LABELS,
} from '../learning/progress.js';
import { activeProjects, trashedProjects } from '../sandbox/projects.js';
import { storage, KEYS, exportBackup, validateBackup, applyBackup } from '../storage/storage.js';
import {
  loadProgress, loadProjects, loadSettings, saveSettings,
} from '../storage/state.js';
import { esc, badge, emptyState, fmtDateTime, fmtBytes, downloadText, readFileAsText } from '../utils/ui.js';
import { findQuestion, mountQuestion } from './learning-pages.js';
import { simulatorScopeHtml } from '../components/console-runner.js';

function fmtStudyTime(seconds) {
  if (seconds < 60) return `${seconds}秒`;
  if (seconds < 3600) return `${Math.floor(seconds / 60)}分`;
  return `${Math.floor(seconds / 3600)}時間${Math.floor((seconds % 3600) / 60)}分`;
}

// ---- ホーム・ダッシュボード ----
export function homePage(root) {
  const progress = loadProgress();
  const projects = loadProjects();
  const stats = answerStats(progress);
  const review = reviewList(progress);
  root.innerHTML = `
    <h1>ホーム</h1>
    <p class="muted">Java Study Lab へようこそ。基礎学習から問題演習、自由なプログラミングまでここで完結できます。</p>
    <div class="stat-row">
      <div class="stat"><div class="stat-value">${stats.total}</div><div class="stat-label">挑戦した問題</div></div>
      <div class="stat"><div class="stat-value">${stats.accuracy === null ? '-' : `${stats.accuracy}%`}</div><div class="stat-label">正答率</div></div>
      <div class="stat"><div class="stat-value">${review.length}</div><div class="stat-label">復習待ちの問題</div></div>
      <div class="stat"><div class="stat-value">${fmtStudyTime(totalStudySeconds(progress))}</div><div class="stat-label">学習時間（記録分）</div></div>
      <div class="stat"><div class="stat-value">${activeProjects(projects).length}</div><div class="stat-label">プロジェクト</div></div>
    </div>
    <h2>コースの進捗</h2>
    <div class="card-grid">
      ${COURSES.map((course) => `
        <div class="card">
          <h3 style="margin-top:0">${esc(course.title)}</h3>
          <div class="progress-bar"><div style="width:${courseProgressPercent(progress, course)}%"></div></div>
          <p class="small muted">進捗 ${courseProgressPercent(progress, course)}%
            （完了 ${course.lessons.filter((l) => lessonStatus(progress, l.id) === 'completed').length} / ${course.lessons.length}項目）</p>
          <a class="btn primary" href="#/lessons/${course.id}">学習する</a>
        </div>`).join('')}
    </div>
    <h2>クイックアクセス</h2>
    <div class="btn-row">
      <a class="btn" href="#/review">苦手分野・復習${review.length ? `（${review.length}問）` : ''}</a>
      <a class="btn" href="#/exam">模擬試験</a>
      <a class="btn" href="#/projects">サンドボックス</a>
      <a class="btn" href="#/history">学習履歴</a>
    </div>
    ${progress.exams.length ? `
      <h2>最近の模擬試験</h2>
      <div class="card">${[...progress.exams].slice(-3).reverse().map((e) => `
        <p>${esc(fmtDateTime(e.at))}　${e.correct}/${e.total}問（${e.scorePercent}%）
        ${e.passed ? badge('合格', 'ok') : badge('不合格', 'ng')}</p>`).join('')}</div>` : ''}`;
}

// ---- 学習モード入口（知識定着/コード読解/コード作成/チャレンジ） ----
export function modeIndexPage(root, { mode }) {
  const modeInfo = MODES.find((m) => m.id === mode);
  if (!modeInfo) { root.innerHTML = emptyState('モードが見つかりません', 'メニューから選び直してください。'); return; }
  const rows = [];
  for (const course of COURSES) {
    for (const lesson of course.lessons) {
      const count = mode === 'challenge'
        ? (lesson.challenge ? 1 : 0)
        : lesson.questions.filter((q) => q.mode === mode).length;
      rows.push({ course, lesson, count });
    }
  }
  root.innerHTML = `
    <h1>${esc(modeInfo.label)}</h1>
    <p class="muted">テーマを選んでください。教材・問題が未公開の項目は「準備中」です。</p>
    ${rows.map(({ course, lesson, count }) => `
      <a class="lesson-row" href="#/lesson/${course.id}/${lesson.id}/${mode}">
        <span class="lesson-title">${esc(lesson.title)}</span>
        <span class="muted small">${esc(course.title)}</span>
        ${count ? badge(mode === 'challenge' ? '課題あり' : `${count}問`, 'accent') : badge('準備中', 'warn')}
      </a>`).join('')}`;
}

// ---- 学習履歴 ----
export function historyPage(root) {
  const progress = loadProgress();
  root.innerHTML = `
    <h1>学習履歴</h1>
    <p class="muted">回答・模擬試験・学習時間の記録です。日付別に表示し、コース・テーマで絞り込めます。</p>
    <div class="card">
      <div class="field"><label for="h-course">コース</label>
        <select id="h-course"><option value="">すべてのコース</option>
          ${COURSES.map((c) => `<option value="${c.id}">${esc(c.title)}</option>`).join('')}</select></div>
      <div class="field"><label for="h-lesson">テーマ</label>
        <select id="h-lesson"><option value="">すべてのテーマ</option>
          ${COURSES.flatMap((c) => c.lessons.map((l) => `<option value="${l.id}">${esc(c.title)} / ${esc(l.title)}</option>`)).join('')}
        </select></div>
    </div>
    <div data-role="history"></div>`;

  const wrap = root.querySelector('[data-role="history"]');
  const render = () => {
    const courseId = root.querySelector('#h-course').value;
    const lessonId = root.querySelector('#h-lesson').value;
    const groups = historyByDate(progress)
      .map(({ date, items }) => ({
        date,
        items: items.filter((item) => (
          (!courseId || item.courseId === courseId || (item.kind === 'exam' && !item.courseId))
          && (!lessonId || item.lessonId === lessonId)
        )),
      }))
      .filter((g) => g.items.length);
    if (!groups.length) {
      wrap.innerHTML = emptyState('履歴がありません', '学習や問題演習を行うと、ここに記録されます。');
      return;
    }
    wrap.innerHTML = groups.map(({ date, items }) => `
      <h2>${esc(date)}</h2>
      <div class="card"><table class="list">
        <thead><tr><th>時刻</th><th>内容</th><th>結果</th></tr></thead>
        <tbody>${items.map((item) => {
          const time = esc(fmtDateTime(item.at).slice(11));
          if (item.kind === 'answer') {
            const found = findQuestion(item.questionId);
            const label = found
              ? `${esc(found.lesson.title)}: ${esc(found.question.prompt)}`
              : `問題（${esc(item.questionId)}）`;
            return `<tr><td>${time}</td><td>${label}</td>
              <td>${item.correct ? badge('正解', 'ok') : badge('不正解', 'ng')}</td></tr>`;
          }
          if (item.kind === 'exam') {
            return `<tr><td>${time}</td><td>模擬試験 ${item.correct}/${item.total}問</td>
              <td>${item.passed ? badge('合格', 'ok') : badge('不合格', 'ng')} ${item.scorePercent}%</td></tr>`;
          }
          const found = COURSES.flatMap((c) => c.lessons).find((l) => l.id === item.lessonId);
          return `<tr><td>${time}</td><td>学習${found ? `「${esc(found.title)}」` : ''}</td>
            <td>${fmtStudyTime(item.seconds)}</td></tr>`;
        }).join('')}</tbody></table></div>`).join('');
  };
  root.querySelector('#h-course').addEventListener('change', render);
  root.querySelector('#h-lesson').addEventListener('change', render);
  render();
}

// ---- 苦手分野・復習 ----
export function reviewPage(root) {
  const progress = loadProgress();
  const list = reviewList(progress);
  const weak = weakLessons(progress);
  const lessonTitle = (id) => COURSES.flatMap((c) => c.lessons).find((l) => l.id === id)?.title || id;
  root.innerHTML = `
    <h1>苦手分野・復習</h1>
    <p class="muted">間違えた問題は自動で復習リストに登録されます。苦手な問題ほど上位に表示され、
    正解が3回続くと「定着」としてリストから外れます（定着済み ${settledReviewCount(progress)}問）。</p>
    <h2>苦手テーマ</h2>
    ${weak.length ? `
      <div class="card"><table class="list">
        <thead><tr><th>テーマ</th><th>挑戦</th><th>間違い</th><th>正答率</th></tr></thead>
        <tbody>${weak.map((w) => `
          <tr><td>${esc(lessonTitle(w.lessonId))}</td><td>${w.total}</td>
          <td>${w.wrong}</td><td>${w.accuracy}%</td></tr>`).join('')}
        </tbody></table></div>`
      : emptyState('苦手テーマはまだありません', '問題を解くと、間違いの多いテーマがここに表示されます。')}
    <h2>復習問題（優先度順）</h2>
    <div data-role="review-questions"></div>`;
  const wrap = root.querySelector('[data-role="review-questions"]');
  if (!list.length) {
    wrap.innerHTML = emptyState('復習待ちの問題はありません', '間違えた問題があると、ここで解き直せます。');
    return;
  }
  for (const entry of list) {
    const found = findQuestion(entry.questionId);
    if (!found) continue;
    const holder = document.createElement('div');
    holder.innerHTML = `<p class="small muted">${esc(found.lesson.title)} /
      間違い ${entry.wrongCount}回 / 連続正解 ${entry.correctStreak}回</p>`;
    const qHolder = document.createElement('div');
    holder.appendChild(qHolder);
    wrap.appendChild(holder);
    mountQuestion(qHolder, found);
  }
}

// ---- 設定 ----
export function settingsPage(root) {
  const settings = loadSettings();
  const usedBytes = storage.appKeys()
    .reduce((sum, k) => sum + new TextEncoder().encode(storage.rawGet(k) || '').length, 0);
  root.innerHTML = `
    <h1>設定</h1>
    <div class="card">
      <form data-role="settings-form">
        <div class="field"><label for="s-difficulty">問題の初期難易度</label>
          <select id="s-difficulty">
            ${DIFFICULTIES.map((d) => `<option value="${d}" ${d === settings.defaultDifficulty ? 'selected' : ''}>${d}</option>`).join('')}
          </select>
          <p class="small muted">難易度は自動で変更されません。各問題画面でも切り替えられます。</p></div>
        <div class="field"><label for="s-font">エディターの文字サイズ（px）</label>
          <input type="number" id="s-font" min="11" max="22" value="${settings.editorFontSize}"></div>
        <button type="submit" class="btn primary">設定を保存</button>
        <span class="small muted" data-role="msg"></span>
      </form>
    </div>
    <div class="card">
      <h2 style="margin-top:0">保存データ</h2>
      <p>データはこのブラウザの LocalStorage に保存されています（使用量 約${esc(fmtBytes(usedBytes))}）。
      ブラウザのデータを消すと学習記録も消えるため、定期的なバックアップをおすすめします。</p>
      <div class="btn-row">
        <a class="btn" href="#/backup">バックアップ・復元へ</a>
        <button type="button" class="btn danger" data-act="reset">全データを初期化</button>
      </div>
    </div>`;
  root.querySelector('[data-role="settings-form"]').addEventListener('submit', (e) => {
    e.preventDefault();
    const s = loadSettings();
    s.defaultDifficulty = root.querySelector('#s-difficulty').value;
    s.editorFontSize = Math.min(22, Math.max(11, Number(root.querySelector('#s-font').value) || 14));
    saveSettings(s);
    document.documentElement.style.setProperty('--editor-font-size', `${s.editorFontSize}px`);
    root.querySelector('[data-role="msg"]').textContent = '保存しました。';
  });
  root.querySelector('[data-act="reset"]').addEventListener('click', () => {
    if (!confirm('学習進捗・履歴・プロジェクト・ゴミ箱・設定をすべて削除します。よろしいですか？')) return;
    if (!confirm('本当に初期化しますか？この操作は取り消せません。')) return;
    for (const key of Object.values(KEYS)) storage.remove(key);
    location.hash = '#/home';
    location.reload();
  });
}

// ---- バックアップ・復元 ----
export function backupPage(root) {
  root.innerHTML = `
    <h1>バックアップ・復元</h1>
    <div class="card">
      <h2 style="margin-top:0">バックアップ</h2>
      <p>学習進捗・履歴・苦手分野・模擬試験結果・設定・プロジェクト・ゴミ箱を、
      バージョン付きJSONファイルとして書き出します。</p>
      <button type="button" class="btn primary" data-act="export">バックアップファイルを書き出す</button>
    </div>
    <div class="card">
      <h2 style="margin-top:0">復元</h2>
      <p>バックアップファイルを読み込み、形式を検証してから内容を確認して復元します。
      現在のデータは上書きされます。</p>
      <div class="field"><label for="backup-file">バックアップファイル</label>
        <input type="file" id="backup-file" accept=".json,application/json"></div>
      <div data-role="restore-area"></div>
    </div>`;

  root.querySelector('[data-act="export"]').addEventListener('click', () => {
    const backup = exportBackup();
    const stamp = new Date().toISOString().slice(0, 10);
    downloadText(`java-study-lab-backup-${stamp}.json`,
      JSON.stringify(backup, null, 2), 'application/json');
  });

  const area = root.querySelector('[data-role="restore-area"]');
  root.querySelector('#backup-file').addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    let parsed;
    try {
      parsed = JSON.parse(await readFileAsText(file));
    } catch {
      area.innerHTML = `<div class="notice ng">ファイルを読み込めませんでした。JSON形式のバックアップファイルを選んでください。</div>`;
      return;
    }
    const check = validateBackup(parsed);
    if (!check.ok) {
      area.innerHTML = `<div class="notice ng">${esc(check.error)}</div>`;
      return;
    }
    area.innerHTML = `
      <div class="notice warn">
        <p><strong>次のデータを上書きして復元します。</strong></p>
        <ul>${check.summary.map((s) => `<li>${esc(s)}</li>`).join('')}</ul>
        ${check.exportedAt ? `<p class="small">書き出し日時: ${esc(fmtDateTime(check.exportedAt))}</p>` : ''}
      </div>
      <button type="button" class="btn danger" data-act="restore">上書きして復元する</button>`;
    area.querySelector('[data-act="restore"]').addEventListener('click', () => {
      if (!confirm('現在のデータを上書きして復元します。よろしいですか？')) return;
      const result = applyBackup(parsed);
      area.innerHTML = result.ok
        ? `<div class="notice ok">復元が完了しました。画面を再読み込みします。</div>`
        : `<div class="notice ng">${esc(result.error)}</div>`;
      if (result.ok) setTimeout(() => location.reload(), 800);
    });
  });
}

// ---- アプリ情報 ----
export function aboutPage(root) {
  root.innerHTML = `
    <h1>アプリ情報</h1>
    <div class="card">
      <h2 style="margin-top:0">Java Study Lab</h2>
      <p>Javaの基礎学習、問題演習、コード読解、プログラミング課題、模擬試験、
      自由にプログラムを作成できるサンドボックスを備えた学習環境です。</p>
      <p class="small muted">無料の静的Webアプリとして動作し、データはブラウザ内（LocalStorage）に保存されます。
      将来的なクラウド保存（Supabase等）へ移行できるよう、保存処理は独立した層に分離しています。</p>
    </div>
    <div class="card">
      <h2 style="margin-top:0">現在の実装状況</h2>
      <p><strong>実装済み:</strong> 共通UI・画面遷移、2コース×15項目の一覧
      （全30項目の教材公開済み。コース2のJavalin/Thymeleaf/Gradle設定/HTML等の例は
      このアプリ内では実行できない旨を明記）、
      基礎学習・知識定着・コード読解・コード作成・チャレンジ・
      総合演習（テーマ横断課題＋各テーマの課題）・
      模擬試験（固定形式: コース1全範囲から固定20問・30分・正答率70%以上で合格／自由設定形式）、
      進捗・履歴・復習、サンドボックス（プロジェクト管理・テンプレート6種・複数ファイル・ゴミ箱・制限）、
      コードエディター、コンソールシミュレーター（クラス・インスタンス・コンストラクタ・継承・
      ポリモーフィズム等のオブジェクト指向対応）、GUIシミュレーター（アプリ独自APIで
      ボタン・ラベル・テキスト入力・チェックボックス・選択リスト・画像・複数画面とイベント処理。
      実際のJava標準APIとは別仕様で、ドラッグ＆ドロップ式ではありません）、バックアップ・復元。</p>
      <p><strong>未実装（準備中）:</strong>
      例外処理・コレクション・ファイル操作等の発展的Java構文
      （ファイル永続化は概念と文字列化・復元ロジックの練習まで）、
      教材のアプリ内編集、クラウド同期。</p>
    </div>
    ${simulatorScopeHtml()}`;
}

export { STATUS_LABELS };
