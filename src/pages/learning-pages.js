// 学習系ページ: コース選択・学習内容一覧・各学習モード・模擬試験

import { COURSES, DIFFICULTIES, MODES, COMPREHENSIVE_TASKS } from '../learning/data.js';
import { FIXED_EXAMS, resolveFixedExam, gradeAnswers } from '../learning/fixed-exam.js';
import {
  lessonStatus, STATUS_LABELS, markLessonStarted, markLessonCompleted,
  recordAnswer, recordExam, addStudyTime, answerStats, courseProgressPercent,
} from '../learning/progress.js';
import { loadProgress, saveProgress, loadSettings } from '../storage/state.js';
import { esc, badge, emptyState, normalizeAnswer, uid } from '../utils/ui.js';
import { mountConsole, simulatorScopeHtml } from '../components/console-runner.js';

export function findCourse(courseId) {
  return COURSES.find((c) => c.id === courseId) || null;
}

export function findLesson(courseId, lessonId) {
  const course = findCourse(courseId);
  if (!course) return { course: null, lesson: null };
  return { course, lesson: course.lessons.find((l) => l.id === lessonId) || null };
}

export function findQuestion(questionId) {
  for (const course of COURSES) {
    for (const lesson of course.lessons) {
      const q = lesson.questions.find((x) => x.id === questionId);
      if (q) return { course, lesson, question: q };
    }
  }
  return null;
}

export function allQuestions() {
  const list = [];
  for (const course of COURSES) {
    for (const lesson of course.lessons) {
      for (const q of lesson.questions) list.push({ course, lesson, question: q });
    }
  }
  return list;
}

function statusBadge(progress, lesson) {
  if (!lesson.material && lesson.questions.length === 0) return badge('準備中', 'warn');
  const s = lessonStatus(progress, lesson.id);
  const kind = s === 'completed' ? 'ok' : s === 'in-progress' ? 'accent' : '';
  return badge(STATUS_LABELS[s], kind);
}

// ---- コース選択 ----
export function coursesPage(root) {
  const progress = loadProgress();
  root.innerHTML = `
    <h1>コース選択</h1>
    <p class="muted">学習するコースを選んでください。</p>
    <div class="card-grid">
      ${COURSES.map((course) => {
        const percent = courseProgressPercent(progress, course);
        const ready = course.lessons.filter((l) => l.material || l.questions.length).length;
        return `
        <div class="card">
          <h2 style="margin-top:0">${esc(course.title)}</h2>
          <p>${esc(course.description)}</p>
          <p class="small muted">全${course.lessons.length}項目（教材公開中 ${ready}項目 / 準備中 ${course.lessons.length - ready}項目）</p>
          <div class="progress-bar"><div style="width:${percent}%"></div></div>
          <p class="small muted">コース進捗 ${percent}%</p>
          <a class="btn primary" href="#/lessons/${course.id}">学習内容一覧へ</a>
        </div>`;
      }).join('')}
    </div>`;
}

// ---- 学習内容一覧 ----
export function lessonsPage(root, { courseId }) {
  const course = findCourse(courseId);
  if (!course) { root.innerHTML = emptyState('コースが見つかりません', 'コース選択から選び直してください。'); return; }
  const progress = loadProgress();
  root.innerHTML = `
    <p><a href="#/courses">← コース選択</a></p>
    <h1>${esc(course.title)}</h1>
    <p class="muted">${esc(course.description)}</p>
    <p class="small muted">コース進捗 ${courseProgressPercent(progress, course)}%</p>
    ${course.lessons.map((lesson, i) => `
      <a class="lesson-row" href="#/lesson/${course.id}/${lesson.id}/material">
        <span class="lesson-num">${i + 1}</span>
        <span class="lesson-title">${esc(lesson.title)}</span>
        ${statusBadge(progress, lesson)}
      </a>`).join('')}`;
}

