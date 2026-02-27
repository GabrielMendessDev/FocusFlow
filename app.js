// ─── QUOTES ────────────────────────────────────────
const COMPLETION_QUOTES = [
    { text: "A jornada de mil milhas começa com um único passo.", author: "Lao Tzu" },
    { text: "Disciplina é a ponte entre metas e conquistas.", author: "Jim Rohn" },
    { text: "Feito é melhor que perfeito.", author: "Mark Zuckerberg" },
    { text: "O sucesso é a soma de pequenos esforços repetidos dia após dia.", author: "Robert Collier" },
    { text: "Não conte os dias — faça os dias contarem.", author: "Muhammad Ali" },
    { text: "A única forma de fazer um ótimo trabalho é amar o que você faz.", author: "Steve Jobs" },
    { text: "Primeiro resolva o problema. Depois escreva o código.", author: "John Johnson" },
    { text: "Cada tarefa que você conclui é uma prova do seu compromisso consigo mesmo.", author: "" },
    { text: "Progresso, não perfeição. Continue.", author: "" },
    { text: "A dificuldade mostra quem você é. Em cada crise, lembre-se disso.", author: "Epicteto" },
];

const STOIC_QUOTES = [
    { text: "Você tem poder sobre sua mente, não sobre eventos externos. Perceba isso e encontrará força.", author: "Marco Aurélio" },
    { text: "Não desperdice o que é mortal em pensamentos mortais.", author: "Marco Aurélio" },
    { text: "Enquanto estivermos adiando, a vida passa.", author: "Sêneca" },
    { text: "A verdadeira felicidade é desfrutar do presente sem ansiedade sobre o futuro.", author: "Sêneca" },
    { text: "Primeiro diga a si mesmo o que você seria; e então faça o que tem que fazer.", author: "Epicteto" },
    { text: "Não é o que acontece com você, mas como você reage que importa.", author: "Epicteto" },
    { text: "Trate cada momento como um presente. O passado já foi, o futuro ainda não chegou.", author: "Marco Aurélio" },
    { text: "Nenhum vento é favorável para quem não sabe para onde ir.", author: "Sêneca" },
];

const TECH_QUOTES = [
    { text: "Inovação é o que distingue um líder de um seguidor.", author: "Steve Jobs" },
    { text: "Mantenha-se faminto. Mantenha-se tolo.", author: "Steve Jobs" },
    { text: "A melhor forma de prever o futuro é inventá-lo.", author: "Alan Kay" },
    { text: "Os que são loucos o suficiente para pensar que podem mudar o mundo são os que o mudam.", author: "Steve Jobs" },
    { text: "Qualquer pessoa motivada pode aprender a programar. É uma das habilidades mais libertadoras.", author: "Mitch Kapor" },
    { text: "Simplicidade é a sofisticação máxima.", author: "Leonardo da Vinci" },
    { text: "Mova-se rápido e construa coisas que importam.", author: "" },
    { text: "O código é poesia escrita para máquinas, mas lida por humanos.", author: "" },
];

// Pre-merged — avoids spreading arrays on every renderInspire call
const ALL_INSPIRE_QUOTES = [...STOIC_QUOTES, ...TECH_QUOTES];

// ─── CONSTANTS ─────────────────────────────────────
const CIRCUMFERENCE = 2 * Math.PI * 35;

