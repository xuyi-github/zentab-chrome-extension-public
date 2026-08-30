/* ============================================================================
 * ZenTab script.js — 应用主逻辑(单文件,加载顺序依赖 crypto.js 先行)
 * ----------------------------------------------------------------------------
 * 区块目录:
 *   §1  配置常量与内置数据      (常量、DEFAULT_CONFIG、BUILTIN_ENGINES、BASE_POEMS)
 *   §2  全局状态                (currentConfig、activeTabIndex、historyEndTime…)
 *   §3  工具函数                (escapeHtml、debounce、throttle)
 *   §4  初始化与启动入口
 *   §5  渲染层
 *       §5.1  渲染总控 renderAll
 *       §5.2  搜索引擎(下拉 + 设置列表)
 *       §5.3  诗词 / ToDo / Notes / Tabs
 *       §5.4  快捷方式 + favicon fallback
 *       §5.5  历史记录 / 最近打开
 *       §5.6  主题色 / 背景图
 *   §6  模态框与事件
 *       §6.1  通用输入模态 openInputModal
 *       §6.2  笔记模态 openNoteModal
 *       §6.3  全局事件绑定 initEventListeners
 *   §7  持久化
 *       §7.1  saveConfigImmediate / saveConfig
 *       §7.2  loadConfig
 *   §8  小工具(密码 / UUID / 剪贴板)
 *   §9  加密密码模态框 openEncryptionPasswordModal
 *   §10 云备份
 *       §10.1 WebDAV
 *       §10.2 GitHub Gist
 *       §10.3 自动备份(读写设置 + 状态展示)
 * ============================================================================
 */

// ============================================================================
// §1 配置常量与内置数据
// ============================================================================

const MAX_TABS = 6;
const MAX_SHORTCUTS_PER_TAB = 12;
const MAX_HISTORY_ITEMS = 500;

const DEFAULT_CONFIG = {
    themeColor: '#ffffff',
    bgImage: null,
    colorScheme: 'dark', // 'auto' | 'light' | 'dark'
    searchEngine: 'google', // 当前选中的引擎 key
    // 内置引擎不需要存，只存自定义的
    customEngines: [], // 结构: { id, name, url }
    tabs: [{ name: '常用', shortcuts: [] }],
    customPoems: [],
    todos: [],
    notes: [],
    noteSort: 'updated-desc',
    translation: {
        provider: 'google',
        apiKey: '',
        region: '',
        targetLanguage: 'zh-CN'
    },
    // 备份配置
    webdavConfig: { url: '', username: '', password: '' },
    githubToken: '',
    // 自动备份配置
    autoBackup: {
        enabled: false,
        time: '03:00',
        encryptionPassword: '',
        lastBackupTime: null,
        lastBackupStatus: null,
        lastBackupError: ''
    }
};

// 内置引擎定义
const BUILTIN_ENGINES = {
    'google': { name: 'Google', url: 'https://www.google.com/search?q=' },
    'bing': { name: 'Bing', url: 'https://www.bing.com/search?q=' },
    'baidu': { name: 'Baidu', url: 'https://www.baidu.com/s?wd=' }
};

const BASE_POEMS = [
    "人生若只如初见，何事秋风悲画扇。",
    "曾经沧海难为水，除却巫山不是云。",
    "山有木兮木有枝，心悦君兮君不知。",
    "愿得一心人，白头不相离。",
    "十年生死两茫茫，不思量，自难忘。",
    "玲珑骰子安红豆，入骨相思知不知。",
    "身无彩凤双飞翼，心有灵犀一点通。",
    "众里寻他千百度，蓦然回首，那人却在，灯火阑珊处。",
    "衣带渐宽终不悔，为伊消得人憔悴。",
    "死生契阔，与子成说。执子之手，与子偕老。",
    "两情若是久长时，又岂在朝朝暮暮。",
    "相思相见知何日？此时此夜难为情。",
    "有美人兮，见之不忘，一日不见兮，思之如狂。",
    "还君明珠双泪垂，恨不相逢未嫁时。",
    "入我相思门，知我相思苦。",
    "天长地久有时尽，此恨绵绵无绝期。",
    "在天愿作比翼鸟，在地愿为连理枝。",
    "兽炉沈水烟，翠沼残花片，一行行写入相思传。",
    "平生不会相思，才会相思，便害相思。",
    "一寸相思千万绪，人间没个安排处。",
    "天涯何处无芳草。",
    "但愿人长久，千里共婵娟。",
    "关关雎鸠，在河之洲。窈窕淑女，君子好逑。",
    "蒹葭苍苍，白露为霜。所谓伊人，在水一方。",
    "桃之夭夭，灼灼其华。",
    "一日不见，如三秋兮。",
    "青青子衿，悠悠我心。",
    "今夕何夕，见此良人。",
    "知我者，谓我心忧；不知我者，谓我何求。",
    "人言落日是天涯，望极天涯不见家。",
    "谁言寸草心，报得三春晖。",
    "独在异乡为异客，每逢佳节倍思亲。",
    "今夜月明人尽望，不知秋思落谁家。",
    "逢人渐觉乡音异，却恨莺声似故山。",
    "少小离家老大回，乡音无改鬓毛衰。",
    "露从今夜白，月是故乡明。",
    "劝君更尽一杯酒，西出阳关无故人。",
    "莫愁前路无知己，天下谁人不识君。",
    "海内存知己，天涯若比邻。",
    "但使龙城飞将在，不教胡马度阴山。",
    "醉卧沙场君莫笑，古来征战几人回。",
    "黄沙百战穿金甲，不破楼兰终不还。",
    "出师未捷身先死，长使英雄泪满襟。",

    "力拔山兮气盖世。",
    "十步杀一人，千里不留行。",
    "我自横刀向天笑，去留肝胆两昆仑。",
    "他年我若为青帝，报与桃花一处开。",
    "壮志饥餐胡虏肉，笑谈渴饮匈奴血。",
    "仰天大笑出门去，我辈岂是蓬蒿人。",
    "安能摧眉折腰事权贵，使我不得开心颜。",
    "天生我材必有用，千金散尽还复来。",
    "长风破浪会有时，直挂云帆济沧海。",
    "采菊东篱下，悠然见南山。",
    "羁鸟恋旧林，池鱼思故渊。",
    "晨兴理荒秽，带月荷锄归。",
    "开轩面场圃，把酒话桑麻。",
    "绿树村边合，青山郭外斜。",
    "竹喧归浣女，莲动下渔舟。",
    "空山不见人，但闻人语响。",
    "明月松间照，清泉石上流。",
    "野旷天低树，江清月近人。",
    "大漠孤烟直，长河落日圆。",
    "春眠不觉晓，处处闻啼鸟。",
    "谁知盘中餐，粒粒皆辛苦。",
    "春种一粒粟，秋收万颗子。",
    "千里莺啼绿映红，水村山郭酒旗风。",
    "清明时节雨纷纷，路上行人欲断魂。",
    "银烛秋光冷画屏，轻罗小扇扑流萤。",
    "树树皆秋色，山山唯落晖。",
    "无边落木萧萧下，不尽长江滚滚来。",
    "君不见黄河之水天上来，奔流到海不复回。",
    "抽刀断水水更流，举杯消愁愁更愁。",
    "晴川历历汉阳树，芳草萋萋鹦鹉洲。",
    "沉舟侧畔千帆过，病树前头万木春。",
    "无可奈何花落去，似曾相识燕归来。",
    "春风得意马蹄疾，一日看尽长安花。",
    "清水出芙蓉，天然去雕饰。",
    "两句三年得，一吟双泪流。",
    "吟安一个字，拈断数茎须。",
    "为人性僻耽佳句，语不惊人死不休。",
    "读书破万卷，下笔如有神。",
    "李杜文章在，光焰万丈长。",
    "不识庐山真面目，只缘身在此山中。",
    "问君能有几多愁？恰似一江春水向东流。",
    "昨夜西风凋碧树，独上高楼，望尽天涯路。",
    "枯藤老树昏鸦，小桥流水人家，古道西风瘦马。",
    "流光容易把人抛，红了樱桃，绿了芭蕉。",
    "小楼一夜听春雨，深巷明朝卖杏花。",
    "沾衣欲湿杏花雨，吹面不寒杨柳风。",

    "两个黄鹂鸣翠柳，一行白鹭上青天。",
    "窗含西岭千秋雪，门泊东吴万里船。",
    "欲穷千里目，更上一层楼。",
    "黑发不知勤学早，白首方悔读书迟。"
];

// ============================================================================
// §2 全局状态
// ============================================================================

let currentConfig = { ...DEFAULT_CONFIG };
let activeTabIndex = 0;
let historyEndTime = Date.now();
let isHistoryLoading = false;
let editingNoteId = null;

// ============================================================================
// §3 工具函数
// ============================================================================
function escapeHtml(str) {
    const d = document.createElement('div');
    d.textContent = str;
    return d.innerHTML;
}

function debounce(fn, delay) {
    let timer = null;
    return function(...args) {
        clearTimeout(timer);
        timer = setTimeout(() => fn.apply(this, args), delay);
    };
}

function throttle(fn, limit) {
    let inThrottle = false;
    let lastArgs = null;
    return function(...args) {
        if (!inThrottle) {
            fn.apply(this, args);
            inThrottle = true;
            setTimeout(() => {
                inThrottle = false;
                if (lastArgs) { fn.apply(this, lastArgs); lastArgs = null; }
            }, limit);
        } else {
            lastArgs = args;
        }
    };
}

