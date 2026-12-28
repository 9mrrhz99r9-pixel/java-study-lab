// サンドボックス系ページ: プロジェクト一覧・作成・編集（エディター）・設定・ゴミ箱・GUIプレビュー

import {
  LIMITS, TEMPLATES, TYPE_LABELS, activeProjects, trashedProjects,
  createProject, validateProject, projectBytes, canRestore, trashDaysLeft,
} from '../sandbox/projects.js';
import { highlightJava, COMPLETIONS, BRACKET_PAIRS } from '../sandbox/editor.js';
import { loadProjects, saveProjects, loadSettings } from '../storage/state.js';
import { esc, badge, emptyState, fmtBytes, fmtDateTime, downloadText, readFileAsText } from '../utils/ui.js';
import { mountConsole, simulatorScopeHtml } from '../components/console-runner.js';

function findProject(state, id) {
  return state.projects.find((p) => p.id === id) || null;
}

function limitWarnings(state) {
  const count = activeProjects(state).length;
  if (count >= LIMITS.maxActiveProjects) {
    return `<div class="notice warn">アクティブなプロジェクトが上限の${LIMITS.maxActiveProjects}個に達しています。
      新規作成・復元するには、不要なプロジェクトをゴミ箱へ移動してください。</div>`;
  }
  if (count >= LIMITS.maxActiveProjects * LIMITS.warnRatio) {
    return `<div class="notice warn">プロジェクト数が上限（${LIMITS.maxActiveProjects}個）に近づいています（現在${count}個）。</div>`;
  }
  return '';
}

// ---- プロジェクト一覧 ----
export function projectsPage(root) {
  const state = loadProjects();
  const list = activeProjects(state)
    .sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt)));
  root.innerHTML = `
    <h1>プロジェクト一覧</h1>
    <p class="muted">学習コースとは独立した自由制作環境です。プロジェクトは最大${LIMITS.maxActiveProjects}個まで作成できます。</p>
    ${limitWarnings(state)}
    <div class="btn-row">
      <a class="btn primary" href="#/project-new">＋ 新規プロジェクト</a>
      <a class="btn" href="#/trash">ゴミ箱（${trashedProjects(state).length}）</a>
    </div>
    ${list.length ? `
      <div class="card"><table class="list">
        <thead><tr><th>名前</th><th>種類</th><th>最終更新</th><th>ファイル数</th><th>容量</th><th>実行回数</th><th></th></tr></thead>
        <tbody>${list.map((p) => `
          <tr>
            <td><a href="#/project/${p.id}"><strong>${esc(p.name)}</strong></a></td>
            <td>${esc(TYPE_LABELS[p.type] || p.type)}</td>
            <td>${esc(fmtDateTime(p.updatedAt))}</td>
            <td>${p.files.length}</td>
            <td>${esc(fmtBytes(projectBytes(p)))}</td>
            <td>${p.runCount}</td>
            <td><a class="btn small-btn" href="#/project/${p.id}">開く</a></td>
          </tr>`).join('')}
        </tbody></table></div>`
      : emptyState('プロジェクトがまだありません', '「新規プロジェクト」から、空のプロジェクトやテンプレートで作成できます。')}`;
}