const DAYS_PT     = ['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'];
const MONTHS_PT   = ['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];
const WEEKDAYS_PT = ['Domingo','Segunda-feira','Terça-feira','Quarta-feira','Quinta-feira','Sexta-feira','Sábado'];

// ─── STATE ─────────────────────────────────────────
let tasks         = [];
let userName      = '';
let userPurpose   = '';
let currentTab    = 'home';
let activeFilter  = 'all';
let editingId     = null;
let deletingId    = null;
let selectedCat   = null;
let selectedPri   = null;
let toastTimer    = null;
let quoteTimer    = null;
let snapshotTimer = null;

// ─── DOM CACHE ─────────────────────────────────────
// Shorthand used only inside cacheDOM to keep it readable
const $ = id => document.getElementById(id);
const DOM = {};

function cacheDOM() {
    // Header / home
    DOM.greetingText  = $('greetingText');
    DOM.headerName    = $('headerName');
    DOM.headerDate    = $('headerDate');

    // Progress ring
    DOM.progressCircle  = $('progressCircle');
    DOM.progressPercent = $('progressPercent');
    DOM.progressCount   = $('progressCount');

    // Purpose
    DOM.purposeText         = $('purposeText');
    DOM.purposeInput        = $('purposeInput');
    DOM.purposeModalOverlay = $('purposeModalOverlay');

    // Task lists
    DOM.homeTaskList  = $('homeTaskList');
    DOM.tasksTaskList = $('tasksTaskList');
    DOM.tasksCount    = $('tasksCount');

    // Task modal
    DOM.modalOverlay   = $('modalOverlay');
    DOM.modalTitle     = $('modalTitle');
    DOM.taskTitleInput = $('taskTitleInput');
    DOM.taskDescInput  = $('taskDescInput');
    DOM.taskTimeInput  = $('taskTimeInput');

    // Summary
    DOM.summaryDate = $('summaryDate');
    DOM.statGrid    = $('statGrid');
    DOM.motivCard   = $('motivCard');
    DOM.catBarList  = $('catBarList');
    DOM.chartBars   = $('chartBars');

    // Inspire
    DOM.dailyQuoteText   = $('dailyQuoteText');
    DOM.dailyQuoteAuthor = $('dailyQuoteAuthor');
    DOM.stoicCards       = $('stoicCards');
    DOM.techCards        = $('techCards');

    // Toasts
    DOM.toast            = $('toast');
    DOM.quoteToast       = $('quoteToast');
    DOM.quoteToastText   = $('quoteToastText');
    DOM.quoteToastAuthor = $('quoteToastAuthor');

    // Setup
    DOM.setupOverlay = $('setupOverlay');
    DOM.setupInput   = $('setupInput');

    // Navigation (keyed maps — eliminates dynamic getElementById in switchTab)
    DOM.screen = $('screen');
    DOM.tabs   = { home: $('tab-home'), tasks: $('tab-tasks'), summary: $('tab-summary'), inspire: $('tab-inspire') };
    DOM.navs   = { home: $('nav-home'), tasks: $('nav-tasks'), summary: $('nav-summary'), inspire: $('nav-inspire') };

    // Confirm overlay
    DOM.confirmOverlay = $('confirmOverlay');
}

// ─── STORAGE ───────────────────────────────────────
function load() {
    tasks       = JSON.parse(localStorage.getItem('fp_tasks')   || '[]');
    userName    = localStorage.getItem('fp_name')               || '';
    userPurpose = localStorage.getItem('fp_purpose')            || '';
}

function save() {
    localStorage.setItem('fp_tasks', JSON.stringify(tasks));
    // Debounce: coalesce rapid toggles into a single weekly snapshot write
    clearTimeout(snapshotTimer);
    snapshotTimer = setTimeout(snapshotToday, 600);
}

function snapshotToday() {
    const key   = todayKey();
    const stats = JSON.parse(localStorage.getItem('fp_weekly') || '{}');
    stats[key]  = {
        created:   tasks.length,
        completed: tasks.filter(t => t.completed).length
    };
    localStorage.setItem('fp_weekly', JSON.stringify(stats));
}

function todayKey() {
    return new Date().toISOString().slice(0, 10);
}

// ─── INIT ──────────────────────────────────────────
function init() {
    load();
    cacheDOM();
    bindEvents();

    if (!userName) {
        DOM.setupOverlay.style.display = 'flex';
        DOM.setupInput.focus();
    } else {
        DOM.setupOverlay.style.display = 'none';
        renderAll();
    }
}

function bindEvents() {
    // Setup
    $('setupBtn').addEventListener('click', onSetupDone);
    DOM.setupInput.addEventListener('keypress', e => {
        if (e.key === 'Enter') onSetupDone();
    });

    // Nav tabs
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.addEventListener('click', () => switchTab(btn.dataset.tab));
    });

    // See all
    $('seeAllBtn').addEventListener('click', () => switchTab('tasks'));

    // FAB
    $('fabBtn').addEventListener('click', () => openModal());

    // Filter chips
    document.querySelectorAll('.chip').forEach(chip => {
        chip.addEventListener('click', () => {
            document.querySelectorAll('.chip').forEach(c => c.classList.remove('active'));
            chip.classList.add('active');
            activeFilter = chip.dataset.filter;
            renderTasks();
        });
    });

    // Modal option buttons
    document.querySelectorAll('.option-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const type = btn.dataset.type;
            document.querySelectorAll(`.option-btn[data-type="${type}"]`).forEach(b => b.classList.remove('sel'));
            btn.classList.add('sel');
            if (type === 'cat') selectedCat = btn.dataset.v;
            else                selectedPri = btn.dataset.v;
        });
    });

    // Task modal
    DOM.modalOverlay.addEventListener('click', e => {
        if (e.target === DOM.modalOverlay) closeModal();
    });
    $('submitBtn').addEventListener('click', submitTask);
    DOM.taskTitleInput.addEventListener('keypress', e => {
        if (e.key === 'Enter') submitTask();
    });

    // Purpose
    $('purposeEditBtn').addEventListener('click', openPurposeModal);
    DOM.purposeModalOverlay.addEventListener('click', e => {
        if (e.target === DOM.purposeModalOverlay) closePurposeModal();
    });
    $('purposeSubmitBtn').addEventListener('click', savePurpose);
    DOM.purposeInput.addEventListener('keypress', e => {
        if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); savePurpose(); }
    });

    // Confirm delete
    $('cancelDelBtn').addEventListener('click', closeConfirm);
    $('confirmDelBtn').addEventListener('click', doDelete);
}