function isPlainObject(value) {
    return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function normalizeHttpUrl(value, addDefaultProtocol = false) {
    if (typeof value !== 'string') return null;
    let candidate = value.trim();
    if (!candidate) return null;
    if (addDefaultProtocol && !/^[a-z][a-z\d+.-]*:/i.test(candidate)) {
        candidate = 'https://' + candidate;
    }
    try {
        const parsed = new URL(candidate);
        return parsed.protocol === 'http:' || parsed.protocol === 'https:' ? parsed.href : null;
    } catch {
        return null;
    }
}

function normalizeThemeColor(value) {
    if (typeof value !== 'string') return DEFAULT_CONFIG.themeColor;
    if (/^#[\da-f]{6}$/i.test(value)) return value;
    if (/^#[\da-f]{3}$/i.test(value)) {
        return '#' + value.slice(1).split('').map(char => char + char).join('');
    }
    return DEFAULT_CONFIG.themeColor;
}

function normalizeTime(value) {
    if (typeof value !== 'string') return DEFAULT_CONFIG.autoBackup.time;
    const match = /^(\d{2}):(\d{2})$/.exec(value);
    if (!match) return DEFAULT_CONFIG.autoBackup.time;
    const hours = Number(match[1]);
    const minutes = Number(match[2]);
    return hours <= 23 && minutes <= 59 ? value : DEFAULT_CONFIG.autoBackup.time;
}

function normalizeConfig(input) {
    const source = isPlainObject(input) ? input : {};
    const idSeed = Date.now();

    const customEngines = (Array.isArray(source.customEngines) ? source.customEngines : [])
        .filter(isPlainObject)
        .map((engine, index) => ({
            id: typeof engine.id === 'string' && engine.id ? engine.id : `custom_${idSeed}_${index}`,
            name: typeof engine.name === 'string' ? engine.name.trim() : '',
            url: normalizeHttpUrl(engine.url, true)
        }))
        .filter(engine => engine.name && engine.url);

    const rawTabs = Array.isArray(source.tabs) ? source.tabs : [];
    const tabs = rawTabs.slice(0, MAX_TABS).filter(isPlainObject).map((tab, tabIndex) => {
        const shortcuts = (Array.isArray(tab.shortcuts) ? tab.shortcuts : [])
            .slice(0, MAX_SHORTCUTS_PER_TAB)
            .filter(isPlainObject)
            .map(shortcut => {
                const url = normalizeHttpUrl(shortcut.url, true);
                const title = typeof shortcut.title === 'string' ? shortcut.title.trim() : '';
                return url ? { title: title || new URL(url).hostname, url } : null;
            })
            .filter(Boolean);
        const name = typeof tab.name === 'string' ? tab.name.trim() : '';
        return { name: name || `标签 ${tabIndex + 1}`, shortcuts };
    });

    const usedTodoIds = new Set();
    const todos = (Array.isArray(source.todos) ? source.todos : []).filter(isPlainObject).map((todo, index) => {
        let id = Number(todo.id);
        if (!Number.isFinite(id) || usedTodoIds.has(id)) id = idSeed + index;
        usedTodoIds.add(id);
        return {
            id,
            text: typeof todo.text === 'string' ? todo.text : '',
            done: !!todo.done
        };
    }).filter(todo => todo.text.trim());

    const usedNoteIds = new Set();
    const notes = (Array.isArray(source.notes) ? source.notes : []).filter(isPlainObject).map((note, index) => {
        let id = Number(note.id);
        if (!Number.isFinite(id) || usedNoteIds.has(id)) id = idSeed + index;
        usedNoteIds.add(id);
        return {
            id,
            title: typeof note.title === 'string' ? note.title : '',
            content: typeof note.content === 'string' ? note.content : '',
            updatedAt: Number.isFinite(Number(note.updatedAt)) ? Number(note.updatedAt) : id,
            pinned: !!note.pinned,
            order: Number.isFinite(Number(note.order)) ? Number(note.order) : index
        };
    }).filter(note => note.content.trim());

    const autoBackupSource = isPlainObject(source.autoBackup) ? source.autoBackup : {};
    const backupStatus = ['success', 'partial', 'failed'].includes(autoBackupSource.lastBackupStatus)
        ? autoBackupSource.lastBackupStatus
        : null;
    const lastBackupTime = typeof autoBackupSource.lastBackupTime === 'string'
        && Number.isFinite(Date.parse(autoBackupSource.lastBackupTime))
        ? autoBackupSource.lastBackupTime
        : null;

    const backgroundUrl = typeof source.bgImage === 'string'
        && (source.bgImage.startsWith('data:image/') || normalizeHttpUrl(source.bgImage))
        ? source.bgImage
        : null;
    const webdavSource = isPlainObject(source.webdavConfig) ? source.webdavConfig : {};
    const translationSource = isPlainObject(source.translation) ? source.translation : {};
    const config = {
        themeColor: normalizeThemeColor(source.themeColor),
        bgImage: backgroundUrl,
        colorScheme: ['auto', 'light', 'dark'].includes(source.colorScheme) ? source.colorScheme : DEFAULT_CONFIG.colorScheme,
        searchEngine: typeof source.searchEngine === 'string' ? source.searchEngine : DEFAULT_CONFIG.searchEngine,
        customEngines,
        tabs: tabs.length ? tabs : [{ name: '常用', shortcuts: [] }],
        customPoems: (Array.isArray(source.customPoems) ? source.customPoems : [])
            .filter(poem => typeof poem === 'string' && poem.trim())
            .map(poem => poem.trim()),
        todos,
        notes,
        noteSort: ['updated-desc', 'updated-asc', 'title-asc', 'title-desc', 'manual'].includes(source.noteSort)
            ? source.noteSort
            : DEFAULT_CONFIG.noteSort,
        translation: {
            provider: translationSource.provider === 'microsoft' ? 'microsoft' : 'google',
            apiKey: typeof translationSource.apiKey === 'string' ? translationSource.apiKey : '',
            region: typeof translationSource.region === 'string' ? translationSource.region.trim() : '',
            targetLanguage: typeof translationSource.targetLanguage === 'string' && /^[a-z]{2,3}(?:-[A-Za-z]{2,4})?$/.test(translationSource.targetLanguage.trim())
                ? translationSource.targetLanguage.trim()
                : DEFAULT_CONFIG.translation.targetLanguage
        },
        webdavConfig: {
            url: typeof webdavSource.url === 'string' ? webdavSource.url.trim() : '',
            username: typeof webdavSource.username === 'string' ? webdavSource.username : '',
            password: typeof webdavSource.password === 'string' ? webdavSource.password : ''
        },
        githubToken: typeof source.githubToken === 'string' ? source.githubToken.trim() : '',
        autoBackup: {
            enabled: !!autoBackupSource.enabled,
            time: normalizeTime(autoBackupSource.time),
            encryptionPassword: typeof autoBackupSource.encryptionPassword === 'string' ? autoBackupSource.encryptionPassword : '',
            lastBackupTime,
            lastBackupStatus: backupStatus,
            lastBackupError: typeof autoBackupSource.lastBackupError === 'string' ? autoBackupSource.lastBackupError : ''
        }
    };

    const validEngineKeys = new Set([...Object.keys(BUILTIN_ENGINES), ...customEngines.map(engine => engine.id)]);
    if (!validEngineKeys.has(config.searchEngine)) config.searchEngine = DEFAULT_CONFIG.searchEngine;
    return config;
}

// ============================================================================
// §4 初始化与启动入口
// ============================================================================
document.addEventListener('DOMContentLoaded', async () => {
    const configChanged = await loadConfig();
    if (configChanged) await saveConfigImmediate();
    
    renderAll();
    initEventListeners();

    loadMoreHistory();
    loadRecentTabs();
});

// ============================================================================
// §5 渲染层
// ============================================================================

// --- §5.1 渲染总控 ---
function renderAll() {
    applyColorScheme(); // 先应用色彩模式,再渲染其他依赖文字色的元素
    renderBackground();
    renderSearchEngines(); // 新增：渲染搜索引擎列表
    renderPoetry();
    renderTabs();
    renderShortcuts();
    renderTodos();
    renderNotes();
}

// --- §5.2 搜索引擎(设置面板列表) ---
function renderCustomEngines() {
    const list = document.getElementById('custom-engines-list');
    if (!list) return;

    list.innerHTML = '';

    if (!currentConfig.customEngines || currentConfig.customEngines.length === 0) {
        list.innerHTML = '<p style="color: #718096; font-size: 0.9rem; padding: 10px;">暂无自定义搜索引擎</p>';
        return;
    }

    currentConfig.customEngines.forEach((engine) => {
        const item = document.createElement('div');
        item.className = 'engine-item';
        item.innerHTML = `
            <div class="engine-info">
                <div class="engine-name">${escapeHtml(engine.name)}</div>
                <div class="engine-url">${escapeHtml(engine.url)}</div>
            </div>
            <div class="engine-actions">
                <button class="engine-action-btn edit" data-id="${engine.id}">编辑</button>
                <button class="engine-action-btn delete" data-id="${engine.id}">删除</button>
            </div>
        `;

        // 编辑按钮
        item.querySelector('.edit').onclick = () => {
            openInputModal('edit-engine', engine);
        };

        // 删除按钮
        item.querySelector('.delete').onclick = () => {
            if (confirm(`确定要删除搜索引擎"${engine.name}"吗？`)) {
                currentConfig.customEngines = currentConfig.customEngines.filter(e => e.id !== engine.id);
                // 如果删除的是当前选中的引擎，切换到Google
                if (currentConfig.searchEngine === engine.id) {
                    currentConfig.searchEngine = 'google';
                }
                saveConfig();
                renderSearchEngines();
                renderCustomEngines();
            }
        };

        list.appendChild(item);
    });
}

// --- §5.2 搜索引擎(下拉框) ---
function renderSearchEngines() {
    const select = document.getElementById('search-engine-select');
    select.innerHTML = '';

    // 1. 添加内置引擎
    for (const [key, val] of Object.entries(BUILTIN_ENGINES)) {
        const opt = document.createElement('option');
        opt.value = key;
        opt.textContent = val.name;
        select.appendChild(opt);
    }

    // 2. 添加自定义引擎
    currentConfig.customEngines.forEach(eng => {
        const opt = document.createElement('option');
        opt.value = eng.id; // 使用 ID 作为 value
        opt.textContent = eng.name;
        select.appendChild(opt);
    });

    // 3. 添加“新增”选项
    const addOpt = document.createElement('option');
    addOpt.value = '__add_new__';
    addOpt.textContent = '+ 自定义...';
    select.appendChild(addOpt);

    // 4. 恢复选中状态
    // 如果当前存的引擎不存在了（比如被删了），默认回退到 google
    const allKeys = [...Object.keys(BUILTIN_ENGINES), ...currentConfig.customEngines.map(e => e.id)];
    if (allKeys.includes(currentConfig.searchEngine)) {
        select.value = currentConfig.searchEngine;
    } else {
        select.value = 'google';
        currentConfig.searchEngine = 'google';
        saveConfig();
    }
}

// --- §5.3 诗词 / ToDo / Notes / Tabs / §5.4 快捷方式 ---
function renderPoetry() {
    const allPoems = [...BASE_POEMS, ...(currentConfig.customPoems || [])];
    if (allPoems.length === 0) return;
    const poemText = allPoems[Math.floor(Math.random() * allPoems.length)];
    const poemEl = document.getElementById('greeting-poetry');
    if (poemEl) poemEl.textContent = poemText;
}

function renderTodos() {
    const list = document.getElementById('todo-list'); list.innerHTML = '';
    currentConfig.todos.forEach((todo) => {
        const li = document.createElement('li');
        li.className = `todo-item ${todo.done ? 'done' : ''}`;
        li.dataset.todoId = String(todo.id);
        li.innerHTML = `<div class="todo-checkbox">${todo.done ? '✓' : ''}</div><span class="todo-text">${escapeHtml(todo.text)}</span><span class="edit-action" data-todo-edit title="编辑">✎</span><span class="delete-action" data-todo-delete title="删除">✕</span>`;
        list.appendChild(li);
    });
}

function renderNotes() {
    const list = document.getElementById('note-list'); list.innerHTML = '';
    const sortMode = currentConfig.noteSort || DEFAULT_CONFIG.noteSort;
    const notes = [...currentConfig.notes].sort((a, b) => {
        if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
        if (sortMode === 'manual') {
            return (a.order ?? 0) - (b.order ?? 0);
        }
        if (sortMode === 'title-asc' || sortMode === 'title-desc') {
            const result = (a.title || '').localeCompare(b.title || '', 'zh-CN', { sensitivity: 'base' });
            return sortMode === 'title-asc' ? result : -result;
        }
        const result = (a.updatedAt || a.id) - (b.updatedAt || b.id);
        return sortMode === 'updated-asc' ? result : -result;
    });
    const sortSelect = document.getElementById('note-sort-select');
    if (sortSelect) sortSelect.value = sortMode;
    notes.forEach((note) => {
        const li = document.createElement('li'); li.className = `note-item${note.pinned ? ' pinned' : ''}`;
        li.dataset.noteId = String(note.id);
        li.draggable = sortMode === 'manual';
        li.innerHTML = `<div class="note-main"><div class="note-title-preview">${escapeHtml(note.title || '无标题')}</div><div class="note-content-preview">${escapeHtml(note.content.substring(0, 10))}...</div></div><button class="note-pin" type="button" data-note-pin title="${note.pinned ? '取消置顶' : '置顶'}" aria-label="${note.pinned ? '取消置顶' : '置顶'}">${note.pinned ? '★' : '☆'}</button>`;
        list.appendChild(li);
    });
}

function renderTabs() {
    const nav = document.getElementById('tabs-nav'); nav.innerHTML = '';
    currentConfig.tabs.forEach((tab, idx) => {
        const t = document.createElement('div'); t.className = `tab-item ${idx === activeTabIndex ? 'active' : ''}`;
        t.dataset.tabIndex = String(idx);
        t.textContent = tab.name;
        t.setAttribute('role', 'tab');
        t.setAttribute('tabindex', '0');
        nav.appendChild(t);
    });
    if(currentConfig.tabs.length < MAX_TABS) {
        const btn = document.createElement('button'); btn.className = 'add-tab-btn'; btn.textContent = '+'; btn.dataset.action = 'add-tab'; nav.appendChild(btn);
    }
}

function getFaviconFallback(url, title) {
    let letter = '?';
    try {
        const host = new URL(url).hostname.replace(/^www\./, '');
        letter = (host[0] || title[0] || '?').toUpperCase();
    } catch {
        letter = (title?.[0] || '?').toUpperCase();
    }
    // 用域名/标题 hash 选一个固定的色相,保证同站颜色一致
    const seed = (url || title || '');
    let hash = 0;
    for (let i = 0; i < seed.length; i++) hash = (hash * 31 + seed.charCodeAt(i)) & 0xffff;
    const hue = hash % 360;
    return { letter, color: `hsl(${hue}, 55%, 50%)` };
}

function renderShortcuts() {
    const grid = document.getElementById('shortcuts-grid'); grid.innerHTML = '';
    const scs = currentConfig.tabs[activeTabIndex]?.shortcuts || [];
    scs.forEach((sc, idx) => {
        const a = document.createElement('a');
        a.className = 'shortcut-item';
        a.href = sc.url;
        a.dataset.shortcutIndex = String(idx);

        const img = document.createElement('img');
        img.className = 'shortcut-icon';
        img.alt = '';
        img.referrerPolicy = 'no-referrer';
        img.src = `https://www.google.com/s2/favicons?sz=64&domain_url=${encodeURIComponent(sc.url)}`;
        img.onerror = () => {
            const { letter, color } = getFaviconFallback(sc.url, sc.title);
            const fb = document.createElement('div');
            fb.className = 'shortcut-icon shortcut-icon-fallback';
            fb.textContent = letter;
            fb.style.background = color;
            img.replaceWith(fb);
        };

        const span = document.createElement('span');
        span.textContent = sc.title;

        a.appendChild(img);
        a.appendChild(span);
        grid.appendChild(a);
    });
    if(scs.length < MAX_SHORTCUTS_PER_TAB) {
        const add = document.createElement('div'); add.className = 'shortcut-item add-shortcut-card'; add.innerHTML = '+'; add.dataset.action = 'add-shortcut'; grid.appendChild(add);
    }
}

// --- §5.5 历史记录 ---
function loadMoreHistory() {
    if (isHistoryLoading) return;
    const list = document.getElementById('history-list');
    if (list && list.children.length >= MAX_HISTORY_ITEMS) return;
    isHistoryLoading = true;
    const loadingEl = document.getElementById('history-loading');
    if(loadingEl) loadingEl.classList.remove('hidden');

    chrome.history.search({ text: '', startTime: 0, endTime: historyEndTime, maxResults: 20 }, (items) => {
        const list = document.getElementById('history-list');
        if (items && items.length > 0) {
            items.forEach(item => {
                const li = document.createElement('li'); li.className = 'history-item';
                const a = document.createElement('a'); a.className = 'history-link'; a.href = item.url;
                a.textContent = item.title || new URL(item.url).hostname; a.title = item.title;
                li.appendChild(a); list.appendChild(li);
            });
            historyEndTime = items[items.length - 1].lastVisitTime - 1;
            setTimeout(checkAndFillHistory, 100);
        } else {
            if(loadingEl) loadingEl.textContent = "没有更多记录";
            setTimeout(() => loadingEl?.classList.add('hidden'), 2000);
        }
        isHistoryLoading = false;
    });
}

function checkAndFillHistory() {
    const list = document.getElementById('history-list');
    if (!list) return;
    if (list.scrollHeight <= list.clientHeight) loadMoreHistory();
    else document.getElementById('history-loading')?.classList.add('hidden');
}

// --- §5.5 最近打开的标签页 ---
function loadRecentTabs() {
    const list = document.getElementById('recent-tabs-list');
    if (!list) return;

    chrome.tabs.query({}, (tabs) => {
        list.innerHTML = '';
        const openUrls = new Set();

        // 当前打开的标签页
        tabs.forEach(tab => {
            if (!tab.url || tab.url.startsWith('chrome://') || tab.url.startsWith('chrome-extension://')) return;
            openUrls.add(tab.url);
            list.appendChild(createRecentTabItem(tab.url, tab.title, tab.favIconUrl));
        });

        // 最近关闭的标签页
        chrome.sessions.getRecentlyClosed({ maxResults: 25 }, (sessions) => {
            if (!sessions || sessions.length === 0) {
                if (list.children.length === 0) {
                    list.innerHTML = '<li style="text-align:center;opacity:0.5;padding:20px;font-size:0.85rem;">没有打开的标签页</li>';
                }
                return;
            }

            const closedTabs = [];
            sessions.forEach(s => {
                if (s.tab) closedTabs.push(s.tab);
                else if (s.window && s.window.tabs) s.window.tabs.forEach(t => closedTabs.push(t));
            });

            const filtered = closedTabs.filter(t =>
                t.url && !t.url.startsWith('chrome://') && !t.url.startsWith('chrome-extension://') && !openUrls.has(t.url)
            );

            if (filtered.length > 0) {
                const divider = document.createElement('li');
                divider.className = 'recent-tab-divider';
                divider.textContent = '最近关闭';
                list.appendChild(divider);

                filtered.forEach(tab => {
                    list.appendChild(createRecentTabItem(tab.url, tab.title, tab.favIconUrl));
                });
            }

            if (list.children.length === 0) {
                list.innerHTML = '<li style="text-align:center;opacity:0.5;padding:20px;font-size:0.85rem;">没有打开的标签页</li>';
            }
        });
    });
}

function createRecentTabItem(url, tabTitle, favIconUrl) {
    const li = document.createElement('li');
    li.className = 'recent-tab-item';
    li.title = tabTitle || url;
    li.onclick = () => { window.location.href = url; };

    const icon = document.createElement('img');
    icon.className = 'recent-tab-icon';
    icon.src = favIconUrl || `https://www.google.com/s2/favicons?sz=64&domain_url=${new URL(url).origin}`;
    icon.onerror = function() { this.style.visibility = 'hidden'; };

    const title = document.createElement('span');
    title.className = 'recent-tab-title';
    title.textContent = tabTitle || new URL(url).hostname;

    li.appendChild(icon);
    li.appendChild(title);
    return li;
}

// ============================================================================
// §6 模态框与事件
// ============================================================================
const inputModal = document.getElementById('input-modal');
const noteModal = document.getElementById('note-modal');
let currentInputContext = null;

function openInputModal(action, payload = null) {
    currentInputContext = { action, payload };
    document.getElementById('modal-body').innerHTML = '';
    inputModal.classList.remove('hidden');

    const title = document.getElementById('modal-title');
    const body = document.getElementById('modal-body');

    let html = '';
    if (action === 'add-todo') { title.textContent = '新建待办'; html = `<input type="text" id="common-input" placeholder="内容">`; }
    else if (action === 'edit-todo') { title.textContent = '编辑待办'; html = `<input type="text" id="common-input" value="${escapeHtml(payload.text)}">`; }
    else if (action === 'add-tab') { title.textContent = '新标签页'; html = `<input type="text" id="common-input" placeholder="名称">`; }
    else if (action === 'add-shortcut') { title.textContent = '快捷方式'; html = `<input type="text" id="common-input-1" placeholder="标题"><input type="url" id="common-input-2" placeholder="https://...">`; }
    else if (action === 'add-poem') { title.textContent = '添加诗词'; html = `<input type="text" id="common-input" placeholder="诗词...">`; }
    // 添加引擎的表单
    else if (action === 'add-engine') {
        title.textContent = '添加搜索引擎';
        html = `
            <input type="text" id="common-input-1" placeholder="名称 (如: DuckDuckGo)">
            <input type="text" id="common-input-2" placeholder="查询地址 (如: https://duckduckgo.com/?q=)">
            <p style="font-size:0.8rem; opacity:0.6; margin-top:5px;">提示: 网址末尾应该是查询参数，例如 baidu.com/s?wd=</p>
        `;
    }
    // 编辑引擎的表单
    else if (action === 'edit-engine') {
        title.textContent = '编辑搜索引擎';
        html = `
            <input type="text" id="common-input-1" placeholder="名称" value="${escapeHtml(payload.name)}">
            <input type="text" id="common-input-2" placeholder="查询地址" value="${escapeHtml(payload.url)}">
            <p style="font-size:0.8rem; opacity:0.6; margin-top:5px;">提示: 网址末尾应该是查询参数，例如 baidu.com/s?wd=</p>
        `;
    }

    body.innerHTML = html;
    setTimeout(() => body.querySelector('input')?.focus(), 100);
}

document.getElementById('modal-confirm-btn').onclick = () => {
    const { action, payload } = currentInputContext;
    const val1 = document.getElementById('common-input')?.value.trim() || document.getElementById('common-input-1')?.value.trim();
    const val2 = document.getElementById('common-input-2')?.value.trim();

    if (!val1) return;
    if (['add-shortcut', 'add-engine', 'edit-engine'].includes(action) && !val2) return;

    if (action === 'add-todo') currentConfig.todos.push({ id: Date.now(), text: val1, done: false });
    else if (action === 'edit-todo') payload.text = val1;
    else if (action === 'add-tab') { currentConfig.tabs.push({ name: val1, shortcuts: [] }); activeTabIndex = currentConfig.tabs.length - 1; renderTabs(); renderShortcuts(); }
    else if (action === 'add-shortcut') {
        const url = normalizeHttpUrl(val2, true);
        if (!url) { alert('请输入有效的 HTTP(S) 网址'); return; }
        currentConfig.tabs[activeTabIndex].shortcuts.push({ title: val1, url }); renderShortcuts();
    }
    else if (action === 'add-poem') { currentConfig.customPoems.push(val1); alert('已添加'); }
    // 处理新增引擎
    else if (action === 'add-engine') {
        if(val1 && val2) {
            const url = normalizeHttpUrl(val2, true);
            if (!url) { alert('请输入有效的 HTTP(S) 查询地址'); return; }
            const newEngineId = 'custom_' + Date.now();
            currentConfig.customEngines.push({ id: newEngineId, name: val1, url: url });
            currentConfig.searchEngine = newEngineId; // 自动选中新建的
            renderSearchEngines(); // 重新渲染下拉列表
            renderCustomEngines(); // 重新渲染设置中的引擎列表
        }
    }
    // 处理编辑引擎
    else if (action === 'edit-engine') {
        if(val1 && val2) {
            const url = normalizeHttpUrl(val2, true);
            if (!url) { alert('请输入有效的 HTTP(S) 查询地址'); return; }
            const engine = currentConfig.customEngines.find(e => e.id === payload.id);
            if (engine) {
                engine.name = val1;
                engine.url = url;
                renderSearchEngines();
                renderCustomEngines();
            }
        }
    }

    if(!['add-tab','add-shortcut','add-engine','edit-engine'].includes(action)) {
        if (action === 'add-todo' || action === 'edit-todo') renderTodos();
        else if (action === 'add-poem') renderPoetry();
        else renderAll();
    }
    saveConfig();
    inputModal.classList.add('hidden');
};

function openNoteModal(note = null) {
    editingNoteId = note ? note.id : null;
    document.getElementById('note-title-input').value = note ? note.title : '';
    document.getElementById('note-content-input').value = note ? note.content : '';
    document.getElementById('note-date-display').textContent = note ? new Date(note.id).toLocaleString() : '新笔记';
    // 打开时默认显示编辑 tab
    switchNoteTab('edit');
    noteModal.classList.remove('hidden');
}

// 把 snarkdown 输出限制在白名单元素和属性内,移除 script/事件/危险协议
const MARKDOWN_ALLOWED_TAGS = new Set(['A','P','BR','HR','STRONG','EM','S','DEL','CODE','PRE','UL','OL','LI','BLOCKQUOTE','H1','H2','H3','H4','H5','H6','IMG']);
const MARKDOWN_ALLOWED_ATTRS = {
    A: ['href', 'title'],
    IMG: ['src', 'alt', 'title'],
    PRE: ['class'],
    CODE: ['class'],
};
function isAllowedMarkdownUrl(tagName, value) {
    if (tagName === 'IMG' && /^data:image\/(?:png|jpeg|gif|webp);base64,/i.test(value)) return true;
    try {
        const protocol = new URL(value).protocol;
        if (tagName === 'IMG') return protocol === 'http:' || protocol === 'https:';
        return protocol === 'http:' || protocol === 'https:' || protocol === 'mailto:';
    } catch {
        return false;
    }
}
function sanitizeMarkdownHTML(html) {
    const tpl = document.createElement('template');
    tpl.innerHTML = html;
    const walk = (node) => {
        const children = Array.from(node.childNodes);
        for (const child of children) {
            if (child.nodeType === 1) { // ELEMENT
                if (!MARKDOWN_ALLOWED_TAGS.has(child.tagName)) {
                    // 不允许的标签:用其文本内容替换
                    const text = document.createTextNode(child.textContent || '');
                    child.replaceWith(text);
                    continue;
                }
                const allowed = MARKDOWN_ALLOWED_ATTRS[child.tagName] || [];
                for (const attr of Array.from(child.attributes)) {
                    if (!allowed.includes(attr.name.toLowerCase())) {
                        child.removeAttribute(attr.name);
                        continue;
                    }
                    if ((attr.name === 'href' || attr.name === 'src')
                        && !isAllowedMarkdownUrl(child.tagName, attr.value.trim())) {
                        child.removeAttribute(attr.name);
                    }
                }
                if (child.tagName === 'A') {
                    child.setAttribute('target', '_blank');
                    child.setAttribute('rel', 'noopener noreferrer');
                }
                walk(child);
            }
        }
    };
    walk(tpl.content);
    const out = document.createElement('div');
    out.appendChild(tpl.content);
    return out.innerHTML;
}

function renderNotePreview() {
    const preview = document.getElementById('note-preview');
    const raw = document.getElementById('note-content-input').value || '';
    if (typeof snarkdown === 'function') {
        preview.innerHTML = sanitizeMarkdownHTML(snarkdown(raw));
    } else {
        preview.textContent = raw; // 安全降级
    }
}

function switchNoteTab(tab) {
    const editBtn = document.querySelector('.note-tab-btn[data-ntab="edit"]');
    const previewBtn = document.querySelector('.note-tab-btn[data-ntab="preview"]');
    const textarea = document.getElementById('note-content-input');
    const preview = document.getElementById('note-preview');
    if (!editBtn || !previewBtn) return;
    if (tab === 'preview') {
        editBtn.classList.remove('active');
        previewBtn.classList.add('active');
        textarea.classList.add('hidden');
        preview.classList.remove('hidden');
        renderNotePreview();
    } else {
        editBtn.classList.add('active');
        previewBtn.classList.remove('active');
        textarea.classList.remove('hidden');
        preview.classList.add('hidden');
    }
}

document.getElementById('save-note-btn').onclick = () => {
    const title = document.getElementById('note-title-input').value.trim();
    const content = document.getElementById('note-content-input').value.trim();
    if(!content) return;
    if (editingNoteId) {
        const n = currentConfig.notes.find(x => x.id === editingNoteId);
        if(n) { n.title = title; n.content = content; n.updatedAt = Date.now(); }
    } else {
        const now = Date.now();
        currentConfig.notes.unshift({ id: now, title, content, updatedAt: now });
    }
    saveConfig(); renderNotes(); noteModal.classList.add('hidden');
};

// --- §6.3 全局事件绑定 ---
function initEventListeners() {
    // --- 全局快捷键 ---
    // /、Ctrl+K 聚焦搜索;1-6 切 tab;Esc 关顶层弹窗(在输入框里 Esc 也工作,其余按键在输入框里不触发)
    document.addEventListener('keydown', (e) => {
        const tag = (e.target.tagName || '').toLowerCase();
        const inEditable = tag === 'input' || tag === 'textarea' || tag === 'select' || e.target.isContentEditable;

        // Esc:关闭最顶层可见弹窗(任何上下文都触发)
        if (e.key === 'Escape') {
            const openModals = Array.from(document.querySelectorAll('.modal:not(.hidden)'));
            if (openModals.length > 0) {
                openModals[openModals.length - 1].classList.add('hidden');
                e.preventDefault();
            }
            return;
        }

        // 弹窗打开时,除 Esc 外不响应其他快捷键
        if (document.querySelector('.modal:not(.hidden)')) return;
        if (inEditable) return;

        // Ctrl/Cmd+K 或 / 聚焦搜索
        if ((e.key === '/' && !e.ctrlKey && !e.metaKey) || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k')) {
            const input = document.getElementById('search-input');
            if (input) { input.focus(); input.select(); e.preventDefault(); }
            return;
        }

        // 1-6 切换 tab
        if (/^[1-6]$/.test(e.key) && !e.ctrlKey && !e.metaKey && !e.altKey) {
            const idx = parseInt(e.key, 10) - 1;
            if (idx < (currentConfig.tabs?.length || 0)) {
                activeTabIndex = idx;
                renderTabs();
                renderShortcuts();
                e.preventDefault();
            }
        }
    });

    // 弹窗关闭
    document.querySelectorAll('.modal-close').forEach(btn => {
        btn.onclick = function() { this.closest('.modal').classList.add('hidden'); }
        btn.onkeydown = function(e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.closest('.modal').classList.add('hidden'); } }
    });

    // --- 事件委托：Todo 列表 ---
    const todoList = document.getElementById('todo-list');
    todoList.addEventListener('click', (e) => {
        const li = e.target.closest('[data-todo-id]');
        if (!li) return;
        const todoId = Number(li.dataset.todoId);
        if (e.target.closest('[data-todo-delete]')) {
            currentConfig.todos = currentConfig.todos.filter(t => t.id !== todoId);
            saveConfig(); renderTodos();
        } else if (e.target.closest('[data-todo-edit]')) {
            const todo = currentConfig.todos.find(t => t.id === todoId);
            if (todo) openInputModal('edit-todo', todo);
        } else {
            const todo = currentConfig.todos.find(t => t.id === todoId);
            if (todo) { todo.done = !todo.done; saveConfig(); renderTodos(); }
        }
    });
    todoList.addEventListener('dblclick', (e) => {
        const li = e.target.closest('[data-todo-id]');
        if (!li) return;
        const todo = currentConfig.todos.find(t => t.id === Number(li.dataset.todoId));
        if (todo) openInputModal('edit-todo', todo);
    });

    // --- 事件委托：Notes 列表 ---
    const noteList = document.getElementById('note-list');
    noteList.addEventListener('click', (e) => {
        const li = e.target.closest('[data-note-id]');
        if (!li) return;
        const pinButton = e.target.closest('[data-note-pin]');
        if (pinButton) {
            const note = currentConfig.notes.find(n => n.id === Number(li.dataset.noteId));
            if (!note) return;
            note.pinned = !note.pinned;
            saveConfig();
            renderNotes();
            return;
        }
        const note = currentConfig.notes.find(n => n.id === Number(li.dataset.noteId));
        if (note) openNoteModal(note);
    });
    let draggedNoteId = null;
    noteList.addEventListener('dragstart', (e) => {
        const li = e.target.closest('[data-note-id]');
        if (!li || currentConfig.noteSort !== 'manual') return;
        draggedNoteId = Number(li.dataset.noteId);
        li.classList.add('dragging');
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/plain', String(draggedNoteId));
    });
    noteList.addEventListener('dragend', (e) => {
        e.target.closest('[data-note-id]')?.classList.remove('dragging');
        draggedNoteId = null;
    });
    noteList.addEventListener('dragover', (e) => {
        if (currentConfig.noteSort === 'manual' && e.target.closest('[data-note-id]')) e.preventDefault();
    });
    noteList.addEventListener('drop', (e) => {
        e.preventDefault();
        const target = e.target.closest('[data-note-id]');
        if (currentConfig.noteSort !== 'manual' || !target || draggedNoteId == null) return;
        const sourceIndex = currentConfig.notes.findIndex(note => note.id === draggedNoteId);
        const targetIndex = currentConfig.notes.findIndex(note => note.id === Number(target.dataset.noteId));
        if (sourceIndex < 0 || targetIndex < 0 || sourceIndex === targetIndex) return;
        const [moved] = currentConfig.notes.splice(sourceIndex, 1);
        const insertIndex = targetIndex > sourceIndex ? targetIndex - 1 : targetIndex;
        currentConfig.notes.splice(insertIndex, 0, moved);
        currentConfig.notes.forEach((note, index) => { note.order = index; });
        saveConfig();
        renderNotes();
    });
    noteList.addEventListener('contextmenu', (e) => {
        const li = e.target.closest('[data-note-id]');
        if (!li) return;
        e.preventDefault();
        if (confirm('删除?')) {
            currentConfig.notes = currentConfig.notes.filter(n => n.id !== Number(li.dataset.noteId));
            saveConfig(); renderNotes();
        }
    });

    // --- 事件委托：Tabs 导航 ---
    const tabsNav = document.getElementById('tabs-nav');
    tabsNav.addEventListener('click', (e) => {
        const addBtn = e.target.closest('[data-action="add-tab"]');
        if (addBtn) { openInputModal('add-tab'); return; }
        const tabEl = e.target.closest('[data-tab-index]');
        if (tabEl) { activeTabIndex = Number(tabEl.dataset.tabIndex); renderTabs(); renderShortcuts(); }
    });
    tabsNav.addEventListener('keydown', (e) => {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        const tabEl = e.target.closest('[data-tab-index]');
        if (tabEl) { e.preventDefault(); activeTabIndex = Number(tabEl.dataset.tabIndex); renderTabs(); renderShortcuts(); }
        const addBtn = e.target.closest('[data-action="add-tab"]');
        if (addBtn) { e.preventDefault(); openInputModal('add-tab'); }
    });
    tabsNav.addEventListener('dblclick', (e) => {
        const tabEl = e.target.closest('[data-tab-index]');
        if (!tabEl) return;
        const idx = Number(tabEl.dataset.tabIndex);
        if (currentConfig.tabs.length > 1 && confirm('删除?')) {
            currentConfig.tabs.splice(idx, 1);
            if (activeTabIndex >= currentConfig.tabs.length) activeTabIndex = currentConfig.tabs.length - 1;
            saveConfig(); renderTabs(); renderShortcuts();
        }
    });

    // --- 事件委托：Shortcuts 网格 ---
    const shortcutsGrid = document.getElementById('shortcuts-grid');
    shortcutsGrid.addEventListener('click', (e) => {
        const addBtn = e.target.closest('[data-action="add-shortcut"]');
        if (addBtn) { e.preventDefault(); openInputModal('add-shortcut'); }
    });
    shortcutsGrid.addEventListener('contextmenu', (e) => {
        const scEl = e.target.closest('[data-shortcut-index]');
        if (!scEl) return;
        e.preventDefault();
        const idx = Number(scEl.dataset.shortcutIndex);
        if (confirm('删除?')) {
            const scs = currentConfig.tabs[activeTabIndex]?.shortcuts;
            if (scs) { scs.splice(idx, 1); saveConfig(); renderShortcuts(); }
        }
    });

    // 密码生成按钮
    document.getElementById('gen-password-btn').onclick = () => {
        document.getElementById('password-modal').classList.remove('hidden');
    };

    // UUID生成按钮
    document.getElementById('gen-uuid-btn').onclick = async () => {
        const uuid = generateUUID();
        const success = await copyToClipboard(uuid);
        if (success) {
            alert(`UUID已复制到剪贴板:\n${uuid}`);
        } else {
            alert(`UUID生成成功:\n${uuid}\n\n请手动复制`);
        }
    };

    document.getElementById('translate-btn').onclick = openTranslationModal;
    document.getElementById('translation-submit-btn').onclick = translateText;
    document.getElementById('translation-input').addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) translateText();
    });

    // 密码生成确认按钮
    document.getElementById('generate-password-btn').onclick = async () => {
        const length = parseInt(document.getElementById('password-length-input').value) || 20;
        if (length < 8 || length > 128) {
            alert('密码长度必须在8-128之间');
            return;
        }
        const includeSpecialChars = document.getElementById('include-special-chars').checked;
        const password = generatePassword(length, includeSpecialChars);
        const success = await copyToClipboard(password);
        if (success) {
            alert(`密码已复制到剪贴板:\n${password}`);
        } else {
            alert(`密码生成成功:\n${password}\n\n请手动复制`);
        }
        document.getElementById('password-modal').classList.add('hidden');
    };

    document.getElementById('add-poem-btn').onclick = () => openInputModal('add-poem');
    document.getElementById('add-todo-btn').onclick = () => openInputModal('add-todo');
    document.getElementById('add-note-btn').onclick = () => openNoteModal();
    document.getElementById('settings-btn').onclick = () => {
        document.getElementById('settings-modal').classList.remove('hidden');
        renderCustomEngines(); // 打开设置时渲染引擎列表
        loadWebDavConfig(); // 加载WebDAV配置
        loadGitHubConfig(); // 加载GitHub配置
        loadAutoBackupConfig(); // 加载自动备份配置
        loadTranslationConfig();
    };

    // 添加搜索引擎按钮
    document.getElementById('add-engine-btn').onclick = () => {
        openInputModal('add-engine');
    };

    document.getElementById('save-translation-config-btn').onclick = saveTranslationConfig;
    document.getElementById('note-sort-select').addEventListener('change', (e) => {
        currentConfig.noteSort = e.target.value;
        saveConfig();
        renderNotes();
    });

    // 导入 Chrome 书签
    const importBmBtn = document.getElementById('import-bookmarks-btn');
    if (importBmBtn) importBmBtn.onclick = openBookmarkPicker;
    const bmImport = document.getElementById('bookmark-import-btn');
    if (bmImport) bmImport.onclick = importSelectedBookmarks;

    // 笔记编辑/预览 tab 切换
    document.querySelectorAll('.note-tab-btn').forEach(btn => {
        btn.onclick = () => switchNoteTab(btn.dataset.ntab);
    });

    // 后台只会更新自动备份状态；同步该分支，避免页面后续保存把新状态覆盖掉。
    chrome.storage.onChanged.addListener((changes, area) => {
        const newValue = changes.userConfig?.newValue;
        if (area !== 'local' || !newValue) return;
        currentConfig.autoBackup = normalizeConfig(newValue).autoBackup;
        if (!document.getElementById('settings-modal').classList.contains('hidden')) {
            renderAutoBackupStatus();
        }
    });

    // 加密确认按钮
    document.getElementById('encryption-confirm-btn').onclick = handleEncryptionConfirm;

    // 标签页切换
    document.querySelectorAll('.settings-tab-btn').forEach(btn => {
        btn.onclick = function() {
            const targetTab = this.getAttribute('data-tab');

            // 移除所有active类
            document.querySelectorAll('.settings-tab-btn').forEach(b => b.classList.remove('active'));
            document.querySelectorAll('.settings-tab-content').forEach(c => c.classList.remove('active'));

            // 添加active类到当前标签
            this.classList.add('active');
            document.getElementById('tab-' + targetTab).classList.add('active');
        };
    });

    // WebDAV备份和恢复按钮
    document.getElementById('webdav-backup-btn').onclick = backupToWebDAV;
    document.getElementById('webdav-restore-btn').onclick = restoreFromWebDAV;

    // GitHub备份和恢复按钮
    document.getElementById('github-backup-btn').onclick = backupToGitHub;
    document.getElementById('github-restore-btn').onclick = restoreFromGitHub;

    // 自动备份 UI 事件
    document.getElementById('auto-backup-enabled').onchange = function() {
        const optionsEl = document.getElementById('auto-backup-options');
        if (this.checked) {
            optionsEl.classList.add('visible');
        } else {
            optionsEl.classList.remove('visible');
        }
    };
    document.getElementById('save-auto-backup-btn').onclick = saveAutoBackupConfig;
    document.getElementById('test-auto-backup-btn').onclick = testAutoBackupNow;

    // 搜索框回车事件 (核心修复)
    document.getElementById('search-input').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            const query = e.target.value.trim();
            if (query) {
                const engineKey = document.getElementById('search-engine-select').value;
                let searchUrlBase = '';

                // 判断是内置还是自定义
                if (BUILTIN_ENGINES[engineKey]) {
                    searchUrlBase = BUILTIN_ENGINES[engineKey].url;
                } else {
                    const customEng = currentConfig.customEngines.find(e => e.id === engineKey);
                    if (customEng) searchUrlBase = customEng.url;
                    else searchUrlBase = BUILTIN_ENGINES['google'].url; // Fallback
                }
                
                // 跳转
                window.location.href = searchUrlBase + encodeURIComponent(query);
            }
        }
    });

    // 搜索引擎下拉框变更事件 (处理新增)
    document.getElementById('search-engine-select').addEventListener('change', (e) => {
        const val = e.target.value;
        if (val === '__add_new__') {
            // 打开添加模态框
            openInputModal('add-engine');
            // 临时重置回上一个选项，防止下拉框停留在 "+自定义" 上
            e.target.value = currentConfig.searchEngine; 
        } else {
            // 保存用户偏好
            currentConfig.searchEngine = val;
            saveConfig();
        }
    });

    // 滚动监听（节流）
    const historyList = document.getElementById('history-list');
    if(historyList) {
        const handleHistoryScroll = throttle(() => {
            if (historyList.scrollTop + historyList.clientHeight >= historyList.scrollHeight - 20) {
                loadMoreHistory();
            }
        }, 200);
        historyList.addEventListener('scroll', handleHistoryScroll);
    }

    // 右侧面板：历史/最近打开 标签切换
    document.querySelectorAll('.history-tab-btn').forEach(btn => {
        btn.onclick = function() {
            const target = this.getAttribute('data-htab');
            document.querySelectorAll('.history-tab-btn').forEach(b => b.classList.remove('active'));
            document.querySelectorAll('.history-tab-content').forEach(c => c.classList.remove('active'));
            this.classList.add('active');
            document.getElementById('htab-' + target).classList.add('active');
            if (target === 'recent') loadRecentTabs();
        };
    });

    // 设置
    const colorPicker = document.getElementById('theme-color-picker');
    colorPicker.addEventListener('input', (e) => { currentConfig.themeColor = e.target.value; renderTheme(); });
    colorPicker.addEventListener('change', (e) => { currentConfig.themeColor = e.target.value; saveConfig(); renderTheme(); });

    // 色彩模式三态切换
    const schemeSel = document.getElementById('color-scheme-select');
    if (schemeSel) {
        schemeSel.value = currentConfig.colorScheme || 'auto';
        schemeSel.addEventListener('change', (e) => {
            currentConfig.colorScheme = e.target.value;
            saveConfig();
            applyColorScheme();
        });
    }
    // 跟随系统时,监听系统色彩变化
    if (window.matchMedia) {
        const mql = window.matchMedia('(prefers-color-scheme: light)');
        const onChange = () => { if ((currentConfig.colorScheme || 'auto') === 'auto') applyColorScheme(); };
        mql.addEventListener ? mql.addEventListener('change', onChange) : mql.addListener(onChange);
    }
    document.getElementById('reset-bg-btn').onclick = () => { currentConfig.bgImage = null; saveConfig(); renderBackground(); };
    document.getElementById('bg-upload').addEventListener('change', (e) => {
        const f = e.target.files[0];
        if (!f) return;
        if (!f.type.startsWith('image/')) {
            alert('请选择图片文件');
            e.target.value = '';
            return;
        }
        if (f.size >= 2 * 1024 * 1024) {
            alert(`图片过大(${(f.size / 1024 / 1024).toFixed(1)}MB),请使用小于 2MB 的图片`);
            e.target.value = '';
            return;
        }
        const r = new FileReader();
        r.onload = () => {
            currentConfig.bgImage = r.result;
            saveConfigImmediate((err) => {
                if (err) {
                    alert('保存失败:' + err.message);
                    return;
                }
                renderBackground();
            });
        };
        r.onerror = () => alert('图片读取失败');
        r.readAsDataURL(f);
    });
    document.getElementById('export-btn').onclick = () => {
        // 打开加密密码输入模态框
        openEncryptionPasswordModal('export');
    };
    document.getElementById('import-btn').onclick = () => document.getElementById('import-input').click();
    document.getElementById('import-input').addEventListener('change', async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = async (ev) => {
            try {
                const content = ev.target.result;
                const data = JSON.parse(content);

                // 检查是否是加密的数据
                if (data.encrypted && data.salt && data.iv) {
                    // 打开密码输入模态框进行解密
                    openEncryptionPasswordModal('import', data);
                } else {
                    // 未加密的旧格式，直接导入
                    await applyImportedConfig(data);
                    alert('配置导入成功!');
                }
            } catch (err) {
                alert('配置文件格式错误: ' + err.message);
            }
        };
        reader.readAsText(file);
        // 清空input，以便可以重复选择同一文件
        e.target.value = '';
    });
}