// ---- 問題1問のUI（回答・解説・復習登録） ----
export function mountQuestion(container, { course, lesson, question }, { onAnswered } = {}) {
  let selected = null;
  let answered = false;
  const isFill = question.type === 'fill';

  container.innerHTML = `
    <div class="card">
      <p>${badge(question.difficulty, 'accent')} ${badge(MODES.find((m) => m.id === question.mode)?.label || question.mode)}</p>
      <p><strong>${esc(question.prompt)}</strong></p>
      ${question.code ? `<pre class="code-block">${esc(question.code)}</pre>` : ''}
      ${isFill
        ? `<div class="field"><label for="fill-${question.id}">答えを入力</label>
             <input type="text" id="fill-${question.id}" autocomplete="off" placeholder="ここに入力"></div>`
        : `<div class="choice-list" role="group" aria-label="選択肢">
             ${question.choices.map((c) => `<button type="button" class="choice-btn" data-choice="${esc(c)}">${esc(c)}</button>`).join('')}
           </div>`}
      <div class="btn-row">
        <button type="button" class="btn primary" data-act="answer">回答する</button>
        <button type="button" class="btn" data-act="retry" hidden>もう一度解く</button>
      </div>
      <div data-role="result"></div>
    </div>`;

  const resultEl = container.querySelector('[data-role="result"]');
  const answerBtn = container.querySelector('[data-act="answer"]');
  const retryBtn = container.querySelector('[data-act="retry"]');
  const fillInput = container.querySelector('input[type="text"]');

  container.querySelectorAll('.choice-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (answered) return;
      selected = btn.dataset.choice;
      container.querySelectorAll('.choice-btn').forEach((b) => b.classList.toggle('selected', b === btn));
    });
  });

  function checkCorrect(value) {
    if (isFill) {
      const accepted = [question.answer, ...(question.answers || [])].map(normalizeAnswer);
      return accepted.includes(normalizeAnswer(value));
    }
    return value === question.answer;
  }

  answerBtn.addEventListener('click', () => {
    const value = isFill ? fillInput.value : selected;
    if (value === null || value === undefined || String(value).trim() === '') {
      resultEl.innerHTML = `<div class="notice warn">答えを選ぶ（入力する）してから回答してください。</div>`;
      return;
    }
    answered = true;
    const correct = checkCorrect(value);
    const progress = loadProgress();
    recordAnswer(progress, {
      questionId: question.id, lessonId: lesson.id, courseId: course.id,
      mode: question.mode, difficulty: question.difficulty, correct,
    });
    saveProgress(progress);
    const inReview = Boolean(progress.review[question.id]);

    container.querySelectorAll('.choice-btn').forEach((btn) => {
      btn.disabled = true;
      if (btn.dataset.choice === question.answer) btn.classList.add('correct');
      else if (btn.dataset.choice === value) btn.classList.add('wrong');
    });
    if (fillInput) fillInput.disabled = true;
    answerBtn.hidden = true;
    retryBtn.hidden = false;

    resultEl.innerHTML = `
      <div class="result-box ${correct ? 'ok' : 'ng'}">
        <p><strong>${correct ? '正解です！' : '不正解です'}</strong></p>
        <p>正しい答え: <strong>${esc(question.answer)}</strong></p>
        <p>${esc(question.explanation)}</p>
        <p class="small">
          ${inReview
            ? (correct ? '復習リストに登録されています。正解を続けると優先度が下がります。' : '復習リストに登録しました。あとで復習しましょう。')
            : '復習リストへの登録はありません。'}
        </p>
        <p class="small"><a href="#/lesson/${course.id}/${lesson.id}/material">関連教材「${esc(lesson.title)}」を見る</a></p>
      </div>`;
    if (onAnswered) onAnswered(correct);
  });

  retryBtn.addEventListener('click', () => {
    mountQuestion(container, { course, lesson, question }, { onAnswered });
  });
}