// ---- プロジェクト作成 ----
export function projectNewPage(root) {
  const state = loadProjects();
  root.innerHTML = `
    <p><a href="#/projects">← プロジェクト一覧</a></p>
    <h1>プロジェクト作成</h1>
    ${limitWarnings(state)}
    <div class="card">
      <h2 style="margin-top:0">空のプロジェクト</h2>
      <form data-role="empty-form">
        <div class="field"><label for="new-name">プロジェクト名</label>
          <input type="text" id="new-name" placeholder="例: 練習用" maxlength="60"></div>
        <div class="field"><label for="new-type">種類</label>
          <select id="new-type">
            <option value="console">コンソールアプリ</option>
            <option value="gui">GUIアプリ（独自GUI API）</option>
          </select></div>
        <button type="submit" class="btn primary">空のプロジェクトを作成</button>
      </form>
    </div>
    <h2>テンプレートから作成</h2>
    <div class="card-grid">
      ${TEMPLATES.map((t) => `
        <div class="card">
          <h3 style="margin-top:0">${esc(t.name)} ${badge(TYPE_LABELS[t.type])}</h3>
          <p class="small muted">${esc(t.description)}</p>
          <button type="button" class="btn" data-template="${t.id}">このテンプレートで作成</button>
        </div>`).join('')}
    </div>
    <p class="notice ng" data-role="error" hidden></p>`;

  const errorEl = root.querySelector('[data-role="error"]');
  const create = (opts) => {
    const s = loadProjects();
    const result = createProject(s, opts);
    if (!result.ok) {
      errorEl.hidden = false;
      errorEl.textContent = result.error;
      return;
    }
    saveProjects(s);
    location.hash = `#/project/${result.project.id}`;
  };

  root.querySelector('[data-role="empty-form"]').addEventListener('submit', (e) => {
    e.preventDefault();
    create({
      name: root.querySelector('#new-name').value || '新しいプロジェクト',
      type: root.querySelector('#new-type').value,
    });
  });
  root.querySelectorAll('[data-template]').forEach((btn) => {
    btn.addEventListener('click', () => create({ templateId: btn.dataset.template }));
  });
}