// --- §5.6 主题色 / 背景图 / 色彩模式 ---
function getEffectiveColorScheme() {
    const mode = currentConfig.colorScheme || 'auto';
    if (mode === 'auto') {
        return window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
    }
    return mode;
}

function applyColorScheme() {
    const effective = getEffectiveColorScheme();
    document.documentElement.setAttribute('data-theme', effective);
    renderTheme(); // 主题色可能需要根据亮暗反转
}

function renderTheme() {
    const effective = getEffectiveColorScheme();
    let color = currentConfig.themeColor || '#ffffff';
    // 亮色模式下,默认白色文字不可读,改用深色
    if (effective === 'light' && /^#f{3,6}f?$/i.test(color)) {
        color = '#1a1a1a';
    }
    document.documentElement.style.setProperty('--primary-color', color);
}
function renderBackground() { document.getElementById('bg-layer').style.backgroundImage = currentConfig.bgImage ? `url(${currentConfig.bgImage})` : `url('icons/beijingye.png')`; }

// ============================================================================
// §7 持久化
// ============================================================================

function saveConfigImmediate(callback) {
    return new Promise(resolve => {
        chrome.storage.local.set({ userConfig: currentConfig }, () => {
            const error = chrome.runtime.lastError
                ? new Error(chrome.runtime.lastError.message)
                : null;
            if (error) console.error('[ZenTab] 保存失败:', error.message);
            if (callback) callback(error);
            resolve(!error);
        });
    });
}
const saveConfig = debounce(saveConfigImmediate, 300);
window.addEventListener('beforeunload', () => saveConfigImmediate());
async function loadConfig() {
    return new Promise(resolve => chrome.storage.local.get(['userConfig'], result => {
        const storedConfig = result.userConfig;
        currentConfig = normalizeConfig(storedConfig || DEFAULT_CONFIG);
        resolve(!!storedConfig && JSON.stringify(storedConfig) !== JSON.stringify(currentConfig));
    }));
}

