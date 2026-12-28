// GUIシミュレーター プレビュー描画
// snapshot（Window / Screen / Widget の状態）を受け取り、DOMに描画する。
// 部品の id / kind の並びが前回と同じ場合はDOMを作り直さずプロパティだけを
// 更新するため、TextField のフォーカスと入力中テキストが再描画で失われない。

import { GUI_API_DOCS, GUI_EXAMPLE_CODE } from './gui-model.js';
import { esc } from '../utils/ui.js';

// container ごとの描画状態（構造シグネチャと生成済みDOMへの参照）
const containerStates = new WeakMap();

function str(value) {
  return value == null ? '' : String(value);
}

function setText(el, text) {
  if (el.textContent !== text) el.textContent = text;
}

// 表示対象の Window と、その現在の画面・部品を取り出す
function visibleWindows(snapshot) {
  const windows = Array.isArray(snapshot?.windows) ? snapshot.windows : [];
  return windows
    .filter((win) => win && win.shown && !win.closed)
    .map((win) => {
      const screens = Array.isArray(win.screens) ? win.screens.filter(Boolean) : [];
      const screen =
        screens.find((s) => s.id === win.currentScreenId) ??
        (win.currentScreenId == null
          ? undefined
          : screens.find((s) => str(s.id) === str(win.currentScreenId))) ??
        screens[0] ??
        null;
      const widgets =
        screen && Array.isArray(screen.widgets) ? screen.widgets.filter(Boolean) : [];
      return { win, screen, widgets };
    });
}

// DOM再構築が必要かどうかの判定材料。部品の id / kind の並びだけを見る
// （タイトルやテキスト等の変化はプロパティ更新で済ませる）。
function signatureOf(views) {
  return JSON.stringify(
    views.map(({ widgets }) => widgets.map((w) => [str(w.id), str(w.kind)])),
  );
}

function emit(state, entry, payload) {
  if (state.disabled || entry.enabledNow === false) return;
  if (typeof state.onEvent === 'function') {
    state.onEvent({ widgetId: entry.widgetId, ...payload });
  }
}

function optionText(option) {
  if (option && typeof option === 'object') {
    return str(option.text ?? option.label ?? option.name ?? option.value ?? '');
  }
  return str(option);
}

// 部品1つ分のDOMを作る。イベントハンドラはここで一度だけ登録し、
// 最新の onEvent / widgetId は state / entry 経由で参照する。
function buildWidget(state, widget) {
  const kind = str(widget.kind);
  const entry = { kind, widgetId: widget.id, enabledNow: true, root: null };

  if (kind === 'Button') {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'gui-widget gui-button';
    button.addEventListener('click', () => emit(state, entry, { event: 'click' }));
    entry.root = button;
    entry.control = button;
  } else if (kind === 'TextField') {
    const input = document.createElement('input');
    input.type = 'text';
    input.className = 'gui-widget gui-textfield';
    input.autocomplete = 'off';
    input.spellcheck = false;
    input.addEventListener('input', () =>
      emit(state, entry, { event: 'change', value: input.value }),
    );
    entry.root = input;
    entry.control = input;
  } else if (kind === 'CheckBox') {
    const label = document.createElement('label');
    label.className = 'gui-widget gui-checkbox';
    const input = document.createElement('input');
    input.type = 'checkbox';
    input.className = 'gui-checkbox-input';
    input.addEventListener('change', () =>
      emit(state, entry, { event: 'change', checked: input.checked }),
    );
    const text = document.createElement('span');
    text.className = 'gui-checkbox-text';
    label.append(input, text);
    entry.root = label;
    entry.control = input;
    entry.textEl = text;
  } else if (kind === 'SelectList') {
    const select = document.createElement('select');
    select.className = 'gui-widget gui-select';
    select.addEventListener('change', () =>
      emit(state, entry, { event: 'change', selectedIndex: Number(select.value) }),
    );
    entry.root = select;
    entry.control = select;
    entry.optionsKey = null;
  } else if (kind === 'ImageView') {
    const wrap = document.createElement('div');
    wrap.className = 'gui-widget gui-image';
    const img = document.createElement('img');
    img.className = 'gui-image-img';
    img.draggable = false;
    const fallback = document.createElement('div');
    fallback.className = 'gui-image-fallback';
    fallback.hidden = true;
    img.addEventListener('error', () => {
      // 現在表示しようとしている src の読み込み失敗だけを代替表示にする
      if (entry.currentSrc && img.getAttribute('src') === entry.currentSrc) {
        entry.imageError = true;
        img.hidden = true;
        fallback.hidden = false;
      }
    });
    wrap.append(img, fallback);
    entry.root = wrap;
    entry.img = img;
    entry.fallbackEl = fallback;
    entry.currentSrc = null;
    entry.imageError = false;
  } else {
    // Label と未知の kind（テキストとして表示する）
    const div = document.createElement('div');
    div.className = kind === 'Label' ? 'gui-widget gui-label' : 'gui-widget gui-unknown';
    entry.root = div;
  }

  entry.root.dataset.widgetId = str(widget.id);
  entry.root.dataset.widgetKind = kind;
  return entry;
}