// ---- プロジェクト編集（コードエディター + コンソール） ----
export function projectEditPage(root, { projectId }) {
  const state = loadProjects();
  const stored = findProject(state, projectId);
  if (!stored || stored.deletedAt) {
    root.innerHTML = emptyState('プロジェクトが見つかりません', 'ゴミ箱にある場合は復元してから開いてください。');
    return;
  }
  // 編集中のコピー（保存時に検証してから書き込む）
  const project = structuredClone(stored);
  let current = 0;
  let saveTimer = null;
  const settings = loadSettings();
  document.documentElement.style.setProperty('--editor-font-size', `${settings.editorFontSize}px`);

  root.innerHTML = `
    <p><a href="#/projects">← プロジェクト一覧</a></p>
    <h1>${esc(project.name)}</h1>
    <p>${badge(TYPE_LABELS[project.type] || project.type)}
       <span class="muted small">最終更新 ${esc(fmtDateTime(project.updatedAt))} / 実行 ${project.runCount}回</span></p>
    <div class="btn-row">
      <a class="btn small-btn" href="#/project/${project.id}/settings">プロジェクト設定</a>
      ${project.type === 'gui' ? `<a class="btn small-btn" href="#/gui/${project.id}">GUIプレビュー</a>` : ''}
    </div>
    <div data-role="warnings"></div>
    <div class="editor-wrap">
      <div class="file-tabs" data-role="file-tabs"></div>
      <div class="editor-toolbar">
        <button type="button" class="btn small-btn" data-act="add-file">＋ ファイル</button>
        <button type="button" class="btn small-btn" data-act="rename-file">名前変更</button>
        <button type="button" class="btn small-btn" data-act="delete-file">ファイル削除</button>
        <button type="button" class="btn small-btn" data-act="copy">コードをコピー</button>
        <button type="button" class="btn small-btn" data-act="completions">簡易補完</button>
        <button type="button" class="btn small-btn" data-act="export-file">ファイル書き出し</button>
        <button type="button" class="btn small-btn" data-act="import-file">ファイル読み込み</button>
        <button type="button" class="btn small-btn" data-act="export-project">プロジェクト書き出し</button>
        <button type="button" class="btn small-btn" data-act="import-project">プロジェクト読み込み</button>
        <button type="button" class="btn primary small-btn" data-act="save">保存</button>
        <span class="save-status" data-role="save-status">保存完了</span>
        <input type="file" data-role="file-input" hidden>
      </div>
      <div class="completion-menu" data-role="completion-menu" hidden>
        ${COMPLETIONS.map((c, i) => `<button type="button" data-completion="${i}">${esc(c.label)}</button>`).join('')}
      </div>
      <div class="editor-body">
        <div class="line-numbers"><div data-role="line-numbers"></div></div>
        <div class="code-area">
          <pre aria-hidden="true"><code data-role="highlight"></code></pre>
          <textarea data-role="code" spellcheck="false" aria-label="Javaコードエディター"></textarea>
        </div>
      </div>
    </div>
    ${project.type === 'gui'
      ? `<div class="notice"><strong>GUIアプリです。</strong>
           「実行」すると下にGUIプレビューが表示され、ボタンや入力欄を操作できます。
           GUIはアプリ独自API（実際のJava標準APIとは別仕様）で、Javaコードで部品を作成します。</div>`
      : ''}
    <div data-role="gui-preview"></div>
    <div data-role="console"></div>
    ${simulatorScopeHtml({ guiHelp: project.type === 'gui' })}`;

  const tabsEl = root.querySelector('[data-role="file-tabs"]');
  const codeEl = root.querySelector('[data-role="code"]');
  const highlightEl = root.querySelector('[data-role="highlight"]');
  const lineNumbersEl = root.querySelector('[data-role="line-numbers"]');
  const statusEl = root.querySelector('[data-role="save-status"]');
  const warningsEl = root.querySelector('[data-role="warnings"]');
  const fileInput = root.querySelector('[data-role="file-input"]');
  let importMode = 'file';

  function renderTabs() {
    tabsEl.innerHTML = project.files.map((f, i) => `
      <button type="button" class="file-tab ${i === current ? 'active' : ''}" data-file="${i}">${esc(f.name)}</button>`).join('');
    tabsEl.querySelectorAll('[data-file]').forEach((btn) => {
      btn.addEventListener('click', () => switchFile(Number(btn.dataset.file)));
    });
  }

  function renderCode() {
    const code = codeEl.value;
    highlightEl.innerHTML = highlightJava(code);
    const lines = code.split('\n').length;
    lineNumbersEl.innerHTML = Array.from({ length: lines }, (_, i) => i + 1).join('<br>');
    syncScroll();
  }

  function syncScroll() {
    const pre = highlightEl.parentElement;
    pre.scrollTop = codeEl.scrollTop;
    pre.scrollLeft = codeEl.scrollLeft;
    lineNumbersEl.style.transform = `translateY(${-codeEl.scrollTop}px)`;
  }

  function switchFile(index) {
    project.files[current].content = codeEl.value;
    current = index;
    codeEl.value = project.files[current].content;
    renderTabs();
    renderCode();
  }

  function save(manual = false) {
    project.files[current].content = codeEl.value;
    const check = validateProject(project);
    warningsEl.innerHTML = [
      ...check.errors.map((e) => `<div class="notice ng">${esc(e)}</div>`),
      ...check.warnings.map((w) => `<div class="notice warn">${esc(w)}</div>`),
    ].join('');
    if (!check.ok) {
      statusEl.textContent = '保存失敗（制限を超えています）';
      return false;
    }
    statusEl.textContent = '保存中…';
    const s = loadProjects();
    const target = findProject(s, project.id);
    if (!target) { statusEl.textContent = '保存失敗（プロジェクトがありません）'; return false; }
    project.updatedAt = new Date().toISOString();
    Object.assign(target, structuredClone(project));
    const ok = saveProjects(s);
    statusEl.textContent = ok
      ? `保存完了${manual ? '（手動）' : ''} ${new Date().toLocaleTimeString('ja-JP')}`
      : '保存失敗（ブラウザの保存容量不足の可能性があります）';
    return ok;
  }

  function scheduleAutosave() {
    statusEl.textContent = '編集中…（自動保存します）';
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => save(false), 700);
  }

  codeEl.addEventListener('input', () => { renderCode(); scheduleAutosave(); });
  codeEl.addEventListener('scroll', syncScroll);
  codeEl.addEventListener('keydown', (e) => {
    const start = codeEl.selectionStart;
    const end = codeEl.selectionEnd;
    const value = codeEl.value;
    const insert = (text, cursor) => {
      codeEl.value = value.slice(0, start) + text + value.slice(end);
      codeEl.selectionStart = codeEl.selectionEnd = cursor;
      renderCode();
      scheduleAutosave();
    };
    if (e.key === 'Tab') {
      e.preventDefault();
      insert('    ', start + 4);
    } else if (BRACKET_PAIRS[e.key] && start === end) {
      // 括弧・クォートの自動補完（閉じ括弧の上書き入力も処理）
      const close = BRACKET_PAIRS[e.key];
      if (e.key === close && value[start] === close) {
        e.preventDefault();
        codeEl.selectionStart = codeEl.selectionEnd = start + 1;
      } else if (e.key !== '"' && e.key !== "'" || !/[A-Za-z0-9]/.test(value[start - 1] || '')) {
        e.preventDefault();
        insert(e.key + close, start + 1);
      }
    } else if ([')', ']', '}'].includes(e.key) && value[start] === e.key && start === end) {
      e.preventDefault();
      codeEl.selectionStart = codeEl.selectionEnd = start + 1;
    } else if (e.key === 'Enter') {
      // 自動インデント
      e.preventDefault();
      const lineStart = value.lastIndexOf('\n', start - 1) + 1;
      const indent = (value.slice(lineStart, start).match(/^\s*/) || [''])[0];
      const extra = value[start - 1] === '{' ? '    ' : '';
      const closing = value[start] === '}' && extra ? `\n${indent}` : '';
      insert(`\n${indent}${extra}${closing}`, start + 1 + indent.length + extra.length);
    }
  });

  const actions = {
    save: () => save(true),
    copy: async () => {
      try {
        await navigator.clipboard.writeText(codeEl.value);
        statusEl.textContent = 'コードをコピーしました';
      } catch {
        codeEl.select();
        statusEl.textContent = 'コピーできませんでした。選択したので手動でコピーしてください';
      }
    },
    completions: () => {
      const menu = root.querySelector('[data-role="completion-menu"]');
      menu.hidden = !menu.hidden;
    },
    'add-file': () => {
      if (project.files.length >= LIMITS.maxFilesPerProject) {
        warningsEl.innerHTML = `<div class="notice ng">ファイル数は最大${LIMITS.maxFilesPerProject}個までです。</div>`;
        return;
      }
      const name = prompt('新しいファイル名（例: Helper.java）', 'Helper.java');
      if (!name) return;
      if (project.files.some((f) => f.name === name)) {
        warningsEl.innerHTML = `<div class="notice ng">同じ名前のファイルが既にあります。</div>`;
        return;
      }
      project.files[current].content = codeEl.value;
      const className = name.replace(/\.java$/, '').replace(/[^A-Za-z0-9_$]/g, '') || 'Helper';
      project.files.push({
        name,
        content: `public class ${className} {\n    // ここにコードを書きます\n}\n`,
      });
      current = project.files.length - 1;
      codeEl.value = project.files[current].content;
      renderTabs(); renderCode(); save(true);
    },
    'rename-file': () => {
      const name = prompt('新しいファイル名', project.files[current].name);
      if (!name || name === project.files[current].name) return;
      if (project.files.some((f, i) => i !== current && f.name === name)) {
        warningsEl.innerHTML = `<div class="notice ng">同じ名前のファイルが既にあります。</div>`;
        return;
      }
      project.files[current].name = name;
      renderTabs(); save(true);
    },
    'delete-file': () => {
      if (project.files.length <= 1) {
        warningsEl.innerHTML = `<div class="notice ng">最後の1ファイルは削除できません。</div>`;
        return;
      }
      if (!confirm(`「${project.files[current].name}」を削除しますか？`)) return;
      project.files.splice(current, 1);
      current = 0;
      codeEl.value = project.files[current].content;
      renderTabs(); renderCode(); save(true);
    },
    'export-file': () => {
      project.files[current].content = codeEl.value;
      downloadText(project.files[current].name, project.files[current].content);
    },
    'import-file': () => { importMode = 'file'; fileInput.click(); },
    'export-project': () => {
      project.files[current].content = codeEl.value;
      downloadText(`${project.name}.java-study-lab.json`, JSON.stringify({
        format: 'java-study-lab-project', version: 1,
        project: { name: project.name, type: project.type, files: project.files },
      }, null, 2), 'application/json');
    },
    'import-project': () => { importMode = 'project'; fileInput.click(); },
  };
  root.querySelectorAll('[data-act]').forEach((btn) => {
    btn.addEventListener('click', () => actions[btn.dataset.act]?.());
  });

  root.querySelectorAll('[data-completion]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const c = COMPLETIONS[Number(btn.dataset.completion)];
      const start = codeEl.selectionStart;
      codeEl.value = codeEl.value.slice(0, start) + c.insert + codeEl.value.slice(codeEl.selectionEnd);
      codeEl.selectionStart = codeEl.selectionEnd = start + c.insert.length - c.cursorBack;
      codeEl.focus();
      renderCode();
      scheduleAutosave();
    });
  });

  fileInput.addEventListener('change', async () => {
    const file = fileInput.files[0];
    fileInput.value = '';
    if (!file) return;
    try {
      const text = await readFileAsText(file);
      if (importMode === 'file') {
        if (project.files.length >= LIMITS.maxFilesPerProject) {
          warningsEl.innerHTML = `<div class="notice ng">ファイル数が上限のため読み込めません。</div>`;
          return;
        }
        let name = file.name;
        if (project.files.some((f) => f.name === name)) name = `imported-${name}`;
        project.files[current].content = codeEl.value;
        project.files.push({ name, content: text });
        current = project.files.length - 1;
        codeEl.value = text;
        renderTabs(); renderCode(); save(true);
      } else {
        const parsed = JSON.parse(text);
        if (parsed.format !== 'java-study-lab-project' || !parsed.project
          || !Array.isArray(parsed.project.files)) {
          warningsEl.innerHTML = `<div class="notice ng">Java Study Lab のプロジェクトファイルではありません。</div>`;
          return;
        }
        const s = loadProjects();
        const result = createProject(s, {
          name: parsed.project.name || '読み込んだプロジェクト',
          type: parsed.project.type === 'gui' ? 'gui' : 'console',
        });
        if (!result.ok) {
          warningsEl.innerHTML = `<div class="notice ng">${esc(result.error)}</div>`;
          return;
        }
        result.project.files = parsed.project.files
          .filter((f) => f && typeof f.name === 'string' && typeof f.content === 'string')
          .map((f) => ({ name: f.name, content: f.content }));
        const check = validateProject(result.project);
        if (!check.ok) {
          warningsEl.innerHTML = `<div class="notice ng">読み込めません: ${esc(check.errors.join(' '))}</div>`;
          return;
        }
        saveProjects(s);
        location.hash = `#/project/${result.project.id}`;
      }
    } catch {
      warningsEl.innerHTML = `<div class="notice ng">ファイルを読み込めませんでした。形式を確認してください。</div>`;
    }
  });

  mountConsole(
    root.querySelector('[data-role="console"]'),
    () => {
      project.files[current].content = codeEl.value;
      save(false);
      return project.files.map((f) => ({ name: f.name, content: f.content }));
    },
    () => {
      // 実行回数を記録する
      project.runCount += 1;
      const s = loadProjects();
      const target = findProject(s, project.id);
      if (target) { target.runCount = project.runCount; saveProjects(s); }
    },
    { guiContainer: root.querySelector('[data-role="gui-preview"]') },
  );

  codeEl.value = project.files[current].content;
  renderTabs();
  renderCode();
}