// ─── SETUP ─────────────────────────────────────────
function onSetupDone() {
    const val = DOM.setupInput.value.trim();
    if (!val) return;
    userName = val;
    localStorage.setItem('fp_name', userName);
    DOM.setupOverlay.style.display = 'none';
    renderAll();
}

// ─── NAVIGATION ────────────────────────────────────
function switchTab(tab) {
    DOM.tabs[currentTab].classList.remove('active');
    DOM.navs[currentTab].classList.remove('active');
    DOM.tabs[tab].classList.add('active');
    DOM.navs[tab].classList.add('active');
    currentTab = tab;
    DOM.screen.scrollTop = 0;
    if (tab === 'home')    renderHome();
    if (tab === 'tasks')   renderTasks();
    if (tab === 'summary') renderSummary();
    if (tab === 'inspire') renderInspire();
}

// ─── RENDER ALL ────────────────────────────────────
function renderAll() {
    renderHome();
    renderTasksCount();
}

// ─── HOME ──────────────────────────────────────────
function renderHome() {
    const h = new Date().getHours();
    DOM.greetingText.textContent =
        h < 12 ? 'BOM DIA ☀️' : h < 18 ? 'BOA TARDE 🌤️' : 'BOA NOITE 🌙';
    DOM.headerName.textContent = userName || 'Usuário';
    DOM.headerDate.textContent = formatFullDate();

    const total     = tasks.length;
    const completed = tasks.filter(t => t.completed).length;
    updateProgress(completed, total);

    renderPurpose();
    renderList(DOM.homeTaskList, sortTasks(tasks).slice(0, 5));
}