// 既存DOMのプロパティだけを snapshot に合わせて更新する
function updateWidget(state, entry, widget) {
  entry.widgetId = widget.id;
  entry.root.dataset.widgetId = str(widget.id);
  entry.root.hidden = widget.visible === false;
  const enabled = !state.disabled && widget.enabled !== false;
  entry.enabledNow = enabled;
  entry.root.classList.toggle('gui-disabled', !enabled);

  switch (entry.kind) {
    case 'Button': {
      setText(entry.control, str(widget.text));
      entry.control.disabled = !enabled;
      break;
    }
    case 'TextField': {
      const input = entry.control;
      input.placeholder = str(widget.placeholder);
      input.disabled = !enabled;
      input.setAttribute('aria-label', str(widget.placeholder) || 'テキスト入力');
      // フォーカス中の入力欄は上書きしない（入力中テキストとカーソル位置を守る）
      if (document.activeElement !== input && input.value !== str(widget.text)) {
        input.value = str(widget.text);
      }
      break;
    }
    case 'CheckBox': {
      entry.control.checked = Boolean(widget.checked);
      entry.control.disabled = !enabled;
      setText(entry.textEl, str(widget.text));
      break;
    }
    case 'SelectList': {
      const select = entry.control;
      const texts = (Array.isArray(widget.options) ? widget.options : []).map(optionText);
      const optionsKey = JSON.stringify(texts);
      if (entry.optionsKey !== optionsKey) {
        entry.optionsKey = optionsKey;
        // 先頭に未選択（-1）用の空の選択肢を入れる。select 要素自体は作り直さない
        const empty = document.createElement('option');
        empty.value = '-1';
        empty.textContent = '';
        const optionEls = texts.map((text, index) => {
          const option = document.createElement('option');
          option.value = String(index);
          option.textContent = text;
          return option;
        });
        select.replaceChildren(empty, ...optionEls);
      }
      const selected = Number(widget.selectedIndex);
      const valid =
        Number.isInteger(selected) && selected >= 0 && selected < texts.length
          ? selected
          : -1;
      if (select.value !== String(valid)) select.value = String(valid);
      select.disabled = !enabled;
      select.setAttribute('aria-label', str(widget.text) || '選択リスト');
      break;
    }
    case 'ImageView': {
      const src = str(widget.src);
      const alt = str(widget.alt);
      entry.img.alt = alt;
      setText(entry.fallbackEl, alt || '画像を表示できません');
      if (entry.currentSrc !== src) {
        entry.currentSrc = src;
        entry.imageError = false;
        if (src) {
          entry.img.src = src;
          entry.img.hidden = false;
          entry.fallbackEl.hidden = true;
        } else {
          entry.img.removeAttribute('src');
          entry.img.hidden = true;
          entry.fallbackEl.hidden = false;
        }
      } else if (entry.imageError || !src) {
        entry.img.hidden = true;
        entry.fallbackEl.hidden = false;
      } else {
        entry.img.hidden = false;
        entry.fallbackEl.hidden = true;
      }
      break;
    }
    default: {
      setText(entry.root, str(widget.text));
      break;
    }
  }
}