// ---- プロジェクト設定 ----
export function projectSettingsPage(root, { projectId }) {
  const state = loadProjects();
  const project = findProject(state, projectId);
  if (!project || project.deletedAt) {
    root.innerHTML = emptyState('プロジェクトが見つかりません', 'プロジェクト一覧から選び直してください。');
    return;
  }
  root.innerHTML = `
    <p><a href="#/project/${project.id}">← エディターに戻る</a></p>
    <h1>プロジェクト設定</h1>
    <div class="card">
      <form data-role="settings-form">
        <div class="field"><label for="p-name">プロジェクト名</label>
          <input type="text" id="p-name" value="${esc(project.name)}" maxlength="60"></div>
        <div class="field"><label for="p-type">種類</label>
          <select id="p-type">
            <option value="console" ${project.type === 'console' ? 'selected' : ''}>コンソールアプリ</option>
            <option value="gui" ${project.type === 'gui' ? 'selected' : ''}>GUIアプリ（独自GUI API）</option>
          </select></div>
        <p class="small muted">ファイル数 ${project.files.length} / ${LIMITS.maxFilesPerProject}、
          容量 ${esc(fmtBytes(projectBytes(project)))} / 1MB、実行回数 ${project.runCount}回</p>
        <button type="submit" class="btn primary">設定を保存</button>
        <span class="small muted" data-role="msg"></span>
      </form>
    </div>
    <div class="card">
      <h2 style="margin-top:0">削除</h2>
      <p class="muted">削除するとゴミ箱へ移動し、${LIMITS.trashRetentionDays}日間は復元できます。</p>
      <button type="button" class="btn danger" data-act="trash">ゴミ箱へ移動</button>
    </div>`;

  root.querySelector('[data-role="settings-form"]').addEventListener('submit', (e) => {
    e.preventDefault();
    const s = loadProjects();
    const target = findProject(s, projectId);
    target.name = root.querySelector('#p-name').value.trim() || target.name;
    target.type = root.querySelector('#p-type').value;
    target.updatedAt = new Date().toISOString();
    const check = validateProject(target);
    const msg = root.querySelector('[data-role="msg"]');
    if (!check.ok) { msg.textContent = check.errors.join(' '); return; }
    saveProjects(s);
    msg.textContent = '保存しました。';
  });
  root.querySelector('[data-act="trash"]').addEventListener('click', () => {
    if (!confirm(`「${project.name}」をゴミ箱へ移動しますか？`)) return;
    const s = loadProjects();
    const target = findProject(s, projectId);
    target.deletedAt = new Date().toISOString();
    saveProjects(s);
    location.hash = '#/projects';
  });
}