// ─── PURPOSE ───────────────────────────────────────
function renderPurpose() {
    if (userPurpose) {
        DOM.purposeText.textContent = `"${userPurpose}"`;
        DOM.purposeText.classList.remove('placeholder');
    } else {
        DOM.purposeText.textContent = 'Toque em "Editar" para definir o que te move hoje...';
        DOM.purposeText.classList.add('placeholder');
    }
}

function openPurposeModal() {
    DOM.purposeInput.value = userPurpose;
    DOM.purposeModalOverlay.classList.add('open');
    setTimeout(() => DOM.purposeInput.focus(), 380);
}

function closePurposeModal() {
    DOM.purposeModalOverlay.classList.remove('open');
}

function savePurpose() {
    const val = DOM.purposeInput.value.trim();
    userPurpose = val;
    localStorage.setItem('fp_purpose', userPurpose);
    closePurposeModal();
    renderPurpose();
    toast('✦ Propósito salvo');
}

// ─── PROGRESS ──────────────────────────────────────
function updateProgress(done, total) {
    const pct    = total > 0 ? Math.round((done / total) * 100) : 0;
    const offset = CIRCUMFERENCE - (pct / 100) * CIRCUMFERENCE;
    DOM.progressCircle.style.strokeDashoffset = offset;
    DOM.progressPercent.textContent = pct + '%';
    DOM.progressCount.textContent   = `${done} / ${total}`;
}

// ─── TASKS ─────────────────────────────────────────
function renderTasks() {
    renderTasksCount();
    const filtered = activeFilter === 'all'
        ? tasks
        : tasks.filter(t => t.category === activeFilter);
    renderList(DOM.tasksTaskList, sortTasks(filtered));
}

function renderTasksCount() {
    const filtered  = activeFilter === 'all' ? tasks : tasks.filter(t => t.category === activeFilter);
    const completed = filtered.filter(t => t.completed).length;
    DOM.tasksCount.textContent =
        `${filtered.length} tarefa${filtered.length !== 1 ? 's' : ''} · ${completed} concluída${completed !== 1 ? 's' : ''}`;
}

// Accepts a DOM element directly — no getElementById on every render
function renderList(el, list) {
    if (!list.length) {
        el.innerHTML = `
            <div class="empty-state">
                <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"/>
                </svg>
                <p>Nenhuma tarefa aqui.<br>Toque no <span style="color:var(--accent)">+</span> para adicionar.</p>
            </div>`;
        return;
    }
    el.innerHTML = list.map(taskHTML).join('');
}

function taskHTML(t) {
    const catClass  = { Trabalho:'badge-work', Faculdade:'badge-study', Dia:'badge-day' }[t.category] || '';
    const priClass  = { Alta:'badge-high', Média:'badge-medium', Baixa:'badge-low' }[t.priority] || '';
    const timeBadge = t.estimatedTime ? `<span class="badge badge-time">⏱ ${t.estimatedTime}min</span>` : '';
    const priBadge  = t.priority      ? `<span class="badge ${priClass}">${t.priority}</span>` : '';

    return `
        <div class="task-card ${t.completed ? 'completed' : ''}" id="tc-${t.id}" data-cat="${esc(t.category)}">
            <button class="task-check-btn" data-action="toggle" data-id="${t.id}" aria-label="Concluir">
                <svg class="task-check-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7"/>
                </svg>
            </button>
            <div class="task-body">
                <div class="task-title">${esc(t.title)}</div>
                ${t.description ? `<div class="task-desc">${esc(t.description)}</div>` : ''}
                <div class="task-meta">
                    <span class="badge ${catClass}">${esc(t.category)}</span>
                    ${priBadge}${timeBadge}
                </div>
            </div>
            <div class="task-actions">
                <button class="task-action-btn" data-action="edit" data-id="${t.id}" aria-label="Editar">
                    <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/>
                    </svg>
                </button>
                <button class="task-action-btn del" data-action="delete" data-id="${t.id}" aria-label="Excluir">
                    <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
                    </svg>
                </button>
            </div>
        </div>`;
}