function buildWindow(state, view) {
  const root = document.createElement('section');
  root.className = 'gui-window';

  const titlebar = document.createElement('div');
  titlebar.className = 'gui-titlebar';
  const dots = document.createElement('span');
  dots.className = 'gui-titlebar-dots';
  dots.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < 3; i += 1) {
    const dot = document.createElement('span');
    dot.className = 'gui-titlebar-dot';
    dots.appendChild(dot);
  }
  const titleEl = document.createElement('span');
  titleEl.className = 'gui-window-title';
  titlebar.append(dots, titleEl);

  const screenEl = document.createElement('div');
  screenEl.className = 'gui-screen';
  const screenTitleEl = document.createElement('div');
  screenTitleEl.className = 'gui-screen-title';
  const widgetsEl = document.createElement('div');
  widgetsEl.className = 'gui-widgets';
  const widgetEntries = view.widgets.map((widget) => buildWidget(state, widget));
  for (const entry of widgetEntries) widgetsEl.appendChild(entry.root);
  const emptyEl = document.createElement('div');
  emptyEl.className = 'gui-empty-widgets';
  screenEl.append(screenTitleEl, widgetsEl, emptyEl);

  root.append(titlebar, screenEl);
  return { root, titleEl, screenTitleEl, emptyEl, widgetEntries };
}

function updateWindow(state, entry, view) {
  entry.root.dataset.windowId = str(view.win.id);
  setText(entry.titleEl, str(view.win.title) || '無題のウィンドウ');
  const screenTitle = str(view.screen?.title);
  entry.screenTitleEl.hidden = !screenTitle;
  setText(entry.screenTitleEl, screenTitle);
  entry.emptyEl.hidden = view.widgets.length > 0;
  setText(
    entry.emptyEl,
    view.screen ? 'この画面には部品がありません' : '表示する画面がありません',
  );
  view.widgets.forEach((widget, index) =>
    updateWidget(state, entry.widgetEntries[index], widget),
  );
}

// snapshot を container に描画する。
// onEvent: ({widgetId, event, value?, checked?, selectedIndex?}) => void
// options.disabled が true のときは全操作を無効化する。
export function renderGuiSnapshot(container, snapshot, onEvent, options = {}) {
  if (!container) return;
  const views = visibleWindows(snapshot);
  const signature = signatureOf(views);
  let state = containerStates.get(container);

  if (!state || state.signature !== signature || state.root?.parentNode !== container) {
    // 構造が変わった場合のみ再構築する
    state = {
      signature,
      root: null,
      windowEntries: [],
      onEvent,
      disabled: Boolean(options?.disabled),
    };
    const root = document.createElement('div');
    root.className = 'gui-preview';
    if (views.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'gui-empty';
      const head = document.createElement('p');
      head.className = 'gui-empty-title';
      head.textContent = '表示中のウィンドウがありません';
      const body = document.createElement('p');
      body.className = 'gui-empty-body';
      body.textContent = 'プログラムを実行してウィンドウを表示してください。';
      empty.append(head, body);
      root.appendChild(empty);
    } else {
      state.windowEntries = views.map((view) => buildWindow(state, view));
      for (const entry of state.windowEntries) root.appendChild(entry.root);
    }
    state.root = root;
    container.replaceChildren(root);
    containerStates.set(container, state);
  } else {
    state.onEvent = onEvent;
    state.disabled = Boolean(options?.disabled);
  }

  views.forEach((view, index) => updateWindow(state, state.windowEntries[index], view));
}

// ---- APIヘルプ ----

function textWithBreaks(value) {
  return esc(value).replaceAll('\n', '<br>');
}

function metaText(value) {
  if (Array.isArray(value)) return value.map((v) => str(v)).join(' / ');
  return str(value);
}