// ---- ゴミ箱 ----
export function trashPage(root) {
  const state = loadProjects(); // 読み込み時に30日経過分は自動削除される
  const list = trashedProjects(state)
    .sort((a, b) => String(b.deletedAt).localeCompare(String(a.deletedAt)));
  root.innerHTML = `
    <p><a href="#/projects">← プロジェクト一覧</a></p>
    <h1>ゴミ箱</h1>
    <p class="muted">削除したプロジェクトは${LIMITS.trashRetentionDays}日間保存され、その後自動削除されます。
    ゴミ箱のデータもブラウザの保存容量を使います。</p>
    <div data-role="msg"></div>
    ${list.length ? `
      <div class="card"><table class="list">
        <thead><tr><th>名前</th><th>種類</th><th>削除日時</th><th>残り</th><th>容量</th><th></th></tr></thead>
        <tbody>${list.map((p) => `
          <tr>
            <td><strong>${esc(p.name)}</strong></td>
            <td>${esc(TYPE_LABELS[p.type] || p.type)}</td>
            <td>${esc(fmtDateTime(p.deletedAt))}</td>
            <td>${trashDaysLeft(p)}日</td>
            <td>${esc(fmtBytes(projectBytes(p)))}</td>
            <td>
              <button type="button" class="btn small-btn" data-restore="${p.id}">復元</button>
              <button type="button" class="btn small-btn danger" data-delete="${p.id}">完全削除</button>
            </td>
          </tr>`).join('')}
        </tbody></table></div>`
      : emptyState('ゴミ箱は空です', '削除したプロジェクトがここに表示されます。')}`;

  const msgEl = root.querySelector('[data-role="msg"]');
  root.querySelectorAll('[data-restore]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const s = loadProjects();
      const target = findProject(s, btn.dataset.restore);
      const check = canRestore(s, target);
      if (!check.ok) {
        msgEl.innerHTML = `<div class="notice ng">${esc(check.reason)}<br>${esc(check.remedy)}</div>`;
        return;
      }
      target.deletedAt = null;
      target.updatedAt = new Date().toISOString();
      saveProjects(s);
      trashPage(root);
    });
  });
  root.querySelectorAll('[data-delete]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const s = loadProjects();
      const target = findProject(s, btn.dataset.delete);
      if (!confirm(`「${target.name}」を完全に削除しますか？この操作は取り消せません。`)) return;
      s.projects = s.projects.filter((p) => p.id !== target.id);
      saveProjects(s);
      trashPage(root);
    });
  });
}