// ---- レッスン（モード切替） ----
export function lessonPage(root, { courseId, lessonId, mode = 'material' }) {
  const { course, lesson } = findLesson(courseId, lessonId);
  if (!course || !lesson) { root.innerHTML = emptyState('学習項目が見つかりません', '学習内容一覧から選び直してください。'); return; }
  const progress = loadProgress();
  const settings = loadSettings();
  const startedAt = Date.now();
  const tabs = MODES.filter((m) => m.id !== 'comprehensive' && m.id !== 'exam');

  root.innerHTML = `
    <p><a href="#/lessons/${course.id}">← ${esc(course.title)} の一覧</a></p>
    <h1>${esc(lesson.title)}</h1>
    <p>${statusBadge(progress, lesson)} <span class="muted small">${esc(course.title)}</span></p>
    <nav class="tabs" aria-label="学習モード">
      ${tabs.map((m) => `<a class="tab ${m.id === mode ? 'active' : ''}" href="#/lesson/${course.id}/${lesson.id}/${m.id}">${esc(m.label)}</a>`).join('')}
      <a class="tab" href="#/comprehensive">総合演習</a>
      <a class="tab" href="#/exam">模擬試験</a>
    </nav>
    <div data-role="mode-body"></div>`;

  const body = root.querySelector('[data-role="mode-body"]');

  if (mode === 'material') {
    if (!lesson.material) {
      body.innerHTML = `<div class="notice warn"><strong>準備中</strong>：この項目の教材はまだ公開されていません。授業の進行に合わせて追加されます。</div>`;
      return;
    }
    const p = loadProgress();
    markLessonStarted(p, lesson.id);
    saveProgress(p);
    const m = lesson.material;
    body.innerHTML = `
      <div class="card">
        <h2 style="margin-top:0">概要</h2><p>${esc(m.overview)}</p>
        <h2>説明</h2><p>${esc(m.explanation)}</p>
        ${m.diagram ? `<h2>図解</h2><pre class="code-block">${esc(m.diagram)}</pre>` : ''}
        <h2>身近な例え</h2><p>${esc(m.analogy)}</p>
        <h2>${esc(m.codeTitle || 'Javaコード例')}</h2><pre class="code-block">${esc(m.code)}</pre>
        ${m.runnable === false
          ? `<p class="small muted">${esc(m.codeNote || '※ このコード例はこのアプリ内では実行できません（実際の開発環境で使う例です）。')}</p>`
          : `<p class="small muted">※ このコード例はサンドボックスのコンソールシミュレーターで実行できます
        （クラス生成・インスタンス・コンストラクタ・継承などに対応しています。
        対応範囲外の構文を含む場合は「未対応」と表示されます）。</p>`}
        ${m.result ? `<h2>実行結果</h2><pre class="code-block output-block">${esc(m.result)}</pre>` : ''}
        <h2>重要ポイント</h2>
        <ul>${m.points.map((pt) => `<li>${esc(pt)}</li>`).join('')}</ul>
        <div class="btn-row">
          <button type="button" class="btn primary" data-act="complete">学習完了にする</button>
          ${lesson.id === 'c1-l15'
            ? '<a class="btn" href="#/exam">模擬試験画面へ進む</a>'
            : `<a class="btn" href="#/lesson/${course.id}/${lesson.id}/knowledge">知識定着へ進む</a>`}
        </div>
        <p class="small muted" data-role="complete-msg"></p>
      </div>`;
    body.querySelector('[data-act="complete"]').addEventListener('click', () => {
      const prog = loadProgress();
      markLessonCompleted(prog, lesson.id);
      addStudyTime(prog, {
        courseId: course.id, lessonId: lesson.id,
        seconds: (Date.now() - startedAt) / 1000, kind: 'material',
      });
      saveProgress(prog);
      body.querySelector('[data-role="complete-msg"]').textContent = '完了として記録しました。お疲れさまでした！';
    });
    return;
  }

  if (mode === 'challenge') {
    mountChallenge(body, course, lesson);
    return;
  }

  // knowledge / reading / create
  const questions = lesson.questions.filter((q) => q.mode === mode);
  if (!questions.length) {
    body.innerHTML = `<div class="notice warn"><strong>準備中</strong>：このモードの問題はまだ用意されていません。</div>`;
    return;
  }
  body.innerHTML = `
    <div class="field" style="max-width:280px">
      <label for="difficulty">難易度（自分で選択）</label>
      <select id="difficulty">
        <option value="">すべての難易度</option>
        ${DIFFICULTIES.map((d) => `<option value="${d}" ${d === settings.defaultDifficulty ? 'selected' : ''}>${d}</option>`).join('')}
      </select>
    </div>
    <div data-role="questions"></div>`;
  const qWrap = body.querySelector('[data-role="questions"]');
  const select = body.querySelector('#difficulty');
  const renderQuestions = () => {
    const diff = select.value;
    const list = diff ? questions.filter((q) => q.difficulty === diff) : questions;
    if (!list.length) {
      qWrap.innerHTML = `<div class="notice info">難易度「${esc(diff)}」の問題はこの項目にはまだありません。「すべての難易度」を選ぶと他の問題を解けます。</div>`;
      return;
    }
    qWrap.innerHTML = '';
    for (const q of list) {
      const holder = document.createElement('div');
      qWrap.appendChild(holder);
      mountQuestion(holder, { course, lesson, question: q });
    }
  };
  select.addEventListener('change', renderQuestions);
  renderQuestions();
}

