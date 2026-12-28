// コンソールシミュレーターUI（サンドボックスとチャレンジで共用）

import { runJava, SUPPORTED_FEATURES, UNSUPPORTED_FEATURES } from '../simulator/java-sim.js';
import { esc } from '../utils/ui.js';

const ERROR_LABELS = {
  syntax: '構文エラー',
  type: '型・構造エラー',
  runtime: '実行時エラー',
  unsupported: '未対応の構文',
  limit: '実行制限',
};

export function simulatorScopeHtml() {
  return `
    <div class="card">
      <h3>コンソールシミュレーターの対応範囲</h3>
      <p class="small muted">本物のJava仮想マシンではなく、アプリ独自の解析・実行シミュレーターです。
      対応していない構文は「未対応」と表示します。</p>
      <p><strong>対応:</strong> ${SUPPORTED_FEATURES.map(esc).join(' / ')}</p>
      <p><strong>未対応:</strong> ${UNSUPPORTED_FEATURES.map(esc).join(' / ')}</p>
      <p class="small muted">実行ステップ・出力行数には上限があり、無限ループは自動で停止します。</p>
    </div>`;
}

// container にコンソールUIを描画する。
// getFiles: () => [{name, content}] 実行対象ファイル
// onFinish: ({output, error, stopped}) => void 任意
export function mountConsole(container, getFiles, onFinish) {
  container.innerHTML = `
    <div class="console-wrap">
      <div class="console-head">
        <strong>コンソール</strong>
        <button type="button" class="btn primary small-btn" data-act="run">▶ 実行</button>
        <button type="button" class="btn small-btn" data-act="stop" disabled>■ 停止</button>
        <button type="button" class="btn small-btn" data-act="clear">クリア</button>
        <span class="save-status" data-role="status"></span>
      </div>
      <div class="console-output" data-role="output" aria-live="polite"></div>
      <form class="console-input-row" data-role="input-row" hidden>
        <input type="text" data-role="input" autocomplete="off"
          placeholder="入力待ちです。値を入力して Enter" aria-label="プログラムへの入力">
        <button type="submit" class="btn primary small-btn">送信</button>
      </form>
      <div class="console-head" data-role="history-wrap" hidden>
        <span class="small">入力履歴:</span><span class="small" data-role="history"></span>
      </div>
    </div>`;

  const outputEl = container.querySelector('[data-role="output"]');
  const statusEl = container.querySelector('[data-role="status"]');
  const inputRow = container.querySelector('[data-role="input-row"]');
  const inputEl = container.querySelector('[data-role="input"]');
  const runBtn = container.querySelector('[data-act="run"]');
  const stopBtn = container.querySelector('[data-act="stop"]');
  const historyWrap = container.querySelector('[data-role="history-wrap"]');
  const historyEl = container.querySelector('[data-role="history"]');

  let gen = null;
  let stopped = false;
  let outputText = '';
  let inputs = [];

  function append(text, cls = '') {
    const span = document.createElement('span');
    if (cls) span.className = cls;
    span.textContent = text;
    outputEl.appendChild(span);
    outputEl.scrollTop = outputEl.scrollHeight;
  }

  function appendLessonLink(href) {
    const span = document.createElement('span');
    span.className = 'console-system';
    span.textContent = '関連教材: ';
    const link = document.createElement('a');
    link.href = href;
    link.textContent = 'このテーマの教材を見る';
    span.appendChild(link);
    span.appendChild(document.createTextNode('\n'));
    outputEl.appendChild(span);
    outputEl.scrollTop = outputEl.scrollHeight;
  }

  function finish(result) {
    gen = null;
    runBtn.disabled = false;
    stopBtn.disabled = true;
    inputRow.hidden = true;
    if (onFinish) onFinish(result);
  }

  function step(firstValue) {
    let value = firstValue;
    let batch = 0;
    while (gen && !stopped && batch < 300) {
      batch += 1;
      let result;
      try {
        result = gen.next(value);
      } catch (e) {
        append(`\n[シミュレーター内部エラー] ${e.message}\n`, 'console-error');
        statusEl.textContent = 'エラーで停止';
        finish({ output: outputText, error: { kind: 'runtime', message: e.message }, stopped: false });
        return;
      }
      value = undefined;
      if (result.done) {
        append('\n[実行終了]\n', 'console-system');
        statusEl.textContent = '実行終了';
        finish({ output: outputText, error: null, stopped: false });
        return;
      }
      const ev = result.value;
      if (ev.type === 'output') {
        outputText += ev.text;
        append(ev.text);
      } else if (ev.type === 'input') {
        statusEl.textContent = '入力待ち';
        inputRow.hidden = false;
        inputEl.value = '';
        inputEl.focus();
        return; // 送信時に step(value) で再開
      } else if (ev.type === 'error') {
        const label = ERROR_LABELS[ev.kind] || 'エラー';
        const where = ev.file ? `（${ev.file}${ev.line ? ` ${ev.line}行目` : ''}）` : (ev.line ? `（${ev.line}行目）` : '');
        append(`\n[${label}]${where} ${ev.message}\n`, 'console-error');
        if (ev.hint) {
          append(`ヒント: ${ev.hint}\n`, 'console-system');
        }
        if (ev.lesson && typeof ev.lesson === 'string'
          && ev.lesson.startsWith('#/lesson/')) {
          appendLessonLink(ev.lesson);
        }
        if (ev.kind === 'unsupported') {
          append('この構文は現在のシミュレーターでは未対応です。対応範囲は下の説明を確認してください。\n', 'console-system');
        }
        statusEl.textContent = `${label}で停止`;
        finish({ output: outputText, error: ev, stopped: false });
        return;
      }
    }
    if (gen && stopped) {
      try { gen.return(); } catch { /* ignore */ }
      append('\n[実行を停止しました]\n', 'console-system');
      statusEl.textContent = '停止済み';
      finish({ output: outputText, error: null, stopped: true });
      return;
    }
    if (gen) setTimeout(() => step(), 0); // 画面操作を妨げないよう分割実行
  }

  runBtn.addEventListener('click', () => {
    outputEl.innerHTML = '';
    outputText = '';
    inputs = [];
    historyWrap.hidden = true;
    historyEl.textContent = '';
    stopped = false;
    runBtn.disabled = true;
    stopBtn.disabled = false;
    statusEl.textContent = '実行中';
    gen = runJava(getFiles(), {});
    setTimeout(() => step(), 0);
  });

  stopBtn.addEventListener('click', () => {
    stopped = true;
    if (gen && !inputRow.hidden) {
      // 入力待ち中の停止
      try { gen.return(); } catch { /* ignore */ }
      append('\n[実行を停止しました]\n', 'console-system');
      statusEl.textContent = '停止済み';
      finish({ output: outputText, error: null, stopped: true });
    }
  });

  container.querySelector('[data-act="clear"]').addEventListener('click', () => {
    if (!gen) { outputEl.innerHTML = ''; outputText = ''; statusEl.textContent = ''; }
  });

  inputRow.addEventListener('submit', (e) => {
    e.preventDefault();
    const value = inputEl.value;
    inputs.push(value);
    historyWrap.hidden = false;
    historyEl.textContent = inputs.join(' / ');
    outputText += `${value}\n`;
    append(`${value}\n`);
    inputRow.hidden = true;
    statusEl.textContent = '実行中';
    setTimeout(() => step(value), 0);
  });

  return {
    run: () => runBtn.click(),
  };
}