// ---- GUIプレビュー ----
export function guiPreviewPage(root, { projectId } = {}) {
  const state = loadProjects();
  const project = projectId ? findProject(state, projectId) : null;
  if (!project) {
    const guiProjects = activeProjects(state).filter((p) => p.type === 'gui');
    root.innerHTML = `
      <h1>GUIプレビュー</h1>
      <p class="muted">アプリ独自のGUI API（実際のJava標準APIとは別仕様）で作成した
      GUIアプリをここで実行・操作できます。ドラッグ＆ドロップ式ではなく、Javaコードで部品を作成します。</p>
      ${guiProjects.length
        ? `<div class="card"><h2 style="margin-top:0">GUIプロジェクト</h2>
           ${guiProjects.map((p) => `<p><a href="#/gui/${p.id}"><strong>${esc(p.name)}</strong></a>
             <span class="muted small">最終更新 ${esc(fmtDateTime(p.updatedAt))}</span></p>`).join('')}
           </div>`
        : emptyState('GUIプロジェクトがまだありません',
          'プロジェクト作成で「GUIアプリ」テンプレートを選ぶと、動くカウンター例から始められます。')}
      <p><a class="btn primary" href="#/project-new">新規プロジェクトを作成</a></p>
      ${simulatorScopeHtml({ guiHelp: true })}`;
    return;
  }
  root.innerHTML = `
    <p><a href="#/project/${project.id}">← エディターに戻る</a></p>
    <h1>GUIプレビュー: ${esc(project.name)}</h1>
    <p class="muted">「実行」を押すとGUIが表示されます。ボタン・入力欄・チェックボックス・
    選択リストを操作でき、コンソール出力も下に表示されます。停止ボタンでいつでも止められます。</p>
    <div data-role="gui-preview"></div>
    <div data-role="console"></div>
    ${simulatorScopeHtml({ guiHelp: true })}`;
  mountConsole(
    root.querySelector('[data-role="console"]'),
    () => project.files.map((f) => ({ name: f.name, content: f.content })),
    () => {
      const s = loadProjects();
      const target = findProject(s, project.id);
      if (target) { target.runCount += 1; saveProjects(s); }
    },
    { guiContainer: root.querySelector('[data-role="gui-preview"]') },
  );
}