// ---- プログラミングチャレンジ ----
export function mountChallenge(container, course, lesson, challengeOverride = null) {
  const challenge = challengeOverride || lesson.challenge;
  if (!challenge) {
    container.innerHTML = `<div class="notice warn"><strong>準備中</strong>：この項目のチャレンジ課題はまだ用意されていません。</div>`;
    return;
  }
  const startedAt = Date.now();
  container.innerHTML = `
    <div class="card">
      <h2 style="margin-top:0">${esc(challenge.title)}</h2>
      <p>${esc(challenge.description)}</p>
      <p class="small muted">判定条件: 実行出力に ${challenge.expectedIncludes.map((s) => `「${esc(s)}」`).join(' ')} が含まれること</p>
      <div class="field">
        <label for="challenge-code">コード（編集できます）</label>
        <textarea id="challenge-code" rows="14" spellcheck="false"
          style="background:#0d1622;color:#e6edf3;font-family:ui-monospace,Menlo,Consolas,monospace">${esc(challenge.starter)}</textarea>
      </div>
      <div data-role="console"></div>
      <div data-role="judge"></div>
    </div>
    ${simulatorScopeHtml()}`;
  const codeEl = container.querySelector('#challenge-code');
  const judgeEl = container.querySelector('[data-role="judge"]');
  mountConsole(
    container.querySelector('[data-role="console"]'),
    () => [{ name: 'Main.java', content: codeEl.value }],
    ({ output, error, stopped }) => {
      if (stopped) { judgeEl.innerHTML = ''; return; }
      const progress = loadProgress();
      markLessonStarted(progress, lesson.id);
      addStudyTime(progress, {
        courseId: course.id, lessonId: lesson.id,
        seconds: (Date.now() - startedAt) / 1000, kind: 'challenge',
      });
      const passed = !error && challenge.expectedIncludes.every((s) => output.includes(s));
      saveProgress(progress);
      judgeEl.innerHTML = passed
        ? `<div class="result-box ok"><strong>合格です！</strong> 条件を満たす出力が得られました。</div>`
        : `<div class="result-box ng"><strong>まだ条件を満たしていません。</strong>
             ${error ? 'まずエラーを直してみましょう。' : '出力と課題の条件を見比べてみましょう。'}</div>`;
    },
  );
}