async function applyImportedConfig(data) {
    currentConfig = normalizeConfig(data);
    activeTabIndex = 0;
    if (!(await saveConfigImmediate())) throw new Error('配置保存失败');
    renderAll();
    try {
        const response = await chrome.runtime.sendMessage({ type: 'reschedule-auto-backup' });
        if (!response?.ok) throw new Error(response?.error || '后台未能重排任务');
    } catch (err) {
        console.warn('[ZenTab] 导入后重排自动备份失败:', err.message);
    }
}

function loadTranslationConfig() {
    const config = currentConfig.translation || DEFAULT_CONFIG.translation;
    document.getElementById('translation-provider').value = config.provider;
    document.getElementById('translation-api-key').value = config.apiKey || '';
    document.getElementById('translation-region').value = config.region || '';
    document.getElementById('translation-target-language').value = config.targetLanguage || 'zh-CN';
}

function saveTranslationConfig() {
    const targetLanguage = document.getElementById('translation-target-language').value.trim() || 'zh-CN';
    if (!/^[a-z]{2,3}(?:-[A-Za-z]{2,4})?$/.test(targetLanguage)) {
        alert('目标语言格式无效，例如 zh-CN 或 en');
        return false;
    }
    currentConfig.translation = {
        provider: document.getElementById('translation-provider').value === 'microsoft' ? 'microsoft' : 'google',
        apiKey: document.getElementById('translation-api-key').value.trim(),
        region: document.getElementById('translation-region').value.trim(),
        targetLanguage
    };
    saveConfigImmediate();
    alert('翻译设置已保存');
    return true;
}

