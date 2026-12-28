// アプリ本体: シェル（サイドバー/ドロワー）とハッシュルーター

import {
  coursesPage, lessonsPage, lessonPage, comprehensivePage, examPage,
} from './pages/learning-pages.js';
import {
  projectsPage, projectNewPage, projectEditPage, projectSettingsPage,
  trashPage, guiPreviewPage,
} from './pages/sandbox-pages.js';
import {
  homePage, modeIndexPage, historyPage, reviewPage, settingsPage,
  backupPage, aboutPage,
} from './pages/misc-pages.js';
import { loadSettings, saveSettings } from './storage/state.js';
import { esc } from './utils/ui.js';

const NAV = [
  {
    title: '学習',
    items: [
      { route: 'home', label: 'ホーム', icon: '⌂' },
      { route: 'courses', label: 'コース選択', icon: '▦' },
      { route: 'mode/knowledge', label: '知識定着', icon: '?' },
      { route: 'mode/reading', label: 'コード読解', icon: '◎' },
      { route: 'mode/create', label: 'コード作成', icon: '✎' },
      { route: 'mode/challenge', label: 'チャレンジ', icon: '⚑' },
      { route: 'comprehensive', label: '総合演習', icon: '◆' },
      { route: 'exam', label: '模擬試験', icon: '▤' },
      { route: 'history', label: '学習履歴', icon: '◷' },
      { route: 'review', label: '苦手分野・復習', icon: '↺' },
    ],
  },
  {
    title: 'サンドボックス',
    items: [
      { route: 'projects', label: 'プロジェクト一覧', icon: '▣' },
      { route: 'project-new', label: 'プロジェクト作成', icon: '＋' },
      { route: 'gui', label: 'GUIプレビュー', icon: '▭' },
      { route: 'trash', label: 'ゴミ箱', icon: '⌫' },
    ],
  },
  {
    title: 'その他',
    items: [
      { route: 'settings', label: '設定', icon: '⚙' },
      { route: 'backup', label: 'バックアップ・復元', icon: '⇅' },
      { route: 'about', label: 'アプリ情報', icon: 'ℹ' },
    ],
  },
];

function parseRoute() {
  const hash = location.hash.replace(/^#\/?/, '');
  const parts = hash.split('/').filter(Boolean).map(decodeURIComponent);
  return parts;
}

function renderPage(root, parts) {
  const [head, a, b, c] = parts;
  switch (head) {
    case undefined:
    case 'home': return homePage(root);
    case 'courses': return coursesPage(root);
    case 'lessons': return lessonsPage(root, { courseId: a });
    case 'lesson': return lessonPage(root, { courseId: a, lessonId: b, mode: c || 'material' });
    case 'mode': return modeIndexPage(root, { mode: a });
    case 'comprehensive': return comprehensivePage(root);
    case 'exam': return examPage(root);
    case 'history': return historyPage(root);
    case 'review': return reviewPage(root);
    case 'projects': return projectsPage(root);
    case 'project-new': return projectNewPage(root);
    case 'project':
      return b === 'settings'
        ? projectSettingsPage(root, { projectId: a })
        : projectEditPage(root, { projectId: a });
    case 'gui': return guiPreviewPage(root, { projectId: a });
    case 'trash': return trashPage(root);
    case 'settings': return settingsPage(root);
    case 'backup': return backupPage(root);
    case 'about': return aboutPage(root);
    default:
      root.innerHTML = `<div class="empty-state"><h3>ページが見つかりません</h3>
        <p><a href="#/home">ホームへ戻る</a></p></div>`;
      return undefined;
  }
}

function activeRoute(parts) {
  const [head, a] = parts;
  if (!head) return 'home';
  if (head === 'lessons' || head === 'lesson') return 'courses';
  if (head === 'mode') return `mode/${a}`;
  if (head === 'project') return 'projects';
  return head;
}

export function startApp(mount) {
  const settings = loadSettings();
  document.documentElement.style.setProperty('--editor-font-size', `${settings.editorFontSize}px`);

  mount.innerHTML = `
    <div class="app-shell">
      <aside class="sidebar ${settings.sidebarCollapsed ? 'collapsed' : ''}" data-role="sidebar" aria-label="メインメニュー">
        <div class="logo"><span class="logo-text">Java Study Lab<small>Java学習環境</small></span></div>
        ${NAV.map((section) => `
          <nav class="nav-section">
            <div class="nav-section-title">${esc(section.title)}</div>
            ${section.items.map((item) => `
              <a class="nav-item" data-route="${esc(item.route)}" href="#/${esc(item.route)}">
                <span class="nav-icon" aria-hidden="true">${esc(item.icon)}</span>
                <span class="nav-label">${esc(item.label)}</span>
              </a>`).join('')}
          </nav>`).join('')}
        <button type="button" class="collapse-btn" data-act="collapse" aria-label="サイドバーを折りたたむ">⇤ 折りたたむ</button>
      </aside>
      <div class="drawer-backdrop" data-role="backdrop"></div>
      <div class="main-area">
        <header class="topbar">
          <button type="button" class="menu-btn" data-act="menu" aria-label="メニューを開く">☰</button>
          <span class="logo">Java Study Lab</span>
        </header>
        <main class="content" data-role="content"></main>
      </div>
    </div>`;

  const sidebar = mount.querySelector('[data-role="sidebar"]');
  const backdrop = mount.querySelector('[data-role="backdrop"]');
  const content = mount.querySelector('[data-role="content"]');

  const closeDrawer = () => {
    sidebar.classList.remove('open');
    backdrop.classList.remove('show');
  };
  mount.querySelector('[data-act="menu"]').addEventListener('click', () => {
    sidebar.classList.add('open');
    backdrop.classList.add('show');
  });
  backdrop.addEventListener('click', closeDrawer);
  sidebar.querySelectorAll('.nav-item').forEach((item) => {
    item.addEventListener('click', closeDrawer); // 選択後は自動で閉じる
  });
  mount.querySelector('[data-act="collapse"]').addEventListener('click', () => {
    sidebar.classList.toggle('collapsed');
    const s = loadSettings();
    s.sidebarCollapsed = sidebar.classList.contains('collapsed');
    saveSettings(s);
  });

  const route = () => {
    const parts = parseRoute();
    const active = activeRoute(parts);
    sidebar.querySelectorAll('.nav-item').forEach((item) => {
      item.classList.toggle('active', item.dataset.route === active);
    });
    closeDrawer();
    window.scrollTo(0, 0);
    try {
      renderPage(content, parts);
    } catch (e) {
      content.innerHTML = `<div class="notice ng">画面の表示中にエラーが発生しました: ${esc(e.message)}<br>
        <a href="#/home">ホームへ戻る</a></div>`;
      console.error(e);
    }
  };

  window.addEventListener('hashchange', route);
  route();
}