// ---- 総合演習 ----
export function comprehensivePage(root) {
  const items = [];
  for (const course of COURSES) {
    for (const lesson of course.lessons) {
      if (lesson.challenge) items.push({ course, lesson });
    }
  }
  const course1 = findCourse('course1');
  root.innerHTML = `
    <h1>総合演習</h1>
    <p class="muted">複数の学習内容を組み合わせた実践課題です。まずはテーマ横断の総合演習課題に挑戦し、
    その後で各テーマのチャレンジ課題にも取り組めます。</p>
    <h2>テーマ横断の総合演習課題</h2>
    <div data-role="comp-tasks"></div>
    <h2>各テーマのチャレンジ課題</h2>
    ${items.length ? items.map(({ course, lesson }) => `
      <a class="lesson-row" href="#/lesson/${course.id}/${lesson.id}/challenge">
        <span class="lesson-title">${esc(lesson.challenge.title)}</span>
        <span class="muted small">${esc(course.title)} / ${esc(lesson.title)}</span>
      </a>`).join('') : emptyState('課題は準備中です', '教材が公開されると課題が表示されます。')}`;
  const wrap = root.querySelector('[data-role="comp-tasks"]');
  for (const task of COMPREHENSIVE_TASKS) {
    const lesson = course1.lessons.find((l) => l.id === task.lessonId) || course1.lessons[0];
    const holder = document.createElement('div');
    wrap.appendChild(holder);
    mountChallenge(holder, course1, lesson, task);
  }
}