// Event delegation para ações das tarefas
document.addEventListener('click', e => {
    const btn = e.target.closest('[data-action]');
    if (!btn) return;
    const { action, id } = btn.dataset;
    if (action === 'toggle') toggleTask(id);
    if (action === 'edit')   openModal(tasks.find(t => t.id === id));
    if (action === 'delete') askDelete(id);
});

function sortTasks(list) {
    const o = { Alta: 0, Média: 1, Baixa: 2 };
    return [...list].sort((a, b) => {
        if (a.completed !== b.completed) return a.completed ? 1 : -1;
        return (o[a.priority] ?? 3) - (o[b.priority] ?? 3);
    });
}

// ─── TOGGLE TASK ───────────────────────────────────
function toggleTask(id) {
    const t = tasks.find(t => t.id === id);
    if (!t) return;
    t.completed   = !t.completed;
    t.completedAt = t.completed ? new Date().toISOString() : null;
    save();

    const card = document.getElementById(`tc-${id}`);
    if (card) {
        card.classList.toggle('completed', t.completed);

        if (t.completed) {
            card.classList.add('flash');
            card.addEventListener('animationend', () => card.classList.remove('flash'), { once: true });

            if (navigator.vibrate) navigator.vibrate([30, 10, 20]);

            const quote = COMPLETION_QUOTES[Math.floor(Math.random() * COMPLETION_QUOTES.length)];
            setTimeout(() => showQuoteToast(quote), 300);
        } else {
            toast('↩️ Marcada como pendente');
        }

        setTimeout(() => {
            if (currentTab === 'home')  renderHome();
            if (currentTab === 'tasks') renderTasks();
        }, 400);
    }

    updateProgress(tasks.filter(t2 => t2.completed).length, tasks.length);
}

// ─── TASK MODAL ────────────────────────────────────
function openModal(task = null) {
    editingId   = task ? task.id : null;
    selectedCat = task ? task.category : null;
    selectedPri = task ? task.priority : null;

    DOM.modalTitle.textContent     = task ? 'Editar Tarefa' : 'Nova Tarefa';
    DOM.taskTitleInput.value       = task ? task.title : '';
    DOM.taskDescInput.value        = task?.description || '';
    DOM.taskTimeInput.value        = task?.estimatedTime || '';
    DOM.taskTitleInput.classList.remove('error');

    document.querySelectorAll('.option-btn[data-type="cat"]').forEach(b =>
        b.classList.toggle('sel', b.dataset.v === selectedCat));
    document.querySelectorAll('.option-btn[data-type="pri"]').forEach(b =>
        b.classList.toggle('sel', b.dataset.v === selectedPri));

    DOM.modalOverlay.classList.add('open');
    setTimeout(() => DOM.taskTitleInput.focus(), 380);
}

function closeModal() {
    DOM.modalOverlay.classList.remove('open');
    editingId = selectedCat = selectedPri = null;
}

function submitTask() {
    const title = DOM.taskTitleInput.value.trim();
    if (!title) {
        DOM.taskTitleInput.classList.add('error');
        DOM.taskTitleInput.focus();
        setTimeout(() => DOM.taskTitleInput.classList.remove('error'), 1600);
        return;
    }
    if (!selectedCat) { toast('⚠️ Selecione uma categoria'); return; }

    const description = DOM.taskDescInput.value.trim() || null;

    if (editingId) {
        const t = tasks.find(t => t.id === editingId);
        if (t) {
            t.title         = title;
            t.description   = description;
            t.category      = selectedCat;
            t.priority      = selectedPri;
            t.estimatedTime = DOM.taskTimeInput.value || null;
        }
        toast('✏️ Tarefa atualizada');
    } else {
        tasks.push({
            id:            uid(),
            title,
            description,
            category:      selectedCat,
            priority:      selectedPri,
            estimatedTime: DOM.taskTimeInput.value || null,
            completed:     false,
            createdAt:     new Date().toISOString(),
            completedAt:   null,
        });
        toast('🎯 Tarefa adicionada!');
    }

    save();
    closeModal();
    updateProgress(tasks.filter(t => t.completed).length, tasks.length);
    if (currentTab === 'home')    renderHome();
    if (currentTab === 'tasks')   renderTasks();
    if (currentTab === 'summary') renderSummary();
}