function openTranslationModal() {
    const config = currentConfig.translation || DEFAULT_CONFIG.translation;
    const modal = document.getElementById('translation-modal');
    const targetSelect = document.getElementById('translation-target-language-modal');
    const targetLanguage = config.targetLanguage || 'zh-CN';
    if (!Array.from(targetSelect.options).some(option => option.value === targetLanguage)) {
        targetSelect.appendChild(new Option(targetLanguage, targetLanguage));
    }
    targetSelect.value = targetLanguage;
    document.getElementById('translation-input').value = '';
    document.getElementById('translation-output').textContent = '';
    document.getElementById('translation-status').textContent = '';
    modal.classList.remove('hidden');
    setTimeout(() => document.getElementById('translation-input').focus(), 100);
}

async function translateText() {
    const input = document.getElementById('translation-input').value.trim();
    const source = document.getElementById('translation-source-language').value;
    const target = document.getElementById('translation-target-language-modal').value.trim();
    const output = document.getElementById('translation-output');
    const status = document.getElementById('translation-status');
    if (!input) { status.textContent = '请输入要翻译的文本'; return; }
    if (!/^[a-z]{2,3}(?:-[A-Za-z]{2,4})?$/.test(target)) { status.textContent = '目标语言格式无效'; return; }
    const config = currentConfig.translation || DEFAULT_CONFIG.translation;
    status.textContent = '翻译中...';
    output.textContent = '';
    try {
        let translated;
        if (config.provider === 'microsoft') {
            if (!config.apiKey) throw new Error('请先在设置中填写 Microsoft API Key');
            const endpoint = `https://api.cognitive.microsofttranslator.com/translate?api-version=3.0&to=${encodeURIComponent(target)}`;
            const headers = { 'Content-Type': 'application/json', 'Ocp-Apim-Subscription-Key': config.apiKey };
            if (config.region) headers['Ocp-Apim-Subscription-Region'] = config.region;
            const response = await fetch(endpoint, { method: 'POST', headers, body: JSON.stringify([{ Text: input }]) });
            if (!response.ok) throw new Error(`Microsoft API ${response.status}`);
            const data = await response.json();
            translated = data?.[0]?.translations?.[0]?.text;
        } else {
            try {
                translated = await translateWithGoogle(input, source, target);
            } catch (googleError) {
                if (googleError.status !== 429) throw googleError;
                status.textContent = 'Google 接口限流，切换备用免费接口...';
                translated = await translateWithMyMemory(input, source, target);
            }
        }
        if (!translated) throw new Error('接口未返回翻译结果');
        output.textContent = translated;
        status.textContent = '翻译完成';
    } catch (err) {
        status.textContent = '翻译失败';
        output.textContent = err.message;
    }
}