// ---- 模擬試験 ----
export function examPage(root) {
  const progress = loadProgress();
  root.innerHTML = `
    <h1>模擬試験</h1>
    <p class="muted">問題・順序・制限時間・合格基準が固定された固定形式と、
    範囲・難易度・問題数・制限時間・合格基準を設定できる自由設定形式があります。</p>
    ${FIXED_EXAMS.map((exam) => `
    <div class="card">
      <h2 style="margin-top:0">固定形式の模擬試験</h2>
      <p><strong>${esc(exam.title)}</strong></p>
      <p>${esc(exam.description)}</p>
      <p class="small muted">問題数 ${exam.questionIds.length}問（固定・順序も固定）／
      制限時間 ${exam.minutes}分／合格基準 正答率${exam.passPercent}%以上</p>
      <button type="button" class="btn primary" data-fixed-exam="${esc(exam.id)}">固定形式の模擬試験を開始する</button>
    </div>`).join('')}
    <div class="card">
      <h2 style="margin-top:0">自由設定の模擬試験</h2>
      <form data-role="exam-form">
        <div class="field"><label for="exam-course">コース範囲</label>
          <select id="exam-course">
            <option value="">すべてのコース</option>
            ${COURSES.map((c) => `<option value="${c.id}">${esc(c.title)}</option>`).join('')}
          </select></div>
        <div class="field"><label for="exam-difficulty">難易度</label>
          <select id="exam-difficulty">
            <option value="">すべての難易度</option>
            ${DIFFICULTIES.map((d) => `<option value="${d}">${d}</option>`).join('')}
          </select></div>
        <div class="field"><label for="exam-count">問題数</label>
          <input type="number" id="exam-count" min="1" max="50" value="5"></div>
        <div class="field"><label for="exam-minutes">制限時間（分）</label>
          <input type="number" id="exam-minutes" min="1" max="180" value="10"></div>
        <div class="field"><label for="exam-pass">合格基準（正答率%）</label>
          <input type="number" id="exam-pass" min="1" max="100" value="70"></div>
        <p class="small muted" data-role="pool-info"></p>
        <button type="submit" class="btn primary">試験を開始する</button>
      </form>
    </div>
    <div data-role="exam-body"></div>
    <h2>過去の模擬試験結果</h2>
    ${progress.exams.length ? `
      <div class="card"><table class="list">
        <thead><tr><th>日時</th><th>種別</th><th>問題数</th><th>正解</th><th>正答率</th><th>判定</th></tr></thead>
        <tbody>${[...progress.exams].reverse().map((e) => `
          <tr><td>${esc(String(e.at).slice(0, 16).replace('T', ' '))}</td>
          <td>${e.examType === 'fixed' ? '固定形式' : '自由設定'}</td>
          <td>${e.total}</td><td>${e.correct}</td><td>${e.scorePercent}%</td>
          <td>${e.passed ? badge('合格', 'ok') : badge('不合格', 'ng')}</td></tr>`).join('')}
        </tbody></table></div>`
      : emptyState('まだ受験記録がありません', '模擬試験を受けると結果がここに保存されます。')}`;

  const form = root.querySelector('[data-role="exam-form"]');
  const poolInfo = root.querySelector('[data-role="pool-info"]');
  const body = root.querySelector('[data-role="exam-body"]');

  root.querySelectorAll('[data-fixed-exam]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const exam = FIXED_EXAMS.find((e) => e.id === btn.dataset.fixedExam);
      if (!exam) return;
      const picked = resolveFixedExam(exam, COURSES);
      startExam(body, {
        picked,
        minutes: exam.minutes,
        passPercent: exam.passPercent,
        courseId: exam.courseId,
        difficulty: null,
        examType: 'fixed',
        examId: exam.id,
        title: exam.title,
      });
    });
  });

  function pool() {
    const courseId = root.querySelector('#exam-course').value;
    const difficulty = root.querySelector('#exam-difficulty').value;
    return allQuestions().filter(({ course, question }) => (
      (!courseId || course.id === courseId)
      && (!difficulty || question.difficulty === difficulty)
    ));
  }
  function updatePoolInfo() {
    const n = pool().length;
    poolInfo.textContent = n
      ? `現在の条件で出題できる問題は ${n} 問です。問題数がこれを超える場合は ${n} 問で実施します。`
      : '現在の条件で出題できる問題がありません。条件を変えてください（問題は教材の追加で増えます）。';
  }
  form.addEventListener('change', updatePoolInfo);
  updatePoolInfo();

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const available = pool();
    if (!available.length) {
      body.innerHTML = `<div class="notice warn">出題できる問題がありません。</div>`;
      return;
    }
    const count = Math.min(
      Math.max(1, Number(root.querySelector('#exam-count').value) || 5),
      available.length,
    );
    const minutes = Math.max(1, Number(root.querySelector('#exam-minutes').value) || 10);
    const passPercent = Math.min(100, Math.max(1, Number(root.querySelector('#exam-pass').value) || 70));
    const courseId = root.querySelector('#exam-course').value || null;
    const difficulty = root.querySelector('#exam-difficulty').value || null;
    // シャッフルして出題
    const picked = [...available].sort(() => Math.random() - 0.5).slice(0, count);
    startExam(body, { picked, minutes, passPercent, courseId, difficulty });
  });
}