// ─── DELETE ────────────────────────────────────────
function askDelete(id) {
    deletingId = id;
    DOM.confirmOverlay.classList.add('open');
}

function closeConfirm() {
    deletingId = null;
    DOM.confirmOverlay.classList.remove('open');
}

function doDelete() {
    if (!deletingId) return;
    tasks = tasks.filter(t => t.id !== deletingId);
    save();
    closeConfirm();
    toast('🗑️ Tarefa excluída');
    updateProgress(tasks.filter(t => t.completed).length, tasks.length);
    if (currentTab === 'home')    renderHome();
    if (currentTab === 'tasks')   renderTasks();
    if (currentTab === 'summary') renderSummary();
}

// ─── SUMMARY ───────────────────────────────────────
function renderSummary() {
    DOM.summaryDate.textContent = formatFullDate();

    const total     = tasks.length;
    const completed = tasks.filter(t => t.completed).length;
    const pct       = total > 0 ? Math.round((completed / total) * 100) : 0;
    const totalTime = tasks
        .filter(t => t.completed && t.estimatedTime)
        .reduce((s, t) => s + parseInt(t.estimatedTime), 0);

    DOM.statGrid.innerHTML = `
        <div class="stat-card">
            <div class="stat-value">${completed}</div>
            <div class="stat-label">Concluídas</div>
        </div>
        <div class="stat-card">
            <div class="stat-value">${pct}%</div>
            <div class="stat-label">Produtividade</div>
        </div>
        <div class="stat-card">
            <div class="stat-value">${total}</div>
            <div class="stat-label">Criadas</div>
        </div>
        <div class="stat-card">
            <div class="stat-value">${totalTime > 0 ? totalTime + '<span style="font-size:16px">min</span>' : '—'}</div>
            <div class="stat-label">Tempo Estimado</div>
        </div>`;

    // Mensagem motivacional
    let emoji, msg, sub;
    if (completed === 0 && total === 0) {
        emoji = '📋'; msg = 'Nenhuma tarefa ainda.'; sub = 'Adicione suas tarefas e comece!';
    } else if (pct === 0) {
        emoji = '🌅'; msg = 'O dia ainda está começando!'; sub = 'Cada passo conta — vamos lá!';
    } else if (pct < 30) {
        emoji = '💪'; msg = 'Você está no início.'; sub = 'Continue! Cada tarefa é uma vitória.';
    } else if (pct < 60) {
        emoji = '🔥'; msg = 'Bom ritmo! No caminho certo.'; sub = 'Foco total — você está indo bem!';
    } else if (pct < 100) {
        emoji = '⚡'; msg = 'Incrível! Quase lá.'; sub = 'Mais um esforço para fechar o dia!';
    } else {
        emoji = '🏆'; msg = 'Missão cumprida! Dia perfeito.'; sub = 'Você deu o seu melhor. Orgulho total!';
    }
    DOM.motivCard.innerHTML = `
        <div class="motivational-emoji">${emoji}</div>
        <p class="motivational-msg">${msg}</p>
        <p class="motivational-sub">${sub}</p>`;

    // Barras por categoria
    const cats = [
        { key: 'Trabalho', color: '#60A5FA', fill: '#3B82F6' },
        { key: 'Faculdade', color: '#C084FC', fill: '#A855F7' },
        { key: 'Dia',       color: '#67E8F9', fill: '#22D3EE' },
    ];
    DOM.catBarList.innerHTML = cats.map(c => {
        const ct   = tasks.filter(t => t.category === c.key);
        const done = ct.filter(t => t.completed).length;
        const pct2 = ct.length > 0 ? Math.round((done / ct.length) * 100) : 0;
        return `
            <div class="cat-bar">
                <div class="cat-bar-top">
                    <span class="cat-bar-name" style="color:${c.color}">${c.key}</span>
                    <span class="cat-bar-count">${done}/${ct.length} tarefa${ct.length !== 1 ? 's' : ''}</span>
                </div>
                <div class="cat-bar-track">
                    <div class="cat-bar-fill" style="width:${pct2}%;background:${c.fill}"></div>
                </div>
            </div>`;
    }).join('');

    // Gráfico semanal
    const weekly = JSON.parse(localStorage.getItem('fp_weekly') || '{}');
    const today  = todayKey();
    const cols   = [];
    for (let i = 6; i >= 0; i--) {
        const d   = new Date();
        d.setDate(d.getDate() - i);
        const k   = d.toISOString().slice(0, 10);
        const day = weekly[k] || { created: 0, completed: 0 };
        const p   = day.created > 0 ? Math.round((day.completed / day.created) * 100) : 0;
        cols.push({ label: DAYS_PT[d.getDay()], pct: p, isToday: k === today, hasData: day.created > 0 });
    }
    DOM.chartBars.innerHTML = cols.map(c => `
        <div class="chart-col">
            <div class="chart-bar-bg">
                <div class="chart-bar-fill ${c.isToday ? 'today' : ''} ${!c.hasData ? 'empty' : ''}"
                     style="height:${c.pct}%"></div>
            </div>
            <div class="chart-day ${c.isToday ? 'today' : ''}">${c.label}</div>
        </div>`).join('');
}