let lastTranslationRequestAt = 0;

async function translateWithGoogle(input, source, target) {
    const waitMs = Math.max(0, 800 - (Date.now() - lastTranslationRequestAt));
    if (waitMs) await new Promise(resolve => setTimeout(resolve, waitMs));
    lastTranslationRequestAt = Date.now();
    const params = new URLSearchParams({ client: 'gtx', sl: source === 'auto' ? 'auto' : source, tl: target, dt: 't', q: input });
    let response = await fetch(`https://translate.googleapis.com/translate_a/single?${params}`);
    if (response.status === 429) {
        await new Promise(resolve => setTimeout(resolve, 700));
        lastTranslationRequestAt = Date.now();
        response = await fetch(`https://translate.googleapis.com/translate_a/single?${params}`);
    }
    if (!response.ok) {
        const error = new Error(`Google API ${response.status}`);
        error.status = response.status;
        throw error;
    }
    const data = await response.json();
    const translated = Array.isArray(data?.[0]) ? data[0].map(item => item[0]).join('') : '';
    if (!translated) throw new Error('Google 接口未返回翻译结果');
    return translated;
}

async function translateWithMyMemory(input, source, target) {
    const sourceCode = source === 'auto' ? 'zh-CN' : source;
    const params = new URLSearchParams({ q: input, langpair: `${sourceCode}|${target}` });
    const response = await fetch(`https://api.mymemory.translated.net/get?${params}`);
    if (!response.ok) throw new Error(`备用翻译接口 ${response.status}`);
    const data = await response.json();
    const translated = data?.responseData?.translatedText;
    if (!translated) throw new Error('备用翻译接口未返回结果');
    return translated;
}

// ============================================================================
// §8 小工具:密码 / UUID / 剪贴板
// ============================================================================

// --- 生成随机密码 ---
function secureRandomIndex(maxExclusive) {
    const limit = Math.floor(256 / maxExclusive) * maxExclusive;
    const randomByte = new Uint8Array(1);
    do {
        crypto.getRandomValues(randomByte);
    } while (randomByte[0] >= limit);
    return randomByte[0] % maxExclusive;
}

function generatePassword(length = 20, includeSpecialChars = true) {
    const uppercase = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const lowercase = 'abcdefghijklmnopqrstuvwxyz';
    const numbers = '0123456789';
    const special = '!@#$%^&*()_+-=[]{}|;:,.<>?';

    let allChars = uppercase + lowercase + numbers;
    if (includeSpecialChars) {
        allChars += special;
    }

    const password = [];
    // 确保至少包含每种必选的字符类型
    password.push(uppercase[secureRandomIndex(uppercase.length)]);
    password.push(lowercase[secureRandomIndex(lowercase.length)]);
    password.push(numbers[secureRandomIndex(numbers.length)]);

    if (includeSpecialChars) {
        password.push(special[secureRandomIndex(special.length)]);
    }

    // 填充剩余长度
    for (let i = password.length; i < length; i++) {
        password.push(allChars[secureRandomIndex(allChars.length)]);
    }

    // Fisher-Yates 洗牌，随机源使用 Web Crypto。
    for (let i = password.length - 1; i > 0; i--) {
        const j = secureRandomIndex(i + 1);
        [password[i], password[j]] = [password[j], password[i]];
    }
    return password.join('');
}

// --- 生成UUID ---
function generateUUID() {
    return crypto.randomUUID();
}

// --- 复制到剪贴板 ---
async function copyToClipboard(text) {
    try {
        await navigator.clipboard.writeText(text);
        return true;
    } catch (err) {
        console.error('复制失败:', err);
        return false;
    }
}