function startExam(body, { picked, minutes, passPercent, courseId, difficulty, examType = 'free', examId = null, title = null }) {
  const startedAt = Date.now();
  const answers = new Map(); // questionId -> value
  let timer = null;
  let finished = false;

  body.innerHTML = `
    <div class="card">
      <p><strong>${esc(title || '模擬試験')}中</strong>（${picked.length}問）　残り時間: <span data-role="timer"></span></p>
      <div data-role="exam-questions"></div>
      <div class="btn-row"><button type="button" class="btn primary" data-act="submit">採点する</button></div>
      <div data-role="exam-result"></div>
    </div>`;
  const qWrap = body.querySelector('[data-role="exam-questions"]');
  const timerEl = body.querySelector('[data-role="timer"]');
  const resultEl = body.querySelector('[data-role="exam-result"]');

  picked.forEach(({ course, lesson, question }, idx) => {
    const holder = document.createElement('div');
    holder.className = 'card';
    const isFill = question.type === 'fill';
    holder.innerHTML = `
      <p class="muted small">第${idx + 1}問 / ${esc(lesson.title)} / ${esc(question.difficulty)}</p>
      <p><strong>${esc(question.prompt)}</strong></p>
      ${question.code ? `<pre class="code-block">${esc(question.code)}</pre>` : ''}
      ${isFill
        ? `<div class="field"><input type="text" data-fill="${question.id}" autocomplete="off" placeholder="答えを入力"></div>`
        : `<div class="choice-list">${question.choices.map((c) => `
             <button type="button" class="choice-btn" data-q="${question.id}" data-choice="${esc(c)}">${esc(c)}</button>`).join('')}
           </div>`}
      <div data-role="explain-${question.id}"></div>`;
    qWrap.appendChild(holder);
  });

  qWrap.querySelectorAll('.choice-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (finished) return;
      answers.set(btn.dataset.q, btn.dataset.choice);
      qWrap.querySelectorAll(`[data-q="${btn.dataset.q}"]`).forEach((b) => {
        b.classList.toggle('selected', b === btn);
      });
    });
  });
  qWrap.querySelectorAll('[data-fill]').forEach((input) => {
    input.addEventListener('input', () => answers.set(input.dataset.fill, input.value));
  });

  function finish(timeUp) {
    if (finished) return;
    finished = true;
    if (timer) clearInterval(timer);
    const progress = loadProgress();
    const graded = gradeAnswers(picked, answers, passPercent);
    const correctById = new Map(graded.results.map((r) => [r.questionId, r.correct]));
    for (const { course, lesson, question } of picked) {
      const correct = correctById.get(question.id);
      recordAnswer(progress, {
        questionId: question.id, lessonId: lesson.id, courseId: course.id,
        mode: 'exam', difficulty: question.difficulty, correct,
      });
      const explainEl = qWrap.querySelector(`[data-role="explain-${question.id}"]`);
      explainEl.innerHTML = `
        <div class="result-box ${correct ? 'ok' : 'ng'}">
          <p><strong>${correct ? '正解' : '不正解'}</strong>　正しい答え: <strong>${esc(question.answer)}</strong></p>
          <p>${esc(question.explanation)}</p>
        </div>`;
    }
    const { correctCount, scorePercent, passed } = graded;
    recordExam(progress, {
      id: uid('exam'), courseId, difficulty, examType, examId, title,
      total: picked.length, correct: correctCount, scorePercent,
      passPercent, passed,
      durationSeconds: Math.round((Date.now() - startedAt) / 1000),
      wrongQuestionIds: graded.wrongQuestionIds,
    });
    saveProgress(progress);
    body.querySelector('[data-act="submit"]').disabled = true;
    resultEl.innerHTML = `
      <div class="result-box ${passed ? 'ok' : 'ng'}">
        <p><strong>${timeUp ? '制限時間になりました。' : ''}${passed ? '合格です！' : '不合格です'}</strong></p>
        <p>点数: ${correctCount} / ${picked.length} 問（正答率 ${scorePercent}%、合格基準 ${passPercent}%）</p>
        <p class="small">間違えた問題は復習リストに登録されました。各問題の下に解説を表示しています。</p>
      </div>`;
    resultEl.scrollIntoView?.({ behavior: "smooth" });
  }

  const deadline = startedAt + minutes * 60 * 1000;
  const tick = () => {
    // 画面を離れた／新しい試験を開始した場合は、この試験を破棄する
    // （離脱後に制限時間で勝手に採点・記録されないようにする）
    if (!qWrap.isConnected) {
      if (timer) clearInterval(timer);
      finished = true;
      return;
    }
    const left = Math.max(0, deadline - Date.now());
    const m = Math.floor(left / 60000);
    const s = Math.floor((left % 60000) / 1000);
    timerEl.textContent = `${m}:${String(s).padStart(2, '0')}`;
    if (left <= 0) finish(true);
  };
  tick();
  timer = setInterval(tick, 500);
  body.querySelector('[data-act="submit"]').addEventListener('click', () => finish(false));
  body.scrollIntoView?.({ behavior: "smooth" });
}

export { answerStats };