// ─── INSPIRE TAB ───────────────────────────────────
function renderInspire() {
    // Quote do dia (baseado no dia do ano para ser consistente)
    const start     = new Date(new Date().getFullYear(), 0, 0);
    const dayOfYear = Math.floor((new Date() - start) / (1000 * 60 * 60 * 24));
    const daily     = ALL_INSPIRE_QUOTES[dayOfYear % ALL_INSPIRE_QUOTES.length];

    DOM.dailyQuoteText.textContent   = `"${daily.text}"`;
    DOM.dailyQuoteAuthor.textContent = daily.author ? `— ${daily.author}` : '';

    DOM.stoicCards.innerHTML = STOIC_QUOTES.map(q => inspireCardHTML(q, '🏛️')).join('');
    DOM.techCards.innerHTML  = TECH_QUOTES.map(q => inspireCardHTML(q, '💡')).join('');
}

function inspireCardHTML(q, emoji) {
    return `
        <div class="inspire-card">
            <div class="inspire-card-icon">${emoji}</div>
            <p class="inspire-card-text">"${esc(q.text)}"</p>
            <p class="inspire-card-author">${q.author ? '— ' + esc(q.author) : ''}</p>
        </div>`;
}

// ─── TOASTS ────────────────────────────────────────
function toast(msg) {
    DOM.toast.textContent = msg;
    DOM.toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => DOM.toast.classList.remove('show'), 2600);
}

function showQuoteToast(quote) {
    DOM.quoteToastText.textContent   = `"${quote.text}"`;
    DOM.quoteToastAuthor.textContent = quote.author ? `— ${quote.author}` : '';
    DOM.quoteToast.classList.add('show');
    clearTimeout(quoteTimer);
    quoteTimer = setTimeout(() => DOM.quoteToast.classList.remove('show'), 4800);
}

// ─── UTILS ─────────────────────────────────────────
function uid() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

function esc(str) {
    if (!str) return '';
    return str
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

function formatFullDate() {
    const d = new Date();
    return `${WEEKDAYS_PT[d.getDay()]}, ${d.getDate()} de ${MONTHS_PT[d.getMonth()]}`;
}

// ─── START ─────────────────────────────────────────
init();