// GUI_API_DOCS の1項目（文字列 / オブジェクト）をHTMLにする
function apiItemHtml(item) {
  if (typeof item === 'string') {
    return `<li class="gui-api-item">${textWithBreaks(item)}</li>`;
  }
  if (!item || typeof item !== 'object') {
    return `<li class="gui-api-item">${esc(str(item))}</li>`;
  }

  const title = str(
    item.type ?? item.signature ?? item.name ?? item.title ?? item.api ?? item.method ?? '',
  );
  const description = str(
    item.summary ?? item.description ?? item.desc ?? item.detail ?? item.body ?? item.text ?? '',
  );
  const category = str(item.category ?? item.group ?? '');
  const example = str(item.example ?? item.code ?? item.sample ?? '');
  const params = metaText(item.params ?? item.parameters ?? item.args ?? '');
  const returns = metaText(item.returns ?? item.return ?? '');
  const constructors = Array.isArray(item.constructors) ? item.constructors : [];
  const methods = Array.isArray(item.methods) ? item.methods : [];
  const children = item.items ?? item.entries;

  let html = '<li class="gui-api-item">';
  if (category) html += `<span class="gui-api-category">${esc(category)}</span>`;
  if (title) html += `<code class="gui-api-signature">${esc(title)}</code>`;
  if (description) html += `<p class="gui-api-desc">${textWithBreaks(description)}</p>`;
  if (params) html += `<p class="gui-api-meta">引数: ${esc(params)}</p>`;
  if (returns) html += `<p class="gui-api-meta">戻り値: ${esc(returns)}</p>`;
  if (constructors.length > 0) {
    html += `<div class="gui-api-sub"><span class="gui-api-sub-title">コンストラクタ</span><ul class="gui-api-list">${constructors
      .map((c) => `<li class="gui-api-item"><code>${esc(str(c))}</code></li>`)
      .join('')}</ul></div>`;
  }
  if (methods.length > 0) {
    html += `<div class="gui-api-sub"><span class="gui-api-sub-title">メソッド</span><ul class="gui-api-list">${methods
      .map((m) =>
        typeof m === 'string'
          ? `<li class="gui-api-item"><code>${esc(m)}</code></li>`
          : apiItemHtml(m),
      )
      .join('')}</ul></div>`;
  }
  if (example) {
    html += `<pre class="gui-help-code"><code>${esc(example)}</code></pre>`;
  }
  if (Array.isArray(children) && children.length > 0) {
    html += `<ul class="gui-api-list">${children.map(apiItemHtml).join('')}</ul>`;
  }
  if (
    !title && !description && !example &&
    constructors.length === 0 && methods.length === 0 && !Array.isArray(children)
  ) {
    // 想定外の形でも内容を落とさないよう、残りの項目をそのまま出す
    const rest = Object.entries(item)
      .filter(([, v]) => v == null || typeof v !== 'object')
      .map(([k, v]) => `${k}: ${str(v)}`)
      .join(' / ');
    if (rest) html += `<p class="gui-api-desc">${esc(rest)}</p>`;
  }
  html += '</li>';
  return html;
}

// GUI_API_DOCS 全体（配列 / 文字列 / カテゴリ別のオブジェクト）をHTMLにする
function apiDocsHtml(docs) {
  if (docs == null || docs === '') return '';
  if (typeof docs === 'string') {
    return `<pre class="gui-help-code"><code>${esc(docs)}</code></pre>`;
  }
  if (Array.isArray(docs)) {
    if (docs.length === 0) return '';
    return `<ul class="gui-api-list">${docs.map(apiItemHtml).join('')}</ul>`;
  }
  if (typeof docs === 'object') {
    const sections = Object.entries(docs)
      .map(
        ([key, value]) =>
          `<div class="gui-api-group"><h5 class="gui-api-group-title">${esc(key)}</h5>${apiDocsHtml(value)}</div>`,
      )
      .join('');
    return sections;
  }
  return `<p class="gui-api-desc">${esc(str(docs))}</p>`;
}

// GUI API のヘルプHTML文字列を返す
export function guiApiHelpHtml() {
  const docsHtml = apiDocsHtml(GUI_API_DOCS);
  const exampleCode = str(GUI_EXAMPLE_CODE);
  return `
<div class="gui-help">
  <h3 class="gui-help-title">GUIシミュレーターの使い方</h3>
  <div class="gui-help-note">
    <ul class="gui-help-points">
      <li>これはアプリ独自のGUI APIであり、実際のJava標準API（Swing/JavaFX等）とは別仕様です。ここで覚えた書き方がそのまま実際のJavaで使えるわけではありません。</li>
      <li>画面はドラッグ&amp;ドロップ式ではなくJavaコードで作成します。Windowや部品をコードで作り、画面に追加していく形です。</li>
      <li>イベントはラムダ未対応のためメソッド名の文字列で登録します（<code>onClick("メソッド名")</code> は同じクラスのstaticメソッド、<code>onClick(this, "メソッド名")</code> はインスタンスメソッドを呼び出します）。</li>
    </ul>
  </div>
  <h4 class="gui-help-heading">API一覧</h4>
  ${docsHtml || '<p class="gui-api-desc">API一覧は準備中です。</p>'}
  ${
    exampleCode
      ? `<h4 class="gui-help-heading">コード例</h4>
  <pre class="gui-help-code"><code>${esc(exampleCode)}</code></pre>`
      : ''
  }
</div>`;
}