// ============================================================================
// §8.5 导入 Chrome 书签
// ============================================================================

function flattenBookmarks(nodes, path = '') {
    const flat = [];
    for (const node of nodes || []) {
        const here = path ? `${path} / ${node.title || ''}` : (node.title || '');
        const url = normalizeHttpUrl(node.url);
        if (url) {
            flat.push({ id: node.id, title: node.title || url, url, path });
        }
        if (node.children) flat.push(...flattenBookmarks(node.children, here));
    }
    return flat;
}

async function openBookmarkPicker() {
    const modal = document.getElementById('bookmark-modal');
    const listEl = document.getElementById('bookmark-list');
    const targetSel = document.getElementById('bookmark-target-tab');
    const countEl = document.getElementById('bookmark-selected-count');

    // 渲染目标 tab 下拉
    targetSel.innerHTML = '';
    currentConfig.tabs.forEach((tab, i) => {
        const opt = document.createElement('option');
        opt.value = String(i);
        const used = tab.shortcuts.length;
        opt.textContent = `${tab.name} (已有 ${used}/${MAX_SHORTCUTS_PER_TAB})`;
        targetSel.appendChild(opt);
    });
    targetSel.value = String(activeTabIndex);

    listEl.innerHTML = '<p style="opacity:0.6; padding:10px;">加载中...</p>';
    modal.classList.remove('hidden');

    try {
        const tree = await new Promise((resolve, reject) => {
            chrome.bookmarks.getTree((nodes) => {
                if (chrome.runtime.lastError) reject(new Error(chrome.runtime.lastError.message));
                else resolve(nodes);
            });
        });
        const flat = flattenBookmarks(tree);
        if (flat.length === 0) {
            listEl.innerHTML = '<p style="opacity:0.6; padding:10px;">没有可导入的书签</p>';
            return;
        }
        const updateCount = () => {
            const n = listEl.querySelectorAll('input[type=checkbox]:checked').length;
            countEl.textContent = `已选 ${n} 个`;
        };
        listEl.innerHTML = '';
        flat.forEach((bm) => {
            const row = document.createElement('label');
            row.className = 'bookmark-row';
            const cb = document.createElement('input');
            cb.type = 'checkbox';
            cb.dataset.url = bm.url;
            cb.dataset.title = bm.title;
            const info = document.createElement('div');
            info.className = 'bookmark-info';
            const t = document.createElement('div');
            t.className = 'bookmark-title';
            t.textContent = bm.title;
            const p = document.createElement('div');
            p.className = 'bookmark-path';
            p.textContent = bm.path || '书签栏';
            info.appendChild(t);
            info.appendChild(p);
            row.appendChild(cb);
            row.appendChild(info);
            listEl.appendChild(row);
        });
        listEl.addEventListener('change', updateCount);
        updateCount();
    } catch (err) {
        listEl.innerHTML = `<p style="color:#f88; padding:10px;">读取书签失败:${escapeHtml(err.message)}</p>`;
    }
}

function importSelectedBookmarks() {
    const targetSel = document.getElementById('bookmark-target-tab');
    const tabIdx = parseInt(targetSel.value, 10);
    if (isNaN(tabIdx) || !currentConfig.tabs[tabIdx]) return;
    const checked = document.querySelectorAll('#bookmark-list input[type=checkbox]:checked');
    if (checked.length === 0) { alert('请先勾选要导入的书签'); return; }
    const tab = currentConfig.tabs[tabIdx];
    const room = MAX_SHORTCUTS_PER_TAB - tab.shortcuts.length;
    if (room <= 0) { alert(`「${tab.name}」已满 ${MAX_SHORTCUTS_PER_TAB} 个,请清理后再导入或切换目标`); return; }
    const toImport = Array.from(checked).slice(0, room);
    toImport.forEach(cb => {
        tab.shortcuts.push({ title: cb.dataset.title, url: cb.dataset.url });
    });
    saveConfig();
    if (tabIdx === activeTabIndex) renderShortcuts();
    document.getElementById('bookmark-modal').classList.add('hidden');
    const skipped = checked.length - toImport.length;
    if (skipped > 0) alert(`已导入 ${toImport.length} 个,因目标已满未能导入 ${skipped} 个`);
    else alert(`已导入 ${toImport.length} 个书签到「${tab.name}」`);
}

// ============================================================================
// §9 加密密码模态框
// ============================================================================
let encryptionContext = null;

/**
 * 打开加密密码输入模态框
 * @param {string} action - 'export' 或 'import'
 * @param {Object} data - 导入时的加密数据
 */
function openEncryptionPasswordModal(action, data = null) {
    encryptionContext = { action, data };

    const modal = document.getElementById('encryption-password-modal');
    const title = document.getElementById('encryption-modal-title');
    const passwordInput = document.getElementById('encryption-password-input');
    const confirmGroup = document.getElementById('confirm-password-group');
    const confirmInput = document.getElementById('confirm-password-input');

    // 清空输入框
    passwordInput.value = '';
    confirmInput.value = '';

    if (action === 'export') {
        title.textContent = '设置加密密码';
        confirmGroup.style.display = 'block'; // 显示确认密码
    } else if (action === 'webdav-backup') {
        title.textContent = '设置WebDAV备份密码';
        confirmGroup.style.display = 'block'; // 显示确认密码
    } else if (action === 'github-backup') {
        title.textContent = '设置GitHub备份密码';
        confirmGroup.style.display = 'block'; // 显示确认密码
    } else if (action === 'import') {
        title.textContent = '输入解密密码';
        confirmGroup.style.display = 'none'; // 隐藏确认密码
    }

    modal.classList.remove('hidden');
    setTimeout(() => passwordInput.focus(), 100);
}

// 加密确认按钮事件（需要在initEventListeners中添加）
async function handleEncryptionConfirm() {
    const passwordInput = document.getElementById('encryption-password-input');
    const confirmInput = document.getElementById('confirm-password-input');
    const password = passwordInput.value;
    const confirmPassword = confirmInput.value;

    if (!password) {
        alert('请输入密码');
        return;
    }

    const { action, data } = encryptionContext;

    if (action === 'export' || action === 'webdav-backup' || action === 'github-backup') {
        // 导出/备份：需要确认密码
        if (password !== confirmPassword) {
            alert('两次密码输入不一致');
            return;
        }

        if (password.length < 6) {
            alert('密码长度至少为6位');
            return;
        }

        try {
            // 准备要加密的配置数据
            let configToBackup = currentConfig;

            // 云备份时排除大文件
            if (action === 'webdav-backup' || action === 'github-backup') {
                configToBackup = prepareCloudBackupData(currentConfig);
            }

            // 加密配置
            const encryptedData = await encryptConfig(configToBackup, password);

            if (action === 'export') {
                // 本地导出
                const jsonString = JSON.stringify(encryptedData, null, 2);
                const blob = new Blob([jsonString], { type: 'application/json' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = 'zentab-config-encrypted.json';
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                URL.revokeObjectURL(url);

                document.getElementById('encryption-password-modal').classList.add('hidden');
                alert('配置已加密并导出成功!');
            } else if (action === 'webdav-backup') {
                // WebDAV备份
                document.getElementById('encryption-password-modal').classList.add('hidden');
                await executeWebDAVBackup(encryptedData);
            } else if (action === 'github-backup') {
                // GitHub备份
                document.getElementById('encryption-password-modal').classList.add('hidden');
                await executeGitHubBackup(encryptedData);
            }
        } catch (err) {
            alert('操作失败: ' + err.message);
        }
    } else if (action === 'import') {
        // 导入：解密数据
        try {
            const decryptedConfig = await decryptConfig(data, password);

            // 应用配置
            await applyImportedConfig(decryptedConfig);

            // 关闭模态框
            document.getElementById('encryption-password-modal').classList.add('hidden');
            alert('配置解密并导入成功!');
        } catch (err) {
            alert('导入失败: ' + err.message);
        }
    }
}

// ============================================================================
// §10 云备份
// ============================================================================

// --- §10.1 WebDAV 客户端 ---

/**
 * 保存WebDAV配置到currentConfig
 */
function saveWebDavConfig(persist = true) {
    const rawUrl = document.getElementById('webdav-url').value.trim();
    const url = rawUrl ? normalizeHttpUrl(rawUrl, true) : '';
    const username = document.getElementById('webdav-username').value.trim();
    const password = document.getElementById('webdav-password').value.trim();

    if (rawUrl && !url) {
        alert('请输入有效的 HTTP(S) WebDAV 地址');
        return false;
    }

    if (!currentConfig.webdavConfig) {
        currentConfig.webdavConfig = {};
    }

    currentConfig.webdavConfig.url = url;
    currentConfig.webdavConfig.username = username;
    currentConfig.webdavConfig.password = password;

    document.getElementById('webdav-url').value = url;
    if (persist) saveConfigImmediate();
    return true;
}

/**
 * 从currentConfig加载WebDAV配置到输入框
 */
function loadWebDavConfig() {
    if (currentConfig.webdavConfig) {
        document.getElementById('webdav-url').value = currentConfig.webdavConfig.url || '';
        document.getElementById('webdav-username').value = currentConfig.webdavConfig.username || '';
        document.getElementById('webdav-password').value = currentConfig.webdavConfig.password || '';
    }
}

/**
 * 备份配置到WebDAV服务器
 */
async function backupToWebDAV() {
    if (!saveWebDavConfig()) return;

    const { url, username, password } = currentConfig.webdavConfig;

    if (!url) {
        alert('请先配置WebDAV服务器地址');
        return;
    }

    // 打开密码输入模态框
    openEncryptionPasswordModal('webdav-backup');
}

/**
 * 从WebDAV服务器恢复配置
 */
async function restoreFromWebDAV() {
    if (!saveWebDavConfig()) return;

    const { url, username, password } = currentConfig.webdavConfig;

    if (!url) {
        alert('请先配置WebDAV服务器地址');
        return;
    }

    try {
        // 构建WebDAV URL
        let webdavUrl = url;
        if (!webdavUrl.endsWith('/')) {
            webdavUrl += '/';
        }
        webdavUrl += 'ZenTab/zentab-config-encrypted.json';

        console.log('WebDAV恢复URL:', webdavUrl);

        // 构建Authorization header
        const auth = utf8ToBase64(username + ':' + password);

        // 从WebDAV下载文件
        const response = await fetch(webdavUrl, {
            method: 'GET',
            headers: {
                'Authorization': 'Basic ' + auth
            }
        });

        if (!response.ok) {
            console.error('WebDAV下载失败，状态码:', response.status);
            throw new Error('下载失败: ' + response.status + ' ' + response.statusText);
        }

        const encryptedData = await response.json();

        // 打开密码输入模态框进行解密
        openEncryptionPasswordModal('import', encryptedData);
    } catch (err) {
        console.error('WebDAV恢复错误:', err);
        alert('从WebDAV恢复失败: ' + err.message);
    }
}

/**
 * 实际执行WebDAV上传（在密码确认后调用）
 */
async function executeWebDAVBackup(encryptedData) {
    const { url, username, password } = currentConfig.webdavConfig;

    try {
        // 构建WebDAV URL
        let webdavUrl = url;
        if (!webdavUrl.endsWith('/')) {
            webdavUrl += '/';
        }
        webdavUrl += 'ZenTab/zentab-config-encrypted.json';

        console.log('WebDAV备份URL:', webdavUrl);

        // 构建Authorization header
        const auth = utf8ToBase64(username + ':' + password);

        // 先尝试创建ZenTab文件夹（如果不存在）
        const folderUrl = url.endsWith('/') ? url + 'ZenTab' : url + '/ZenTab';
        try {
            await fetch(folderUrl, {
                method: 'MKCOL',
                headers: {
                    'Authorization': 'Basic ' + auth
                }
            });
            console.log('ZenTab文件夹创建成功或已存在');
        } catch (err) {
            console.log('创建文件夹失败（可能已存在）:', err.message);
        }

        // 上传到WebDAV
        const response = await fetch(webdavUrl, {
            method: 'PUT',
            headers: {
                'Authorization': 'Basic ' + auth,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(encryptedData, null, 2)
        });

        if (!response.ok) {
            console.error('WebDAV上传失败，状态码:', response.status);
            console.error('响应:', await response.text());
            throw new Error('上传失败: ' + response.status + ' ' + response.statusText);
        }

        alert('配置已成功备份到WebDAV服务器!');
    } catch (err) {
        console.error('WebDAV备份错误:', err);
        alert('备份到WebDAV失败: ' + err.message);
    }
}

// --- §10.2 GitHub Gist 备份 ---

/**
 * 保存GitHub Token到currentConfig
 */
function saveGitHubConfig(persist = true) {
    const token = document.getElementById('github-token').value.trim();

    currentConfig.githubToken = token;
    if (persist) saveConfigImmediate();
}

/**
 * 从currentConfig加载GitHub Token到输入框
 */
function loadGitHubConfig() {
    if (currentConfig.githubToken) {
        document.getElementById('github-token').value = currentConfig.githubToken;
    }
}

/**
 * 备份配置到GitHub Gist
 */
async function backupToGitHub() {
    saveGitHubConfig();

    const token = currentConfig.githubToken;

    if (!token) {
        alert('请先配置GitHub Personal Access Token');
        return;
    }

    // 打开密码输入模态框
    openEncryptionPasswordModal('github-backup');
}

/**
 * 从GitHub Gist恢复配置
 */
async function restoreFromGitHub() {
    saveGitHubConfig();

    const token = currentConfig.githubToken;

    if (!token) {
        alert('请先配置GitHub Personal Access Token');
        return;
    }

    try {
        // 查找ZenTab配置的Gist
        const gistId = await findZenTabGist(token);

        if (!gistId) {
            alert('未找到ZenTab配置备份');
            return;
        }

        // 获取Gist内容
        const response = await fetch(`https://api.github.com/gists/${gistId}`, {
            method: 'GET',
            headers: {
                'Authorization': 'token ' + token,
                'Accept': 'application/vnd.github.v3+json'
            }
        });

        if (!response.ok) {
            throw new Error('获取Gist失败: ' + response.status);
        }

        const gist = await response.json();
        const file = gist.files?.['zentab-config-encrypted.json'];
        if (!file) throw new Error('备份文件不存在');
        let fileContent = file.content;
        if (file.truncated && file.raw_url) {
            const rawResponse = await fetch(file.raw_url, {
                headers: { 'Authorization': 'token ' + token }
            });
            if (!rawResponse.ok) throw new Error('获取完整备份文件失败: ' + rawResponse.status);
            fileContent = await rawResponse.text();
        }
        const encryptedData = JSON.parse(fileContent);

        // 打开密码输入模态框进行解密
        openEncryptionPasswordModal('import', encryptedData);
    } catch (err) {
        alert('从GitHub恢复失败: ' + err.message);
    }
}

/**
 * 查找ZenTab配置的Gist ID
 */
async function findZenTabGist(token) {
    let pageUrl = 'https://api.github.com/gists?per_page=100';
    while (pageUrl) {
        const response = await fetch(pageUrl, {
            method: 'GET',
            headers: {
                'Authorization': 'token ' + token,
                'Accept': 'application/vnd.github.v3+json'
            }
        });

        if (!response.ok) {
            throw new Error('获取Gist列表失败: ' + response.status);
        }

        const gists = await response.json();
        for (const gist of gists) {
            if (gist.files['zentab-config-encrypted.json']) return gist.id;
        }
        const nextMatch = /<([^>]+)>;\s*rel="next"/.exec(response.headers.get('Link') || '');
        pageUrl = nextMatch ? nextMatch[1] : null;
    }
    return null;
}

/**
 * 实际执行GitHub Gist上传（在密码确认后调用）
 */
async function executeGitHubBackup(encryptedData) {
    const token = currentConfig.githubToken;

    try {
        // 验证加密数据完整性
        if (!encryptedData.encrypted || !encryptedData.salt || !encryptedData.iv) {
            throw new Error('加密数据不完整');
        }

        console.log('准备上传到GitHub，数据大小:', JSON.stringify(encryptedData).length, '字节');

        // 查找是否已有Gist
        const existingGistId = await findZenTabGist(token);

        const gistData = {
            description: 'ZenTab Configuration Backup (Encrypted)',
            public: false,
            files: {
                'zentab-config-encrypted.json': {
                    content: JSON.stringify(encryptedData, null, 2)
                }
            }
        };

        let response;

        if (existingGistId) {
            // 更新现有Gist
            response = await fetch(`https://api.github.com/gists/${existingGistId}`, {
                method: 'PATCH',
                headers: {
                    'Authorization': 'token ' + token,
                    'Accept': 'application/vnd.github.v3+json',
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(gistData)
            });
        } else {
            // 创建新Gist
            response = await fetch('https://api.github.com/gists', {
                method: 'POST',
                headers: {
                    'Authorization': 'token ' + token,
                    'Accept': 'application/vnd.github.v3+json',
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(gistData)
            });
        }

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error('GitHub备份失败: ' + (errorData.message || response.status));
        }

        const result = await response.json();
        console.log('GitHub备份成功，Gist ID:', result.id);
        alert('配置已成功备份到GitHub Gist!');
    } catch (err) {
        console.error('GitHub备份错误:', err);
        alert('备份到GitHub失败: ' + err.message);
    }
}

// --- §10.3 自动备份(设置 + 状态) ---

/**
 * 打开设置时加载自动备份配置到 UI
 */
function loadAutoBackupConfig() {
    const ab = currentConfig.autoBackup || {};
    const toggle = document.getElementById('auto-backup-enabled');
    const optionsEl = document.getElementById('auto-backup-options');

    toggle.checked = !!ab.enabled;
    document.getElementById('auto-backup-time').value = ab.time || '03:00';
    document.getElementById('auto-backup-password').value = ab.encryptionPassword || '';

    if (ab.enabled) {
        optionsEl.classList.add('visible');
    } else {
        optionsEl.classList.remove('visible');
    }

    renderAutoBackupStatus();
}

/**
 * 保存自动备份设置并通知 Service Worker 重新调度
 */
async function saveAutoBackupConfig() {
    const enabled = document.getElementById('auto-backup-enabled').checked;
    const time = document.getElementById('auto-backup-time').value || '03:00';
    const password = document.getElementById('auto-backup-password').value.trim();

    if (enabled && !password) {
        alert('请设置加密密码');
        return;
    }

    if (!currentConfig.autoBackup) currentConfig.autoBackup = {};
    if (!saveWebDavConfig(false)) return;
    saveGitHubConfig(false);
    if (enabled && !currentConfig.webdavConfig.url && !currentConfig.githubToken) {
        alert('请至少配置一个 WebDAV 或 GitHub 备份目标');
        return;
    }
    currentConfig.autoBackup.enabled = enabled;
    currentConfig.autoBackup.time = normalizeTime(time);
    currentConfig.autoBackup.encryptionPassword = password;
    if (!(await saveConfigImmediate())) {
        alert('自动备份设置保存失败');
        return;
    }

    // 通知 Service Worker 重新调度
    try {
        const response = await chrome.runtime.sendMessage({ type: 'reschedule-auto-backup' });
        if (!response?.ok) throw new Error(response?.error || '后台未能重排任务');
    } catch (err) {
        console.error('通知 Service Worker 失败:', err);
        alert('设置已保存，但后台任务调度失败: ' + err.message);
        return;
    }

    alert(enabled ? '自动备份设置已保存，将在每天 ' + time + ' 自动执行' : '自动备份已关闭');
}

/**
 * 立即触发一次自动备份测试
 */
async function testAutoBackupNow() {
    const password = document.getElementById('auto-backup-password').value.trim();
    if (!password) {
        alert('请先设置加密密码');
        return;
    }

    // 先保存当前设置
    if (!currentConfig.autoBackup) currentConfig.autoBackup = {};
    if (!saveWebDavConfig(false)) return;
    saveGitHubConfig(false);
    if (!currentConfig.webdavConfig.url && !currentConfig.githubToken) {
        alert('请至少配置一个 WebDAV 或 GitHub 备份目标');
        return;
    }
    currentConfig.autoBackup.enabled = document.getElementById('auto-backup-enabled').checked;
    currentConfig.autoBackup.time = normalizeTime(document.getElementById('auto-backup-time').value || '03:00');
    currentConfig.autoBackup.encryptionPassword = password;
    if (!(await saveConfigImmediate())) {
        alert('自动备份设置保存失败');
        return;
    }

    const statusEl = document.getElementById('auto-backup-status');
    statusEl.className = 'auto-backup-status visible';
    statusEl.textContent = '正在执行备份...';

    try {
        const response = await chrome.runtime.sendMessage({ type: 'trigger-auto-backup-now' });
        if (!response?.ok) throw new Error(response?.error || '后台备份失败');
        await loadConfig();
        renderAutoBackupStatus();
    } catch (err) {
        statusEl.className = 'auto-backup-status visible status-failed';
        statusEl.textContent = '测试失败: ' + err.message;
    }
}

/**
 * 渲染上次备份状态
 */
function renderAutoBackupStatus() {
    const ab = currentConfig.autoBackup || {};
    const statusEl = document.getElementById('auto-backup-status');

    if (!ab.lastBackupTime) {
        statusEl.className = 'auto-backup-status';
        statusEl.textContent = '';
        return;
    }

    const timeStr = new Date(ab.lastBackupTime).toLocaleString('zh-CN');
    const statusMap = {
        'success': { cls: 'status-success', text: '上次备份成功 — ' + timeStr },
        'partial': { cls: 'status-partial', text: '部分成功 — ' + timeStr + (ab.lastBackupError ? '\n' + ab.lastBackupError : '') },
        'failed':  { cls: 'status-failed',  text: '备份失败 — ' + timeStr + (ab.lastBackupError ? '\n' + ab.lastBackupError : '') }
    };

    const info = statusMap[ab.lastBackupStatus] || { cls: '', text: '未知状态' };
    statusEl.className = 'auto-backup-status visible ' + info.cls;
    statusEl.textContent = info.text;
}
