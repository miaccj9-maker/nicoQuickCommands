/**
 * nicoQuickCommands —— 酒馆快捷指令侧滑面板
 * ------------------------------------------------------------
 * 唤醒：从屏幕左边缘向右滑动 / 按住左边缘向右拖拽（鼠标、触屏均可）
 * 面板：iOS 风格极简侧栏（分段控件 / 分组卡片 / 细线分隔 / 实色底），固定于左侧，无水印
 * 点击指令项 → 注入酒馆输入框，支持新增/删除指令，本地持久化
 *
 * v1.2.0 新增：
 * - 双页指令面板：页签「第1页 / 第2页」自由切换，两页指令相互独立；
 * - 第二页与第一页交互完全一致：同样支持新增/删除指令、回车确认、本地持久化；
 * - 页签切换只重渲染当前页列表（DocumentFragment 批量插入），不重建面板、不卡顿。
 *
 * v1.3.0 新增（聊天存档并入）：
 * - 原 nicoDrawPanel 第二页「聊天存档管理器」整体迁入，固定在指令列表下方；
 * - 角色折叠为文件夹，点开角色文件夹后再展开该角色的存档列表；
 * - 备注 / 存档专属头像 / 一键加载 / ＋新聊天 / 刷新 / 筛选 / 当前标记全部保留；
 * - 数量懒加载（首次打开面板才请求）、并发限流 5、超时 20s、列表缓存、渲染串行化；
 * - 存储键沿用 chat-archive-manager，旧备注与专属头像无缝继承。
 *
 * v1.4.0 改版（iOS / iMessage 风格）：
 * - 顶部换成「当前角色头像 ＋ 用户面具头像」交叠双圆 + 下方「用户名 & 角色名」，
 *   面具切换（PERSONA_CHANGED 等）即时刷新；原闪电图标与「快捷指令」标题行移除；
 * - 月亮按钮改为右上角浮动小圆钮；页签改为胶囊分段控件，选中态纯白、无直角；
 * - 存档区改为角色圆形头像横滑条：初始只显示头像 + 名字，点头像在下方展开存档；
 * - 存档行改为 iMessage 会话气泡：头像 / 标题 / 当前标记 / 时间 / 条数 / 预览 / 备注 / 加载，
 *   备注、专属头像、加载、＋新聊天、刷新、筛选、数量懒加载、当前标记全部保留。
 *
 * v1.5.0 更新：
 * - 切换存档不再「先闪一下别的存档」：同角色直接 openCharacterChat；跨角色先补全角色、
 *   把角色指针预置为目标存档再走原生 selectCharacterById，末态校验 chatId 是否真的落到目标；
 * - 切换/删除加串行锁与行级加载反馈；切换期间忽略 CHAT_CHANGED / CHAT_LOADED 的中间态刷新；
 * - 新增删除存档：二次确认弹窗 + 官方删除链路（自动修正角色指针）+ 删除后回读核对，
 *   只清理这一条档案的备注与专属头像；当前存档同样可删，删除后自动切到剩余最新存档/新建聊天。
 *
 * v1.5.1 更新：当前存档也显示删除入口（删除前明确提示会自动切换），夜间模式改为更深的层次黑。
 * v1.5.2 更新：存档支持置顶 / 收藏 / 锁定防删；置顶排最前、收藏其次，锁定后删除入口拦截并提示先解锁。
 * v1.5.3 更新：日间改为银灰白渐变、当前存档轻微放大。
 * v1.5.4 更新：日间增加克制金属拉丝。
 * v1.5.5 更新：日间恢复原始浅灰白；每条存档可绑定当前用户设定，加载时自动切换，删除时清理绑定。
 * v1.5.6 更新：修复当前用户设定读取；绑定面板改为列出当前角色在酒馆里绑定的全部用户设定，可查看名字与设定内容后选择。
 * v1.5.7 更新：清除主题强塞的黑色描边与直角，选择面板改为紧凑高度，滚动条弱化，画面更简洁。
 * v1.5.8 更新：未绑定时点击胶囊直接绑定当前用户设定（只有一个可用设定时也直接绑定），已绑定后再点才打开面板更换或解除。
 * v1.5.9 更新：绑定读取按存档所属角色匹配，不再误用当前聊天角色；角色原本已绑定的面具会作为默认显示，不再显示为未绑定。
 * v1.5.10 更新：选择面板打开时自动选中当前/第一个设定，面具行改为按下即选中，避免点了没反应。
 * v1.5.11 更新：修复选择面板行点击失效（refresh 作用域导致点击报错），现在可正常切换面具。
 * v1.6.0 更新：世界书面板新增「世界书方案」开关组，可新建/编辑/应用条目开关方案；
 *   聊天存档可关联某个方案，打开该存档时自动应用对应方案。
 * v1.6.1 更新：统一黑白实色配色，新增右上角「黑白 / 主题」切换（跟随 CSS 主题且自动保证对比度）；
 *   修复手机端面板与世界书方案弹窗的横向溢出，窄屏方案胶囊自动换行。
 * v1.6.5 更新：弹窗用内联 !important 强制顶层、实色、居中与限宽，彻底覆盖主题的透明/层级规则。
 * v1.6.6 更新：修复手机端方案弹窗首次点“保存”被键盘/焦点拦截的问题；条目渲染与搜索改为更轻量的批量处理。
 * v1.7.4 更新：世界书方案条被原生面板重绘成空壳后自动补建；下拉空值/占位项不再误取第一本世界书。
 * v1.7.5 更新：存档绑定用户设定后，进档时先写入 chat_metadata.persona，酒馆不再弹「选择面具」。
 * v1.8.0 更新：原「角色主题绑定」扩展整体并入本插件——
 *   移除该扩展在扩展设置页的独立面板，功能改到面板内「主题绑定」页：
 *   当前角色卡片 / 自动应用开关 / 角色搜索 / 主题选择弹窗；
 *   旧绑定数据（extension_settings['character-theme-binder']）首次加载自动迁移；
 *   切换角色仍按原逻辑自动套用主题（去重 + 防抖，不重复重载，不卡顿）。
 * v1.8.3 更新：
 *   存档卡片的信息分层：楼层条数 / 存档大小 / 绑定 chips 一律完整显示不省略；
 *   最后一条消息正文只保留最多两行摘要，超出以省略号收尾，避免超长消息把卡片撑高。
 *
 * v1.8.2 更新：
 *   1) 存档卡片不再单开「聊天楼层」条，楼层数就在原有的「N 条 · 大小」里；
 *   2) 存档卡片标题 / 元信息 / 最后一条消息预览全部完整展示（可换行，不再出现省略号）；
 *   3) 世界书方案按当前所选世界书读取（编辑器选中 > 当前存档绑定 > 角色绑定 > 全局唯一兜底）。
 *
 * v1.15.0 更新：
 *   1) 收起判定只认 DOM 可见状态，isOpen 与 class 脱钩时点空白同样能收；
 *   2) 点空白改为 pointerdown / click / touchstart 三重兜底，且忽略程序化 click 与拖拽尾巴；
 *   3) 新增面板内向左划收起（鼠标与触屏分别走 pointer / touch，阈值 60px，竖向滚动与头像横条横滑不误触）；
 *   4) 手势唤醒改用 try/finally 解锁，异常不再让后续开合全部失效。
 *
 * 纯前端扩展，不修改 SillyTavern 核心代码；禁用或删除本扩展即可完全移除。
 */

import { saveSettingsDebounced, saveSettings, getRequestHeaders } from '../../../../script.js';
import { extension_settings } from '../../../../scripts/extensions.js';

const MODULE_NAME = 'nicoQuickCommands';
const MODULE_VERSION = '1.28.5';
// 这一份实例的身份证：热更换代后旧实例的 destroy 可能晚到，
// 只认自己建的节点，才不会把新实例刚挂上的面板一起清掉（清掉就再也拉不出侧边栏）
const NQC_OWNER = 'o' + Math.random().toString(36).slice(2, 9);

// 默认指令（可增删，改动保存在扩展设置中，本地持久化）
const DEFAULT_COMMANDS = [
    '（＄继续剧情，禁止替我做出任何举动或者说出任何话，禁止错乱剧情）',
    '（＄在角色状态栏下方新增可折叠的情感论坛状态栏。char为楼主匿名求助。回复帖子的评论不得少于20条，char回复的评论ID为楼主。）',
    '（＄在角色状态栏下方新增朋友圈html格式的模块。确保ui写实。要有char和NPC的朋友圈内容，同时也要有点赞和评论，跟随剧情更新。禁止单一重复内容。）',
    '（＄在角色状态栏下方添加物品碎碎念的折叠栏。内容为剧情当前的周围NPC或物品的碎碎念，不得少于15条，不得重复，要跟随剧情更新变化。）',
];

// 初始化扩展设置（兼容旧数据：缺字段时补默认值）
// 旧版默认指令（7条，v1.0.0）——完整匹配时迁移为新默认（去掉第2/3/6条）
const OLD_DEFAULT_COMMANDS = [
    '（＄继续剧情，禁止替我做出任何举动或者说出任何话，禁止错乱剧情）',
    '（＄读取char的人物性格设定生成，绝对禁止ooc，禁止输出八股文叙述和塑造八股三次男人物）',
    '（＄角色状态栏的WeChat聊天模块输出的内容禁止错乱，NPC在左侧，char在右侧。绝对禁止重复内容。）',
    '（＄在角色状态栏下方新增可折叠的情感论坛状态栏。char为楼主匿名求助。回复帖子的评论不得少于20条，char回复的评论ID为楼主。）',
    '（＄在角色状态栏下方新增朋友圈html格式的模块。确保ui写实。要有char和NPC的朋友圈内容，同时也要有点赞和评论，跟随剧情更新。禁止单一重复内容。）',
    '（＄小手机格式禁止错乱，确保user在右侧，char在左侧。头像禁止错乱。聊天内容要跟随剧情续写。）',
    '（＄在角色状态栏下方添加物品碎碎念的折叠栏。内容为剧情当前的周围NPC或物品的碎碎念，不得少于15条，不得重复，要跟随剧情更新变化。）',
];

if (!extension_settings[MODULE_NAME]) {
    extension_settings[MODULE_NAME] = { commands: DEFAULT_COMMANDS.slice(), commands2: [], nightMode: false, accentMode: 'mono' };
}
const settings = extension_settings[MODULE_NAME];

// 角色主题绑定（v1.8.0 与「角色主题绑定」扩展合并后的数据位）
if (!settings.themeBindings || typeof settings.themeBindings !== 'object' || Array.isArray(settings.themeBindings)) {
    settings.themeBindings = {};
}
if (typeof settings.themeAutoApply !== 'boolean') settings.themeAutoApply = true;
if (typeof settings.themeMigrated !== 'boolean') settings.themeMigrated = false;

// 热更新页（v1.9.0 与「无刷新热更新」插件合并后的数据位）
if (typeof settings.hotAuto !== 'boolean') settings.hotAuto = false;
// v1.17.0：每个扩展可绑一个 GitHub 仓库，点了先 git pull 再热更
if (!settings.hotSrc || typeof settings.hotSrc !== 'object' || Array.isArray(settings.hotSrc)) settings.hotSrc = {};
if (typeof settings.hotFav !== 'string') settings.hotFav = '';

// 日/夜切换图标：细线 SVG（不依赖酒馆主题的 Font Awesome 版本，渲染更稳定）
const NIGHT_ICON_MOON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>';
// 配色模式：半实心圆（黑白 / 跟随主题共用一枚图标，选中态靠描边与填充区分）
const NQC_ICON_CONTRAST = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="7.6" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M12 4.4a7.6 7.6 0 0 1 0 15.2Z" fill="currentColor" stroke="none"/></svg>';
const NIGHT_ICON_SUN = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>';
// 主题绑定页用小图标（细线 SVG，不依赖主题的 Font Awesome）
const NQC_SVG_SEARCH = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="6.4"/><path d="M15.9 15.9 20 20"/></svg>';
const NQC_SVG_REFRESH = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/></svg>';

const NQC_SVG_CHECK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12.5l5 5 11-11"/></svg>';
// 兼容旧数据：缺 nightMode 字段时补默认（日间）
if (typeof settings.nightMode !== 'boolean') settings.nightMode = false;
// 配色模式：mono=黑白（默认），theme=跟随当前 CSS 主题强调色
if (settings.accentMode !== 'theme' && settings.accentMode !== 'mono') settings.accentMode = 'mono';
// 旧版默认列表完整匹配时 → 替换为新默认（已自定义过的列表不受影响）
if (Array.isArray(settings.commands) && settings.commands.length === OLD_DEFAULT_COMMANDS.length &&
    OLD_DEFAULT_COMMANDS.every((c, i) => settings.commands[i] === c)) {
    settings.commands = DEFAULT_COMMANDS.slice();
    saveSettingsDebounced();
}
if (!Array.isArray(settings.commands) || settings.commands.length === 0) {
    settings.commands = DEFAULT_COMMANDS.slice();
}
// 第二页指令列表（v1.2.0）：与第一页相互独立，默认空，支持增删，本地持久化
if (!Array.isArray(settings.commands2)) settings.commands2 = [];

// ========== 参数 ==========
const EDGE_WIDTH = 56;      // 左边缘触发宽度（px）：40 太窄，手机上常"差几像素就唤不出"
const SWIPE_THRESHOLD = 30; // 向右滑动打开阈值（px）
const CLOSE_SWIPE_THRESHOLD = 60; // 向左滑动收起阈值（px，快速轻扫按 70% 判定）
const PANEL_HIDDEN_OFFSET = 342; // 与 CSS #nqc-panel left:-342px 保持一致

// ========== 状态 ==========
let panel = null;
let mask = null;
let listEl = null;
let idNameEl = null;
let idCharImg = null;
let idUserImg = null;
let addBtn = null;
let addRow = null;
let addBar = null;
let addDelBtn = null;
let delMode = false; // 指令删除模式：由底部 ✕ 打开，气泡上的删除键只在这一模式里出现
let inputEl = null;
let isOpen = false;
let nqcOpenRefreshRaf = 0;   // 开面板时把内容刷新挪到下一帧，别顶住滑入动画
let activePage = 1; // 当前页：1=第一页 2=第二页
let tabBtns = [];

/* ---------- 配色：黑白 / 跟随 CSS 主题（输出实色，自动保证文字对比度） ---------- */
function nqcParseColor(input) {
    if (!input) return null;
    const s = String(input).trim().toLowerCase();
    if (s === 'transparent') return { r: 0, g: 0, b: 0, a: 0 };
    let m = s.match(/^#([0-9a-f]{3,8})$/);
    if (m) {
        let h = m[1];
        if (h.length === 3 || h.length === 4) h = h.split('').map((c) => c + c).join('');
        if (h.length === 6 || h.length === 8) {
            return {
                r: parseInt(h.slice(0, 2), 16),
                g: parseInt(h.slice(2, 4), 16),
                b: parseInt(h.slice(4, 6), 16),
                a: h.length === 8 ? parseInt(h.slice(6, 8), 16) / 255 : 1,
            };
        }
    }
    m = s.match(/rgba?\(([^)]+)\)/);
    if (m) {
        const parts = m[1].split(/[,/ ]+/).filter(Boolean);
        if (parts.length >= 3) {
            const num = (v, max) => {
                const n = parseFloat(v);
                if (!Number.isFinite(n)) return 0;
                return v.includes('%') ? Math.round((n / 100) * max) : Math.round(n);
            };
            return {
                r: Math.max(0, Math.min(255, num(parts[0], 255))),
                g: Math.max(0, Math.min(255, num(parts[1], 255))),
                b: Math.max(0, Math.min(255, num(parts[2], 255))),
                a: parts[3] === undefined ? 1 : Math.max(0, Math.min(1, parseFloat(parts[3]))),
            };
        }
    }
    return null;
}

function nqcColorCss(c) {
    return `rgb(${Math.round(c.r)}, ${Math.round(c.g)}, ${Math.round(c.b)})`;
}

function nqcMix(a, b, t) {
    return {
        r: a.r + (b.r - a.r) * t,
        g: a.g + (b.g - a.g) * t,
        b: a.b + (b.b - a.b) * t,
        a: 1,
    };
}

function nqcComposite(fg, bg) {
    if (fg.a >= 1) return { ...fg, a: 1 };
    return {
        r: fg.r * fg.a + bg.r * (1 - fg.a),
        g: fg.g * fg.a + bg.g * (1 - fg.a),
        b: fg.b * fg.a + bg.b * (1 - fg.a),
        a: 1,
    };
}

function nqcLum(c) {
    const f = (v) => {
        v /= 255;
        return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    };
    return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b);
}

function nqcContrast(a, b) {
    const l1 = nqcLum(a);
    const l2 = nqcLum(b);
    return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

function nqcPickInk(bg) {
    const dark = { r: 17, g: 17, b: 17, a: 1 };
    const light = { r: 255, g: 255, b: 255, a: 1 };
    return nqcContrast(bg, dark) >= nqcContrast(bg, light) ? dark : light;
}

function nqcEnsureContrast(c, bg, minRatio) {
    if (nqcContrast(c, bg) >= minRatio) return c;
    const target = nqcLum(bg) > 0.5 ? { r: 0, g: 0, b: 0, a: 1 } : { r: 255, g: 255, b: 255, a: 1 };
    let best = target;
    for (let t = 0.12; t <= 1; t += 0.08) {
        const mixed = nqcMix(c, target, t);
        best = mixed;
        if (nqcContrast(mixed, bg) >= minRatio) return mixed;
    }
    return best;
}

function nqcReadThemeColor(prop, el) {
    const target = el || document.body;
    if (!target) return null;
    const raw = getComputedStyle(target).getPropertyValue(prop).trim();
    if (!raw) return null;
    const probe = document.createElement('span');
    probe.style.cssText = 'position:absolute;left:-9999px;top:-9999px;display:block;';
    probe.style.color = raw;
    document.body.appendChild(probe);
    const resolved = getComputedStyle(probe).color;
    probe.remove();
    const parsed = nqcParseColor(resolved);
    if (!parsed || parsed.a <= 0.03) return null;
    return parsed;
}

function nqcThemeBackground() {
    const fallback = () => (document.body && document.body.classList.contains('dark') ? { r: 28, g: 28, b: 30, a: 1 } : { r: 255, g: 255, b: 255, a: 1 });
    let bg = nqcParseColor(getComputedStyle(document.body).backgroundColor);
    if (!bg || bg.a < 0.6) {
        const htmlBg = nqcParseColor(getComputedStyle(document.documentElement).backgroundColor);
        if (htmlBg && htmlBg.a >= 0.6) bg = htmlBg;
    }
    if (!bg || bg.a < 0.6) {
        const bodyText = nqcParseColor(getComputedStyle(document.body).color);
        if (bodyText && nqcLum(bodyText) > 0.6) return { r: 28, g: 28, b: 30, a: 1 };
        return fallback();
    }
    return nqcComposite(bg, fallback());
}

function nqcApplyAccentVars(el, baseBg, isNight) {
    if (!el) return;
    let accent;
    if (settings.accentMode === 'theme') {
        accent = nqcReadThemeColor('--SmartThemeQuoteColor', el)
            || nqcReadThemeColor('--SmartThemeEmColor', el)
            || nqcReadThemeColor('--SmartThemeBodyColor', el)
            || nqcReadThemeColor('color', el);
        accent = accent ? nqcComposite(accent, baseBg) : (nqcLum(baseBg) > 0.5 ? { r: 17, g: 17, b: 17, a: 1 } : { r: 245, g: 245, b: 247, a: 1 });
        // 主题色太浅/太接近底色时向黑白方向压一档，保证按钮与选中态清晰
        accent = nqcEnsureContrast(accent, baseBg, 3.2);
    } else {
        accent = isNight || nqcLum(baseBg) < 0.5
            ? { r: 245, g: 245, b: 247, a: 1 }
            : { r: 17, g: 17, b: 17, a: 1 };
    }
    const ink = nqcPickInk(accent);
    const strong = nqcLum(accent) > 0.5
        ? nqcMix(accent, { r: 0, g: 0, b: 0, a: 1 }, 0.16)
        : nqcMix(accent, { r: 255, g: 255, b: 255, a: 1 }, 0.14);
    const soft = nqcMix(baseBg, accent, 0.1);
    const soft2 = nqcMix(baseBg, accent, 0.18);
    const line = nqcMix(baseBg, accent, 0.3);
    el.style.setProperty('--nqc-accent', nqcColorCss(accent));
    el.style.setProperty('--nqc-accent-ink', nqcColorCss(ink));
    el.style.setProperty('--nqc-accent-strong', nqcColorCss(strong));
    el.style.setProperty('--nqc-accent-soft', nqcColorCss(soft));
    el.style.setProperty('--nqc-accent-soft-2', nqcColorCss(soft2));
    el.style.setProperty('--nqc-accent-line', nqcColorCss(line));
    // iMessage 蓝跟随明暗切换，保证在实色弹窗与面板上都清晰
    el.style.setProperty('--nqc-im-blue', isNight ? '#0a84ff' : '#007aff');
    el.style.setProperty('--nqc-im-blue-strong', isNight ? '#3f9bff' : '#0064d2');
    el.style.setProperty('--nqc-im-blue-soft', isNight ? 'rgba(10, 132, 255, 0.2)' : 'rgba(0, 122, 255, 0.12)');
    el.style.setProperty('--nqc-im-blue-line', isNight ? 'rgba(10, 132, 255, 0.34)' : 'rgba(0, 122, 255, 0.24)');
}

function nqcForceModalLayer(modalEl, card, solidModalBg) {
    if (!modalEl) return;
    const topHost = modalEl.parentElement;
    if (topHost && topHost.id === 'nqc-wb-top') {
        topHost.style.setProperty('position', 'fixed', 'important');
        topHost.style.setProperty('inset', '0', 'important');
        topHost.style.setProperty('z-index', '2147483647', 'important');
        topHost.style.setProperty('pointer-events', 'none', 'important');
        topHost.style.setProperty('display', 'block', 'important');
    }
    // 若原生世界书面板是 <dialog> / 顶层弹层，z-index 无法压过它；用 Popover 顶层级兜底。
    if (typeof modalEl.showPopover === 'function') {
        try {
            if (!modalEl.hasAttribute('popover')) modalEl.setAttribute('popover', 'manual');
            if (!modalEl.matches(':popover-open')) modalEl.showPopover();
        } catch (e) { /* 不支持时退回普通 fixed 层 */ }
    }
    modalEl.style.setProperty('position', 'fixed', 'important');
    modalEl.style.setProperty('inset', '0', 'important');
    modalEl.style.setProperty('width', '100vw', 'important');
    modalEl.style.setProperty('height', '100vh', 'important');
    modalEl.style.setProperty('max-width', 'none', 'important');
    modalEl.style.setProperty('max-height', 'none', 'important');
    modalEl.style.setProperty('margin', '0', 'important');
    modalEl.style.setProperty('border', '0', 'important');
    modalEl.style.setProperty('z-index', '2147483647', 'important');
    modalEl.style.setProperty('display', 'flex', 'important');
    modalEl.style.setProperty('align-items', 'center', 'important');
    modalEl.style.setProperty('justify-content', 'center', 'important');
    modalEl.style.setProperty('box-sizing', 'border-box', 'important');
    modalEl.style.setProperty('padding', '18px', 'important');
    modalEl.style.setProperty('overflow', 'hidden', 'important');
    modalEl.style.setProperty('background', 'rgba(0, 0, 0, 0.30)', 'important');
    modalEl.style.setProperty('opacity', '1', 'important');
    modalEl.style.setProperty('visibility', 'visible', 'important');
    modalEl.style.setProperty('pointer-events', 'auto', 'important');

    if (!card) return;
    const mobile = window.innerWidth <= 560;
    card.style.setProperty('display', 'flex', 'important');
    card.style.setProperty('flex-direction', 'column', 'important');
    card.style.setProperty('width', '100%', 'important');
    card.style.setProperty('max-width', mobile ? 'min(390px, calc(100vw - 32px))' : '440px', 'important');
    card.style.setProperty('max-height', mobile ? 'calc(100dvh - 36px)' : 'min(76vh, 720px)', 'important');
    card.style.setProperty('box-sizing', 'border-box', 'important');
    card.style.setProperty('overflow', 'hidden', 'important');
    card.style.setProperty('background', nqcColorCss(solidModalBg), 'important');
    card.style.setProperty('opacity', '1', 'important');
    card.style.setProperty('visibility', 'visible', 'important');
    card.style.setProperty('position', 'relative', 'important');
    card.style.setProperty('z-index', '1', 'important');
    card.style.setProperty('border', '0', 'important');
    card.style.setProperty('border-radius', '20px', 'important');
    card.style.setProperty('padding', mobile ? '16px 14px calc(14px + env(safe-area-inset-bottom))' : '18px 16px 16px', 'important');

    const list = card.querySelector('.nqc-wb-list');
    if (list) {
        list.style.setProperty('flex', '1 1 auto', 'important');
        list.style.setProperty('min-height', '0', 'important');
        list.style.setProperty('overflow-y', 'auto', 'important');
        list.style.setProperty('overflow-x', 'hidden', 'important');
    }
    const head = card.querySelector('.nqc-wb-cardhead');
    const foot = card.querySelector('.nqc-wb-foot');
    [head, foot].forEach(function(el){
        if (!el) return;
        el.style.setProperty('flex', '0 0 auto', 'important');
        el.style.setProperty('min-width', '0', 'important');
        el.style.setProperty('max-width', '100%', 'important');
    });
}

function applyAccentTheme() {
    try {
        const themeBg = nqcThemeBackground();
        const themeNight = nqcLum(themeBg) < 0.5;
        nqcApplyAccentVars(document.documentElement, themeBg, themeNight);

        const panelEl = panel || document.getElementById('nqc-panel');
        if (panelEl) {
            let panelBg = nqcParseColor(getComputedStyle(panelEl).backgroundColor);
            if (!panelBg || panelBg.a < 0.6) panelBg = panelEl.classList.contains('night') ? { r: 28, g: 28, b: 30, a: 1 } : { r: 245, g: 245, b: 247, a: 1 };
            panelBg = nqcComposite(panelBg, themeBg);
            nqcApplyAccentVars(panelEl, panelBg, panelEl.classList.contains('night'));
        }

        const modalEl = document.getElementById('nqc-wb-modal') || document.getElementById('nqc-pp-modal');
        if (modalEl) {
            const card = modalEl.querySelector('.nqc-wb-card');
            let modalBg = card ? nqcParseColor(getComputedStyle(card).backgroundColor) : null;
            if (!modalBg || modalBg.a < 0.6) modalBg = themeBg;
            const solidModalBg = nqcComposite(modalBg, themeBg);
            /* 主题可能把卡片底色解析成透明，弹窗必须自己落一层实色 */
            modalEl.style.setProperty('--nqc-modal-bg', nqcColorCss(solidModalBg));
            nqcApplyAccentVars(modalEl, solidModalBg, nqcLum(solidModalBg) < 0.5);
            nqcForceModalLayer(modalEl, card, solidModalBg);
        }

        const accentBtn = document.getElementById('nqc-accent-btn');
        if (accentBtn) {
            const isTheme = settings.accentMode === 'theme';
            // 只换标题与状态，不覆盖里面的图标
            accentBtn.title = isTheme ? '当前跟随主题配色，点击切回黑白' : '当前为黑白配色，点击跟随 CSS 主题';
            accentBtn.setAttribute('aria-label', isTheme ? '配色：跟随主题' : '配色：黑白');
            accentBtn.setAttribute('aria-pressed', isTheme ? 'true' : 'false');
            accentBtn.classList.toggle('is-theme', isTheme);
        }
    } catch (e) {
        // 配色只是视觉增强，任何主题差异都不应影响面板功能
    }
    // 自身写入会改动主题变量，短暂静默期避免 MutationObserver 自触发空转
    nqcAccentQuietUntil = Date.now() + 100;
}

/* 主题重算合并到下一帧：夜间切换 / 主题变量变动可能连续触发多次，
   合并后只读一次计算样式、只写一轮变量，避免切换时反复重排卡顿 */
var nqcAccentRaf = 0;
var nqcAccentQuietUntil = 0;
function scheduleAccentTheme() {
    if (nqcAccentRaf) return;
    if (Date.now() < nqcAccentQuietUntil) return;
    nqcAccentRaf = requestAnimationFrame(function () {
        nqcAccentRaf = 0;
        applyAccentTheme();
    });
}

/* 只在“跟随主题”模式下监听主题变量；黑白模式下不做任何监听，零额外开销 */
var nqcThemeObserver = null;
function syncThemeObserver() {
    try {
        if (nqcThemeObserver) {
            nqcThemeObserver.disconnect();
            nqcThemeObserver = null;
        }
        if (settings.accentMode !== 'theme') return;
        nqcThemeObserver = new MutationObserver(scheduleAccentTheme);
        nqcThemeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'style'] });
        if (document.body) {
            nqcThemeObserver.observe(document.body, { attributes: true, attributeFilter: ['class', 'style'] });
        }
    } catch (e) { /* 忽略 */ }
}

// 手势状态
let startX = 0;
let startY = 0;
let isEdgeTouch = false;
let isMouseDown = false;
let ticking = false; // rAF 节流锁

// ========== Toast（存档加载 / 新聊天等轻反馈） ==========

let nqcToastEl = null;
let nqcToastTimer = null;

function nqcToast(msg) {
    if (!msg) return;
    if (!nqcToastEl) {
        nqcToastEl = document.createElement('div');
        nqcToastEl.className = 'nqc-toast';
        document.body.appendChild(nqcToastEl);
    }
    nqcToastEl.textContent = msg;
    // 不再用 void offsetWidth 强制同步重排（切档瞬间正是主线程最忙的时候）：
    // 直接挂 show class 即可，连续提示只更新文字、不重播动画，也不额外触发一次重排
    if(!nqcToastEl.classList.contains('show')) nqcToastEl.classList.add('show');
    clearTimeout(nqcToastTimer);
    nqcToastTimer = setTimeout(() => { if(nqcToastEl) nqcToastEl.classList.remove('show'); }, 1600);
}

// ========== 聊天存档区（原 nicoDrawPanel 第二页完整迁入） ==========
/* 功能与迁出前完全一致：按角色归档 / 展开查看存档 / 备注 / 存档专属头像 / 一键加载 /
   ＋新聊天 / 数量懒加载 / 并发限流 5 / 请求超时 20s / 列表缓存 / 渲染串行化 / 当前标记；
   存储仍用 extension_settings['chat-archive-manager']，旧备注与专属头像无缝继承；
   首次打开面板才发起网络请求，启动阶段零请求、零列表渲染；
   扩展重载时解绑旧事件、断开旧 Observer、清理定时器，不叠加、不卡顿。 */
var nqcArchive = (function(){
    var MODULE_NAME = 'chat-archive-manager';
    var MODULE_VERSION = '1.28.5';

    /* ---------- 酒馆上下文桥接（防御式，取不到不拖垮主面板） ---------- */
    function getContext(){
        try{
            if(window.SillyTavern && typeof window.SillyTavern.getContext==='function') return window.SillyTavern.getContext();
        }catch(e){}
        return null;
    }
    // setActiveGroup / saveChatDebounced 未挂在 getContext() 上：动态 import 一次（ESM 缓存，不会重复执行酒馆主模块）
    var arcMod = { setActiveGroup:null, saveChatDebounced:null, doNewChat:null, createOrEditCharacter:null, deleteCharacterChatByName:null, replaceCurrentChat:null, setUserAvatar:null };
    var arcModReady = Promise.resolve();
    try{
        arcModReady = import('../../../../script.js').then(function(m){
            if(m && typeof m.setActiveGroup==='function') arcMod.setActiveGroup = m.setActiveGroup;
            if(m && typeof m.saveChatDebounced==='function') arcMod.saveChatDebounced = m.saveChatDebounced;
            if(m && typeof m.doNewChat==='function') arcMod.doNewChat = m.doNewChat;
            if(m && typeof m.createOrEditCharacter==='function') arcMod.createOrEditCharacter = m.createOrEditCharacter;
            if(m && typeof m.deleteCharacterChatByName==='function') arcMod.deleteCharacterChatByName = m.deleteCharacterChatByName;
            if(m && typeof m.replaceCurrentChat==='function') arcMod.replaceCurrentChat = m.replaceCurrentChat;
            if(m && typeof m.setUserAvatar==='function') arcMod.setUserAvatar = m.setUserAvatar;
        }).catch(function(e){ console.warn('['+MODULE_NAME+'] script.js 桥接失败，群聊退出/即时保存将走兜底', e); });
    }catch(e){ console.warn('['+MODULE_NAME+'] 动态 import 不可用', e); }

    // 世界书模块同样按需加载，避免拖慢面板启动；只在用户操作方案或切换存档时使用
    try{
        wiModReady = import('../../../../scripts/world-info.js').then(function(m){
            if(m && typeof m.loadWorldInfo==='function') wiMod = m;
            return wiMod;
        }).catch(function(e){ console.warn('['+MODULE_NAME+'] world-info.js 桥接失败', e); return null; });
    }catch(e){ console.warn('['+MODULE_NAME+'] 世界书动态 import 不可用', e); }

    // Chat Completion 预设的 PromptManager 同样按需加载：只在操作预设方案时使用
    try{
        presetModReady = import('../../../../scripts/openai.js').then(function(m){
            if(m && m.oai_settings) presetMod = m;
            return presetMod;
        }).catch(function(e){ console.warn('['+MODULE_NAME+'] openai.js 桥接失败', e); return null; });
    }catch(e){ console.warn('['+MODULE_NAME+'] openai 动态 import 不可用', e); }

    // 预设切换需要 preset-manager 的 selectPreset；单独拿一份引用，避免依赖全局挂载
    try{
        presetMgrReady = import('../../../../scripts/preset-manager.js').then(function(m){
            if(m && typeof m.getPresetManager === 'function') presetMgrMod = m;
            return presetMgrMod;
        }).catch(function(e){ console.warn('['+MODULE_NAME+'] preset-manager.js 桥接失败', e); return null; });
    }catch(e){ console.warn('['+MODULE_NAME+'] preset-manager 动态 import 不可用', e); }

    /* ---------- 持久化设置（沿用独立版存储键，旧数据自动继承） ---------- */
    function rawSettings(){
        var c = getContext();
        var es = c && (c.extensionSettings || c.extension_settings);
        return es || null;
    }
    function getSettings(){
        var es = rawSettings();
        if(!es) return null;
        if(!es[MODULE_NAME]) es[MODULE_NAME] = { notes:{} };
        if(!es[MODULE_NAME].notes) es[MODULE_NAME].notes = {};
        if(!es[MODULE_NAME].avatars) es[MODULE_NAME].avatars = {};
        if(!es[MODULE_NAME].chatAvatarVideos) es[MODULE_NAME].chatAvatarVideos = {};
        if(!es[MODULE_NAME].pins) es[MODULE_NAME].pins = {};
        if(!es[MODULE_NAME].favorites) es[MODULE_NAME].favorites = {};
        if(!es[MODULE_NAME].locks) es[MODULE_NAME].locks = {};
        if(!es[MODULE_NAME].personaBindings) es[MODULE_NAME].personaBindings = {};
        if(!es[MODULE_NAME].worldbookPlans) es[MODULE_NAME].worldbookPlans = {};
        if(!es[MODULE_NAME].worldbookActive) es[MODULE_NAME].worldbookActive = {};
        if(!es[MODULE_NAME].chatWorldbookBindings) es[MODULE_NAME].chatWorldbookBindings = {};
        if(!es[MODULE_NAME].presetPlans) es[MODULE_NAME].presetPlans = {};
        if(!es[MODULE_NAME].presetActive) es[MODULE_NAME].presetActive = {};
        if(!es[MODULE_NAME].chatPresetBindings) es[MODULE_NAME].chatPresetBindings = {};
        return es[MODULE_NAME];
    }
    var settings = getSettings() || { notes:{}, avatars:{}, chatAvatarVideos:{}, pins:{}, favorites:{}, locks:{}, personaBindings:{}, worldbookPlans:{}, worldbookActive:{}, chatWorldbookBindings:{}, presetPlans:{}, presetActive:{}, chatPresetBindings:{} };
    var notes = settings.notes;
    var avatars = settings.avatars;
    var chatAvatarVideos = settings.chatAvatarVideos || {};
    var pins = settings.pins;
    var favorites = settings.favorites;
    var locks = settings.locks;
    var personaBindings = settings.personaBindings;
    var worldbookPlans = settings.worldbookPlans;
    var worldbookActive = settings.worldbookActive;
    var chatWorldbookBindings = settings.chatWorldbookBindings;
    var presetPlans = settings.presetPlans;
    var presetActive = settings.presetActive;
    var chatPresetBindings = settings.chatPresetBindings;
    // 桥接晚于模块执行就绪时，把就绪前写入的临时数据并回真实设置
    function ensureSettings(){
        var s = getSettings();
        if(!s) return false;
        if(s !== settings){
            Object.keys(notes).forEach(function(k){ if(!s.notes[k]) s.notes[k] = notes[k]; });
            Object.keys(avatars).forEach(function(k){ if(!s.avatars[k]) s.avatars[k] = avatars[k]; });
            Object.keys(chatAvatarVideos).forEach(function(k){ if(!s.chatAvatarVideos[k]) s.chatAvatarVideos[k] = chatAvatarVideos[k]; });
            Object.keys(pins).forEach(function(k){ if(!s.pins[k]) s.pins[k] = pins[k]; });
            Object.keys(favorites).forEach(function(k){ if(!s.favorites[k]) s.favorites[k] = favorites[k]; });
            Object.keys(locks).forEach(function(k){ if(!s.locks[k]) s.locks[k] = locks[k]; });
            Object.keys(personaBindings).forEach(function(k){ if(!s.personaBindings[k]) s.personaBindings[k] = personaBindings[k]; });
            Object.keys(worldbookPlans).forEach(function(k){ if(!s.worldbookPlans[k]) s.worldbookPlans[k] = worldbookPlans[k]; });
            Object.keys(worldbookActive).forEach(function(k){ if(!s.worldbookActive[k]) s.worldbookActive[k] = worldbookActive[k]; });
            Object.keys(chatWorldbookBindings).forEach(function(k){ if(!s.chatWorldbookBindings[k]) s.chatWorldbookBindings[k] = chatWorldbookBindings[k]; });
            Object.keys(presetPlans).forEach(function(k){ if(!s.presetPlans[k]) s.presetPlans[k] = presetPlans[k]; });
            Object.keys(presetActive).forEach(function(k){ if(!s.presetActive[k]) s.presetActive[k] = presetActive[k]; });
            Object.keys(chatPresetBindings).forEach(function(k){ if(!s.chatPresetBindings[k]) s.chatPresetBindings[k] = chatPresetBindings[k]; });
            settings = s; notes = s.notes; avatars = s.avatars; pins = s.pins; favorites = s.favorites; locks = s.locks; personaBindings = s.personaBindings;
            chatAvatarVideos = s.chatAvatarVideos || {};
            worldbookPlans = s.worldbookPlans; worldbookActive = s.worldbookActive; chatWorldbookBindings = s.chatWorldbookBindings;
            presetPlans = s.presetPlans; presetActive = s.presetActive; chatPresetBindings = s.chatPresetBindings;
        }
        return true;
    }
    function saveSettings(){
        try{ var c = getContext(); if(c && c.saveSettingsDebounced) c.saveSettingsDebounced(); }catch(e){}
    }

    /* ---------- DOM 与状态 ---------- */
    var arcPage = null, listEl = null, railEl = null, panelEl = null, selNameEl = null, selSubEl = null, newChatBtn = null;
    var statsEl = null, refreshBtn = null, filterEl = null;
    var countsStarted = false; // 首次进入存档页才拉取数量（懒加载）
    var countsLoaded = false;
    var counts = {};        // avatar -> 存档数量
    var chatsCache = {};    // avatar -> 完整存档列表
    var activeAvatar = null;   // 当前展开的角色（null = 只显示头像条）
    var COUNT_CONCURRENCY = 5;
    var FETCH_TIMEOUT = 20000;
    var cacheVersion = 0;
    var countsPromise = null;
    var renderChain = Promise.resolve();
    var lastSignature = null;

    // 切换存档串行锁：切换期间忽略重复点击，并压掉中间态的「当前」标记 / 头像刷新
    var switching = false;
    var deleting = false;
    var pendingPersonaStamp = null;
    var confirmEl = null;
    var confirmClose = null;
    var personaPickerEl = null;
    var personaPickerClose = null;
    var wbPickerEl = null;
    var wbPickerClose = null;
    var wbPlanModalEl = null;
    var wbPlanModalClose = null;
    var wbOpenSeq = 0;
    var wbApplyTimer = null;
    var wbApplying = false;
    var wbApplyChain = Promise.resolve();
    var wbBarEl = null;
    var wbBarWorld = null;
    var wbBarSig = '';
    var wbBarBound = false;
    var wbPrefetched = {};
    // 世界书上下文判定：记录“最近一次手动选中的编辑器世界书”和“最近一次切存档的时间”
    var wbEditorPick = { world: null, at: 0 };
    var wbChatSwitchedAt = Date.now();
    var wiMod = null;
    // 注意：上面的动态 import 已先把 Promise 赋给同名变量；这里不能再直接初始化，否则会把已发起的加载覆盖掉。
    var wiModReady = wiModReady || Promise.resolve();
    var presetMod = null;
    var presetModReady = presetModReady || Promise.resolve();
    var presetMgrMod = null;
    var presetMgrReady = presetMgrReady || Promise.resolve();
    var ppBarEl = null;
    var ppBarSig = '';
    var ppModalEl = null;
    var ppModalClose = null;
    var ppPickerEl = null;
    var ppPickerClose = null;
    var ppApplyChain = Promise.resolve();
    var ppBarBound = false;
    var ppApplyTimer = null;
    var ppApplying = false;

    var boundEvents = [];
    var timers = [];
    var chatObserver = null, chatObserverTarget = null;
    var applyScheduled = false;
    var avatarFileInput = null;
    /* ---------- 性能：把可延后的重活挪出「切档瞬间」 ----------
       大档切换时主线程被渲染占满，任何同步的全量扫描 / 网络预热都会直接变成卡顿；
       这里统一走 requestIdleCallback（不支持则退回 setTimeout），行为不变、只是晚一点做。 */
    function nqcIdleWait(timeout){
        return new Promise(function(res){
            var done = false;
            var fin = function(){ if(done) return; done = true; res(); };
            try{
                if(typeof window.requestIdleCallback === 'function'){ window.requestIdleCallback(fin, { timeout: timeout || 600 }); return; }
            }catch(e){}
            var t = setTimeout(fin, 40); timers.push(t);
        });
    }
    var wbSelfWriteUntil = 0;    // 我们自己正在写世界书的窗口，期间收到的改写事件不算「外部改写」
    function nqcIdle(fn, timeout){
        var run = function(){ try{ fn(); }catch(e){ console.warn('[nqc-perf] 延后任务失败', e); } };
        try{
            if(typeof window.requestIdleCallback === 'function'){
                window.requestIdleCallback(run, { timeout: timeout || 800 });
                return;
            }
        }catch(e){ /* 退回 setTimeout */ }
        var tid = setTimeout(run, 40);
        timers.push(tid);
    }
    var avatarScanQueued = false;
    function scheduleAvatarScan(){
        if(avatarScanQueued) return;
        avatarScanQueued = true;
        nqcIdle(function(){ avatarScanQueued = false; applyAvatarForCurrentChat(); }, 900);
    }
    var forceAvatarStamp = {};   // chatId::url -> 1：该存档的 force_avatar 已经同步过，不再全量扫
    var wbWorldVer = 0;          // 世界书被改写的次数，用来判断缓存的应用结果是否还成立
    var wbAppliedStamp = {};     // world -> { planId, ver }
    function arcTimeout(fn, ms){ var id = setTimeout(fn, ms); timers.push(id); return id; }

    /* ---------- 极简 SVG 图标（与主页同一套 24x24 线性填充风格） ---------- */
    var SVG_CHEVRON = '<svg viewBox="0 0 24 24"><path d="M9.29 6.71L14.58 12l-5.29 5.29L10.71 18.7l6.59-6.59a1 1 0 0 0 0-1.41l-6.59-6.59z"/></svg>';
    var SVG_IMAGE = '<svg viewBox="0 0 24 24"><path d="M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.9 13.05l2.1 2.53 3.1-3.88L19 17H5l3.9-3.95z"/></svg>';
    var SVG_ERASER = '<svg viewBox="0 0 24 24"><path d="M15.14 3c-.51 0-1.02.2-1.41.59L2.59 14.73a2 2 0 0 0 0 2.83l3.85 3.85c.39.39.9.59 1.41.59H22v-2H7.83l-3-3L13.44 5.7l5.06 5.1 1.42-1.41a2 2 0 0 0 0-2.84l-3.36-3.36A1.98 1.98 0 0 0 15.14 3z"/></svg>';
    var SVG_TRASH = '<svg viewBox="0 0 24 24"><path d="M4 7h16M9 7V5.5h6V7M6.5 7l.8 12.2a1 1 0 0 0 1 .8h7.4a1 1 0 0 0 1-.8L17.5 7M10 11v5M14 11v5"/></svg>';
    var SVG_PIN = '<svg viewBox="0 0 24 24"><path d="M9 3h6l-1.2 6.2 2.7 2.8v2H13v6.4l-1 .9-1-.9V14H6.5v-2l2.7-2.8L9 3z"/></svg>';
    var SVG_STAR = '<svg viewBox="0 0 24 24"><path d="M12 3.5l2.5 5.1 5.6.8-4 3.9.9 5.6-5-2.6-5 2.6.9-5.6-4-3.9 5.6-.8z"/></svg>';
    var SVG_LOCK_OPEN = '<svg viewBox="0 0 24 24"><path d="M7.5 10V7a5 5 0 0 1 9.4-2.3"/><rect x="4.5" y="10" width="15" height="10" rx="2"/></svg>';
    var SVG_LOCK_CLOSED = '<svg viewBox="0 0 24 24"><path d="M7.5 10V7a4.5 4.5 0 0 1 9 0v3"/><rect x="4.5" y="10" width="15" height="10" rx="2"/></svg>';
    var SVG_USER = '<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="3.6"/><path d="M5 19.4c0-3.4 3.1-5.6 7-5.6s7 2.2 7 5.6"/></svg>';
    var SVG_CHECK = '<svg viewBox="0 0 24 24"><path d="M4 12.5l5 5 11-11"/></svg>';
    var SVG_BOOK = '<svg viewBox="0 0 24 24"><path d="M5 4.5h11a2 2 0 0 1 2 2v13H7a2 2 0 0 1-2-2z"/><path d="M7 19.5h11"/><path d="M8.5 8h6M8.5 11h4.5"/></svg>';
    var SVG_SLIDERS = '<svg viewBox="0 0 24 24"><path d="M4 7h8.5M17.5 7H20M4 17h3.5M12.5 17H20"/><circle cx="15" cy="7" r="2.2"/><circle cx="10" cy="17" r="2.2"/></svg>';
    var SVG_PLUS = '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>';
    var SVG_PENCIL = '<svg viewBox="0 0 24 24"><path d="M4.5 19.5l4.2-.9L19.3 8a1.8 1.8 0 0 0 0-2.5l-.8-.8a1.8 1.8 0 0 0-2.5 0L5.4 15.3z"/><path d="M14.8 6.2l3 3"/></svg>';

    /* ---------- 工具函数 ---------- */
    function noteKey(avatar, fileName){ return avatar + '::' + fileName; }

    function currentPersonaKey(){
        var c = getContext();
        if(!c) return '';
        // 酒馆 getContext() 不暴露 user_avatar；优先读用户设定面板的选中态
        try{
            var selected = document.querySelector('#user_avatar_block .avatar-container.selected');
            var domKey = selected ? selected.getAttribute('data-avatar-id') : '';
            if(domKey) return String(domKey);
        }catch(e){}
        var meta = c.chatMetadata || {};
        if(meta.persona) return String(meta.persona);
        var pu = c.powerUserSettings || c.power_user || {};
        if(pu.default_persona) return String(pu.default_persona);
        var personas = pu.personas || {};
        var currentName = String(c.name1 || '').trim();
        if(currentName){
            var keys = Object.keys(personas);
            var matched = '';
            var matchedCount = 0;
            for(var i = 0; i < keys.length; i++){
                if(String(personas[keys[i]] || '') === currentName){
                    if(!matched) matched = keys[i];
                    matchedCount++;
                }
            }
            // 同名面具不唯一时不做反查，避免误判成“已是当前设定”而跳过切换
            if(matchedCount === 1) return matched;
        }
        return '';
    }

    function personaNameOf(key, fallback){
        var c = getContext();
        var personas = (c && c.powerUserSettings && c.powerUserSettings.personas) || {};
        var name = String(personas[key] || fallback || '').trim();
        if(!name) name = String(key || '').replace(/\.(png|jpe?g|webp)$/i, '');
        if(!name || name === 'user-default') name = '默认用户';
        return name;
    }

    function personaPlainText(value){
        var text = String(value || '');
        text = text.replace(/<br\s*\/?>/gi, '\n').replace(/<\/(p|div|li|h[1-6])>/gi, '\n');
        text = text.replace(/<[^>]+>/g, '');
        text = text.replace(/^\s{0,3}#{1,6}\s*/gm, '').replace(/^\s*[-*+]\s+/gm, '· ');
        text = text.replace(/\*\*(.*?)\*\*/g, '$1').replace(/__(.*?)__/g, '$1');
        text = text.replace(/\r/g, '').replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n');
        return text.trim();
    }


    function currentPersonaInfo(){
        var key = currentPersonaKey();
        if(!key) return null;
        return { avatar:key, name:personaNameOf(key, '') };
    }

    function currentCharacterInfo(){
        var c = getContext();
        if(!c) return null;
        if(c.groupId){
            var groups = c.groups || [];
            var group = null;
            for(var i = 0; i < groups.length; i++){
                if(String(groups[i].id) === String(c.groupId)){ group = groups[i]; break; }
            }
            return { type:'group', id:String(c.groupId), name:String((group && group.name) || '当前群聊') };
        }
        var chars = c.characters || [];
        var idx = Number(c.characterId);
        var ch = Number.isFinite(idx) ? chars[idx] : null;
        if(!ch || !ch.avatar) return null;
        return { type:'character', id:String(ch.avatar), name:String(ch.name || '当前角色') };
    }

    function personaAvatarUrl(key){
        try{
            var c = getContext();
            if(c && typeof c.getThumbnailUrl === 'function'){
                var url = c.getThumbnailUrl('persona', key);
                if(url) return String(url);
            }
        }catch(e){}
        return '/User Avatars/' + encodeURIComponent(String(key || ''));
    }

    function characterTargetForAvatar(avatar){
        var c = getContext();
        if(!c || !avatar) return null;
        var key = String(avatar);
        var chars = c.characters || [];
        for(var i = 0; i < chars.length; i++){
            if(chars[i] && String(chars[i].avatar) === key){
                return { type:'character', id:key, name:String(chars[i].name || key) };
            }
        }
        var groups = c.groups || [];
        for(var j = 0; j < groups.length; j++){
            var g = groups[j];
            if(g && (String(g.id) === key || String(g.avatar || '') === key)){
                return { type:'group', id:String(g.id), name:String(g.name || '群聊') };
            }
        }
        return { type:'character', id:key, name:key.replace(/\.(png|jpe?g|webp)$/i, '') };
    }

    function characterPersonaOptions(avatar){
        var c = getContext();
        if(!c) return [];
        var target = avatar ? characterTargetForAvatar(avatar) : currentCharacterInfo();
        if(!target || !target.id) return [];
        var pu = c.powerUserSettings || c.power_user || {};
        var descriptions = pu.persona_descriptions || {};
        var out = [];
        Object.keys(descriptions).forEach(function(key){
            var d = descriptions[key] || {};
            var connections = d.connections || [];
            var connected = false;
            for(var i = 0; i < connections.length; i++){
                var item = connections[i];
                if(item && item.type === target.type && String(item.id) === target.id){ connected = true; break; }
            }
            if(!connected) return;
            out.push({
                key:key,
                name:personaNameOf(key, ''),
                description:personaPlainText(d.description),
                avatar:personaAvatarUrl(key)
            });
        });
        out.sort(function(a, b){ return a.name.localeCompare(b.name, 'zh-Hans-CN'); });
        return out;
    }

    // 存档没有单独绑定时，继承角色当前正在使用的用户设定（角色只绑了一个时直接用它）
    function effectivePersonaBinding(avatar, fileName, options){
        ensureSettings();
        var b = personaBindings[noteKey(avatar, fileName)];
        // 同一份存档可能被记成 xxx.jsonl / xxx.json / 无后缀 三种写法；精确键没命中就按去后缀再比一次
        if(!b || !b.avatar){
            var leg = explicitPersonaBindingFor(avatar, fileName);
            if(leg && leg.avatar) b = leg;
        }
        if(b && b.avatar) return { avatar:b.avatar, name:b.name, explicit:true };
        var list = options || characterPersonaOptions(avatar);
        if(!list.length) return null;
        var currentKey = currentPersonaKey();
        if(currentKey){
            for(var i = 0; i < list.length; i++){
                if(list[i].key === currentKey) return { avatar:list[i].key, name:list[i].name, explicit:false };
            }
        }
        if(list.length === 1) return { avatar:list[0].key, name:list[0].name, explicit:false };
        return null;
    }

    // 只按存档里“显式绑定”的人设查找，避免把继承来的当前面具写死到存档
    function explicitPersonaBindingFor(avatar, fileName){
        ensureSettings();
        if(!avatar || !fileName) return null;
        var exact = personaBindings[noteKey(avatar, fileName)];
        if(exact && exact.avatar) return exact;
        var base = stripJsonl(fileName).toLowerCase();
        var keys = Object.keys(personaBindings);
        for(var i = 0; i < keys.length; i++){
            var k = keys[i];
            var sep = k.indexOf('::');
            if(sep < 0) continue;
            if(k.slice(0, sep) !== String(avatar)) continue;
            if(stripJsonl(k.slice(sep + 2)).toLowerCase() !== base) continue;
            var hit = personaBindings[k];
            if(hit && hit.avatar) return hit;
        }
        return null;
    }

    // 角色头像解析失败时，按存档文件名再兜底一次
    function explicitPersonaBindingByFile(fileName){
        ensureSettings();
        if(!fileName) return null;
        var base = stripJsonl(fileName).toLowerCase();
        var keys = Object.keys(personaBindings);
        for(var i = 0; i < keys.length; i++){
            var k = keys[i];
            var sep = k.indexOf('::');
            if(sep < 0) continue;
            if(stripJsonl(k.slice(sep + 2)).toLowerCase() !== base) continue;
            var hit = personaBindings[k];
            if(hit && hit.avatar) return { avatar: k.slice(0, sep), binding: hit };
        }
        return null;
    }

    // 当前打开存档的绑定 key，用于绑定/解除时同步 chat_metadata.persona
    function currentChatBindingKey(){
        var c = getContext();
        if(!c || c.groupId || !c.characterId || !c.chatId) return null;
        var ch = (c.characters || [])[Number(c.characterId)];
        if(!ch || !ch.avatar) return null;
        return noteKey(ch.avatar, stripJsonl(String(c.chatId)) + '.jsonl');
    }

    // CHAT_CHANGED 是酒馆原生“选择面具”弹窗的触发点。
    // 本监听器注册为第一个执行：先把存档绑定的人设写进 chat_metadata.persona，
    // 酒馆随后就会按 chat 锁定直接选中，不再弹出 Select Persona。
    function stampPersonaForChatChange(){
        try{
            var c = getContext();
            if(!c || !c.chatMetadata) return;
            var base = stripJsonl(String(c.chatId || ''));
            var pending = pendingPersonaStamp;
            var avatar = '';
            if(pending && pending.avatar && (switching || !base || stripJsonl(pending.chatBase) === base)){
                avatar = String(pending.avatar || '');
                if(!base && pending.chatBase) base = stripJsonl(String(pending.chatBase));
            }
            if(!avatar && base){
                var chars = c.characters || [];
                var idx = Number(c.characterId);
                var ch = Number.isFinite(idx) ? chars[idx] : null;
                if(ch && ch.avatar) avatar = String(ch.avatar);
            }
            if(!avatar && c.groupId){
                var groups = c.groups || [];
                for(var i = 0; i < groups.length; i++){
                    var g = groups[i];
                    if(g && String(g.id) === String(c.groupId)){ avatar = String(g.avatar || g.id || ''); break; }
                }
            }
            if(!base) return;
            var keyFile = base + '.jsonl';
            var b = avatar ? explicitPersonaBindingFor(avatar, keyFile) : null;
            if(!b || !b.avatar){
                var byFile = explicitPersonaBindingByFile(keyFile);
                if(byFile && (!avatar || byFile.avatar === avatar || pending)) b = byFile.binding;
            }
            if(!b || !b.avatar){
                // 没有存档级显式绑定时，沿用角色当前的用户设定（面板上显示为“已绑定”的那种）
                var eff = avatar ? effectivePersonaBinding(avatar, keyFile) : null;
                if(eff && eff.avatar) b = eff;
            }
            if((!b || !b.avatar) && pending && pending.avatar) b = { avatar: String(pending.avatar) };
            if(!b || !b.avatar){
                console.log('[nqc-persona] CHAT_CHANGED 未找到可用人设', { chatId: base, avatar: avatar });
                return;
            }
            var personas = (c.powerUserSettings && c.powerUserSettings.personas) || {};
            if(!personas[b.avatar] && b.avatar !== 'user-default.png'){
                console.log('[nqc-persona] 绑定的人设不存在', b.avatar);
                return;
            }
            c.chatMetadata.persona = String(b.avatar);
            console.log('[nqc-persona] 已写入存档绑定人设', { chatId: base, avatar: avatar, persona: c.chatMetadata.persona });
        }catch(e){}
    }

    function applyPersonaBinding(avatar, fileName){
        var b = effectivePersonaBinding(avatar, fileName);
        if(!b || !b.avatar) return Promise.resolve();
        var c = getContext();
        if(!c) return Promise.resolve();
        var personas = (c.powerUserSettings && c.powerUserSettings.personas) || {};
        if(!personas[b.avatar] && b.avatar !== 'user-default.png'){
            nqcToast('绑定的用户设定已不存在');
            return Promise.resolve();
        }
        if(b.explicit && c.chatMetadata) c.chatMetadata.persona = String(b.avatar);
        if(String(currentPersonaKey()) === String(b.avatar)) return Promise.resolve();
        return arcModReady.then(function(){
            if(typeof arcMod.setUserAvatar !== 'function'){
                console.warn('['+MODULE_NAME+'] 无法切换用户设定：接口不可用');
                nqcToast('无法切换用户设定');
                return;
            }
            return arcMod.setUserAvatar(b.avatar, { toastPersonaNameChange:false, navigateToCurrent:false });
        }).catch(function(e){
            console.warn('['+MODULE_NAME+'] 切换用户设定失败:', e);
            nqcToast('切换用户设定失败');
        });
    }

    function toMs(value){
        if(!value) return 0;
        if(typeof value === 'number') return value;
        var s = String(value).trim();
        if(/^\d+$/.test(s)){
            var n = Number(s);
            return n < 1e11 ? n * 1000 : n;
        }
        var d = new Date(s);
        return isNaN(d.getTime()) ? 0 : d.getTime();
    }
    function formatDateTime(value){
        var ms = toMs(value);
        if(!ms) return '';
        var d = new Date(ms);
        var p = function(n){ return String(n).padStart(2,'0'); };
        return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())+' '+p(d.getHours())+':'+p(d.getMinutes());
    }
    function formatTimestampName(base){
        if(!/^\d+$/.test(base)) return null;
        return formatDateTime(base);
    }
    function formatTimeShort(value){
        var ms = toMs(value);
        if(!ms) return '';
        var d = new Date(ms);
        var p = function(n){ return String(n).padStart(2,'0'); };
        return p(d.getHours()) + ':' + p(d.getMinutes());
    }
    function isPinned(avatar, fileName){ return !!(pins && pins[noteKey(avatar, fileName)]); }
    function isFavorite(avatar, fileName){ return !!(favorites && favorites[noteKey(avatar, fileName)]); }
    function isLocked(avatar, fileName){ return !!(locks && locks[noteKey(avatar, fileName)]); }
    function sortChats(list, avatar){
        var msByChat = new Map();
        list.forEach(function(c){ msByChat.set(c, toMs(c && c.last_mes)); });
        return list.slice().sort(function(a,b){
            var rankA = isPinned(avatar, a && a.file_name) ? 2 : (isFavorite(avatar, a && a.file_name) ? 1 : 0);
            var rankB = isPinned(avatar, b && b.file_name) ? 2 : (isFavorite(avatar, b && b.file_name) ? 1 : 0);
            if(rankA !== rankB) return rankB - rankA;
            return (msByChat.get(b) || 0) - (msByChat.get(a) || 0);
        });
    }

    /* ---------- 数据获取（酒馆原生接口，超时 + 并发上限，绝不压垮本地服务） ---------- */
    function fetchWithTimeout(url, options){
        var ctrl = new AbortController();
        var timer = setTimeout(function(){ ctrl.abort(); }, FETCH_TIMEOUT);
        return fetch(url, Object.assign({}, options, { signal: ctrl.signal })).finally(function(){ clearTimeout(timer); });
    }
    async function fetchSimpleCount(avatar){
        try{
            var c = getContext();
            var res = await fetchWithTimeout('/api/characters/chats', {
                method:'POST',
                headers:c.getRequestHeaders(),
                body:JSON.stringify({ avatar_url: avatar, simple: true })
            });
            if(!res.ok) return 0;
            var data = await res.json();
            if(data && data.error === true) return 0;
            return Array.isArray(data) ? data.length : 0;
        }catch(e){
            if(e && e.name==='AbortError') console.warn('['+MODULE_NAME+'] 获取角色存档数量超时('+FETCH_TIMEOUT+'ms):', avatar);
            else console.warn('['+MODULE_NAME+'] 获取角色存档数量失败:', e);
            return 0;
        }
    }
    async function fetchCharacterChats(avatar){
        try{
            var c = getContext();
            var res = await fetchWithTimeout('/api/characters/chats', {
                method:'POST',
                headers:c.getRequestHeaders(),
                body:JSON.stringify({ avatar_url: avatar })
            });
            if(!res.ok) return null;
            var data = await res.json();
            if(data && data.error === true) return [];
            return Array.isArray(data) ? data : [];
        }catch(e){
            if(e && e.name==='AbortError') console.warn('['+MODULE_NAME+'] 获取角色存档超时('+FETCH_TIMEOUT+'ms):', avatar);
            else console.warn('['+MODULE_NAME+'] 获取角色存档失败:', e);
            return null;
        }
    }
    async function mapLimit(items, limit, fn){
        var results = new Array(items.length);
        var next = 0;
        var worker = async function(){
            while(next < items.length){
                var i = next++;
                results[i] = await fn(items[i], i);
            }
        };
        var workers = [];
        for(var w=0; w<Math.min(limit, items.length); w++) workers.push(worker());
        await Promise.all(workers);
        return results;
    }
    function loadCounts(){
        if(countsPromise) return countsPromise;
        countsPromise = (async function(){
            try{
                var list = (getContext() && getContext().characters) || [];
                countsLoaded = true;
                var missing = list.filter(function(c){ return c && c.avatar && counts[c.avatar] === undefined; });
                if(missing.length > 0){
                    await mapLimit(missing, COUNT_CONCURRENCY, async function(c){
                        counts[c.avatar] = await fetchSimpleCount(c.avatar);
                    });
                    await renderCharFolders(true);
                }else{
                    await renderCharFolders();
                }
            }catch(e){
                console.warn('['+MODULE_NAME+'] 加载存档数量失败:', e);
            }
        })().finally(function(){ countsPromise = null; });
        return countsPromise;
    }

    /* ---------- UI：统计 / 筛选 ---------- */
    function updateStats(){
        /* 存档头只留角色名与操作，不再往标题后面挂「N 个有存档 / 共 N 个角色」这类计数文案 */
        if(!statsEl) return;
        statsEl.textContent = '';
    }
    function applyFilter(){
        if(!railEl || !filterEl) return;
        var q = (filterEl.value || '').trim().toLowerCase();
        var items = railEl.querySelectorAll('.nqc-rail');
        for(var i=0;i<items.length;i++){
            var it = items[i];
            if(!q){ it.style.display = ''; continue; }
            var nameNode = it.querySelector('.nqc-rail-nm');
            var name = nameNode ? (nameNode.textContent || '').toLowerCase() : '';
            var hit = name.indexOf(q) >= 0;
            if(!hit){
                var chats = chatsCache[it.dataset.avatar];
                if(chats){
                    for(var j=0;j<chats.length;j++){
                        var ch = chats[j];
                        var base = String(ch.file_name || '').replace(/\.jsonl$/i,'');
                        var title = formatTimestampName(base) || base;
                        var note = notes[noteKey(it.dataset.avatar, ch.file_name)] || '';
                        if(title.toLowerCase().indexOf(q) >= 0 || note.toLowerCase().indexOf(q) >= 0){ hit = true; break; }
                    }
                }
            }
            it.style.display = hit ? '' : 'none';
        }
        filterRows(q);
    }
    function filterRows(q){
        if(!listEl) return;
        var rows = listEl.querySelectorAll('.nqc-msg');
        for(var i=0;i<rows.length;i++){
            var row = rows[i];
            if(!q){ row.style.display = ''; continue; }
            var title = row.querySelector('.nqc-msg-title');
            var note = row.querySelector('.nqc-msg-note');
            var pv = row.querySelector('.nqc-msg-pv');
            var hay = ((title ? title.textContent : '') + ' ' + (note ? note.value : '') + ' ' + (pv ? pv.textContent : '')).toLowerCase();
            row.style.display = hay.indexOf(q) >= 0 ? '' : 'none';
        }
    }

    /* ---------- UI：角色头像条（横向滑动，点击展开该角色存档） ---------- */
    function findCharIndex(avatar){
        var c = getContext();
        var cs = (c && c.characters) || [];
        for(var i=0;i<cs.length;i++){ if(cs[i] && cs[i].avatar === avatar) return i; }
        return -1;
    }
    function charNameOf(avatar){
        var c = getContext();
        var cs = (c && c.characters) || [];
        for(var i=0;i<cs.length;i++){ if(cs[i] && cs[i].avatar === avatar) return cs[i].name || String(avatar).replace(/\.png$/i,''); }
        return String(avatar || '').replace(/\.png$/i,'');
    }
    function buildRailItem(c, count){
        var item = document.createElement('button');
        item.type = 'button';
        item.className = 'nqc-rail';
        item.dataset.avatar = c.avatar;
        item.title = (c.name || c.avatar) + (count >= 0 ? (' · ' + count + ' 个存档') : '');

        var ring = document.createElement('span');
        ring.className = 'nqc-rail-av';
        var img = document.createElement('img');
        img.className = 'nqc-rail-img';
        img.alt = '';
        img.loading = 'lazy';
        try{ img.src = defaultAvatarUrl(c.avatar); }catch(e){}
        img.addEventListener('error', function(){
            if(img.dataset.fb === '1'){ img.style.visibility = 'hidden'; return; }
            img.dataset.fb = '1';
            img.src = '/img/user-default.png';
        });
        ring.appendChild(img);

        var nm = document.createElement('span');
        nm.className = 'nqc-rail-nm';
        nm.textContent = c.name || String(c.avatar).replace(/\.png$/i,'');

        item.appendChild(ring);
        item.appendChild(nm);
        if(activeAvatar === c.avatar) item.classList.add('active');

        /* 点头像：照旧切换/收起该角色的存档列表；列表展开时，头像正下方同步展开
           这一角色的 Ins 风格资料卡（存档 / 总楼层 / 游玩时长 / 简介 / 存档缩略图）。 */
        item.addEventListener('click', function(){
            /* 已经选中但资料卡被 × 收起了：再点头像先把卡片放回来，而不是整块收掉 */
            if(activeAvatar === c.avatar && !insEl){
                try{ insOpen(c.avatar); return; }catch(err){ /* 资料卡失败就退回普通切换 */ }
            }
            selectAvatar(c.avatar);
            try{ insSyncWithRail(c.avatar); }catch(err){ /* 资料卡失败不影响存档列表 */ }
        });
        return item;
    }
    function insSyncWithRail(avatar){
        if(activeAvatar === avatar) insOpen(avatar); else insClear();
    }
    function selectAvatar(avatar){
        activeAvatar = (activeAvatar === avatar) ? null : avatar;
        updateRailActive();
        syncPanel();
    }
    function updateRailActive(){
        if(!railEl) return;
        var items = railEl.querySelectorAll('.nqc-rail');
        for(var i=0;i<items.length;i++) items[i].classList.toggle('active', items[i].dataset.avatar === activeAvatar);
    }
    function syncPanel(){
        if(!arcPage) return;
        var on = !!activeAvatar;
        arcPage.classList.toggle('is-open', on);
        if(on){
            if(selNameEl) selNameEl.textContent = charNameOf(activeAvatar);
            if(selSubEl){
                var n = counts[activeAvatar];
                selSubEl.textContent = (countsLoaded && n !== undefined) ? (n + ' 个存档') : '';
            }
            if(listEl){
                listEl.innerHTML = '';
                listEl.dataset.avatar = activeAvatar;
                delete listEl.dataset.cacheVer;
                renderChatList(activeAvatar);
            }
        }else{
            if(listEl){
                listEl.innerHTML = '';
                delete listEl.dataset.avatar;
                delete listEl.dataset.cacheVer;
            }
        }
        filterRows(((filterEl && filterEl.value) || '').trim().toLowerCase());
    }
    // v1.18.1：为指定角色开启全新空白聊天（先切到该角色，再调用酒馆原生 newChat）
    async function startNewChat(idx, charName, btn){
        if(btn && btn.dataset.busy === '1') return;
        var c = getContext();
        if(!c || typeof c.selectCharacterById !== 'function'){ nqcToast('酒馆接口不可用'); return; }
        if(btn){ btn.dataset.busy = '1'; btn.classList.add('nqc-arc-busy'); }
        try{
            nqcToast('正在为「'+charName+'」开启新聊天…');
            if(c.characterId !== idx){ await c.selectCharacterById(idx); }
            var nf = (typeof c.doNewChat === 'function') ? c.doNewChat : arcMod.doNewChat;
            if(typeof nf !== 'function'){ await arcModReady; var c2 = getContext(); nf = (c2 && typeof c2.doNewChat === 'function') ? c2.doNewChat : arcMod.doNewChat; }
            if(typeof nf !== 'function'){ nqcToast('当前酒馆版本不支持一键新聊天'); return; }
            await nf({ deleteCurrentChat:false });
            nqcToast('已为「'+charName+'」开启新聊天');
            setTimeout(function(){ try{ renderCharFolders(true); }catch(e){} }, 1200);
        }catch(e){
            console.error('['+MODULE_NAME+'] 开启新聊天失败:', e);
            nqcToast('开启新聊天失败');
        }finally{
            if(btn){ btn.dataset.busy = '0'; btn.classList.remove('nqc-arc-busy'); }
        }
    }
    async function renderChatList(avatar){
        if(!listEl || listEl.dataset.avatar !== avatar) return;
        var chats = chatsCache[avatar];
        if(chats && listEl.dataset.cacheVer === String(cacheVersion) && listEl.childElementCount > 0) return;
        listEl.innerHTML = '';

        if(!chats){
            var loading = document.createElement('div');
            loading.className = 'nqc-arc-loading';
            loading.textContent = '加载存档中…';
            listEl.appendChild(loading);

            chats = await fetchCharacterChats(avatar);
            if(listEl.dataset.avatar !== avatar) return;
            if(chats === null){
                listEl.innerHTML = '';
                var err = document.createElement('div');
                err.className = 'nqc-arc-empty';
                err.textContent = '加载失败，点右上角刷新重试';
                listEl.appendChild(err);
                return;
            }
            chats = sortChats(chats, avatar);
            chatsCache[avatar] = chats;
            if(counts[avatar] !== chats.length){
                counts[avatar] = chats.length;
                if(selSubEl && activeAvatar === avatar) selSubEl.textContent = chats.length + ' 个存档';
            }
            listEl.innerHTML = '';
        }

        if(chats.length === 0){
            var empty = document.createElement('div');
            empty.className = 'nqc-arc-empty';
            empty.textContent = '该角色暂无聊天存档';
            listEl.appendChild(empty);
            listEl.dataset.cacheVer = String(cacheVersion);
            return;
        }

        var currentChat = getContext() ? getContext().chatId : null;
        var frag = document.createDocumentFragment();
        chats.forEach(function(chat){ frag.appendChild(buildChatRow(chat, avatar, currentChat)); });
        listEl.appendChild(frag);
        listEl.dataset.cacheVer = String(cacheVersion);
        filterRows(((filterEl && filterEl.value) || '').trim().toLowerCase());
    }
    function updateCharBadge(avatar, count){
        if(!railEl) return;
        var item = railEl.querySelector('.nqc-rail[data-avatar="'+CSS.escape(avatar)+'"]');
        if(item) item.title = charNameOf(avatar) + ' · ' + count + ' 个存档';
    }

    /* ---------- 存档专属头像 ---------- */
    function getChatAvatar(avatar, fileName){ return avatars[noteKey(avatar, fileName)] || null; }
    function setChatAvatar(avatar, fileName, dataUrl){ avatars[noteKey(avatar, fileName)] = dataUrl; ensureSettings(); saveSettings(); }
    function removeChatAvatar(avatar, fileName){ delete avatars[noteKey(avatar, fileName)]; ensureSettings(); saveSettings(); }

    /* ---------- 存档动态头像：视频源放扩展本地库，设置里只留轻量标记 ---------- */
    var CHAT_VIDEO_PREFIX = 'nqc-chatvid::';
    var chatVideoUrlCache = {};   // noteKey -> 可播 URL
    var chatVideoLoading = {};    // noteKey -> true，避免重复读库

    function chatVideoStoreKey(avatar, fileName){ return CHAT_VIDEO_PREFIX + noteKey(avatar, fileName); }
    function getChatVideoEntry(avatar, fileName){ return chatAvatarVideos[noteKey(avatar, fileName)] || null; }
    function hasChatVideo(avatar, fileName){ return !!getChatVideoEntry(avatar, fileName); }
    function setChatVideoEntry(avatar, fileName, entry){ chatAvatarVideos[noteKey(avatar, fileName)] = entry; ensureSettings(); saveSettings(); }
    function removeChatVideoEntry(avatar, fileName){ delete chatAvatarVideos[noteKey(avatar, fileName)]; ensureSettings(); saveSettings(); }
    function cachedChatVideoUrl(avatar, fileName){ return chatVideoUrlCache[noteKey(avatar, fileName)] || ''; }

    function revokeChatVideoCache(avatar, fileName){
        var k = noteKey(avatar, fileName);
        var u = chatVideoUrlCache[k];
        if(u && u.indexOf('blob:') === 0){ try{ URL.revokeObjectURL(u); }catch(e){} }
        delete chatVideoUrlCache[k];
    }

    async function ensureChatVideoUrl(avatar, fileName){
        var k = noteKey(avatar, fileName);
        if(chatVideoUrlCache[k]) return chatVideoUrlCache[k];
        var entry = getChatVideoEntry(avatar, fileName);
        if(!entry) return '';
        if(entry.url){ chatVideoUrlCache[k] = entry.url; return entry.url; }
        if(chatVideoLoading[k]) return '';
        var av = window.STAvatar;
        if(!av || typeof av.getLocal !== 'function') return '';
        chatVideoLoading[k] = true;
        try{
            var blob = await av.getLocal(chatVideoStoreKey(avatar, fileName));
            if(blob && blob.size){
                var u = URL.createObjectURL(blob);
                chatVideoUrlCache[k] = u;
                return u;
            }
        }catch(e){
            console.warn('['+MODULE_NAME+'] 读取存档动态头像失败:', e);
        }finally{
            delete chatVideoLoading[k];
        }
        return '';
    }

    async function clearChatVideo(avatar, fileName){
        var av = window.STAvatar;
        revokeChatVideoCache(avatar, fileName);
        removeChatVideoEntry(avatar, fileName);
        if(av && typeof av.deleteLocal === 'function'){
            try{ await av.deleteLocal(chatVideoStoreKey(avatar, fileName)); }catch(e){}
        }
    }

    function defaultAvatarUrl(avatar){
        var c = getContext();
        if(c && typeof c.getThumbnailUrl==='function'){
            try{ return c.getThumbnailUrl('avatar', avatar); }catch(e){}
        }
        return '/characters/' + encodeURIComponent(avatar);
    }
    function isCurrentChat(avatar, fileName){
        var c = getContext();
        if(!c || !c.chatId) return false;
        var cur = c.characters[c.characterId];
        if(!cur || cur.avatar !== avatar) return false;
        return stripJsonl(fileName) === c.chatId;
    }
    function currentCharacter(){
        var c = getContext();
        if(!c) return null;
        var ci = c.characterId;
        if(ci === undefined || ci === null || ci === '') return null;
        var idx = Number(ci);
        var cs = c.characters || [];
        if(!Number.isInteger(idx) || idx < 0 || idx >= cs.length) return null;
        return cs[idx] || null;
    }
    function currentChatAvatarUrl(){
        var c = currentCharacter();
        if(!c || !c.avatar) return null;
        var ctx = getContext();
        if(!ctx || !ctx.chatId) return null;
        return getChatAvatar(c.avatar, ctx.chatId + '.jsonl');
    }
    function isRoleAvatarImg(img, avatar){
        var src = img.getAttribute('src') || '';
        if(!src || !avatar) return false;
        var encoded = encodeURIComponent(avatar);
        return (src.indexOf('type=avatar') >= 0
                && (src.indexOf('file='+encoded) >= 0 || src.indexOf('file='+avatar) >= 0))
            || src.indexOf('/characters/'+encoded) >= 0
            || src.indexOf('/characters/'+avatar) >= 0;
    }
    function replaceMessageAvatar(img, avatar, customUrl){
        if(customUrl){
            if(img.dataset.camCustom === '1'){
                img.src = customUrl;
            }else if(isRoleAvatarImg(img, avatar)){
                img.dataset.camOrig = img.getAttribute('src') || '';
                img.dataset.camCustom = '1';
                img.src = customUrl;
            }
        }else if(img.dataset.camCustom === '1'){
            img.src = img.dataset.camOrig || '';
            delete img.dataset.camCustom;
            delete img.dataset.camOrig;
        }
    }
    function isManagementArea(img){
        return !!img.closest('#rm_print_characters_block, #character_edit_panel, #extension_settings, #avatar_upload_panel, #option_section, .mes_edit_area');
    }
    function collectEmbeddedAvatars(scope){
        var out = [];
        var all = scope.querySelectorAll('img.ls-avatar, img[style*="object-fit:cover"]');
        for(var i=0;i<all.length;i++){
            var img = all[i];
            if(isManagementArea(img)) continue;
            var style = img.getAttribute('style') || '';
            if(img.classList.contains('ls-avatar')){ out.push(img); continue; }
            if(/margin-left:\s*\d+px/.test(style)) continue;
            var h = /height:\s*(\d+)px/.exec(style);
            if(h && Number(h[1]) >= 30 && Number(h[1]) <= 64 && /border-radius/.test(style)) out.push(img);
        }
        return out;
    }
    function replaceEmbeddedAvatar(img, customUrl){
        if(customUrl){
            if(img.dataset.camCustom === '1'){
                img.src = customUrl;
            }else{
                img.dataset.camOrig = img.getAttribute('src') || '';
                img.dataset.camCustom = '1';
                img.src = customUrl;
            }
        }else if(img.dataset.camCustom === '1'){
            img.src = img.dataset.camOrig || '';
            delete img.dataset.camCustom;
            delete img.dataset.camOrig;
        }
    }
    function applyAvatarToChat(avatar, customUrl){
        var chat = document.getElementById('chat') || document;
        var std = chat.querySelectorAll('.mes .avatar img, .mes .mes_avatar, .mes img.avatar');
        var emb = collectEmbeddedAvatars(chat);
        var replaced = 0;
        for(var i=0;i<std.length;i++){
            var img = std[i];
            var before = img.getAttribute('src') || '';
            replaceMessageAvatar(img, avatar, customUrl);
            if(img.getAttribute('src') !== before) replaced++;
        }
        for(var j=0;j<emb.length;j++){
            var em = emb[j];
            var before2 = em.getAttribute('src') || '';
            replaceEmbeddedAvatar(em, customUrl);
            if(em.getAttribute('src') !== before2) replaced++;
        }
        return replaced;
    }
    function syncForceAvatarToChatData(customUrl){
        var c = getContext();
        var chat = (c && c.chat) || [];
        if(!Array.isArray(chat) || !chat.length) return 0;
        /* 同一个存档 + 同一个头像已经同步过就跳过：这段是全档线性扫描，
           大档每次切档再扫一遍纯属浪费，还会因为 changed>0 触发 saveChat 整档回写 */
        var stampKey = String((c && c.chatId) || '') + '::' + (customUrl || '');
        if(forceAvatarStamp[stampKey]) return 0;
        var changed = 0;
        for(var i=0;i<chat.length;i++){
            var m = chat[i];
            if(!m || m.is_user) continue;
            if(customUrl){
                if(m.force_avatar !== customUrl){ m.force_avatar = customUrl; changed++; }
            }else{
                if(m.force_avatar){ delete m.force_avatar; changed++; }
            }
        }
        forceAvatarStamp[stampKey] = 1;
        if(changed){
            try{
                if(arcMod.saveChatDebounced) arcMod.saveChatDebounced();
                else if(c.saveChat) c.saveChat();
            }catch(e){ console.warn('['+MODULE_NAME+'] 保存存档头像数据失败:', e); }
        }
        return changed;
    }
    var __avatarGate = { key:null, runs:0, last:0, timer:null };
    function __avatarFullImpl(ch, url){
        applyAvatarToChat(ch.avatar, url);
        syncForceAvatarToChatData(url);
        /* 仅首次补一次150ms晚渲染头像；同档后续不再重复全量 */
        if(__avatarGate.runs <= 1){
            setTimeout(function(){ try{ applyAvatarToChat(ch.avatar, url); }catch(e){} }, 150);
        }
    }
    function hasCurrentChatVideo(){
        var c = currentCharacter();
        if(!c || !c.avatar) return false;
        var ctx = getContext();
        if(!ctx || !ctx.chatId) return false;
        return hasChatVideo(c.avatar, ctx.chatId + '.jsonl');
    }
    /* 进档后把本存档的动态头像源准备好，再让 Avatar+ 按 override 换成 video */
    function prepareCurrentChatVideo(){
        var c = currentCharacter();
        var ctx = getContext();
        if(!c || !c.avatar || !ctx || !ctx.chatId) return;
        var fileName = ctx.chatId + '.jsonl';
        if(!hasChatVideo(c.avatar, fileName)) return;
        if(cachedChatVideoUrl(c.avatar, fileName)) return;
        ensureChatVideoUrl(c.avatar, fileName).then(function(u){
            if(!u) return;
            try{
                if(window.STAvatar && typeof window.STAvatar.refresh === 'function') window.STAvatar.refresh();
            }catch(e){}
        });
    }
    function applyAvatarForCurrentChat(){
        var c = currentCharacter();
        if(!c || !c.avatar) return;
        var url = currentChatAvatarUrl();
        var hasVid = hasCurrentChatVideo();
        if(!url && !hasVid) return;
        if(hasVid) prepareCurrentChatVideo();
        var gctx = getContext();
        var key = ((gctx && gctx.chatId) || '') + '::' + (url || ('vid:' + c.avatar));
        var now = Date.now();
        if(__avatarGate.key === key){
            if(__avatarGate.runs >= 2) return;            /* 同档已全量补过，后续靠增量，不再扫全档 */
            if(now - __avatarGate.last < 1200){           /* 合并进档时的高频重复调用 */
                if(!__avatarGate.timer){
                    __avatarGate.timer = setTimeout(function(){
                        __avatarGate.timer = null;
                        applyAvatarForCurrentChat();
                    }, 1200);
                }
                return;
            }
        }else{
            __avatarGate.key = key; __avatarGate.runs = 0;/* 切档/换头像：立即全量 */
            if(__avatarGate.timer){ clearTimeout(__avatarGate.timer); __avatarGate.timer = null; }
        }
        __avatarGate.last = now;
        __avatarGate.runs++;
        __avatarFullImpl(c, url);
    }
    /* 新消息渲染：只对新增的 .mes 节点增量换头像，不再全量扫描整档（大档防卡核心） */
    function applyAvatarToNode(el, ch, url){
        if(!el || el.nodeType !== 1) return;
        if(ch === undefined || url === undefined){
            ch = currentCharacter();
            if(!ch || !ch.avatar) return;
            url = currentChatAvatarUrl();
            if(!url) return;
        }
        if(!ch || !url) return;
        var img = el.querySelector ? el.querySelector('.avatar img, .mes_avatar, img.avatar') : null;
        if(img){ try{ replaceMessageAvatar(img, ch.avatar, url); }catch(e){} }
        var embedded = collectEmbeddedAvatars(el);
        for(var ai=0;ai<embedded.length;ai++){ try{ replaceEmbeddedAvatar(embedded[ai], url); }catch(e){} }
    }
    var __avatarPending = [];
    var __avatarNodeScheduled = false;
    function __avatarFlushNodes(){
        __avatarNodeScheduled = false;
        var nodes = __avatarPending; __avatarPending = [];
        if(!nodes.length) return;
        // 整批只解析一次「当前角色 + 本档专属头像」；没有专属头像时整批直接丢弃
        var ch = currentCharacter();
        var url = (ch && ch.avatar) ? currentChatAvatarUrl() : null;
        if(!url) return;
        var seen = typeof Set === 'function' ? new Set() : null;
        for(var i=0;i<nodes.length;i++){
            var el = nodes[i];
            if(!el) continue;
            if(seen){ if(seen.has(el)) continue; seen.add(el); }
            try{ applyAvatarToNode(el, ch, url); }catch(e){}
        }
    }
    function scheduleAvatarNode(el){
        if(__avatarPending.indexOf(el) < 0) __avatarPending.push(el);
        if(!__avatarNodeScheduled){
            __avatarNodeScheduled = true;
            requestAnimationFrame(__avatarFlushNodes);
        }
    }
    function ensureChatObserver(){
        // v1.18.3 防加载大档卡顿：优先只监听 #chat 的直接子节点（.mes），childList+subtree:false。
        // 旧版挂 document.body + subtree:true，大档加载时 body 内每个小节点增删都触发回调，
        // 形成 mutation 洪峰；.mes 本就是 #chat 直接子元素，消息整体插入即可被增量捕获，
        // 其内部头像(img.ls-avatar 等)由 applyAvatarToNode 一并处理，头像替换不遗漏。
        var chatEl = document.getElementById('chat');
        var want = chatEl || document.body;
        if(chatObserver && chatObserverTarget === want && want && want.isConnected !== false) return;
        if(chatObserver){ try{ chatObserver.disconnect(); }catch(e){} chatObserver = null; }
        if(!want) return;
        var useChat = !!chatEl;
        chatObserverTarget = want;
        chatObserver = new MutationObserver(function(mutations){
            for(var i=0;i<mutations.length;i++){
                var m = mutations[i];
                if(m.type !== 'childList') continue;
                for(var j=0;j<m.addedNodes.length;j++){
                    var node = m.addedNodes[j];
                    if(!node || node.nodeType !== 1 || !node.querySelector) continue;
                    if(node.classList && node.classList.contains('mes')){
                        scheduleAvatarNode(node);
                    }else{
                        var mesList = node.querySelectorAll('.mes');
                        if(mesList && mesList.length){
                            for(var k=0;k<mesList.length;k++) scheduleAvatarNode(mesList[k]);
                        }else if(node.querySelector('img.ls-avatar') && node.closest && node.closest('#chat')){
                            scheduleAvatarNode(node);
                        }
                    }
                }
            }
        });
        chatObserver.observe(want, useChat ? { childList:true, subtree:false } : { childList:true, subtree:true });
    }
    function onMessageRendered(arg){
        var id = (typeof arg === 'object' && arg !== null) ? arg.id : arg;
        if(id === undefined || id === null) return;
        // 先做最便宜的判定：本档没有专属头像就直接退出，不为此扫一遍 chat 数组
        var ch = currentCharacter();
        if(!ch || !ch.avatar) return;
        var url = currentChatAvatarUrl();
        if(!url) return;
        var c = getContext();
        var chat = (c && c.chat) || [];
        var m = chat.find(function(x){ return String(x.id) === String(id); });
        if(m && m.is_user) return;
        var el = document.querySelector('#chat .mes[mesid="'+id+'"]') || document.querySelector('.mes[mesid="'+id+'"]');
        if(!el) return;
        var img = el.querySelector('.avatar img, .mes_avatar, img.avatar');
        if(img) replaceMessageAvatar(img, ch.avatar, url);
        var embedded = collectEmbeddedAvatars(el);
        for(var i=0;i<embedded.length;i++) replaceEmbeddedAvatar(embedded[i], url);
    }

    /* ---------- 头像压缩与选择（仅用户主动操作时执行，不占常态开销） ---------- */
    var AVATAR_MAX_SIZE = 512;
    function getAvatarFileInput(){
        if(!avatarFileInput){
            avatarFileInput = document.createElement('input');
            avatarFileInput.type = 'file';
            avatarFileInput.accept = 'image/*';
            avatarFileInput.style.display = 'none';
            document.body.appendChild(avatarFileInput);
        }
        return avatarFileInput;
    }
    async function fileToCompressedDataUrl(file){
        var bmp = null;
        try{ bmp = await createImageBitmap(file); }catch(e){ bmp = null; }
        var w = 0, h = 0, source = null;
        if(bmp){
            w = bmp.width; h = bmp.height; source = bmp;
        }else{
            var url = URL.createObjectURL(file);
            try{
                source = await new Promise(function(resolve, reject){
                    var im = new Image();
                    im.onload = function(){ resolve(im); };
                    im.onerror = function(){ reject(new Error('无法读取图片')); };
                    im.src = url;
                });
                w = source.naturalWidth; h = source.naturalHeight;
            }finally{ URL.revokeObjectURL(url); }
        }
        try{
            if(!w || !h) throw new Error('无效图片');
            var scale = Math.min(1, AVATAR_MAX_SIZE / Math.max(w, h));
            var cw = Math.max(1, Math.round(w * scale));
            var chh = Math.max(1, Math.round(h * scale));
            var canvas = document.createElement('canvas');
            canvas.width = cw; canvas.height = chh;
            var ctx2d = canvas.getContext('2d');
            if(ctx2d){ ctx2d.imageSmoothingQuality = 'high'; ctx2d.drawImage(source, 0, 0, cw, chh); }
            var dataUrl = canvas.toDataURL('image/webp', 0.88);
            if(dataUrl.indexOf('data:image/webp') !== 0) dataUrl = canvas.toDataURL('image/png');
            return dataUrl;
        }finally{
            if(bmp) bmp.close();
        }
    }
    function openAvatarPicker(onDone){
        var input = getAvatarFileInput();
        input.value = '';
        input.onchange = async function(){
            var file = input.files && input.files[0];
            if(!file) return;
            try{
                var dataUrl = await fileToCompressedDataUrl(file);
                onDone(dataUrl);
            }catch(e){
                console.error('['+MODULE_NAME+'] 头像处理失败:', e);
                nqcToast('头像处理失败，请换一张图片重试');
            }
        };
        input.click();
    }
    /* 点存档头像：复用 Avatar+ 的「选图 / 裁剪 / 选视频」面板，结果只落到这个存档 */
    function openChatAvatarEditor(avatar, chat, onApplied){
        var fileName = chat.file_name;
        var av = window.STAvatar;

        if(!av || typeof av.openSink !== 'function'){
            openAvatarPicker(async function(dataUrl){
                setChatAvatar(avatar, fileName, dataUrl);
                await clearChatVideo(avatar, fileName);
                onApplied(dataUrl, false);
            });
            return;
        }

        var sink = {
            state: function(){
                if(hasChatVideo(avatar, fileName)) return '当前：该存档动态头像';
                if(getChatAvatar(avatar, fileName)) return '当前：该存档独立头像';
                return '当前：角色默认头像';
            },
            image: async function(blob){
                var dataUrl = await fileToCompressedDataUrl(blob);
                if(!dataUrl) throw new Error('图片读取失败');
                setChatAvatar(avatar, fileName, dataUrl);
                await clearChatVideo(avatar, fileName);
                onApplied(dataUrl, false);
            },
            video: async function(blob){
                var poster = null;
                try{ poster = await av.posterOf(blob); }catch(e){ poster = null; }
                var dataUrl = '';
                if(poster){
                    try{ dataUrl = await fileToCompressedDataUrl(poster); }catch(e){ dataUrl = ''; }
                }
                if(!dataUrl) throw new Error('无法读取视频首帧');
                setChatAvatar(avatar, fileName, dataUrl);
                var stored = false;
                try{
                    await av.saveLocal(chatVideoStoreKey(avatar, fileName), blob);
                    stored = true;
                }catch(e){
                    console.warn('['+MODULE_NAME+'] 保存存档视频失败:', e);
                }
                revokeChatVideoCache(avatar, fileName);
                if(!stored){
                    removeChatVideoEntry(avatar, fileName);
                    onApplied(dataUrl, false);
                    throw new Error('视频保存失败，请重试');
                }
                setChatVideoEntry(avatar, fileName, { local: 1, size: blob.size });
                onApplied(dataUrl, true);
            },
            url: async function(url){
                if(/^data:video\//i.test(url) || /\.(mp4|webm|mov|m4v|ogv)(\?|#|$)/i.test(url)){
                    revokeChatVideoCache(avatar, fileName);
                    chatVideoUrlCache[noteKey(avatar, fileName)] = url;
                    setChatVideoEntry(avatar, fileName, { url: url });
                    removeChatAvatar(avatar, fileName);
                    onApplied('', true);
                    return;
                }
                setChatAvatar(avatar, fileName, url);
                await clearChatVideo(avatar, fileName);
                onApplied(url, false);
            },
            restore: async function(){
                removeChatAvatar(avatar, fileName);
                await clearChatVideo(avatar, fileName);
                onApplied(null, false);
            },
        };

        var who = avatar ? String(avatar).replace(/\.(png|jpe?g|webp|gif)$/i, '') : '角色';
        av.openSink({ name: who + ' · 存档头像', label: '存档', sink: sink });
    }

    function buildChatAvatar(chat, avatar){
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'nqc-msg-av';
        btn.title = '为该存档设置专属头像';

        var img = document.createElement('img');
        img.className = 'nqc-msg-avimg';
        img.alt = '';
        var custom = getChatAvatar(avatar, chat.file_name);
        var hasVid = hasChatVideo(avatar, chat.file_name);
        img.src = custom || defaultAvatarUrl(avatar);
        if(!custom) img.classList.add('nqc-av-default');
        img.addEventListener('error', function(){
            if(img.dataset.fb === '1') return;
            img.dataset.fb = '1';
            img.src = '/img/user-default.png';
        });
        btn.appendChild(img);

        var cam = document.createElement('span');
        cam.className = 'nqc-msg-cam';
        cam.innerHTML = SVG_IMAGE;
        btn.appendChild(cam);

        var x = document.createElement('span');
        x.className = 'nqc-msg-avx';
        x.textContent = '×';
        x.title = '恢复角色默认头像';
        x.style.display = (custom || hasVid) ? '' : 'none';
        btn.appendChild(x);
        x.addEventListener('click', function(ev){
            ev.stopPropagation();
            removeChatAvatar(avatar, chat.file_name);
            clearChatVideo(avatar, chat.file_name);
            img.src = defaultAvatarUrl(avatar);
            img.classList.add('nqc-av-default');
            x.style.display = 'none';
            btn.title = '为该存档设置专属头像';
            if(isCurrentChat(avatar, chat.file_name)){
                applyAvatarToChat(avatar, null);
                syncForceAvatarToChatData(null);
                try{
                    if(window.STAvatar && typeof window.STAvatar.refresh === 'function') window.STAvatar.refresh();
                }catch(e){}
            }
        });

        btn.addEventListener('click', function(){
            openChatAvatarEditor(avatar, chat, function(url, isVideo){
                var hasAny = !!url || !!isVideo;
                img.src = url || defaultAvatarUrl(avatar);
                if(url) img.classList.remove('nqc-av-default');
                else img.classList.add('nqc-av-default');
                x.style.display = hasAny ? '' : 'none';
                btn.title = hasAny ? '该存档已有专属头像，点击更换' : '为该存档设置专属头像';
                if(!isCurrentChat(avatar, chat.file_name)) return;
                applyAvatarToChat(avatar, url || null);
                syncForceAvatarToChatData(url || null);
                (async function(){
                    if(isVideo) await ensureChatVideoUrl(avatar, chat.file_name);
                    try{
                        if(window.STAvatar && typeof window.STAvatar.refresh === 'function') window.STAvatar.refresh();
                    }catch(e){}
                })();
            });
        });
        return btn;
    }

    /* ---------- 存档消息行（iMessage 会话列表风格） ---------- */
    function stripJsonl(name){ return String(name || '').replace(/\.jsonl$/i,''); }
    function buildPinButton(avatar, chat, row){
        var fileName = chat.file_name;
        var on = isPinned(avatar, fileName);
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'nqc-msg-pin' + (on ? ' on' : '');
        btn.innerHTML = SVG_PIN;
        btn.title = on ? '取消置顶' : '置顶该存档';
        btn.setAttribute('aria-label', on ? '取消置顶' : '置顶该存档');
        btn.setAttribute('aria-pressed', on ? 'true' : 'false');
        btn.addEventListener('click', function(ev){ ev.stopPropagation(); togglePin(avatar, fileName, btn); });
        return btn;
    }
    function buildFavoriteButton(avatar, chat, row){
        var fileName = chat.file_name;
        var on = isFavorite(avatar, fileName);
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'nqc-msg-fav' + (on ? ' on' : '');
        btn.innerHTML = SVG_STAR;
        btn.title = on ? '取消收藏' : '收藏该存档';
        btn.setAttribute('aria-label', on ? '取消收藏' : '收藏该存档');
        btn.setAttribute('aria-pressed', on ? 'true' : 'false');
        btn.addEventListener('click', function(ev){ ev.stopPropagation(); toggleFavorite(avatar, fileName, btn); });
        return btn;
    }
    function buildLockButton(avatar, chat, row){
        var fileName = chat.file_name;
        var on = isLocked(avatar, fileName);
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'nqc-msg-lock' + (on ? ' on' : '');
        btn.innerHTML = on ? SVG_LOCK_CLOSED : SVG_LOCK_OPEN;
        btn.title = on ? '已锁定防删，点击解锁' : '锁定该存档，防止误删';
        btn.setAttribute('aria-label', on ? '解锁该存档' : '锁定该存档');
        btn.setAttribute('aria-pressed', on ? 'true' : 'false');
        btn.addEventListener('click', function(ev){ ev.stopPropagation(); toggleLock(avatar, fileName, row, btn); });
        return btn;
    }
    function buildPersonaBindButton(avatar, chat){
        var fileName = chat.file_name;
        var k = noteKey(avatar, fileName);
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'nqc-msg-user';
        function paint(){
            ensureSettings();
            var options = characterPersonaOptions(avatar);
            var b = effectivePersonaBinding(avatar, fileName, options);
            var on = !!(b && b.avatar);
            var label = on ? personaNameOf(b.avatar, b.name) : (options.length ? options.length + ' 个设定' : '绑定设定');
            btn.classList.toggle('on', on);
            btn.innerHTML = SVG_USER + '<span class="nqc-msg-user-name"></span>';
            btn.querySelector('.nqc-msg-user-name').textContent = label;
            btn.title = on
                ? ('已绑定「' + label + '」；点击可更换或解除')
                : (options.length ? '当前角色有 ' + options.length + ' 个可用设定，点击选择' : '当前角色还没有绑定用户设定');
            btn.setAttribute('aria-label', on ? ('已绑定用户设定 ' + label + '，点击管理') : (options.length ? '选择用户设定' : '绑定用户设定'));
            btn.setAttribute('aria-pressed', on ? 'true' : 'false');
        }
        function bindDirect(opt){
            personaBindings[k] = { avatar:opt.key, name:opt.name };
            saveSettings();
            paint();
            nqcToast('已绑定：' + opt.name);
        }
        btn.addEventListener('click', function(ev){
            ev.stopPropagation();
            ensureSettings();
            // 已绑定：打开面板更换或解除
            if(personaBindings[k] && personaBindings[k].avatar){
                openPersonaPicker(avatar, fileName, btn);
                return;
            }
            var options = characterPersonaOptions(avatar);
            if(!options.length){
                nqcToast('当前角色还没有绑定用户设定');
                return;
            }
            // 未绑定：当前用户设定在可绑定列表里，就直接绑，不再弹面板
            var currentKey = currentPersonaKey();
            var direct = null;
            if(currentKey){
                for(var i = 0; i < options.length; i++){
                    if(options[i].key === currentKey){ direct = options[i]; break; }
                }
            }
            // 只有一个可用设定时同样直接绑定
            if(!direct && options.length === 1) direct = options[0];
            if(direct){ bindDirect(direct); return; }
            openPersonaPicker(avatar, fileName, btn);
        });
        btn.__nqcPaint = paint;
        paint();
        return btn;
    }

    function openPersonaPicker(avatar, fileName, chip){
        if(personaPickerEl){ if(personaPickerClose) personaPickerClose(); return; }
        ensureSettings();
        var k = noteKey(avatar, fileName);
        var binding = personaBindings[k];
        var target = characterTargetForAvatar(avatar);
        var options = characterPersonaOptions(avatar);
        if(binding && binding.avatar && !options.some(function(o){ return o.key === binding.avatar; })){
            var pu = (getContext() && getContext().powerUserSettings) || {};
            var d = (pu.persona_descriptions && pu.persona_descriptions[binding.avatar]) || {};
            options.unshift({
                key:binding.avatar,
                name:personaNameOf(binding.avatar, binding.name),
                description:personaPlainText(d.description),
                avatar:personaAvatarUrl(binding.avatar)
            });
        }
        var currentKey = currentPersonaKey();
        var preferredKey = (binding && binding.avatar) || currentKey;
        if(preferredKey){
            options.sort(function(a, b){
                if(a.key === preferredKey) return -1;
                if(b.key === preferredKey) return 1;
                return 0;
            });
        }
        var selectedKey = binding && binding.avatar ? binding.avatar : '';
        if(!selectedKey){
            if(currentKey && options.some(function(o){ return o.key === currentKey; })) selectedKey = currentKey;
        }
        if(!selectedKey && options.length) selectedKey = options[0].key;

        var host = document.getElementById('nqc-panel') || panelEl || document.body;
        var modal = document.createElement('div');
        modal.className = 'nqc-modal nqc-persona-modal';
        modal.setAttribute('role', 'dialog');
        modal.setAttribute('aria-modal', 'true');
        var card = document.createElement('div');
        card.className = 'nqc-persona-card';

        var head = document.createElement('div');
        head.className = 'nqc-persona-head';
        var headText = document.createElement('div');
        headText.className = 'nqc-persona-headtext';
        var title = document.createElement('div');
        title.className = 'nqc-persona-title';
        title.textContent = '绑定用户设定';
        var sub = document.createElement('div');
        sub.className = 'nqc-persona-sub';
        sub.textContent = target ? (target.name + ' · ' + options.length + ' 个可用设定') : '当前没有打开的角色';
        headText.appendChild(title);
        headText.appendChild(sub);
        var closeBtn = document.createElement('button');
        closeBtn.type = 'button';
        closeBtn.className = 'nqc-persona-close';
        closeBtn.setAttribute('aria-label', '关闭');
        closeBtn.textContent = '×';
        head.appendChild(headText);
        head.appendChild(closeBtn);
        card.appendChild(head);

        var list = document.createElement('div');
        list.className = 'nqc-persona-list';
        var rowEls = [];
        var refresh = null;
        options.forEach(function(opt){
            var row = document.createElement('button');
            row.type = 'button';
            row.className = 'nqc-persona-row';
            row.dataset.key = opt.key;
            var av = document.createElement('span');
            av.className = 'nqc-persona-av';
            var initial = document.createElement('span');
            initial.textContent = String(opt.name || '?').slice(0, 1);
            av.appendChild(initial);
            if(opt.avatar){
                var img = document.createElement('img');
                img.alt = '';
                img.src = opt.avatar;
                img.addEventListener('error', function(){ if(img.parentNode) img.parentNode.removeChild(img); });
                av.appendChild(img);
            }
            var txt = document.createElement('span');
            txt.className = 'nqc-persona-txt';
            var name = document.createElement('span');
            name.className = 'nqc-persona-name';
            name.textContent = opt.name;
            var desc = document.createElement('span');
            desc.className = 'nqc-persona-desc';
            desc.textContent = opt.description || '未填写设定内容';
            if(!opt.description) desc.classList.add('is-empty');
            txt.appendChild(name);
            txt.appendChild(desc);
            var check = document.createElement('span');
            check.className = 'nqc-persona-check';
            check.innerHTML = SVG_CHECK;
            row.appendChild(av);
            row.appendChild(txt);
            row.appendChild(check);
            function chooseRow(){
                selectedKey = opt.key;
                refresh();
            }
            row.addEventListener('pointerdown', function(ev){
                if(ev.pointerType === 'mouse' && ev.button !== 0) return;
                chooseRow();
            });
            row.addEventListener('click', chooseRow);
            rowEls.push(row);
            list.appendChild(row);
        });
        card.appendChild(list);

        if(!options.length){
            var empty = document.createElement('div');
            empty.className = 'nqc-persona-empty';
            var emptyTitle = document.createElement('b');
            emptyTitle.textContent = target ? '当前角色还没有绑定用户设定' : '请先打开一个角色';
            var emptyText = document.createElement('span');
            emptyText.textContent = target
                ? '请先在酒馆「用户设定管理」里，把需要的面具绑定到该角色，再回来选择。'
                : '打开角色或群聊后，这里会列出当前角色已绑定的用户设定。';
            empty.appendChild(emptyTitle);
            empty.appendChild(emptyText);
            card.appendChild(empty);
        } else {
            var preview = document.createElement('div');
            preview.className = 'nqc-persona-preview';
            var previewHead = document.createElement('div');
            previewHead.className = 'nqc-persona-preview-head';
            var previewLabel = document.createElement('span');
            previewLabel.className = 'nqc-persona-preview-label';
            previewLabel.textContent = '设定内容';
            var unbind = document.createElement('button');
            unbind.type = 'button';
            unbind.className = 'nqc-persona-unbind';
            unbind.textContent = '解除当前绑定';
            unbind.style.display = binding ? '' : 'none';
            var previewContent = document.createElement('div');
            previewContent.className = 'nqc-persona-content';
            previewHead.appendChild(previewLabel);
            previewHead.appendChild(unbind);
            preview.appendChild(previewHead);
            preview.appendChild(previewContent);
            card.appendChild(preview);

            var actions = document.createElement('div');
            actions.className = 'nqc-persona-actions';
            var cancel = document.createElement('button');
            cancel.type = 'button';
            cancel.className = 'nqc-persona-btn cancel';
            cancel.textContent = '取消';
            var primary = document.createElement('button');
            primary.type = 'button';
            primary.className = 'nqc-persona-btn primary';
            primary.textContent = '绑定此设定';
            actions.appendChild(cancel);
            actions.appendChild(primary);
            card.appendChild(actions);

            function selectedOption(){
                for(var i = 0; i < options.length; i++){ if(options[i].key === selectedKey) return options[i]; }
                return null;
            }
            refresh = function(){
                var opt = selectedOption();
                var rowList = list.querySelectorAll('.nqc-persona-row');
                for(var ri = 0; ri < rowList.length; ri++){
                    var rowEl = rowList[ri];
                    var key = rowEl.getAttribute('data-key');
                    rowEl.classList.toggle('is-sel', key === selectedKey);
                    rowEl.classList.toggle('is-bound', !!(binding && binding.avatar === key));
                }
                previewContent.textContent = opt ? (opt.description || '未填写设定内容') : '选择一个用户设定查看内容';
                previewContent.classList.toggle('is-empty', !opt || !opt.description);
                var isBound = !!(opt && binding && binding.avatar === opt.key);
                primary.disabled = !opt || isBound;
                primary.textContent = isBound ? '已绑定' : '绑定此设定';
                unbind.style.display = binding ? '' : 'none';
            };
            function bindSelected(){
                var opt = selectedOption();
                if(!opt) return;
                personaBindings[k] = { avatar:opt.key, name:opt.name };
                try{
                    if(currentChatBindingKey() === k){
                        var cc = getContext();
                        if(cc && cc.chatMetadata) cc.chatMetadata.persona = String(opt.key);
                    }
                }catch(e){}
                saveSettings();
                if(chip && chip.__nqcPaint) chip.__nqcPaint();
                close();
                nqcToast('已绑定：' + opt.name);
            }
            function unbindCurrent(){
                var prev = personaBindings[k];
                if(!prev) return;
                delete personaBindings[k];
                try{
                    if(currentChatBindingKey() === k){
                        var cc = getContext();
                        if(cc && cc.chatMetadata && String(cc.chatMetadata.persona || '') === String(prev.avatar || '')){
                            delete cc.chatMetadata.persona;
                        }
                    }
                }catch(e){}
                saveSettings();
                if(chip && chip.__nqcPaint) chip.__nqcPaint();
                close();
                nqcToast('已解除用户设定绑定');
            }
            primary.addEventListener('click', bindSelected);
            cancel.addEventListener('click', function(){ close(); });
            unbind.addEventListener('click', unbindCurrent);
            refresh();
        }

        if(!options.length){
            var emptyActions = document.createElement('div');
            emptyActions.className = 'nqc-persona-actions';
            var closeOnly = document.createElement('button');
            closeOnly.type = 'button';
            closeOnly.className = 'nqc-persona-btn cancel';
            closeOnly.textContent = '关闭';
            closeOnly.addEventListener('click', function(){ close(); });
            emptyActions.appendChild(closeOnly);
            card.appendChild(emptyActions);
        }

        closeBtn.addEventListener('click', function(){ close(); });
        modal.addEventListener('click', function(ev){ if(ev.target === modal) close(); });
        card.addEventListener('click', function(ev){ ev.stopPropagation(); });
        modal.appendChild(card);
        host.appendChild(modal);
        personaPickerEl = modal;

        function close(){
            if(!modal.parentNode) return;
            try{ if(modal.matches(':popover-open')) modal.hidePopover(); }catch(e){}
            try{ modal.parentNode.removeChild(modal); }catch(e){}
            document.removeEventListener('keydown', onKey, true);
            personaPickerEl = null;
            personaPickerClose = null;
        }
        function onKey(ev){
            if(ev.key === 'Escape'){ ev.preventDefault(); close(); }
        }
        personaPickerClose = close;
        document.addEventListener('keydown', onKey, true);
    }

    /* ============================================================
       世界书方案（v1.6.0）
        - 在 World Info 面板顶部增加方案条：新建 / 编辑 / 一键应用
        - 方案保存当前世界书的全部条目开关状态（uid -> true/false）
        - 存档可关联方案；打开存档时自动应用
       ============================================================ */
    function ensureWiModule(){
        return wiModReady.then(function(m){
            if(wiMod) return wiMod;
            if(m && typeof m.loadWorldInfo==='function'){ wiMod=m; return m; }
            return null;
        });
    }
    function worldPlaceholder(text){
        var t = String(text || '').trim();
        return !t || t === '--- Pick to Edit ---' || /^---.*---$/.test(t);
    }
    // 单个 <option> → 世界书名。选项 value 是 world_names 的下标，拿不到时退回选项文本。
    function optionWorldName(opt){
        if(!opt) return null;
        var names = wiMod && Array.isArray(wiMod.world_names) ? wiMod.world_names : null;
        var raw = String(opt.value == null ? '' : opt.value).trim();
        var idx = raw === '' ? -1 : Number(raw);
        if(names && names.length && isFinite(idx) && idx >= 0 && names[idx]) return String(names[idx]);
        var txt = String(opt.textContent || '').trim();
        if(worldPlaceholder(txt)) return null;
        return txt || null;
    }
    function worldNameFromSelect(sel){
        if(!sel || sel.selectedIndex < 0) return null;
        var opt = sel.options && sel.options[sel.selectedIndex];
        if(opt && !opt.selected) return null;
        return optionWorldName(opt);
    }
    // 世界书编辑器里明确选中的那本（用户正在看/正在改的世界书）
    function editorWorldName(){
        var sel = document.getElementById('world_editor_select');
        if(!sel || sel.selectedIndex < 0) return null;
        return worldNameFromSelect(sel);
    }
    // 当前存档绑定的世界书（聊天级 Chat Lore）
    function chatBoundWorldName(){
        try{
            var c = getContext();
            var cm = c && c.chatMetadata;
            var w = cm ? cm.world_info : null;
            if(typeof w === 'string' && w.trim()){
                var name = w.trim();
                if(!worldPlaceholder(name)) return name;
            }
        }catch(e){}
        return null;
    }
    // 角色卡自带的世界书（Character Lore）
    function characterWorldName(){
        try{
            var c = getContext();
            var ch = c && c.characters ? c.characters[c.characterId] : null;
            var w = ch && ch.data && ch.data.extensions ? ch.data.extensions.world : null;
            if(typeof w === 'string' && w.trim() && !worldPlaceholder(w.trim())) return w.trim();
        }catch(e){}
        return null;
    }
    // 全局“对所有聊天生效”的世界书（#world_info 是多选，可能同时挂着好几本）
    function globalWorldNames(){
        var out = [];
        var sel = document.getElementById('world_info');
        if(!sel || !sel.options) return out;
        for(var i=0;i<sel.options.length;i++){
            var o = sel.options[i];
            if(!o || !o.selected) continue;
            var n = optionWorldName(o);
            if(n && out.indexOf(n) < 0) out.push(n);
        }
        return out;
    }
    /**
     * 解析“当前所选的世界书”。
     * 旧逻辑在编辑器没选中时直接取 #world_info 的第一项 —— 那是「全局世界书」，
     * 于是新增方案总是落到全局那本上。
     * 新优先级：本次手动选中的编辑器世界书 > 当前存档绑定 > 角色卡绑定 > 全局唯一一本 > 不猜。
     */
    function resolveWorldContext(){
        var editor = editorWorldName();
        var chatWorld = chatBoundWorldName();
        // 编辑器里的选中如果是本次主动选的（晚于最近一次切存档），以它为准；
        // 否则可能是上一个存档留下的残留，改用当前存档绑定的世界书。
        if(editor && (!chatWorld || (wbEditorPick.world === editor && wbEditorPick.at >= wbChatSwitchedAt))){
            return { world: editor, source: 'editor' };
        }
        if(chatWorld) return { world: chatWorld, source: 'chat' };
        if(editor) return { world: editor, source: 'editor' };
        var charWorld = characterWorldName();
        if(charWorld) return { world: charWorld, source: 'character' };
        var globals = globalWorldNames();
        if(globals.length === 1) return { world: globals[0], source: 'global' };
        return { world: null, source: globals.length ? 'multi' : 'none' };
    }
    function selectedWorldName(){
        try{ return resolveWorldContext().world; }catch(e){ return null; }
    }
    function plansForWorld(world){
        ensureSettings();
        if(!world) return [];
        var arr = worldbookPlans[world];
        if(!Array.isArray(arr)){ arr = []; worldbookPlans[world] = arr; }
        return arr;
    }
    function allWorldbookPlans(){
        ensureSettings();
        var out = [];
        Object.keys(worldbookPlans).forEach(function(world){
            var arr = worldbookPlans[world];
            if(!Array.isArray(arr)) return;
            arr.forEach(function(p){
                if(p && p.id) out.push(p);
            });
        });
        out.sort(function(a, b){ return (Number(b.updatedAt)||0) - (Number(a.updatedAt)||0); });
        return out;
    }
    function planById(world, id){
        if(!world || !id) return null;
        var arr = worldbookPlans[world];
        if(!Array.isArray(arr)) return null;
        for(var i=0;i<arr.length;i++){ if(arr[i] && arr[i].id === id) return arr[i]; }
        return null;
    }
    function planCounts(plan){
        var on = 0, off = 0;
        var entries = (plan && plan.entries) || {};
        Object.keys(entries).forEach(function(uid){ if(entries[uid]) on++; else off++; });
        return { on:on, off:off, total:on+off };
    }
    function planNameOf(plan){ return (plan && plan.name) ? plan.name : '未命名方案'; }
    function entryTitle(entry, uid){
        var t = entry && entry.comment ? String(entry.comment).trim() : '';
        if(!t && entry && entry.key){
            var keys = Array.isArray(entry.key) ? entry.key : [entry.key];
            t = keys.filter(Boolean).slice(0, 3).join('、');
        }
        return t || ('条目 ' + uid);
    }
    function entryKeysText(entry){
        if(!entry || !entry.key) return '';
        var keys = Array.isArray(entry.key) ? entry.key : [entry.key];
        return keys.filter(Boolean).slice(0, 8).join(' · ');
    }

    /* ---------- 方案应用：只改条目 disable，不动其他世界书设置 ---------- */
    function applyWorldbookPlan(plan, opts){
        var run = wbApplyChain.then(function(){ return applyWorldbookPlanNow(plan, opts); });
        wbApplyChain = run.catch(function(){});
        return run;
    }
    async function applyWorldbookPlanNow(plan, opts){
        if(!plan || !plan.world) throw new Error('方案无效');
        var m = await ensureWiModule();
        if(!m || typeof m.loadWorldInfo !== 'function') throw new Error('世界书模块未就绪');
        var data = await m.loadWorldInfo(plan.world);
        if(!data || !data.entries) throw new Error('世界书不存在：' + plan.world);
        var changed = 0;
        var entries = plan.entries || {};
        Object.keys(entries).forEach(function(uid){
            var entry = data.entries[uid];
            if(!entry) return;
            var shouldDisable = !entries[uid];
            if(!!entry.disable !== shouldDisable){
                entry.disable = shouldDisable;
                changed++;
            }
        });
        if(changed){
            if(typeof m.saveWorldInfo !== 'function') throw new Error('世界书保存接口不可用');
            // 写盘会把整本世界书回写并广播事件（编辑器与其它扩展跟着重渲染）：
            // 先等主线程闲下来再写，切档那一瞬就不跟整档渲染抢时间
            await nqcIdleWait(700);
            wbSelfWriteUntil = Date.now() + 2500;
            await m.saveWorldInfo(plan.world, data, true);
            // 只有编辑器此刻正看着这本世界书时才刷新编辑器，避免抢走用户正在看的另一本
            if(editorWorldName() === plan.world && typeof m.reloadEditor === 'function'){
                try{ m.reloadEditor(plan.world, true); }catch(e){}
            }
        }
        // 记下「这本世界书 + 这个方案」已经落定，以及落定时的改写序号：
        // 之后切档只要序号没变就可以直接跳过（省一次完整读取 + 可能的写盘 + 连锁重渲染）
        if(plan.world && plan.id) wbAppliedStamp[plan.world] = { planId: plan.id, ver: wbWorldVer };
        return changed;
    }

    /* ---------- 世界书面板内的方案条 ---------- */
    function ensureWorldbookBar(){
        var host = document.getElementById('WorldInfo');
        if(!host) return null;
        var exist = document.getElementById('nqc-wb-bar');
        if(exist){ wbBarEl = exist; return exist; }
        var popup = host.querySelector('#world_popup');
        if(!popup) return null;
        var bar = document.createElement('div');
        bar.id = 'nqc-wb-bar';
        bar.className = 'nqc-wb-bar';
        var list = host.querySelector('#world_popup_entries_list');
        if(list && list.parentNode === popup) popup.insertBefore(bar, list);
        else popup.appendChild(bar);
        bar.addEventListener('click', function(ev){ ev.stopPropagation(); });
        wbBarEl = bar;
        return bar;
    }
    function refreshWorldbookBar(force){
        var bar = ensureWorldbookBar();
        if(!bar) return;
        var ctx = resolveWorldContext();
        var world = ctx.world;
        // 预热：方案条出现时就把条目数据读入缓存，点“新建方案”不再等网络/不再要求先动条目
        // 用 idle 调度，避免正好卡在切档那一刻（整档渲染已经占满主线程）
        if(world && !wbPrefetched[world]){
            wbPrefetched[world] = true;
            var prefWorld = world;
            nqcIdle(function(){
                ensureWiModule().then(function(m){
                    if(m && typeof m.loadWorldInfo === 'function') return m.loadWorldInfo(prefWorld);
                }).catch(function(){ wbPrefetched[prefWorld] = false; });
            }, 2500);
        }
        var plans = world ? plansForWorld(world) : [];
        var active = world ? planById(world, worldbookActive[world]) : null;
        var sig = (world||'') + '|' + ctx.source + '|' + (active ? active.id : '') + '|' + plans.map(function(p){
            return (p.id||'') + ':' + (p.name||'') + ':' + (Number(p.updatedAt)||0);
        }).join(';');
        var barHealthy = !!(bar.querySelector('.nqc-wb-head') && bar.querySelector('.nqc-wb-btn.primary'));
        if(!force && sig === wbBarSig && barHealthy) return;
        wbBarSig = sig;
        wbBarWorld = world;
        bar.innerHTML = '';

        var head = document.createElement('div');
        head.className = 'nqc-wb-head';
        var text = document.createElement('div');
        text.className = 'nqc-wb-headtext';
        var title = document.createElement('div');
        title.className = 'nqc-wb-title';
        title.textContent = '世界书方案';
        var sub = document.createElement('div');
        sub.className = 'nqc-wb-sub';
        if(!world){
            sub.textContent = ctx.source === 'multi'
                ? '全局挂着多本世界书，先在下方选一本再新建方案'
                : '先在上方选择一个世界书，再新建方案';
        }else{
            var srcTag = ctx.source === 'chat' ? ' · 当前存档' : (ctx.source === 'character' ? ' · 角色绑定' : '');
            var infoText;
            if(!plans.length) infoText = '还没有方案，新建一个保存当前条目开关';
            else if(active) infoText = '当前：' + planNameOf(active) + ' · 开 ' + planCounts(active).on + ' / 关 ' + planCounts(active).off;
            else infoText = '共 ' + plans.length + ' 个方案';
            sub.textContent = world + srcTag + ' · ' + infoText;
        }
        text.appendChild(title); text.appendChild(sub);
        head.appendChild(text);

        var acts = document.createElement('div');
        acts.className = 'nqc-wb-acts';
        var edit = document.createElement('button');
        edit.type = 'button';
        edit.className = 'nqc-wb-btn ghost';
        edit.textContent = '编辑';
        edit.disabled = !active;
        edit.addEventListener('click', function(){
            var w = selectedWorldName() || world;
            if(!w) return;
            var cur = planById(w, worldbookActive[w]) || active;
            if(cur) openWorldbookPlanModal(w, cur);
        });
        var add = document.createElement('button');
        add.type = 'button';
        add.className = 'nqc-wb-btn primary';
        add.textContent = '+ 新建方案';
        add.addEventListener('click', function(){
            // 点击瞬间重新解析一次：优先编辑器里选中的那本，其次当前存档绑定的那本
            var w = selectedWorldName() || world;
            if(!w){ nqcToast('先在上方选择一个世界书'); return; }
            openWorldbookPlanModal(w, null);
        });
        acts.appendChild(edit); acts.appendChild(add);
        head.appendChild(acts);
        bar.appendChild(head);

        if(world){
            var chips = document.createElement('div');
            chips.className = 'nqc-wb-chips';
            plans.forEach(function(plan){
                var chip = document.createElement('button');
                chip.type = 'button';
                chip.className = 'nqc-wb-chip' + (active && active.id === plan.id ? ' on' : '');
                chip.title = plan.world + ' · 开 ' + planCounts(plan).on + ' / 关 ' + planCounts(plan).off + '；点击应用';
                var nm = document.createElement('span');
                nm.className = 'nqc-wb-chip-name';
                nm.textContent = planNameOf(plan);
                var ct = document.createElement('span');
                ct.className = 'nqc-wb-chip-count';
                ct.textContent = planCounts(plan).on + '/' + planCounts(plan).total;
                chip.appendChild(nm); chip.appendChild(ct);
                chip.addEventListener('click', async function(){
                    if(chip.dataset.busy === '1') return;
                    chip.dataset.busy = '1'; chip.classList.add('busy');
                    try{
                        var changed = await applyWorldbookPlan(plan, { silent:false });
                        worldbookActive[world] = plan.id;
                        saveSettings();
                        refreshWorldbookBar(true);
                        nqcToast(changed ? ('已应用：' + planNameOf(plan) + '（' + changed + ' 项调整）') : ('已应用：' + planNameOf(plan)));
                    }catch(e){
                        console.error('[nqc-wb] 应用方案失败', e);
                        nqcToast('应用方案失败：' + (e && e.message ? e.message : '世界书不可用'));
                    }finally{
                        chip.dataset.busy = ''; chip.classList.remove('busy');
                    }
                });
                chips.appendChild(chip);
            });
            if(!plans.length){
                var empty = document.createElement('div');
                empty.className = 'nqc-wb-empty';
                empty.textContent = '暂无方案';
                chips.appendChild(empty);
            }
            bar.appendChild(chips);
        }
    }

    /* ---------- 新建 / 编辑方案弹窗 ---------- */
    function closeWorldbookPlanModal(){
        if(wbPlanModalClose) try{ wbPlanModalClose(); }catch(e){}
    }
    async function openWorldbookPlanModal(world, existing){
        if(!world) return;
        if(wbPlanModalEl) closeWorldbookPlanModal();

        /* 以前要等世界书读完、再把几千个条目全部建好 DOM 才肯显示，
           点下去会有好几秒像没反应。这里先立骨架给个进度，读完再填内容。 */
        var reqId = ++wbOpenSeq;
        var topHost = document.getElementById('nqc-wb-top');
        if (!topHost) {
            topHost = document.createElement('div');
            topHost.id = 'nqc-wb-top';
            document.documentElement.appendChild(topHost);
        }
        var host = topHost;
        var modal = document.createElement('div');
        modal.id = 'nqc-wb-modal';
        modal.className = 'nqc-wb-modal';
        modal.setAttribute('role', 'dialog');
        modal.setAttribute('aria-modal', 'true');
        var card = document.createElement('div');
        card.className = 'nqc-wb-card';
        card.addEventListener('click', function(ev){ ev.stopPropagation(); });
        var loading = document.createElement('div');
        loading.className = 'nqc-wb-loading';
        var loadingTxt = document.createElement('span');
        loadingTxt.textContent = '正在读取世界书…';
        loading.appendChild(loadingTxt);
        card.appendChild(loading);
        modal.appendChild(card);
        host.appendChild(modal);
        wbPlanModalEl = modal;
        wbPlanModalClose = function(){
            if(modal.parentNode) try{ modal.parentNode.removeChild(modal); }catch(e){}
            if(wbPlanModalEl === modal) wbPlanModalEl = null;
            wbPlanModalClose = null;
        };
        try{ applyAccentTheme(); }catch(e){}

        var m = await ensureWiModule();
        if(reqId !== wbOpenSeq || !modal.parentNode) return;
        if(!m){
            loadingTxt.textContent = '世界书模块未就绪，请刷新页面';
            return;
        }
        var data = null;
        try{ data = await m.loadWorldInfo(world); }catch(e){}
        if(!data || !data.entries){
            var retryWorld = selectedWorldName();
            if(retryWorld && retryWorld !== world){
                try{ data = await m.loadWorldInfo(retryWorld); }catch(e){}
                if(data && data.entries) world = retryWorld;
            }
        }
        if(reqId !== wbOpenSeq || !modal.parentNode) return;
        if(!data || !data.entries){
            loadingTxt.textContent = '读取世界书失败：' + world;
            return;
        }
        if(loading.parentNode) loading.parentNode.removeChild(loading);
        var all = Object.keys(data.entries).map(function(uid){ return { uid:uid, entry:data.entries[uid] || {} }; });
        all.sort(function(a, b){
            var oa = Number(a.entry.order);
            var ob = Number(b.entry.order);
            if(isFinite(oa) && isFinite(ob) && oa !== ob) return oa - ob;
            return Number(a.uid) - Number(b.uid);
        });

        var isEdit = !!(existing && existing.id);
        var state = {};
        all.forEach(function(item){
            if(isEdit && existing.entries && Object.prototype.hasOwnProperty.call(existing.entries, item.uid)){
                state[item.uid] = !!existing.entries[item.uid];
            }else{
                state[item.uid] = !item.entry.disable;
            }
        });

        var head = document.createElement('div');
        head.className = 'nqc-wb-cardhead';
        var htext = document.createElement('div');
        var htitle = document.createElement('div');
        htitle.className = 'nqc-wb-cardtitle';
        htitle.textContent = isEdit ? '编辑世界书方案' : '新建世界书方案';
        var hsub = document.createElement('div');
        hsub.className = 'nqc-wb-cardsub';
        hsub.textContent = world + ' · ' + all.length + ' 个条目';
        htext.appendChild(htitle); htext.appendChild(hsub);
        head.appendChild(htext);
        var x = document.createElement('button');
        x.type = 'button'; x.className = 'nqc-wb-x'; x.setAttribute('aria-label', '关闭');
        x.innerHTML = '&times;';
        head.appendChild(x);

        var name = document.createElement('input');
        name.className = 'nqc-wb-name';
        name.type = 'text';
        name.maxLength = 40;
        name.placeholder = '方案名称，例如：日常 / 战斗 / 过去篇';
        name.autocomplete = 'off';
        name.autocapitalize = 'off';
        name.spellcheck = false;
        name.enterKeyHint = 'done';
        var initialName = isEdit ? planNameOf(existing) : ('方案 ' + (plansForWorld(world).length + 1));
        name.value = initialName;
        name.setAttribute('value', initialName);

        var tools = document.createElement('div');
        tools.className = 'nqc-wb-tools';
        var toolLabel = document.createElement('span');
        toolLabel.className = 'nqc-wb-tool-label';
        toolLabel.textContent = '条目开关';
        var allOn = document.createElement('button'); allOn.type='button'; allOn.className='nqc-wb-mini'; allOn.textContent='全开';
        var allOff = document.createElement('button'); allOff.type='button'; allOff.className='nqc-wb-mini'; allOff.textContent='全关';
        var current = document.createElement('button'); current.type='button'; current.className='nqc-wb-mini'; current.textContent='读取当前';
        tools.appendChild(toolLabel); tools.appendChild(allOn); tools.appendChild(allOff); tools.appendChild(current);

        var search = null;
        if(all.length > 10){
            search = document.createElement('input');
            search.className = 'nqc-wb-search';
            search.type = 'search';
            search.placeholder = '搜索条目名称或关键词';
            search.autocomplete = 'off';
            search.autocapitalize = 'off';
            search.spellcheck = false;
        }
        var list = document.createElement('div');
        list.className = 'nqc-wb-list';
        var isCoarse = false;
        try{
            isCoarse = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
        }catch(e){}
        function paintRow(row, uid){
            var on = !!state[uid];
            var next = on ? '1' : '0';
            if(row.dataset.on === next) return;
            row.classList.toggle('on', on);
            row.dataset.on = next;
            row.setAttribute('aria-pressed', on ? 'true' : 'false');
        }
        function buildRow(item){
            var row = document.createElement('button');
            row.type = 'button';
            row.className = 'nqc-wb-entry';
            row.dataset.uid = item.uid;
            var mtext = document.createElement('div');
            mtext.className = 'nqc-wb-entrytext';
            var et = document.createElement('div');
            et.className = 'nqc-wb-entrytitle';
            var ek = document.createElement('div');
            ek.className = 'nqc-wb-entrykey';
            var titleText = entryTitle(item.entry, item.uid);
            var keyText = entryKeysText(item.entry);
            et.textContent = titleText;
            ek.textContent = keyText || ('UID ' + item.uid);
            mtext.appendChild(et); mtext.appendChild(ek);
            var sw = document.createElement('span');
            sw.className = 'nqc-wb-sw';
            sw.innerHTML = '<i></i>';
            row.appendChild(mtext); row.appendChild(sw);
            row.dataset.search = (titleText + ' ' + keyText + ' ' + item.uid).toLowerCase();
            row.title = keyText ? (titleText + ' · ' + keyText) : titleText;
            paintRow(row, item.uid);
            return row;
        }
        /* 几千个条目一次性建 DOM 会把主线程堵上好几秒，弹窗看着像没打开。
           这里按帧分批填：第一帧就有内容，剩下的后续帧补，不再卡住。 */
        var rowPos = 0;
        function flushRows(){
            if(reqId !== wbOpenSeq || !modal.parentNode) return;
            var f = document.createDocumentFragment();
            var end = Math.min(rowPos + 90, all.length);
            for(; rowPos < end; rowPos++){
                f.appendChild(buildRow(all[rowPos]));
            }
            list.appendChild(f);
            if(rowPos < all.length){
                requestAnimationFrame(flushRows);
            }else if(search && search.value.trim()){
                applySearchFilter();
            }
        }
        flushRows();

        var empty = document.createElement('div');
        empty.className = 'nqc-wb-listempty';
        empty.textContent = '没有匹配的条目';
        empty.style.display = 'none';
        list.appendChild(empty);

        // 条目点击交给列表统一处理，避免为每一行单独绑定事件。
        list.addEventListener('click', function(ev){
            var target = ev.target;
            var row = target && target.closest ? target.closest('.nqc-wb-entry') : null;
            if(!row || !list.contains(row)) return;
            var uid = row.dataset.uid;
            state[uid] = !state[uid];
            paintRow(row, uid);
        });

        function setAll(on){
            all.forEach(function(item){ state[item.uid] = on; });
            Array.prototype.forEach.call(list.querySelectorAll('.nqc-wb-entry'), function(row){
                paintRow(row, row.dataset.uid);
            });
        }
        allOn.addEventListener('click', function(){ setAll(true); });
        allOff.addEventListener('click', function(){ setAll(false); });
        current.addEventListener('click', function(){
            all.forEach(function(item){ state[item.uid] = !item.entry.disable; });
            Array.prototype.forEach.call(list.querySelectorAll('.nqc-wb-entry'), function(row){ paintRow(row, row.dataset.uid); });
        });
        var searchRaf = 0;
        function applySearchFilter(){
            var q = search ? search.value.trim().toLowerCase() : '';
            var visible = 0;
            Array.prototype.forEach.call(list.querySelectorAll('.nqc-wb-entry'), function(row){
                var show = !q || (row.dataset.search || '').indexOf(q) >= 0;
                row.style.display = show ? '' : 'none';
                if(show) visible++;
            });
            if(empty) empty.style.display = (q && !visible) ? 'flex' : 'none';
        }
        if(search){
            search.addEventListener('input', function(){
                if(searchRaf) cancelAnimationFrame(searchRaf);
                searchRaf = requestAnimationFrame(function(){
                    searchRaf = 0;
                    applySearchFilter();
                });
            });
        }

        var foot = document.createElement('div');
        foot.className = 'nqc-wb-foot';
        var left = document.createElement('div');
        left.className = 'nqc-wb-footleft';
        var del = null;
        if(isEdit){
            del = document.createElement('button');
            del.type = 'button'; del.className = 'nqc-wb-del'; del.textContent = '删除方案';
            del.addEventListener('click', function(){
                if(del.dataset.armed !== '1'){
                    del.dataset.armed = '1';
                    del.textContent = '再点一次删除';
                    del.classList.add('armed');
                    setTimeout(function(){ if(del){ del.dataset.armed=''; del.textContent='删除方案'; del.classList.remove('armed'); } }, 2400);
                    return;
                }
                deleteWorldbookPlan(world, existing.id);
                closeWorldbookPlanModal();
                refreshWorldbookBar(true);
                nqcToast('已删除方案');
            });
            left.appendChild(del);
        }
        var cancel = document.createElement('button');
        cancel.type = 'button'; cancel.className = 'nqc-wb-btn ghost'; cancel.textContent = '取消';
        var save = document.createElement('button');
        save.type = 'button'; save.className = 'nqc-wb-btn primary'; save.textContent = '保存并应用';
        foot.appendChild(left); foot.appendChild(cancel); foot.appendChild(save);

        card.appendChild(head); card.appendChild(name);
        if(search) card.appendChild(search);
        card.appendChild(tools); card.appendChild(list); card.appendChild(foot);
        modal.appendChild(card); host.appendChild(modal);
        wbPlanModalEl = modal;
        // 弹窗刚入 DOM：按卡片实际底色重算一次实色强调，避免深色主题下按钮/开关发黑
        applyAccentTheme();
        var vvHandler = null;
        function syncViewportHeight(){
            if(!modal.parentNode) return;
            var vv = window.visualViewport;
            var h = (vv && vv.height) ? vv.height : window.innerHeight;
            if(!h) return;
            h = Math.max(280, Math.round(h));
            var top = (vv && vv.offsetTop) ? Math.max(0, Math.round(vv.offsetTop)) : 0;
            modal.style.setProperty('top', top + 'px', 'important');
            modal.style.setProperty('height', h + 'px', 'important');
            if(window.innerWidth <= 560){
                card.style.setProperty('max-height', Math.max(220, h - 36) + 'px', 'important');
            }
        }
        syncViewportHeight();
        setTimeout(() => {
            try { applyAccentTheme(); syncViewportHeight(); } catch (e) { /* 忽略 */ }
        }, 0);
        if(window.visualViewport && typeof window.visualViewport.addEventListener === 'function'){
            vvHandler = function(){ syncViewportHeight(); };
            window.visualViewport.addEventListener('resize', vvHandler);
            window.visualViewport.addEventListener('scroll', vvHandler);
        }

        function close(){
            if(!modal.parentNode) return;
            try{ if(modal.matches(':popover-open')) modal.hidePopover(); }catch(e){}
            try{ modal.parentNode.removeChild(modal); }catch(e){}
            if(vvHandler && window.visualViewport){
                try{
                    window.visualViewport.removeEventListener('resize', vvHandler);
                    window.visualViewport.removeEventListener('scroll', vvHandler);
                }catch(e){}
                vvHandler = null;
            }
            if(searchRaf) try{ cancelAnimationFrame(searchRaf); }catch(e){}
            document.removeEventListener('keydown', onKey, true);
            wbPlanModalEl = null; wbPlanModalClose = null;
        }
        function onKey(ev){ if(ev.key === 'Escape'){ ev.preventDefault(); close(); } }
        wbPlanModalClose = close;
        document.addEventListener('keydown', onKey, true);
        x.addEventListener('click', close);
        cancel.addEventListener('click', close);
        modal.addEventListener('click', function(ev){ if(ev.target === modal) close(); });

        save.addEventListener('click', async function(){
            if(save.dataset.busy === '1') return;
            try{ name.blur(); }catch(e){}
            var nm = String(name.value || '').trim().slice(0, 40) || ('方案 ' + (plansForWorld(world).length + 1));
            var entriesState = {};
            all.forEach(function(item){ entriesState[item.uid] = !!state[item.uid]; });
            var plan;
            if(isEdit){
                plan = existing;
                plan.name = nm;
                plan.entries = entriesState;
                plan.updatedAt = Date.now();
            }else{
                plan = {
                    id: 'wb_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 7),
                    world: world,
                    name: nm,
                    entries: entriesState,
                    createdAt: Date.now(),
                    updatedAt: Date.now()
                };
                plansForWorld(world).push(plan);
            }
            worldbookActive[world] = plan.id;
            saveSettings();
            save.dataset.busy = '1'; save.disabled = true; save.textContent = '应用中…';
            try{
                var changed = await applyWorldbookPlan(plan, { silent:true });
                close();
                refreshWorldbookBar(true);
                nqcToast('已保存并应用「' + planNameOf(plan) + '」' + (changed ? '（' + changed + ' 项调整）' : ''));
            }catch(e){
                console.error('[nqc-wb] 保存方案后应用失败', e);
                close();
                refreshWorldbookBar(true);
                nqcToast('方案已保存，但应用失败');
            }
        });
        name.addEventListener('keydown', function(ev){
            if(ev.key === 'Enter'){
                ev.preventDefault();
                try{ save.click(); }catch(e){}
            }
        });
        // 手机端不要自动聚焦方案名：键盘会顶起弹窗并吞掉第一次“保存”点击。
        // 桌面端保留自动选中名称的便利。
        if(!isCoarse && window.innerWidth > 560){
            try{ name.focus(); name.select(); }catch(e){}
        }
    }

    function deleteWorldbookPlan(world, id){
        var arr = plansForWorld(world);
        for(var i=0;i<arr.length;i++){
            if(arr[i] && arr[i].id === id){ arr.splice(i,1); break; }
        }
        if(worldbookActive[world] === id) delete worldbookActive[world];
        Object.keys(chatWorldbookBindings).forEach(function(k){
            var b = chatWorldbookBindings[k];
            if(b && b.world === world && b.planId === id) delete chatWorldbookBindings[k];
        });
        saveSettings();
        refreshWorldbookBindingChips();
    }
    function refreshWorldbookBindingChips(){
        if(!listEl) return;
        Array.prototype.forEach.call(listEl.querySelectorAll('.nqc-msg-wb'), function(btn){
            if(btn && btn.__nqcPaint) try{ btn.__nqcPaint(); }catch(e){}
        });
    }

    /* ---------- 预设方案（Chat Completion / Prompt 开关） ---------- */
    /* 切预设后 prompt_order 是异步拉取的：等它落定，但不是死等，也不是等不到就判失败 */
    function ppWaitOrder(plan, ms){
        var entries = (plan && plan.entries) ? plan.entries : {};
        var ids = Object.keys(entries);
        var hitNow = function(){
            var e = ppOrderEntry();
            if(!e || !Array.isArray(e.order) || !e.order.length) return false;
            if(!ids.length) return true;
            for(var i=0;i<e.order.length;i++){
                if(e.order[i] && Object.prototype.hasOwnProperty.call(entries, e.order[i].identifier)) return true;
            }
            return false;
        };
        if(hitNow()) return Promise.resolve(true);
        var deadline = Date.now() + (Math.max(200, ms || 1500));
        return new Promise(function(res){
            var tick = function(){
                if(hitNow()) return res(true);
                if(Date.now() >= deadline) return res(false);
                var t = setTimeout(tick, 70); timers.push(t);
            };
            var t0 = setTimeout(tick, 70); timers.push(t0);
        });
    }
    function ppSleep(ms){
        return new Promise(function(resolve){ setTimeout(resolve, ms); });
    }
    function selectedPresetInfo(){
        var sel = document.getElementById('settings_preset_openai');
        if(!sel || sel.selectedIndex < 0) return null;
        var opt = sel.options[sel.selectedIndex];
        var name = opt ? String(opt.textContent || '').trim() : '';
        if(!name) return null;
        return { name: name, value: sel.value };
    }
    function plansForPreset(preset){
        ensureSettings();
        if(!preset) return [];
        var arr = presetPlans[preset];
        if(!Array.isArray(arr)){ arr = []; presetPlans[preset] = arr; }
        return arr;
    }
    function allPresetPlans(){
        ensureSettings();
        var out = [];
        Object.keys(presetPlans).forEach(function(preset){
            var arr = presetPlans[preset];
            if(!Array.isArray(arr)) return;
            arr.forEach(function(p){
                if(p && p.id){
                    if(!p.preset) p.preset = preset;
                    out.push(p);
                }
            });
        });
        out.sort(function(a, b){ return (Number(b.updatedAt) || 0) - (Number(a.updatedAt) || 0); });
        return out;
    }
    function presetPlanById(preset, id){
        if(!preset || !id) return null;
        var arr = presetPlans[preset];
        if(!Array.isArray(arr)) return null;
        for(var i=0;i<arr.length;i++){ if(arr[i] && arr[i].id === id) return arr[i]; }
        return null;
    }
    function presetPlanName(plan){ return (plan && plan.name) ? plan.name : '未命名方案'; }
    function presetPlanCounts(plan){
        var on = 0, off = 0;
        var entries = (plan && plan.entries) || {};
        Object.keys(entries).forEach(function(id){ if(entries[id]) on++; else off++; });
        return { on:on, off:off, total:on+off };
    }
    function presetOrderCharacter(pm){
        if(pm && pm.activeCharacter) return pm.activeCharacter;
        var dummy = 100001;
        try{
            var c = pm && pm.configuration && pm.configuration.promptOrder;
            if(c && c.dummyId) dummy = c.dummyId;
        }catch(e){}
        return { id: dummy };
    }
    /* 预设条目优先从 getContext().chatCompletionSettings 读取：
       不依赖 PromptManager 是否已 init，避免 serviceSettings 为 null 时抛错。 */
    function ppSettings(){
        var c = getContext();
        var s = c && (c.chatCompletionSettings || c.oai_settings);
        return s || null;
    }
    function ppOrderEntry(){
        var s = ppSettings();
        var po = s && s.prompt_order;
        if(!Array.isArray(po)) return null;
        var entry = null;
        for(var i=0;i<po.length;i++){
            if(po[i] && String(po[i].character_id) === '100001' && Array.isArray(po[i].order)){ entry = po[i]; break; }
        }
        if(!entry){
            for(var j=0;j<po.length;j++){
                if(po[j] && Array.isArray(po[j].order)){ entry = po[j]; break; }
            }
        }
        return entry;
    }
    function ppPromptNameMap(){
        var out = {};
        var s = ppSettings();
        var arr = s && s.prompts;
        if(Array.isArray(arr)){
            arr.forEach(function(p){ if(p && p.identifier) out[p.identifier] = String(p.name || p.identifier); });
        }
        return out;
    }
    function ppDomPromptName(id){
        try{
            var rows = document.querySelectorAll('#completion_prompt_manager_list .completion_prompt_manager_prompt');
            for(var i=0;i<rows.length;i++){
                if(rows[i].dataset && rows[i].dataset.pmIdentifier === id){
                    var n = rows[i].querySelector('.completion_prompt_manager_prompt_name');
                    if(n) return String(n.textContent || '').trim() || id;
                }
            }
        }catch(e){}
        return id;
    }
    function ppSyncRows(order){
        try{
            var rows = document.querySelectorAll('#completion_prompt_manager_list .completion_prompt_manager_prompt');
            var seenRows = 0;
            Array.prototype.forEach.call(rows, function(row){
                var id = row.dataset ? row.dataset.pmIdentifier : '';
                if(!id) return;
                var item = null;
                for(var i=0;i<order.length;i++){ if(order[i] && order[i].identifier === id){ item = order[i]; break; } }
                if(!item) return;
                seenRows++;
                var on = !!item.enabled;
                row.classList.toggle('completion_prompt_manager_prompt_disabled', !on);
                var t = row.querySelector('.prompt-manager-toggle-action');
                if(t){
                    t.classList.toggle('fa-toggle-on', on);
                    t.classList.toggle('fa-toggle-off', !on);
                }
            });
            return seenRows;
        }catch(e){ return 0; }
    }
    function ppSwitchPreset(name){
        var sel = document.getElementById('settings_preset_openai');
        if(!sel || !sel.options) return false;
        for(var i=0;i<sel.options.length;i++){
            var txt = String(sel.options[i].textContent || '').trim();
            if(txt === name){
                if(sel.selectedIndex !== i) sel.selectedIndex = i;
                try{ sel.dispatchEvent(new Event('change', { bubbles:true })); }catch(e){}
                return true;
            }
        }
        return false;
    }
    async function ensurePresetModule(){
        var m = await presetModReady;
        if(!m) return null;
        if(!m.promptManager && typeof m.setupChatCompletionPromptManager === 'function'){
            try{ m.setupChatCompletionPromptManager(m.oai_settings || ppSettings()); }catch(e){ console.warn('[nqc-pp] PromptManager 初始化失败', e); }
        }
        return (m && m.promptManager) ? m : null;
    }
    async function readPromptEntries(){
        var entry = ppOrderEntry();
        var order = entry && entry.order;
        if(!order || !order.length){
            try{
                var m = await ensurePresetModule();
                var pm = m && m.promptManager;
                if(pm && pm.serviceSettings && Array.isArray(pm.serviceSettings.prompt_order)){
                    order = pm.getPromptOrderForCharacter(presetOrderCharacter(pm)) || [];
                }
            }catch(e){}
        }
        if(!order || !order.length) throw new Error('当前预设没有 Prompt 条目');
        var names = ppPromptNameMap();
        return order.map(function(item){
            return {
                identifier: item.identifier,
                name: names[item.identifier] || ppDomPromptName(item.identifier),
                enabled: !!item.enabled
            };
        });
    }
    function applyPresetPlan(plan, opts){
        var run = ppApplyChain.then(function(){ return applyPresetPlanNow(plan, opts); });
        ppApplyChain = run.catch(function(){});
        return run;
    }
    async function applyPresetPlanNow(plan, opts){
        if(!plan) throw new Error('方案无效');
        var targetPreset = String(plan.preset || '').trim();
        var info = selectedPresetInfo();
        if(targetPreset && (!info || info.name !== targetPreset)){
            var switched = false;
            try{
                var mgrMod = await presetMgrReady;
                var c0 = getContext();
                var gm = (mgrMod && mgrMod.getPresetManager) || window.getPresetManager || (c0 && c0.getPresetManager);
                var manager = gm ? gm('openai') : null;
                if(manager && typeof manager.findPreset === 'function' && typeof manager.selectPreset === 'function'){
                    var val = manager.findPreset(targetPreset);
                    if(val !== null && val !== undefined){ manager.selectPreset(val); switched = true; }
                }
            }catch(e){}
            if(!switched) switched = ppSwitchPreset(targetPreset);
            if(switched){
                // 切换预设会重新拉取并写入 prompt_order，等到方案里的条目出现再落开关
                var waited = 0;
                var entriesPlan = plan.entries || {};
                await ppWaitOrder(plan, 1500);
            }
        }
        var orderEntry = ppOrderEntry();
        var order = (orderEntry && Array.isArray(orderEntry.order)) ? orderEntry.order : null;
        var entries = plan.entries || {};
        if(!order || !order.length){
            // 预设条目还没加载出来：不是「方案错了」，只是「还没轮到」。
            // 旧版在这里直接抛错，整条绑定当场失败，用户看到的就是「预设方案绑不上」。
            if(Object.keys(entries).length) schedulePresetApply();
            return 0;
        }
        var changed = 0;
        order.forEach(function(item){
            if(!item || !Object.prototype.hasOwnProperty.call(entries, item.identifier)) return;
            var want = !!entries[item.identifier];
            if(!!item.enabled !== want){
                item.enabled = want;
                changed++;
            }
        });
        if(changed){
            var syncedRows = ppSyncRows(order);
            if(!syncedRows){
                // 只有设置面板没开过、行根本没渲染时，才需要整表重绘；而且放到空闲时做
                nqcIdle(function(){
                    ensurePresetModule().then(function(mm){
                        try{ if(mm && mm.promptManager) mm.promptManager.render(false); }catch(e){}
                    }).catch(function(){});
                }, 900);
            }
            try{
                var c = getContext();
                if(c && typeof c.saveSettingsDebounced === 'function') c.saveSettingsDebounced();
            }catch(e){}
            await ppSleep(60);
        }
        return changed;
    }

    /* ---------- 预设界面里的方案条 ---------- */
    function ensurePresetBar(){
        var exist = document.getElementById('nqc-pp-bar');
        if(exist){ ppBarEl = exist; return exist; }
        var container = document.getElementById('completion_prompt_manager');
        if(!container || !container.parentElement) return null;
        var bar = document.createElement('div');
        bar.id = 'nqc-pp-bar';
        bar.className = 'nqc-pp-bar';

        var head = document.createElement('div');
        head.className = 'nqc-pp-head';
        var text = document.createElement('div');
        text.className = 'nqc-pp-headtext';
        var title = document.createElement('div');
        title.className = 'nqc-pp-title';
        title.textContent = '预设方案';
        var sub = document.createElement('div');
        sub.className = 'nqc-pp-sub';
        text.appendChild(title); text.appendChild(sub);

        var actions = document.createElement('div');
        actions.className = 'nqc-pp-actions';
        var edit = document.createElement('button');
        edit.type = 'button';
        edit.className = 'nqc-pp-icon';
        edit.innerHTML = SVG_PENCIL;
        edit.setAttribute('aria-label', '编辑当前预设方案');
        edit.title = '编辑当前预设方案';
        var add = document.createElement('button');
        add.type = 'button';
        add.className = 'nqc-pp-icon';
        add.innerHTML = SVG_PLUS;
        add.setAttribute('aria-label', '新建预设方案');
        add.title = '新建预设方案';
        actions.appendChild(edit); actions.appendChild(add);
        head.appendChild(text); head.appendChild(actions);

        var chips = document.createElement('div');
        chips.className = 'nqc-pp-chips';

        bar.appendChild(head); bar.appendChild(chips);
        bar.__nqc = { sub: sub, chips: chips, edit: edit, add: add };
        bar.addEventListener('click', function(ev){ ev.stopPropagation(); });
        edit.addEventListener('click', function(){
            var info = selectedPresetInfo();
            if(!info) return;
            var plan = presetPlanById(info.name, presetActive[info.name]);
            if(!plan){
                var arr = plansForPreset(info.name);
                plan = arr.length ? arr[arr.length - 1] : null;
            }
            if(plan) openPresetPlanModal(plan);
            else nqcToast('还没有方案，点右侧加号新建');
        });
        add.addEventListener('click', function(){
            if(!selectedPresetInfo()){ nqcToast('请先选择一个 Chat Completion 预设'); return; }
            openPresetPlanModal(null);
        });
        container.parentElement.insertBefore(bar, container);
        ppBarEl = bar;
        return bar;
    }
    function usePresetPlan(plan, chip){
        if(!plan) return;
        if(chip && chip.dataset.busy === '1') return;
        if(chip){
            chip.dataset.busy = '1';
            chip.classList.add('busy');
            chip.setAttribute('aria-busy', 'true');
        }
        var name = presetPlanName(plan);
        applyPresetPlan(plan, { silent:true }).then(function(changed){
            presetActive[plan.preset || (selectedPresetInfo() || {}).name] = plan.id;
            saveSettings();
            refreshPresetBar(false);
            if(changed) nqcToast('已应用「' + name + '」（' + changed + ' 项调整）');
            else nqcToast('已应用「' + name + '」');
        }).catch(function(e){
            console.error('[nqc-pp] 应用预设方案失败', e);
            nqcToast('预设方案应用失败，请稍后再试');
        }).then(function(){
            if(chip){
                chip.dataset.busy = '';
                chip.classList.remove('busy');
                chip.removeAttribute('aria-busy');
            }
        });
    }
    function refreshPresetBar(force){
        var bar = ensurePresetBar();
        if(!bar) return;
        var info = selectedPresetInfo();
        var preset = info ? info.name : '';
        var plans = info ? plansForPreset(preset) : [];
        var activeId = presetActive[preset] || '';
        var activePlan = activeId ? presetPlanById(preset, activeId) : null;
        if(activeId && !activePlan){ delete presetActive[preset]; activeId = ''; }
        var sig = preset + '|' + activeId + '|' + plans.map(function(p){
            var c = presetPlanCounts(p);
            return p.id + ':' + presetPlanName(p) + ':' + c.on + '/' + c.off + ':' + (Number(p.updatedAt) || 0);
        }).join(',');
        if(!force && sig === ppBarSig) return;
        ppBarSig = sig;
        var nq = bar.__nqc;
        if(!nq) return;
        var subText;
        if(!info) subText = '先选择一个 Chat Completion 预设';
        else if(!plans.length) subText = info.name + ' · 暂无方案';
        else if(activePlan){
            var ct = presetPlanCounts(activePlan);
            subText = info.name + ' · 开 ' + ct.on + ' / 关 ' + ct.off;
        }else subText = info.name + ' · ' + plans.length + ' 个方案';
        nq.sub.textContent = subText;
        nq.edit.disabled = !plans.length;
        nq.edit.classList.toggle('is-off', !plans.length);
        nq.add.disabled = !info;
        nq.add.classList.toggle('is-off', !info);
        nq.chips.textContent = '';
        if(!info){
            var empty0 = document.createElement('span');
            empty0.className = 'nqc-pp-empty';
            empty0.textContent = '选择预设后，可把不同 Prompt 开关存成方案';
            nq.chips.appendChild(empty0);
            return;
        }
        if(!plans.length){
            var empty = document.createElement('span');
            empty.className = 'nqc-pp-empty';
            empty.textContent = '新建一个方案，把当前开关状态记下来';
            nq.chips.appendChild(empty);
            return;
        }
        var frag = document.createDocumentFragment();
        plans.forEach(function(plan){
            var c = presetPlanCounts(plan);
            var chip = document.createElement('button');
            chip.type = 'button';
            chip.className = 'nqc-pp-chip' + ((activeId === plan.id) ? ' on' : '');
            var nm = document.createElement('span');
            nm.className = 'nqc-pp-chip-name';
            nm.textContent = presetPlanName(plan);
            var cnt = document.createElement('span');
            cnt.className = 'nqc-pp-chip-count';
            cnt.textContent = c.on + '/' + c.total;
            chip.appendChild(nm); chip.appendChild(cnt);
            chip.title = plan.preset + ' · 开 ' + c.on + ' / 关 ' + c.off;
            chip.addEventListener('click', function(){ usePresetPlan(plan, chip); });
            frag.appendChild(chip);
        });
        nq.chips.appendChild(frag);
    }

    function deletePresetPlan(preset, id){
        var arr = plansForPreset(preset);
        for(var i=0;i<arr.length;i++){ if(arr[i] && arr[i].id === id){ arr.splice(i,1); break; } }
        if(presetActive[preset] === id) delete presetActive[preset];
        Object.keys(chatPresetBindings).forEach(function(k){
            var b = chatPresetBindings[k];
            if(b && b.preset === preset && b.planId === id) delete chatPresetBindings[k];
        });
        saveSettings();
        refreshPresetBindingChips();
    }


    async function openPresetPlanModal(existing){
        if(ppModalEl && ppModalClose) try{ ppModalClose(); }catch(e){}
        var info = selectedPresetInfo();
        if(!info){ nqcToast('请先选择一个 Chat Completion 预设'); return; }
        var all;
        try{
            all = await readPromptEntries();
        }catch(e){
            console.warn('[nqc-pp] 读取 Prompt 条目失败', e);
            nqcToast('读取预设条目失败：' + (e && e.message ? e.message : '请稍后再试'));
            return;
        }
        if(!all.length){ nqcToast('当前预设没有可用的 Prompt 条目'); return; }

        var isEdit = !!(existing && existing.id);
        var state = {};
        all.forEach(function(item){
            if(isEdit && existing.entries && Object.prototype.hasOwnProperty.call(existing.entries, item.identifier)){
                state[item.identifier] = !!existing.entries[item.identifier];
            }else{
                state[item.identifier] = !!item.enabled;
            }
        });

        var topHost = document.getElementById('nqc-wb-top');
        if(!topHost){
            topHost = document.createElement('div');
            topHost.id = 'nqc-wb-top';
            document.documentElement.appendChild(topHost);
        }
        var modal = document.createElement('div');
        modal.id = 'nqc-pp-modal';
        modal.className = 'nqc-wb-modal nqc-pp-modal';
        modal.setAttribute('role', 'dialog');
        modal.setAttribute('aria-modal', 'true');
        var card = document.createElement('div');
        card.className = 'nqc-wb-card';
        card.addEventListener('click', function(ev){ ev.stopPropagation(); });

        var head = document.createElement('div');
        head.className = 'nqc-wb-cardhead';
        var htext = document.createElement('div');
        var htitle = document.createElement('div');
        htitle.className = 'nqc-wb-cardtitle';
        htitle.textContent = isEdit ? '编辑预设方案' : '新建预设方案';
        var hsub = document.createElement('div');
        hsub.className = 'nqc-wb-cardsub';
        hsub.textContent = info.name + ' · ' + all.length + ' 个 Prompt';
        htext.appendChild(htitle); htext.appendChild(hsub);
        head.appendChild(htext);
        var x = document.createElement('button');
        x.type = 'button'; x.className = 'nqc-wb-x'; x.setAttribute('aria-label', '关闭');
        x.innerHTML = '&times;';
        head.appendChild(x);

        var name = document.createElement('input');
        name.className = 'nqc-wb-name';
        name.type = 'text';
        name.maxLength = 40;
        name.placeholder = '方案名称，例如：日常 / 剧情 / 战斗';
        name.autocomplete = 'off';
        name.autocapitalize = 'off';
        name.spellcheck = false;
        name.enterKeyHint = 'done';
        var initialName = isEdit ? presetPlanName(existing) : ('方案 ' + (plansForPreset(info.name).length + 1));
        name.value = initialName;
        name.setAttribute('value', initialName);

        var tools = document.createElement('div');
        tools.className = 'nqc-wb-tools';
        var toolLabel = document.createElement('span');
        toolLabel.className = 'nqc-wb-tool-label';
        toolLabel.textContent = 'Prompt 开关';
        var allOn = document.createElement('button'); allOn.type='button'; allOn.className='nqc-wb-mini'; allOn.textContent='全开';
        var allOff = document.createElement('button'); allOff.type='button'; allOff.className='nqc-wb-mini'; allOff.textContent='全关';
        var current = document.createElement('button'); current.type='button'; current.className='nqc-wb-mini'; current.textContent='读取当前';
        tools.appendChild(toolLabel); tools.appendChild(allOn); tools.appendChild(allOff); tools.appendChild(current);

        var search = null;
        if(all.length > 10){
            search = document.createElement('input');
            search.className = 'nqc-wb-search';
            search.type = 'search';
            search.placeholder = '搜索 Prompt 名称或标识';
            search.autocomplete = 'off';
            search.autocapitalize = 'off';
            search.spellcheck = false;
        }

        var list = document.createElement('div');
        list.className = 'nqc-wb-list';
        var isCoarse = false;
        try{ isCoarse = window.matchMedia && window.matchMedia('(pointer: coarse)').matches; }catch(e){}
        var frag = document.createDocumentFragment();

        function paintRow(row, identifier){
            var on = !!state[identifier];
            var next = on ? '1' : '0';
            if(row.dataset.on === next) return;
            row.classList.toggle('on', on);
            row.dataset.on = next;
            row.setAttribute('aria-pressed', on ? 'true' : 'false');
        }

        all.forEach(function(item){
            var row = document.createElement('button');
            row.type = 'button';
            row.className = 'nqc-wb-entry';
            row.dataset.id = item.identifier;
            var mtext = document.createElement('div');
            mtext.className = 'nqc-wb-entrytext';
            var et = document.createElement('div');
            et.className = 'nqc-wb-entrytitle';
            var ek = document.createElement('div');
            ek.className = 'nqc-wb-entrykey';
            et.textContent = item.name;
            ek.textContent = item.identifier;
            mtext.appendChild(et); mtext.appendChild(ek);
            var sw = document.createElement('span');
            sw.className = 'nqc-wb-sw';
            sw.innerHTML = '<i></i>';
            row.appendChild(mtext); row.appendChild(sw);
            row.dataset.search = (item.name + ' ' + item.identifier).toLowerCase();
            row.title = item.name + ' · ' + item.identifier;
            paintRow(row, item.identifier);
            frag.appendChild(row);
        });
        list.appendChild(frag);

        var empty = document.createElement('div');
        empty.className = 'nqc-wb-listempty';
        empty.textContent = '没有匹配的 Prompt';
        empty.style.display = 'none';
        list.appendChild(empty);

        list.addEventListener('click', function(ev){
            var target = ev.target;
            var row = target && target.closest ? target.closest('.nqc-wb-entry') : null;
            if(!row || !list.contains(row)) return;
            var id = row.dataset.id;
            state[id] = !state[id];
            paintRow(row, id);
        });

        function applySearchFilter(){
            var q = search ? search.value.trim().toLowerCase() : '';
            var visible = 0;
            Array.prototype.forEach.call(list.querySelectorAll('.nqc-wb-entry'), function(row){
                var show = !q || (row.dataset.search || '').indexOf(q) >= 0;
                row.style.display = show ? '' : 'none';
                if(show) visible++;
            });
            empty.style.display = (q && !visible) ? 'flex' : 'none';
        }
        var searchRaf = 0;
        if(search){
            search.addEventListener('input', function(){
                if(searchRaf) cancelAnimationFrame(searchRaf);
                searchRaf = requestAnimationFrame(function(){
                    searchRaf = 0;
                    applySearchFilter();
                });
            });
        }

        function setAll(on){
            all.forEach(function(item){ state[item.identifier] = on; });
            Array.prototype.forEach.call(list.querySelectorAll('.nqc-wb-entry'), function(row){ paintRow(row, row.dataset.id); });
        }
        allOn.addEventListener('click', function(){ setAll(true); });
        allOff.addEventListener('click', function(){ setAll(false); });
        current.addEventListener('click', async function(){
            try{
                var now = await readPromptEntries();
                now.forEach(function(item){ state[item.identifier] = !!item.enabled; });
                Array.prototype.forEach.call(list.querySelectorAll('.nqc-wb-entry'), function(row){ paintRow(row, row.dataset.id); });
                nqcToast('已读取当前开关');
            }catch(e){ nqcToast('读取当前开关失败：' + (e && e.message ? e.message : '请稍后再试')); }
        });

        var foot = document.createElement('div');
        foot.className = 'nqc-wb-foot';
        var left = document.createElement('div');
        left.className = 'nqc-wb-footleft';
        var del = null;
        if(isEdit){
            del = document.createElement('button');
            del.type = 'button'; del.className = 'nqc-wb-del'; del.textContent = '删除方案';
            del.addEventListener('click', function(){
                if(del.dataset.armed !== '1'){
                    del.dataset.armed = '1';
                    del.textContent = '再点一次删除';
                    del.classList.add('armed');
                    setTimeout(function(){ if(del){ del.dataset.armed=''; del.textContent='删除方案'; del.classList.remove('armed'); } }, 2400);
                    return;
                }
                deletePresetPlan(info.name, existing.id);
                close();
                refreshPresetBar(true);
                nqcToast('已删除方案');
            });
            left.appendChild(del);
        }
        var cancel = document.createElement('button');
        cancel.type = 'button'; cancel.className = 'nqc-wb-btn ghost'; cancel.textContent = '取消';
        var save = document.createElement('button');
        save.type = 'button'; save.className = 'nqc-wb-btn primary'; save.textContent = '保存并应用';
        foot.appendChild(left); foot.appendChild(cancel); foot.appendChild(save);

        card.appendChild(head); card.appendChild(name);
        if(search) card.appendChild(search);
        card.appendChild(tools); card.appendChild(list); card.appendChild(foot);
        modal.appendChild(card); topHost.appendChild(modal);
        ppModalEl = modal;
        try{ applyAccentTheme(); }catch(e){}
        var vvHandler = null;
        function syncViewportHeight(){
            if(!modal.parentNode) return;
            var vv = window.visualViewport;
            var h = (vv && vv.height) ? vv.height : window.innerHeight;
            if(!h) return;
            h = Math.max(280, Math.round(h));
            var top = (vv && vv.offsetTop) ? Math.max(0, Math.round(vv.offsetTop)) : 0;
            modal.style.setProperty('top', top + 'px', 'important');
            modal.style.setProperty('height', h + 'px', 'important');
            if(window.innerWidth <= 560){
                card.style.setProperty('max-height', Math.max(220, h - 36) + 'px', 'important');
            }
        }
        syncViewportHeight();
        setTimeout(function(){ try{ applyAccentTheme(); syncViewportHeight(); }catch(e){} }, 0);
        if(window.visualViewport && typeof window.visualViewport.addEventListener === 'function'){
            vvHandler = function(){ syncViewportHeight(); };
            window.visualViewport.addEventListener('resize', vvHandler);
            window.visualViewport.addEventListener('scroll', vvHandler);
        }

        function close(){
            if(!modal.parentNode) return;
            try{ if(modal.matches(':popover-open')) modal.hidePopover(); }catch(e){}
            try{ modal.parentNode.removeChild(modal); }catch(e){}
            if(vvHandler && window.visualViewport){
                try{
                    window.visualViewport.removeEventListener('resize', vvHandler);
                    window.visualViewport.removeEventListener('scroll', vvHandler);
                }catch(e){}
                vvHandler = null;
            }
            if(searchRaf) try{ cancelAnimationFrame(searchRaf); }catch(e){}
            document.removeEventListener('keydown', onKey, true);
            ppModalEl = null; ppModalClose = null;
        }
        function onKey(ev){ if(ev.key === 'Escape'){ ev.preventDefault(); close(); } }
        ppModalClose = close;
        document.addEventListener('keydown', onKey, true);
        x.addEventListener('click', close);
        cancel.addEventListener('click', close);
        modal.addEventListener('click', function(ev){ if(ev.target === modal) close(); });

        save.addEventListener('click', async function(){
            if(save.dataset.busy === '1') return;
            try{ name.blur(); }catch(e){}
            var nm = String(name.value || '').trim().slice(0, 40) || ('方案 ' + (plansForPreset(info.name).length + 1));
            var entriesState = {};
            all.forEach(function(item){ entriesState[item.identifier] = !!state[item.identifier]; });
            var plan;
            if(isEdit){
                plan = existing;
                plan.name = nm;
                plan.entries = entriesState;
                plan.preset = info.name;
                plan.presetValue = info.value;
                plan.updatedAt = Date.now();
            }else{
                plan = {
                    id: 'pp_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 7),
                    preset: info.name,
                    presetValue: info.value,
                    name: nm,
                    entries: entriesState,
                    createdAt: Date.now(),
                    updatedAt: Date.now()
                };
                plansForPreset(info.name).push(plan);
            }
            presetActive[info.name] = plan.id;
            saveSettings();
            save.dataset.busy = '1'; save.disabled = true; save.textContent = '应用中…';
            try{
                var changed = await applyPresetPlan(plan, { silent:true });
                close();
                refreshPresetBar(true);
                nqcToast('已保存并应用「' + presetPlanName(plan) + '」' + (changed ? '（' + changed + ' 项调整）' : ''));
            }catch(e){
                console.error('[nqc-pp] 保存方案后应用失败', e);
                close();
                refreshPresetBar(true);
                nqcToast('方案已保存，但应用失败');
            }
        });
        name.addEventListener('keydown', function(ev){
            if(ev.key === 'Enter'){
                ev.preventDefault();
                try{ save.click(); }catch(e){}
            }
        });
        if(!isCoarse && window.innerWidth > 560){
            try{ name.focus(); name.select(); }catch(e){}
        }
    }

    function refreshPresetBindingChips(){
        if(!listEl) return;
        Array.prototype.forEach.call(listEl.querySelectorAll('.nqc-msg-pp'), function(btn){
            if(btn && btn.__nqcPaint) try{ btn.__nqcPaint(); }catch(e){}
        });
    }
    function presetBindingFor(avatar, fileName){
        ensureSettings();
        return chatPresetBindings[noteKey(avatar, fileName)] || null;
    }
    function buildPresetBindButton(avatar, chat){
        var fileName = chat.file_name;
        var k = noteKey(avatar, fileName);
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'nqc-msg-wb nqc-msg-pp';
        function paint(){
            ensureSettings();
            var b = chatPresetBindings[k];
            var plan = b ? presetPlanById(b.preset, b.planId) : null;
            var on = !!(b && plan);
            var label = on ? presetPlanName(plan) : (b ? '方案已失效' : '预设方案');
            btn.classList.toggle('on', on);
            btn.innerHTML = SVG_SLIDERS + '<span class="nqc-msg-wb-name"></span>';
            btn.querySelector('.nqc-msg-wb-name').textContent = label;
            btn.title = on
                ? ('已关联预设方案「' + presetPlanName(plan) + '」（' + plan.preset + '）；打开此存档时自动应用')
                : (allPresetPlans().length ? '为此存档关联预设方案' : '还没有预设方案，请先到预设界面创建');
            btn.setAttribute('aria-label', on ? ('已关联预设方案 ' + presetPlanName(plan) + '，点击管理') : '关联预设方案');
            btn.setAttribute('aria-pressed', on ? 'true' : 'false');
        }
        btn.addEventListener('click', async function(ev){
            ev.stopPropagation();
            ensureSettings();
            var all = allPresetPlans();
            if(!all.length){ nqcToast('请先到预设界面新建一个预设方案'); return; }
            var b = chatPresetBindings[k];
            if(!(b && presetPlanById(b.preset, b.planId)) && all.length === 1){
                await bindPresetPlan(avatar, fileName, all[0], btn);
                return;
            }
            openPresetPicker(avatar, fileName, btn);
        });
        btn.__nqcPaint = paint;
        paint();
        return btn;
    }
    async function bindPresetPlan(avatar, fileName, plan, chip){
        var k = noteKey(avatar, fileName);
        chatPresetBindings[k] = { preset: plan.preset, planId: plan.id, name: presetPlanName(plan) };
        saveSettings();
        if(chip && chip.__nqcPaint) chip.__nqcPaint();
        var current = isCurrentChat(avatar, fileName);
        if(current){
            try{
                var changed = await applyPresetPlan(plan, { silent:true });
                presetActive[plan.preset] = plan.id;
                saveSettings();
                refreshPresetBar(true);
                nqcToast('已关联并应用「' + presetPlanName(plan) + '」' + (changed ? '（' + changed + ' 项调整）' : ''));
            }catch(e){
                console.error('[nqc-pp] 关联方案应用失败', e);
                nqcToast('已关联，但当前预设应用失败');
            }
        }else{
            nqcToast('已关联「' + presetPlanName(plan) + '」，打开此存档时自动应用');
        }
    }
    function openPresetPicker(avatar, fileName, chip){
        if(ppPickerEl) try{ ppPickerClose(); }catch(e){}
        var k = noteKey(avatar, fileName);
        var all = allPresetPlans();
        if(!all.length){ nqcToast('还没有预设方案，请先到预设界面创建'); return; }
        var binding = chatPresetBindings[k];
        var selectedId = binding && presetPlanById(binding.preset, binding.planId) ? (binding.preset + '::' + binding.planId) : (all[0].preset + '::' + all[0].id);

        var host = document.getElementById('nqc-panel') || panelEl || document.body;
        var modal = document.createElement('div');
        modal.className = 'nqc-modal nqc-persona-modal nqc-wb-picker';
        modal.setAttribute('role', 'dialog');
        modal.setAttribute('aria-modal', 'true');
        var card = document.createElement('div');
        card.className = 'nqc-persona-card';
        card.addEventListener('click', function(ev){ ev.stopPropagation(); });
        var head = document.createElement('div');
        head.className = 'nqc-persona-head';
        var htext = document.createElement('div');
        htext.className = 'nqc-persona-headtext';
        var title = document.createElement('div');
        title.className = 'nqc-persona-title';
        title.textContent = '关联预设方案';
        var sub = document.createElement('div');
        sub.className = 'nqc-persona-sub';
        sub.textContent = '打开此存档时，自动切换预设并应用开关方案';
        htext.appendChild(title); htext.appendChild(sub);
        head.appendChild(htext);
        var x = document.createElement('button');
        x.type='button'; x.className='nqc-persona-close'; x.setAttribute('aria-label','关闭'); x.innerHTML='&times;';
        head.appendChild(x);

        var list = document.createElement('div');
        list.className = 'nqc-persona-list';
        var rowEls = [];
        all.forEach(function(plan){
            var key = plan.preset + '::' + plan.id;
            var row = document.createElement('button');
            row.type = 'button';
            row.className = 'nqc-persona-row nqc-wb-plan-row';
            row.dataset.key = key;
            var ico = document.createElement('span');
            ico.className = 'nqc-wb-plan-ico';
            ico.innerHTML = SVG_SLIDERS;
            var txt = document.createElement('span');
            txt.className = 'nqc-wb-plan-text';
            var nm = document.createElement('span');
            nm.className = 'nqc-wb-plan-name';
            nm.textContent = presetPlanName(plan);
            var ds = document.createElement('span');
            ds.className = 'nqc-wb-plan-desc';
            var counts = presetPlanCounts(plan);
            ds.textContent = plan.preset + ' · 开 ' + counts.on + ' / 关 ' + counts.off;
            txt.appendChild(nm); txt.appendChild(ds);
            var check = document.createElement('span');
            check.className = 'nqc-persona-check';
            check.innerHTML = SVG_CHECK;
            row.appendChild(ico); row.appendChild(txt); row.appendChild(check);
            row.addEventListener('click', function(){ pick(key); });
            rowEls.push({ key:key, row:row, plan:plan });
            list.appendChild(row);
        });
        function pick(key){
            selectedId = key;
            rowEls.forEach(function(item){ item.row.classList.toggle('is-sel', item.key === key); });
        }
        function selectedPlan(){
            for(var i=0;i<rowEls.length;i++){ if(rowEls[i].key === selectedId) return rowEls[i].plan; }
            return null;
        }
        var actions = document.createElement('div');
        actions.className = 'nqc-persona-actions';
        var unbind = document.createElement('button');
        unbind.type='button'; unbind.className='nqc-persona-unbind';
        unbind.textContent='解除关联';
        unbind.style.display = binding ? '' : 'none';
        var cancel = document.createElement('button');
        cancel.type='button'; cancel.className='nqc-persona-btn cancel'; cancel.textContent='取消';
        var primary = document.createElement('button');
        primary.type='button'; primary.className='nqc-persona-btn primary'; primary.textContent='关联此方案';
        actions.appendChild(unbind); actions.appendChild(cancel); actions.appendChild(primary);

        card.appendChild(head); card.appendChild(list); card.appendChild(actions);
        modal.appendChild(card); host.appendChild(modal);
        ppPickerEl = modal;
        pick(selectedId);

        primary.addEventListener('click', async function(){
            var plan = selectedPlan();
            if(!plan) return;
            primary.disabled = true; primary.textContent = '关联中…';
            await bindPresetPlan(avatar, fileName, plan, chip);
            close();
        });
        cancel.addEventListener('click', close);
        x.addEventListener('click', close);
        unbind.addEventListener('click', function(){
            if(chatPresetBindings[k]){
                delete chatPresetBindings[k];
                saveSettings();
                if(chip && chip.__nqcPaint) chip.__nqcPaint();
                nqcToast('已解除预设方案关联');
            }
            close();
        });
        modal.addEventListener('click', function(ev){ if(ev.target === modal) close(); });
        function close(){
            if(!modal.parentNode) return;
            try{ modal.parentNode.removeChild(modal); }catch(e){}
            document.removeEventListener('keydown', onKey, true);
            ppPickerEl = null; ppPickerClose = null;
        }
        function onKey(ev){ if(ev.key === 'Escape'){ ev.preventDefault(); close(); } }
        ppPickerClose = close;
        document.addEventListener('keydown', onKey, true);
    }

    function currentPresetBindingKey(){
        var c = getContext();
        if(!c || c.groupId || !c.chatId) return null;
        var chars = c.characters || [];
        var idx = Number(c.characterId);
        var ch = chars[idx];
        if(!ch || !ch.avatar) return null;
        return noteKey(ch.avatar, stripJsonl(String(c.chatId)) + '.jsonl');
    }
    /* 当前预设的条目开关是否已经与方案一致：一致就不再走 applyPresetPlanNow，
       省掉「切预设 → 等 order 重写 → 再落开关」这一整串连锁（其它扩展都会跟着重渲染） */
    function presetPlanSatisfied(plan){
        try{
            if(!plan) return false;
            var target = String(plan.preset || '').trim();
            if(target){
                var info = selectedPresetInfo();
                if(!info){
                    // 设置面板没渲染出来时，退回预设管理器里的当前预设名
                    try{
                        var c0 = getContext();
                        var gm0 = (c0 && c0.getPresetManager) || window.getPresetManager;
                        var mgr0 = gm0 ? gm0('openai') : null;
                        var cur = mgr0 && typeof mgr0.getSelectedPresetName === 'function' ? String(mgr0.getSelectedPresetName() || '') : '';
                        if(cur) info = { name: cur };
                    }catch(e2){}
                }
                if(!info || info.name !== target) return false;
            }
            var entry = ppOrderEntry();
            if(!entry || !Array.isArray(entry.order) || !entry.order.length) return false;
            var map = plan.entries || {};
            var seen = 0;
            for(var i=0;i<entry.order.length;i++){
                var it = entry.order[i];
                if(!it || !Object.prototype.hasOwnProperty.call(map, it.identifier)) continue;
                seen++;
                if(!!it.enabled !== !!map[it.identifier]) return false;
            }
            return seen > 0;
        }catch(e){ return false; }
    }
    async function applyPresetBinding(avatar, fileName, opts){
        if(ppApplying) return 0;
        ensureSettings();
        var k = (avatar && fileName) ? noteKey(avatar, fileName) : currentPresetBindingKey();
        if(!k) return 0;
        var b = chatPresetBindings[k];
        if(!b) return 0;
        var plan = presetPlanById(b.preset, b.planId);
        if(!plan) return 0;
        if(presetPlanSatisfied(plan)){
            if(presetActive[b.preset] !== b.planId){ presetActive[b.preset] = b.planId; saveSettings(); }
            return 0;
        }
        ppApplying = true;
        try{
            var changed = await applyPresetPlan(plan, { silent:true });
            presetActive[b.preset] = b.planId;
            saveSettings();
            refreshPresetBar(false);
            if(changed && !(opts && opts.silent)) nqcToast('已应用预设方案「' + presetPlanName(plan) + '」');
            return changed;
        }catch(e){
            console.warn('[nqc-pp] 自动应用预设方案失败', e);
            if(!(opts && opts.silent)) nqcToast('预设方案应用失败');
            return 0;
        }finally{
            ppApplying = false;
        }
    }
    function schedulePresetApply(){
        if(ppApplyTimer){ clearTimeout(ppApplyTimer); ppApplyTimer = null; }
        ppApplyTimer = arcTimeout(function(){
            ppApplyTimer = null;
            if(ppApplying) return;
            var key = currentPresetBindingKey();
            if(!key) return;
            var b = chatPresetBindings[key];
            if(!b) return;
            var plan = presetPlanById(b.preset, b.planId);
            if(!plan) return;
            // 当前条目开关已经和方案一致 → 不切预设、不写设置，直接收工
            if(presetPlanSatisfied(plan)){
                if(presetActive[b.preset] !== b.planId){ presetActive[b.preset] = b.planId; saveSettings(); }
                return;
            }
            applyPresetPlan(plan, { silent:true }).then(function(){
                var needSave = presetActive[b.preset] !== b.planId;
                presetActive[b.preset] = b.planId;
                if(needSave) saveSettings();
                refreshPresetBar(true);
            }).catch(function(e){
                console.warn('[nqc-pp] 自动应用预设方案失败', e);
            });
        }, 220);
    }
    function initPresetPlans(){
        try{ ensurePresetBar(); refreshPresetBar(true); }catch(e){}
        if(!ppBarBound){
            ppBarBound = true;
            try{
                var sel = document.getElementById('settings_preset_openai');
                if(sel) sel.addEventListener('change', function(){ setTimeout(function(){ refreshPresetBar(false); }, 120); });
                onEvent('SETTINGS_UPDATED', function(){ setTimeout(function(){ refreshPresetBar(false); }, 120); });
                // 设置面板/预设清单晚于扩展就绪时，等 APP_READY 再补一次
                onEvent('APP_READY', function(){
                    [0, 400, 1200].forEach(function(ms){
                        arcTimeout(function(){ try{ refreshPresetBar(false); }catch(e){} }, ms);
                    });
                });
            }catch(e){}
        }
        [400, 1200, 2600, 5200].forEach(function(ms){
            arcTimeout(function(){ try{ refreshPresetBar(false); }catch(e){} }, ms);
        });
    }

    /* ---------- 存档关联方案：小胶囊 ---------- */
    function worldbookBindingFor(avatar, fileName){
        ensureSettings();
        return chatWorldbookBindings[noteKey(avatar, fileName)] || null;
    }
    function buildWorldbookBindButton(avatar, chat){
        var fileName = chat.file_name;
        var k = noteKey(avatar, fileName);
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'nqc-msg-wb';
        function paint(){
            ensureSettings();
            var b = chatWorldbookBindings[k];
            var plan = b ? planById(b.world, b.planId) : null;
            var on = !!(b && plan);
            var label = on ? planNameOf(plan) : (b ? '方案已失效' : '关联方案');
            btn.classList.toggle('on', on);
            btn.innerHTML = SVG_BOOK + '<span class="nqc-msg-wb-name"></span>';
            btn.querySelector('.nqc-msg-wb-name').textContent = label;
            btn.title = on
                ? ('已关联世界书方案「' + planNameOf(plan) + '」（' + plan.world + '）；打开此存档时自动应用')
                : (allWorldbookPlans().length ? '为此存档关联世界书方案' : '还没有世界书方案，请先到 World Info 面板创建');
            btn.setAttribute('aria-label', on ? ('已关联世界书方案 ' + planNameOf(plan) + '，点击管理') : '关联世界书方案');
            btn.setAttribute('aria-pressed', on ? 'true' : 'false');
        }
        btn.addEventListener('click', async function(ev){
            ev.stopPropagation();
            ensureSettings();
            var all = allWorldbookPlans();
            if(!all.length){ nqcToast('请先到 World Info 面板新建一个世界书方案'); return; }
            var b = chatWorldbookBindings[k];
            if(!(b && planById(b.world, b.planId)) && all.length === 1){
                await bindWorldbookPlan(avatar, fileName, all[0], btn);
                return;
            }
            openWorldbookPicker(avatar, fileName, btn);
        });
        btn.__nqcPaint = paint;
        paint();
        return btn;
    }
    async function bindWorldbookPlan(avatar, fileName, plan, chip){
        var k = noteKey(avatar, fileName);
        chatWorldbookBindings[k] = { world: plan.world, planId: plan.id, name: planNameOf(plan) };
        saveSettings();
        if(chip && chip.__nqcPaint) chip.__nqcPaint();
        var current = isCurrentChat(avatar, fileName);
        if(current){
            try{
                var changed = await applyWorldbookPlan(plan, { silent:true });
                worldbookActive[plan.world] = plan.id;
                saveSettings();
                if(wbBarWorld === plan.world) refreshWorldbookBar(true);
                nqcToast('已关联并应用「' + planNameOf(plan) + '」' + (changed ? '（' + changed + ' 项调整）' : ''));
            }catch(e){
                console.error('[nqc-wb] 关联方案应用失败', e);
                nqcToast('已关联，但当前世界书应用失败');
            }
        }else{
            nqcToast('已关联「' + planNameOf(plan) + '」，打开此存档时自动应用');
        }
    }
    function openWorldbookPicker(avatar, fileName, chip){
        if(wbPickerEl) try{ wbPickerClose(); }catch(e){}
        var k = noteKey(avatar, fileName);
        var all = allWorldbookPlans();
        if(!all.length){ nqcToast('还没有世界书方案，请先到 World Info 面板创建'); return; }
        var binding = chatWorldbookBindings[k];
        var selectedId = binding && planById(binding.world, binding.planId) ? (binding.world + '::' + binding.planId) : (all[0].world + '::' + all[0].id);

        var host = document.getElementById('nqc-panel') || panelEl || document.body;
        var modal = document.createElement('div');
        modal.className = 'nqc-modal nqc-persona-modal nqc-wb-picker';
        modal.setAttribute('role', 'dialog');
        modal.setAttribute('aria-modal', 'true');
        var card = document.createElement('div');
        card.className = 'nqc-persona-card';
        card.addEventListener('click', function(ev){ ev.stopPropagation(); });
        var head = document.createElement('div');
        head.className = 'nqc-persona-head';
        var htext = document.createElement('div');
        htext.className = 'nqc-persona-headtext';
        var title = document.createElement('div');
        title.className = 'nqc-persona-title';
        title.textContent = '关联世界书方案';
        var sub = document.createElement('div');
        sub.className = 'nqc-persona-sub';
        sub.textContent = '打开此存档时，自动切换为所选方案';
        htext.appendChild(title); htext.appendChild(sub);
        head.appendChild(htext);
        var x = document.createElement('button');
        x.type = 'button'; x.className = 'nqc-persona-close'; x.setAttribute('aria-label', '关闭');
        x.innerHTML = '&times;';
        head.appendChild(x);

        var list = document.createElement('div');
        list.className = 'nqc-persona-list';
        var rowEls = [];
        all.forEach(function(plan){
            var key = plan.world + '::' + plan.id;
            var row = document.createElement('button');
            row.type = 'button';
            row.className = 'nqc-persona-row nqc-wb-plan-row';
            row.dataset.key = key;
            var ico = document.createElement('span');
            ico.className = 'nqc-wb-plan-ico';
            ico.innerHTML = SVG_BOOK;
            var txt = document.createElement('span');
            txt.className = 'nqc-wb-plan-text';
            var nm = document.createElement('span');
            nm.className = 'nqc-wb-plan-name';
            nm.textContent = planNameOf(plan);
            var ds = document.createElement('span');
            ds.className = 'nqc-wb-plan-desc';
            var counts = planCounts(plan);
            ds.textContent = plan.world + ' · 开 ' + counts.on + ' / 关 ' + counts.off;
            txt.appendChild(nm); txt.appendChild(ds);
            var check = document.createElement('span');
            check.className = 'nqc-persona-check';
            check.innerHTML = SVG_CHECK;
            row.appendChild(ico); row.appendChild(txt); row.appendChild(check);
            row.addEventListener('click', function(){ pick(key); });
            rowEls.push({ key:key, row:row, plan:plan });
            list.appendChild(row);
        });
        function pick(key){
            selectedId = key;
            rowEls.forEach(function(item){ item.row.classList.toggle('is-sel', item.key === key); });
        }
        function selectedPlan(){
            for(var i=0;i<rowEls.length;i++){ if(rowEls[i].key === selectedId) return rowEls[i].plan; }
            return null;
        }
        var actions = document.createElement('div');
        actions.className = 'nqc-persona-actions';
        var unbind = document.createElement('button');
        unbind.type = 'button'; unbind.className = 'nqc-persona-unbind';
        unbind.textContent = '解除关联';
        unbind.style.display = binding ? '' : 'none';
        var cancel = document.createElement('button');
        cancel.type = 'button'; cancel.className = 'nqc-persona-btn cancel'; cancel.textContent = '取消';
        var primary = document.createElement('button');
        primary.type = 'button'; primary.className = 'nqc-persona-btn primary'; primary.textContent = '关联此方案';
        actions.appendChild(unbind); actions.appendChild(cancel); actions.appendChild(primary);

        card.appendChild(head); card.appendChild(list); card.appendChild(actions);
        modal.appendChild(card); host.appendChild(modal);
        wbPickerEl = modal;
        pick(selectedId);

        primary.addEventListener('click', async function(){
            var plan = selectedPlan();
            if(!plan) return;
            primary.disabled = true; primary.textContent = '关联中…';
            await bindWorldbookPlan(avatar, fileName, plan, chip);
            close();
        });
        cancel.addEventListener('click', close);
        x.addEventListener('click', close);
        unbind.addEventListener('click', function(){
            if(chatWorldbookBindings[k]){
                delete chatWorldbookBindings[k];
                saveSettings();
                if(chip && chip.__nqcPaint) chip.__nqcPaint();
                nqcToast('已解除世界书方案关联');
            }
            close();
        });
        modal.addEventListener('click', function(ev){ if(ev.target === modal) close(); });
        function close(){
            if(!modal.parentNode) return;
            try{ modal.parentNode.removeChild(modal); }catch(e){}
            document.removeEventListener('keydown', onKey, true);
            wbPickerEl = null; wbPickerClose = null;
        }
        function onKey(ev){ if(ev.key === 'Escape'){ ev.preventDefault(); close(); } }
        wbPickerClose = close;
        document.addEventListener('keydown', onKey, true);
    }

    /* ---------- 打开存档时自动应用 ---------- */
    function currentWorldbookBindingKey(){
        var c = getContext();
        if(!c || c.groupId || !c.chatId) return null;
        var chars = c.characters || [];
        var idx = Number(c.characterId);
        var ch = chars[idx];
        if(!ch || !ch.avatar) return null;
        return noteKey(ch.avatar, stripJsonl(String(c.chatId)) + '.jsonl');
    }
    async function applyWorldbookBinding(avatar, fileName, opts){
        if(wbApplying) return 0;
        ensureSettings();
        var k = noteKey(avatar, fileName);
        var b = chatWorldbookBindings[k];
        if(!b) return 0;
        var plan = planById(b.world, b.planId);
        if(!plan) return 0;
        /* 同一本世界书的同一个方案已经落过、且之后世界书没被改写 → 直接跳过。
           省掉一次完整 loadWorldInfo（网络 + 解析）以及可能的 saveWorldInfo，
           这也是切档时连带触发其它扩展重渲染的主要来源之一。 */
        var stamp = wbAppliedStamp[b.world];
        if(stamp && stamp.planId === b.planId && stamp.ver === wbWorldVer){
            if(worldbookActive[b.world] !== b.planId){ worldbookActive[b.world] = b.planId; saveSettings(); }
            return 0;
        }
        wbApplying = true;
        try{
            var changed = await applyWorldbookPlan(plan, { silent:true });
            worldbookActive[b.world] = b.planId;
            wbAppliedStamp[b.world] = { planId: b.planId, ver: wbWorldVer };
            saveSettings();
            if(wbBarWorld === b.world) refreshWorldbookBar(false);
            if(changed && !(opts && opts.silent)) nqcToast('已应用世界书方案「' + planNameOf(plan) + '」');
            return changed;
        }catch(e){
            console.warn('[nqc-wb] 自动应用方案失败', e);
            if(!(opts && opts.silent)) nqcToast('世界书方案应用失败');
            return 0;
        }finally{
            wbApplying = false;
        }
    }
    function scheduleWorldbookApply(){
        if(wbApplyTimer){ clearTimeout(wbApplyTimer); wbApplyTimer = null; }
        wbApplyTimer = arcTimeout(function(){
            wbApplyTimer = null;
            if(wbApplying) return;
            var key = currentWorldbookBindingKey();
            if(!key) return;
            var b = chatWorldbookBindings[key];
            if(!b) return;
            var plan = planById(b.world, b.planId);
            if(!plan) return;
            // 与切档同一套判定：已经落定且世界书没被改写 → 什么也不做
            var stamp = wbAppliedStamp[b.world];
            if(stamp && stamp.planId === b.planId && stamp.ver === wbWorldVer){
                if(worldbookActive[b.world] !== b.planId){ worldbookActive[b.world] = b.planId; saveSettings(); }
                return;
            }
            applyWorldbookPlan(plan, { silent:true }).then(function(){
                var needSave = worldbookActive[b.world] !== b.planId;
                worldbookActive[b.world] = b.planId;
                if(needSave) saveSettings();
                if(wbBarWorld === b.world) refreshWorldbookBar(true);
            }).catch(function(e){
                console.warn('[nqc-wb] 自动应用方案失败', e);
            });
        }, 220);
    }

    function initWorldbookPlans(){
        ensureWorldbookBar();
        refreshWorldbookBar(true);
        if(wbBarBound) return;
        wbBarBound = true;
        try{
            var sel = document.getElementById('world_editor_select');
            if(sel) sel.addEventListener('change', function(){
                // 用户在世界书编辑器里主动选了哪本：记下时间，之后的“新建方案”以它为准
                var name = editorWorldName();
                if(name) wbEditorPick = { world: name, at: Date.now() };
                refreshWorldbookBar(false);
            });
            // 全局“对所有聊天生效”的多选世界书变化时也要重算（它不再是默认目标，只作兜底）
            var globalSel = document.getElementById('world_info');
            if(globalSel) globalSel.addEventListener('change', function(){ refreshWorldbookBar(false); });
            var refreshBtn = document.getElementById('world_refresh');
            if(refreshBtn) refreshBtn.addEventListener('click', function(){ setTimeout(function(){ refreshWorldbookBar(false); }, 120); });
            onEvent('WORLDINFO_UPDATED', function(name){
                // 世界书被改写：之前记住的「方案已应用」全部作废，下次切档会重新核对。
                // 自己刚写下去的那一次不算——否则每切一次档都判定「需要重新应用」，反复读盘写盘
                if(Date.now() < wbSelfWriteUntil){
                    if(!wbBarWorld || name === wbBarWorld) refreshWorldbookBar(false);
                    return;
                }
                wbWorldVer++;
                if(!wbBarWorld || name === wbBarWorld) refreshWorldbookBar(false);
            });
            onEvent('WORLDINFO_SETTINGS_UPDATED', function(){ refreshWorldbookBar(false); });
        }catch(e){}
    }

    function resortChatRows(avatar){
        if(chatsCache[avatar]) chatsCache[avatar] = sortChats(chatsCache[avatar], avatar);
        if(!listEl || listEl.dataset.avatar !== avatar) return;
        var order = new Map();
        (chatsCache[avatar] || []).forEach(function(c, i){ order.set(String(c && c.file_name), i); });
        var rows = Array.prototype.slice.call(listEl.querySelectorAll('.nqc-msg'));
        rows.sort(function(a, b){
            var ia = order.has(a.dataset.file) ? order.get(a.dataset.file) : 1e9;
            var ib = order.has(b.dataset.file) ? order.get(b.dataset.file) : 1e9;
            return ia - ib;
        });
        rows.forEach(function(r){ listEl.appendChild(r); });
        filterRows(((filterEl && filterEl.value) || '').trim().toLowerCase());
    }
    function togglePin(avatar, fileName, btn){
        ensureSettings();
        var k = noteKey(avatar, fileName);
        var next = !pins[k];
        if(next) pins[k] = true; else delete pins[k];
        saveSettings();
        if(btn){
            btn.classList.toggle('on', next);
            btn.title = next ? '取消置顶' : '置顶该存档';
            btn.setAttribute('aria-label', next ? '取消置顶' : '置顶该存档');
            btn.setAttribute('aria-pressed', next ? 'true' : 'false');
        }
        resortChatRows(avatar);
        nqcToast(next ? '已置顶该存档' : '已取消置顶');
    }
    function toggleFavorite(avatar, fileName, btn){
        ensureSettings();
        var k = noteKey(avatar, fileName);
        var next = !favorites[k];
        if(next) favorites[k] = true; else delete favorites[k];
        saveSettings();
        if(btn){
            btn.classList.toggle('on', next);
            btn.title = next ? '取消收藏' : '收藏该存档';
            btn.setAttribute('aria-label', next ? '取消收藏' : '收藏该存档');
            btn.setAttribute('aria-pressed', next ? 'true' : 'false');
        }
        resortChatRows(avatar);
        nqcToast(next ? '已收藏该存档' : '已取消收藏');
    }
    function toggleLock(avatar, fileName, row, btn){
        ensureSettings();
        var k = noteKey(avatar, fileName);
        var next = !locks[k];
        if(next) locks[k] = true; else delete locks[k];
        saveSettings();
        if(row) row.classList.toggle('nqc-locked', next);
        if(btn){
            btn.classList.toggle('on', next);
            btn.innerHTML = next ? SVG_LOCK_CLOSED : SVG_LOCK_OPEN;
            btn.title = next ? '已锁定防删，点击解锁' : '锁定该存档，防止误删';
            btn.setAttribute('aria-label', next ? '解锁该存档' : '锁定该存档');
            btn.setAttribute('aria-pressed', next ? 'true' : 'false');
        }
        nqcToast(next ? '已锁定，删除前需先解锁' : '已解锁');
    }

    function buildChatRow(chat, avatar, currentChat){
        var row = document.createElement('div');
        row.className = 'nqc-msg';
        row.dataset.file = chat.file_name;
        row.dataset.avatar = avatar;
        var ctxForCur = getContext();
        var curCharForRow = ctxForCur && ctxForCur.characters ? ctxForCur.characters[ctxForCur.characterId] : null;
        if(currentChat && curCharForRow && curCharForRow.avatar === avatar && stripJsonl(chat.file_name) === currentChat) row.classList.add('nqc-cur');
        if(isPinned(avatar, chat.file_name)) row.classList.add('nqc-pinned');
        if(isFavorite(avatar, chat.file_name)) row.classList.add('nqc-favorited');
        if(isLocked(avatar, chat.file_name)) row.classList.add('nqc-locked');

        row.appendChild(buildChatAvatar(chat, avatar));

        var main = document.createElement('div');
        main.className = 'nqc-msg-main';

        var top = document.createElement('div');
        top.className = 'nqc-msg-top';
        var title = document.createElement('span');
        title.className = 'nqc-msg-title';
        var base = String(chat.file_name || '').replace(/\.jsonl$/i,'');
        var tsTitle = formatTimestampName(base);
        // 存档名形如「角色名 - 2026-10-21@21h23m45s」：连字符后插入 word-joiner，
        // 让时间戳整体换到第二行，而不是被浏览器从中间折成「2026-10-」/「21@21h...」
        title.textContent = String(tsTitle || base || chat.file_name).replace(/-/g, '-\u2060');
        title.title = chat.file_name;
        top.appendChild(title);
        if(row.classList.contains('nqc-cur')){
            var badge = document.createElement('span');
            badge.className = 'nqc-msg-badge';
            badge.textContent = '当前';
            top.appendChild(badge);
        }
        // 文件名本身是时间戳时，标题已含日期时间，右侧不再重复显示
        var time = document.createElement('span');
        time.className = 'nqc-msg-time';
        time.textContent = tsTitle ? '' : formatTimeShort(chat.last_mes);
        top.appendChild(time);

        var sub = document.createElement('div');
        sub.className = 'nqc-msg-sub';
        var msgs = Number.isFinite(Number(chat.chat_items)) ? Number(chat.chat_items) : 0;
        var meta = document.createElement('span');
        meta.className = 'nqc-msg-meta';
        meta.textContent = msgs + ' 条 · ' + (chat.file_size || '?');
        sub.appendChild(meta);
        sub.appendChild(buildPersonaBindButton(avatar, chat));
        sub.appendChild(buildWorldbookBindButton(avatar, chat));
        sub.appendChild(buildPresetBindButton(avatar, chat));

        var preview = document.createElement('div');
        preview.className = 'nqc-msg-pv';
        var mes = chat.mes && chat.mes !== '[The chat is empty]' ? chat.mes : '';
        preview.textContent = mes;
        preview.title = mes;

        var noteInput = document.createElement('input');
        noteInput.className = 'nqc-msg-note';
        noteInput.type = 'text';
        noteInput.placeholder = '添加备注';
        noteInput.maxLength = 200;
        noteInput.value = notes[noteKey(avatar, chat.file_name)] || '';
        noteInput.addEventListener('input', function(){
            ensureSettings();
            var v = noteInput.value.trim();
            if(v) notes[noteKey(avatar, chat.file_name)] = v;
            else delete notes[noteKey(avatar, chat.file_name)];
            saveSettings();
        });

        main.appendChild(top);
        main.appendChild(sub);
        if(mes) main.appendChild(preview);
        main.appendChild(noteInput);
        row.appendChild(main);

        var loadBtn = document.createElement('button');
        loadBtn.type = 'button';
        loadBtn.className = 'nqc-msg-load';
        loadBtn.textContent = '加载';
        loadBtn.title = '切换到该角色并打开这个存档';
        loadBtn.addEventListener('click', function(){ loadChat(avatar, chat.file_name, row, loadBtn); });

        var delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'nqc-msg-del';
        delBtn.title = '删除这个存档（不可恢复）';
        delBtn.setAttribute('aria-label', '删除存档 ' + (chat.file_name || ''));
        delBtn.innerHTML = SVG_TRASH;
        delBtn.addEventListener('click', function(){ deleteChat(avatar, chat, row, delBtn); });

        var actions = document.createElement('div');
        actions.className = 'nqc-msg-actions';
        actions.appendChild(loadBtn);
        actions.appendChild(buildPinButton(avatar, chat, row));
        actions.appendChild(buildFavoriteButton(avatar, chat, row));
        actions.appendChild(buildLockButton(avatar, chat, row));
        actions.appendChild(delBtn);
        row.appendChild(actions);

        return row;
    }

    /* ---------- 加载指定角色的指定存档（与酒馆原生聊天列表点击行为一致） ---------- */
    function syncSelectedChatPole(fileName){
        try{
            var el = document.getElementById('selected_chat_pole');
            if(el) el.value = fileName;
        }catch(e){}
    }
    function markRowLoading(row, loadBtn, on){
        if(row) row.classList.toggle('nqc-loading', !!on);
        if(loadBtn){
            loadBtn.disabled = !!on;
            loadBtn.textContent = on ? '…' : '加载';
        }
    }
    async function loadChat(avatar, fileName, row, loadBtn){
        // 串行切换：上一次没落定前忽略新点击，避免 A/B 两次加载互相打断，最终停在错误存档
        if(switching || deleting){ nqcToast('正在处理，请稍候'); return; }

        var c = getContext();
        var chars = (c && c.characters) || [];
        var idx = -1;
        for(var i=0;i<chars.length;i++){ if(chars[i] && chars[i].avatar === avatar){ idx = i; break; } }
        if(idx === -1){
            console.warn('['+MODULE_NAME+'] 找不到角色:', avatar);
            nqcToast('找不到该角色');
            return;
        }

        var chatBase = stripJsonl(fileName);
        // 已经是当前存档：不再清空重载，避免一次无意义的整屏闪烁
        try{
            if(String(c.characterId) === String(idx) && !c.groupId && stripJsonl(c.chatId || '') === chatBase){
                nqcToast('已经是当前存档');
                return;
            }
        }catch(e){}

        var stampBinding = effectivePersonaBinding(avatar, fileName);
        pendingPersonaStamp = (stampBinding && stampBinding.avatar) ? { avatar: String(stampBinding.avatar), chatBase: chatBase } : null;
        console.log('[nqc-persona] loadChat 人设检查', { avatar: avatar, fileName: fileName, chatBase: chatBase, persona: pendingPersonaStamp ? pendingPersonaStamp.avatar : null, explicit: !!(stampBinding && stampBinding.explicit) });
        switching = true;
        var prevChatFile = chars[idx] ? chars[idx].chat : undefined;
        markRowLoading(row, loadBtn, true);

        try{
            await arcModReady.catch(function(){});
            var ctxNow = getContext();
            var charsNow = (ctxNow && ctxNow.characters) || [];
            if(!ctxNow || !charsNow[idx]){ throw new Error('角色不可用'); }
            if(arcMod.setActiveGroup){ try{ arcMod.setActiveGroup(null); }catch(e){} } // 退出群聊模式

            var sameChar = String(ctxNow.characterId) === String(idx);
            var inGroup = !!ctxNow.groupId;

            if(sameChar && !inGroup){
                // 同一角色：openCharacterChat 内部先 clearChat 再 load，屏幕上是「旧→目标」，不会出现别人的存档
                await ctxNow.openCharacterChat(chatBase);
            }else{
                // 跨角色：先把角色补全并让指针指向目标存档，再走原生 selectCharacterById，
                // 否则它会先载入该角色上一次的聊天（就是那一闪而过的「别的存档」）
                try{
                    if(typeof ctxNow.unshallowCharacter === 'function') await ctxNow.unshallowCharacter(idx);
                }catch(e){}
                try{
                    var freshChar = (getContext() && getContext().characters[idx]) || charsNow[idx];
                    freshChar.chat = chatBase;
                }catch(e){}
                await ctxNow.selectCharacterById(idx);
                // 保存进行中时 selectCharacterById 会直接返回，这里兜底用官方 openCharacterChat
                if(stripJsonl((getContext() && getContext().chatId) || '') !== chatBase){
                    await ctxNow.openCharacterChat(chatBase);
                }else{
                    syncSelectedChatPole(chatBase);
                    // 与 openCharacterChat 收尾保持一致（角色面板的 newChat 状态）
                    if(typeof arcMod.createOrEditCharacter === 'function'){
                        try{ await arcMod.createOrEditCharacter(new CustomEvent('newChat')); }catch(e){}
                    }
                }
            }

            // 最终校验：必须真的停在目标存档上，否则不报成功、不覆盖「当前」标记
            var finalC = getContext();
            if(stripJsonl((finalC && finalC.chatId) || '') !== chatBase){
                try{ if(prevChatFile !== undefined) charsNow[idx].chat = prevChatFile; }catch(e){}
                throw new Error('存档未真正切换');
            }
            try{ syncSelectedChatPole(chatBase); }catch(e){}
            updateCurrentBadges();
            // 专属头像的全量扫描挪到 idle，切档瞬间只动状态、不扫全档 DOM
            scheduleAvatarScan();
            // 人设 / 世界书 / 预设三件事互不依赖：并行收尾，避免串行等待叠加（各自已满足时会直接跳过）
            var bindsAll = Promise.all([
                applyPersonaBinding(avatar, fileName).catch(function(e){ console.warn('[nqc-persona] 绑定应用失败', e); }),
                applyWorldbookBinding(avatar, fileName, { silent:true }).catch(function(e){ console.warn('[nqc-wb] 绑定应用失败', e); }),
                applyPresetBinding(avatar, fileName, { silent:true }).catch(function(e){ console.warn('[nqc-pp] 绑定应用失败', e); })
            ]);
            // 这三件事在后台继续跑，但「已加载存档」和切换锁最多等 0.9 秒：
            // 一本大世界书写盘、或切预设后重新拉 prompt_order，都能把收尾拖上好几秒，
            // 那几秒里面板按钮全无反应，用户感觉就是「切存档卡死」。
            await Promise.race([bindsAll, new Promise(function(res){ var t = setTimeout(res, 900); timers.push(t); })]);
            nqcToast('已加载存档');
        }catch(e){
            console.error('['+MODULE_NAME+'] 加载存档失败:', e);
            // 失败且没有停在目标档时，把角色指针还原，避免后续保存写到错误文件
            try{
                var cc = getContext();
                if(cc && stripJsonl(cc.chatId || '') !== chatBase && charsNow && charsNow[idx] && prevChatFile !== undefined){
                    charsNow[idx].chat = prevChatFile;
                }
            }catch(e3){}
            nqcToast('加载存档失败');
            // 失败时不留下错误的「当前」标记
            try{ updateCurrentBadges(); }catch(e2){}
        }finally{
            switching = false;
            pendingPersonaStamp = null;
            markRowLoading(row, loadBtn, false);
        }
    }

    /* ---------- 删除存档（二次确认 + 服务端核对，避免删错） ---------- */
    function archiveTitleOf(chat){
        var base = stripJsonl(chat.file_name);
        return formatTimestampName(base) || base || String(chat.file_name || '');
    }
    function askDeleteConfirm(avatar, chat){
        return new Promise(function(resolve){
            if(confirmEl){ resolve(false); return; }
            var host = document.getElementById('nqc-panel') || panelEl || document.body;
            var modal = document.createElement('div');
            modal.className = 'nqc-modal';
            modal.setAttribute('role', 'dialog');
            modal.setAttribute('aria-modal', 'true');

            var card = document.createElement('div');
            card.className = 'nqc-modal-card';

            var title = document.createElement('div');
            title.className = 'nqc-modal-title';
            title.textContent = '删除这个存档？';

            var target = document.createElement('div');
            target.className = 'nqc-modal-target';
            target.textContent = charNameOf(avatar) + ' · ' + archiveTitleOf(chat);

            var meta = document.createElement('div');
            meta.className = 'nqc-modal-meta';
            var msgs = Number.isFinite(Number(chat.chat_items)) ? Number(chat.chat_items) : 0;
            meta.textContent = msgs + ' 条消息 · ' + (chat.file_size || '大小未知');

            var file = document.createElement('div');
            file.className = 'nqc-modal-file';
            file.textContent = String(chat.file_name || '');

            var warn = document.createElement('div');
            warn.className = 'nqc-modal-warn';
            warn.textContent = isCurrentChat(avatar, chat.file_name)
                ? '这是当前正在使用的存档：删除后会自动切到该角色最新的其他存档；若没有其他存档，将开启一个新聊天。删除后无法恢复，其他存档不会受影响。'
                : '删除后无法恢复，其他存档不会受影响。';

            var actions = document.createElement('div');
            actions.className = 'nqc-modal-actions';
            var cancel = document.createElement('button');
            cancel.type = 'button';
            cancel.className = 'nqc-modal-btn cancel';
            cancel.textContent = '取消';
            var ok = document.createElement('button');
            ok.type = 'button';
            ok.className = 'nqc-modal-btn danger';
            ok.textContent = '删除';
            actions.appendChild(cancel);
            actions.appendChild(ok);

            card.appendChild(title);
            card.appendChild(target);
            card.appendChild(meta);
            card.appendChild(file);
            card.appendChild(warn);
            card.appendChild(actions);
            modal.appendChild(card);
            host.appendChild(modal);
            confirmEl = modal;

            var prevFocus = document.activeElement;
            function close(result){
                if(!modal.parentNode) return;
                try{ modal.parentNode.removeChild(modal); }catch(e){}
                document.removeEventListener('keydown', onKey, true);
                confirmEl = null;
                confirmClose = null;
                try{ if(prevFocus && prevFocus.focus) prevFocus.focus(); }catch(e){}
                resolve(!!result);
            }
            confirmClose = close;
            function onKey(e){
                if(e.key === 'Escape'){ e.preventDefault(); close(false); }
            }
            cancel.addEventListener('click', function(){ close(false); });
            ok.addEventListener('click', function(){ close(true); });
            modal.addEventListener('click', function(e){ if(e.target === modal) close(false); });
            document.addEventListener('keydown', onKey, true);
            try{ cancel.focus(); }catch(e){}
        });
    }

    function removeRowAndSync(avatar, chat, row){
        var left = counts[avatar] || 0;
        try{ if(row && row.parentNode) row.parentNode.removeChild(row); }catch(e){}

        if(activeAvatar === avatar){
            if(selSubEl) selSubEl.textContent = left + ' 个存档';
            var leftRows = listEl ? listEl.querySelectorAll('.nqc-msg').length : 0;
            if(left === 0 || leftRows === 0){
                if(listEl){
                    listEl.innerHTML = '';
                    delete listEl.dataset.cacheVer;
                }
                if(left > 0){
                    // 列表比真实数量旧（少见）：按刚核对过的缓存重建，避免留下空白
                    try{ renderChatList(avatar); }catch(e){}
                }
                var railItem = railEl ? railEl.querySelector('.nqc-rail[data-avatar="'+CSS.escape(avatar)+'"]') : null;
                if(left === 0 && railItem) railItem.parentNode && railItem.parentNode.removeChild(railItem);
                if(left === 0){
                    activeAvatar = null;
                    try{ updateRailActive(); }catch(e){}
                    try{ syncPanel(); }catch(e){}
                }
            }
        }
        try{ updateCharBadge(avatar, left); }catch(e){}
        try{ updateStats(); }catch(e){}
        try{ applyFilter(); }catch(e){}
    }

    async function deleteChat(avatar, chat, row, delBtn){
        var fileName = String(chat.file_name || '');
        if(isLocked(avatar, fileName)){ nqcToast('该存档已锁定，请先点锁图标解锁'); return; }
        if(switching || deleting){ nqcToast('正在处理，请稍候'); return; }
        if(delBtn && delBtn.dataset.busy === '1') return;
        var confirmed = await askDeleteConfirm(avatar, chat);
        if(!confirmed) return;

        var wasCurrent = isCurrentChat(avatar, fileName);
        deleting = true;
        if(delBtn){ delBtn.dataset.busy = '1'; delBtn.disabled = true; }
        if(row) row.classList.add('nqc-deleting');
        try{
            var c = getContext();
            if(!c || typeof c.getRequestHeaders !== 'function') throw new Error('酒馆接口不可用');
            var chatfile = /\.jsonl$/i.test(fileName) ? fileName : (fileName + '.jsonl');
            await arcModReady.catch(function(){});
            var ci = findCharIndex(avatar);
            if(ci >= 0 && typeof arcMod.deleteCharacterChatByName === 'function'){
                // 官方删除链路：文件删除后若正是该角色「上次使用」的存档，会自动把角色指针改到剩余的最新存档
                await arcMod.deleteCharacterChatByName(ci, stripJsonl(fileName));
            }else{
                var res = await fetchWithTimeout('/api/chats/delete', {
                    method:'POST',
                    headers:c.getRequestHeaders(),
                    body:JSON.stringify({ chatfile: chatfile, avatar_url: avatar })
                });
                if(!res || !res.ok) throw new Error('HTTP ' + (res ? res.status : '?'));
            }
            // 删除后立刻回读该角色的存档列表，确认目标确实不在了再动 UI
            var fresh = await fetchCharacterChats(avatar);
            if(fresh === null) throw new Error('无法核对删除结果');
            var still = fresh.some(function(x){ return stripJsonl(x && x.file_name) === stripJsonl(fileName); });
            if(still) throw new Error('服务端未删除该存档');

            // 删的是当前正在使用的存档：先让酒馆切到剩余最新存档（没有则新建聊天），避免停留在已删文件上
            var replaced = true;
            if(wasCurrent){
                try{
                    var replaceFn = (typeof c.replaceCurrentChat === 'function') ? c.replaceCurrentChat
                        : ((typeof arcMod.replaceCurrentChat === 'function') ? arcMod.replaceCurrentChat : null);
                    if(replaceFn){
                        await replaceFn();
                    }else if(fresh.length && typeof c.openCharacterChat === 'function'){
                        await c.openCharacterChat(stripJsonl(fresh[0].file_name));
                    }else if(typeof c.doNewChat === 'function'){
                        await c.doNewChat();
                    }else{
                        replaced = false;
                    }
                    try{ if(c.chatId) syncSelectedChatPole(stripJsonl(c.chatId)); }catch(e){}
                    try{ applyAvatarForCurrentChat(); }catch(e){}
                }catch(e){
                    replaced = false;
                    console.warn('['+MODULE_NAME+'] 删除当前存档后自动切换失败:', e);
                }
                // 自动切换后再核对一次（若已经开了新的未保存聊天，列表可能仍为空，这里以服务端返回为准）
                try{
                    var fresh2 = await fetchCharacterChats(avatar);
                    if(fresh2) fresh = fresh2;
                }catch(e){}
            }

            chatsCache[avatar] = sortChats(fresh, avatar);
            counts[avatar] = fresh.length;
            countsLoaded = true;
            // 只清理这条存档自己的备注 / 专属头像 / 置顶 / 收藏 / 锁定，绝不按角色整体清空
            delete notes[noteKey(avatar, fileName)];
            delete avatars[noteKey(avatar, fileName)];
            delete pins[noteKey(avatar, fileName)];
            delete favorites[noteKey(avatar, fileName)];
            delete locks[noteKey(avatar, fileName)];
            delete personaBindings[noteKey(avatar, fileName)];
            ensureSettings();
            saveSettings();

            removeRowAndSync(avatar, chat, row);
            if(replaced){
                nqcToast('已删除「' + archiveTitleOf(chat) + '」');
            }else{
                nqcToast('已删除，但自动切换失败，请点刷新重试');
            }
        }catch(e){
            console.warn('['+MODULE_NAME+'] 删除存档失败:', e);
            nqcToast('删除失败，请重试');
        }finally{
            deleting = false;
            if(delBtn){ delBtn.dataset.busy = '0'; delBtn.disabled = false; }
            if(row) row.classList.remove('nqc-deleting');
            try{ updateCurrentBadges(); }catch(e){}
        }
    }


    /* ---------- 列表渲染（串行化，签名去重，避免并发重建互相打断） ---------- */
    function renderCharFolders(force){
        var run = renderChain.then(function(){ return renderCharFoldersImpl(force); });
        renderChain = run.catch(function(e){ console.warn('['+MODULE_NAME+'] 渲染失败:', e); });
        return run;
    }
    async function renderCharFoldersImpl(force){
        if(!railEl) return;
        var c = getContext();
        var list = (c && c.characters) || [];

        var sig = list.map(function(ch){ return ch && ch.avatar; }).filter(Boolean).join('');
        if(!force && countsLoaded && sig === lastSignature){
            updateStats();
            return;
        }
        lastSignature = sig;
        railEl.innerHTML = '';

        if(list.length === 0){
            var empty0 = document.createElement('div');
            empty0.className = 'nqc-arc-empty nqc-arc-rail-empty';
            empty0.textContent = '未找到角色卡，请先导入角色';
            railEl.appendChild(empty0);
            updateStats();
            return;
        }

        var frag = document.createDocumentFragment();
        var shown = 0;
        list.forEach(function(ch){
            if(!ch || !ch.avatar) return;
            var n = countsLoaded ? (counts[ch.avatar] !== undefined ? counts[ch.avatar] : 0) : -1;
            if(countsLoaded && n === 0) return; // 无存档的角色不展示
            frag.appendChild(buildRailItem(ch, n));
            shown++;
        });
        if(shown === 0){
            var hint = document.createElement('div');
            hint.className = 'nqc-arc-empty nqc-arc-rail-empty';
            hint.textContent = countsLoaded ? '还没有任何聊天存档' : '正在读取存档…';
            railEl.appendChild(hint);
        }else{
            railEl.appendChild(frag);
        }
        updateStats();

        if(activeAvatar && !railEl.querySelector('.nqc-rail[data-avatar="'+CSS.escape(activeAvatar)+'"]')){
            activeAvatar = null;
        }
        if(activeAvatar){
            updateRailActive();
            syncPanel();
        }else{
            if(arcPage) arcPage.classList.remove('is-open');
            if(listEl){
                listEl.innerHTML = '';
                delete listEl.dataset.avatar;
                delete listEl.dataset.cacheVer;
            }
        }
        applyFilter();
    }
    function updateCurrentBadges(){
        if(!arcPage) return;
        var c = getContext();
        var current = c && c.chatId;
        var curChar = c && c.characters ? c.characters[c.characterId] : null;
        var curAvatar = curChar ? curChar.avatar : null;
        var rows = arcPage.querySelectorAll('.nqc-msg');
        for(var i=0;i<rows.length;i++){
            var row = rows[i];
            var isCur = !!current && row.dataset.avatar === curAvatar && stripJsonl(row.dataset.file) === current;
            var wasCur = row.classList.contains('nqc-cur');
            if(wasCur === isCur && (!isCur || row.querySelector('.nqc-msg-badge'))) continue;
            row.classList.toggle('nqc-cur', !!isCur);
            var badge = row.querySelector('.nqc-msg-badge');
            if(isCur && !badge){
                badge = document.createElement('span');
                badge.className = 'nqc-msg-badge';
                badge.textContent = '当前';
                var top = row.querySelector('.nqc-msg-top');
                var time = row.querySelector('.nqc-msg-time');
                if(top) top.insertBefore(badge, time || null);
            }else if(!isCur && badge){
                badge.remove();
            }
        }
    }
    async function refreshAll(){
        cacheVersion++;
        Object.keys(chatsCache).forEach(function(k){ delete chatsCache[k]; });
        Object.keys(counts).forEach(function(k){ delete counts[k]; });
        countsLoaded = true;
        await countsPromise;
        await loadCounts();
    }

    /* ---------- 挂载 / 事件 / 初始化 ---------- */
    function mount(){
        arcPage = document.getElementById('nqc-arc');
        if(!arcPage) return false;
        listEl = document.getElementById('nqc-arc-list');
        railEl = document.getElementById('nqc-arc-rail');
        panelEl = document.getElementById('nqc-arc-panel');
        selNameEl = document.getElementById('nqc-arc-sel-nm');
        selSubEl = document.getElementById('nqc-arc-sel-sub');
        newChatBtn = document.getElementById('nqc-arc-newbtn');
        statsEl = document.getElementById('nqc-arc-stats');
        refreshBtn = document.getElementById('nqc-arc-refresh');
        filterEl = document.getElementById('nqc-arc-filter-in');
        if(newChatBtn && !newChatBtn.dataset.arcBound){
            newChatBtn.dataset.arcBound = '1';
            newChatBtn.addEventListener('click', function(){
                if(!activeAvatar) return;
                var idx = findCharIndex(activeAvatar);
                if(idx >= 0) startNewChat(idx, charNameOf(activeAvatar), newChatBtn);
            });
        }
        if(refreshBtn && !refreshBtn.dataset.arcBound){
            refreshBtn.dataset.arcBound = '1';
            refreshBtn.addEventListener('click', async function(){
                if(refreshBtn.classList.contains('spin')) return;
                refreshBtn.classList.add('spin');
                try{ await refreshAll(); }
                finally{ refreshBtn.classList.remove('spin'); }
            });
        }
        if(filterEl && !filterEl.dataset.arcBound){
            filterEl.dataset.arcBound = '1';
            filterEl.addEventListener('input', applyFilter);
        }
        // 存档区标题旁的角色名：点一下看该角色的 Ins 主页
        if(selNameEl && !selNameEl.dataset.arcBound){
            selNameEl.dataset.arcBound = '1';
            selNameEl.title = '查看角色主页';
            selNameEl.addEventListener('click', function(){
                if(activeAvatar) insOpen(activeAvatar);
            });
        }
        return true;
    }
    function onEvent(type, fn){
        var c = getContext();
        if(!c || !c.eventSource) return;
        var et = c.eventTypes || c.event_types || {};
        var name = et[type];
        if(!name) return;
        try{ c.eventSource.on(name, fn); boundEvents.push({ name:name, fn:fn }); }catch(e){}
    }
    // 不依赖监听器排序：直接在 emit 入口先写入绑定人设，再交给酒馆所有监听器
    function wrapChatChangedEmit(){
        var c = getContext();
        if(!c || !c.eventSource) return;
        var es = c.eventSource;
        if(es.__nqcChatEmitWrapped) return;
        var orig = es.emit;
        if(typeof orig !== 'function') return;
        var et = c.eventTypes || c.event_types || {};
        var chatChanged = et.CHAT_CHANGED;
        if(!chatChanged) return;
        es.__nqcChatEmitOrig = orig;
        var wrapper = function(event){
            try{
                if(event === chatChanged) stampPersonaForChatChange();
            }catch(e){}
            return orig.apply(this, arguments);
        };
        es.emit = wrapper;
        es.__nqcChatEmitWrapper = wrapper;
        es.__nqcChatEmitWrapped = true;
        console.log('[nqc-persona] CHAT_CHANGED 入口拦截已启用');
    }

    function onEventFirst(type, fn){
        var c = getContext();
        if(!c || !c.eventSource) return;
        var et = c.eventTypes || c.event_types || {};
        var name = et[type];
        if(!name) return;
        try{
            if(typeof c.eventSource.makeFirst === 'function') c.eventSource.makeFirst(name, fn);
            else c.eventSource.on(name, fn);
            boundEvents.push({ name: name, fn: fn });
        }catch(e){}
        if(type === 'CHAT_CHANGED') wrapChatChangedEmit();
    }
    function onPanelOpen(){
        if(!arcPage) return;
        ensureSettings();
        if(!countsStarted){
            countsStarted = true;
            loadCounts();
        }else{
            renderCharFolders();
        }
    }
    function dismissConfirm(){
        try{ if(confirmClose) confirmClose(false); }catch(e){}
    }
    function destroy(){
        var c = getContext();
        if(c && c.eventSource){
            boundEvents.forEach(function(b){
                try{ c.eventSource.removeListener(b.name, b.fn); }
                catch(e){ try{ c.eventSource.off(b.name, b.fn); }catch(_){} }
            });
            try{
                var es = c.eventSource;
                if(es.__nqcChatEmitWrapped && es.__nqcChatEmitWrapper === es.emit && es.__nqcChatEmitOrig){
                    es.emit = es.__nqcChatEmitOrig;
                    delete es.__nqcChatEmitWrapped;
                    delete es.__nqcChatEmitWrapper;
                    delete es.__nqcChatEmitOrig;
                }
            }catch(e){}
        }
        boundEvents = [];
        timers.forEach(function(id){ clearTimeout(id); });
        timers = [];
        try{ if(insTickTimer){ clearInterval(insTickTimer); insTickTimer = 0; } }catch(e){}
        try{ insCreditOpen(); }catch(e){}
        try{ insClear(); }catch(e){}
        try{ insDirty = 0; insOpenDirty = 0; saveSettings(); }catch(e){}
        try{ if(chatObserver) chatObserver.disconnect(); }catch(e){}
        chatObserver = null;
        try{ if(typeof __avatarGate!=='undefined' && __avatarGate && __avatarGate.timer){ clearTimeout(__avatarGate.timer); __avatarGate.timer=null; } }catch(e){}
        try{ __avatarPending = []; __avatarNodeScheduled = false; }catch(e){}
        try{ if(avatarFileInput && avatarFileInput.parentNode) avatarFileInput.parentNode.removeChild(avatarFileInput); }catch(e){}
        avatarFileInput = null;
        try{ closeWorldbookPlanModal(); }catch(e){}
        try{ if(wbPickerClose) wbPickerClose(); }catch(e){}
        try{ if(wbApplyTimer){ clearTimeout(wbApplyTimer); wbApplyTimer = null; } }catch(e){}
        try{ if(wbBarEl && wbBarEl.parentNode) wbBarEl.parentNode.removeChild(wbBarEl); }catch(e){}
        wbBarEl = null; wbBarWorld = null; wbBarSig = ''; wbBarBound = false;
        dismissConfirm();
    }
    var initRetries = 0;
    function init(){
        var prev = window.__nqcArchiveMod;
        if(prev && prev !== mod && typeof prev.destroy === 'function'){ try{ prev.destroy(); }catch(e){} }
        var ready = false;
        try{ ready = mount() && !!ensureSettings(); }catch(e){ ready = false; }
        if(!ready){
            if(initRetries < 20){ initRetries++; arcTimeout(function(){ init(); }, 500); return; }
            console.warn('['+MODULE_NAME+'] 初始化条件未就绪，已停止重试（不影响面板其他功能）');
            return;
        }

        onEvent('CHARACTER_PAGE_LOADED', function(){
            var c = getContext();
            var avatarSet = new Set(((c && c.characters) || []).map(function(ch){ return ch && ch.avatar; }).filter(Boolean));
            Object.keys(chatsCache).forEach(function(k){ if(!avatarSet.has(k)) delete chatsCache[k]; });
            Object.keys(counts).forEach(function(k){ if(!avatarSet.has(k)) delete counts[k]; });
            if(activeAvatar && !avatarSet.has(activeAvatar)){ activeAvatar = null; try{ syncPanel(); }catch(e){} }
            if(countsStarted){ countsLoaded = true; loadCounts(); }
        });
        // 必须最先执行：在酒馆原生 Select Persona 之前写入存档绑定的人设
        onEventFirst('CHAT_CHANGED', stampPersonaForChatChange);
        // 切换进行中不跟随中间态刷新（否则会先闪一下别的存档的「当前」标记 / 专属头像）
        onEvent('CHAT_CHANGED', function(){
            ensureChatObserver();
            wbChatSwitchedAt = Date.now();
            if(switching || deleting) return;
            updateCurrentBadges();
            scheduleAvatarScan();
            scheduleWorldbookApply();
            schedulePresetApply();
            nqcIdle(function(){ try{ if(wbBarEl) refreshWorldbookBar(false); }catch(e){} }, 1500);
        });
        onEvent('CHARACTER_MESSAGE_RENDERED', onMessageRendered);
        onEvent('MESSAGE_UPDATED', onMessageRendered);
        onEvent('CHAT_LOADED', function(){
            ensureChatObserver();
            wbChatSwitchedAt = Date.now();
            if(switching || deleting) return;
            scheduleAvatarScan();
            scheduleWorldbookApply();
            schedulePresetApply();
            nqcIdle(function(){ try{ if(wbBarEl) refreshWorldbookBar(false); }catch(e){} }, 1500);
        });

        applyAvatarForCurrentChat();
        try{ initWorldbookPlans(); }catch(e){ console.warn('[nqc-wb] 方案条初始化失败', e); }
        try{ initPresetPlans(); }catch(e){ console.warn('[nqc-pp] 预设方案初始化失败', e); }
        // 酒馆自动恢复上次聊天可能早于本模块激活，延迟补几次（一次性、非轮询）
        [300, 1000, 2500, 5000].forEach(function(ms){ arcTimeout(function(){ applyAvatarForCurrentChat(); }, ms); });
        [500, 1500, 3500].forEach(function(ms){ arcTimeout(function(){ if(!switching && !deleting) scheduleWorldbookApply(); }, ms); });
        [700, 1800, 3800].forEach(function(ms){ arcTimeout(function(){ if(!switching && !deleting) schedulePresetApply(); }, ms); });
        // 方案条挂得慢：原生 World Info / 预设面板的 DOM 比本模块晚就绪，
        // 只在固定时刻各补一次的话，点开面板常要等一两秒才看到方案条。
        // 改成 120ms 快轮询，两条都挂上就立刻停（最多 100 次，且每次只做 getElementById）。
        (function nqcWatchBars(){
            var ticks = 0, wbOk = false, ppOk = false;
            var tick = function(){
                if(!wbOk){
                    try{ if(ensureWorldbookBar()){ wbOk = true; refreshWorldbookBar(false); } }catch(e){ /* 面板还没出来 */ }
                }
                if(!ppOk){
                    try{ if(ensurePresetBar()){ ppOk = true; refreshPresetBar(false); } }catch(e){ /* 面板还没出来 */ }
                }
                ticks++;
                if((wbOk && ppOk) || ticks > 100) return;
                arcTimeout(tick, 120);
            };
            arcTimeout(tick, 0);
        })();
        ensureChatObserver();
        try{ insMigratePlay(); }catch(e){ /* 迁移失败不影响其他功能 */ }
        insWatchActivity();
        window.__nqcArchiveMod = mod;
        try{ console.log('[nqc-arc] 聊天存档管理器已并入快捷指令面板 v'+MODULE_VERSION); }catch(e){}
    }

    /* ==========================================================
       角色资料卡（Ins 风格，内联在存档栏头像正下方）
       入口：点存档栏头像（列表展开时同步展开资料卡）；顶部头像 / 存档区角色名亦可
       内容：存档数 · 总楼层 · 游玩时长 + 简介 + 最近活跃 + 存档缩略条
       纯展示层：不另起浮层，不改动存档列表与加载逻辑，点缩略图时复用 loadChat
       ========================================================== */
    var INS_PLAY_VER = 2;            // 计时口径版本：2 = 只认真实活跃，不再按楼层估算
    var INS_TICK_MS = 20000;         // 活跃计时粒度
    var INS_IDLE_GAP = 180000;       // 3 分钟无任何输入视为挂机，不再计时
    var INS_OPEN_CAP_SEC = 120;      // 单次结算最多补 2 分钟，避免休眠/挂起后一次跳太多
    var INS_OPEN_KEEP_DAYS = 14;     // 今日在线只留最近 14 天，旧记录自动清掉
    var insEl = null, insAvatar = null, insData = null, insBusy = false;
    var insTickTimer = 0, insLastInput = Date.now(), insDirty = 0, insWatchBound = false;
    var insOpenMark = Date.now(), insOpenDirty = 0;

    var INS_ICON_BACK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4.5 7.6 12 15 19.5" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    var INS_ICON_CLOSE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.4 6.4 17.6 17.6M17.6 6.4 6.4 17.6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';
    var INS_ICON_REFRESH = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/></svg>';
    var INS_ICON_VERIFY = '<svg class="nqc-ip-verify" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.2"/><path class="tick" d="M8.1 12.2l2.7 2.6 5.1-5.5"/></svg>';
    var INS_ICON_PIN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3.4h10v17.2l-5-3.7-5 3.7z"/></svg>';
    var INS_ICON_FAV = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.4l2.7 5.8 6.3.9-4.6 4.4 1.1 6.3-5.5-3-5.5 3 1.1-6.3L3 10.1l6.3-.9z"/></svg>';

    function insCurrentAvatar(){
        var c = getContext();
        if(!c) return null;
        var chars = c.characters || [];
        var idx = Number(c.characterId);
        var ch = Number.isInteger(idx) ? chars[idx] : null;
        return (ch && ch.avatar) ? ch.avatar : null;
    }
    function insCharOf(avatar){
        var c = getContext();
        var chars = (c && c.characters) || [];
        for(var i=0;i<chars.length;i++){ if(chars[i] && chars[i].avatar === avatar) return chars[i]; }
        return null;
    }
    function insPlayMap(){
        var s = getSettings();
        if(!s) return {};
        if(!s.playtime || typeof s.playtime !== 'object') s.playtime = {};
        return s.playtime;
    }
    /* 时长只认真实活跃：首次看到这个角色就从 0 开始，不再按楼层折算历史 */
    function insSecondsOf(avatar){
        var map = insPlayMap();
        var rec = map[avatar];
        if(!rec || typeof rec !== 'object'){
            rec = { t: 0, since: Date.now() };
            map[avatar] = rec;
            saveSettings();
        }
        var t = Number(rec.t);
        return Number.isFinite(t) ? Math.max(0, t) : 0;
    }
    /* 一次性迁移：把旧口径（含按楼层估出来的 est 记录）整体清空，从当前版本起重新累计 */
    function insMigratePlay(){
        var s = getSettings();
        if(!s) return;
        if(Number(s.playtimeVer) === INS_PLAY_VER) return;
        s.playtime = {};
        s.playtimeVer = INS_PLAY_VER;
        saveSettings();
    }
    function insAddSeconds(avatar, sec){
        if(!avatar || !(sec > 0)) return;
        var map = insPlayMap();
        var rec = map[avatar];
        if(!rec || typeof rec !== 'object'){ rec = { t: 0 }; map[avatar] = rec; }
        rec.t = (Number(rec.t) || 0) + sec;
        rec.up = Date.now();
        insDirty++;
        if(insDirty >= 3){ insDirty = 0; saveSettings(); }
    }
    /* ===== 今日在线：只统计酒馆页面「可见」的时长，按本地日期分桶存本地 ===== */
    function insTodayKey(){
        var d = new Date();
        var p = function(n){ return String(n).padStart(2, '0'); };
        return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
    }
    function insOpenMap(){
        var s = getSettings();
        if(!s) return {};
        if(!s.openDays || typeof s.openDays !== 'object' || Array.isArray(s.openDays)) s.openDays = {};
        return s.openDays;
    }
    function insTodaySeconds(){
        var map = insOpenMap();
        var t = Number(map[insTodayKey()]);
        return Number.isFinite(t) && t > 0 ? t : 0;
    }
    /* 每次 tick 结算一次「距上次结算经过的时间」：页面可见才算，单次最多补 2 分钟；
       写盘每 6 次 tick（约 2 分钟）落一次，叶子节点只做一次对象写入，不产生额外请求 */
    function insCreditOpen(){
        var now = Date.now();
        var dt = (now - insOpenMark) / 1000;
        insOpenMark = now;
        if(!(dt > 0)) return;
        if(document.visibilityState && document.visibilityState !== 'visible') return;
        if(dt > INS_OPEN_CAP_SEC) dt = INS_OPEN_CAP_SEC;
        var map = insOpenMap();
        var key = insTodayKey();
        map[key] = Math.round((Number(map[key]) || 0) + dt);
        insOpenDirty++;
        if(insOpenDirty >= 6){
            insOpenDirty = 0;
            insPruneOpenDays(map);
            saveSettings();
        }
        if(insEl) insPaintToday();
    }
    function insPruneOpenDays(map){
        var keys = [];
        for(var k in map){ if(Object.prototype.hasOwnProperty.call(map, k)) keys.push(k); }
        if(keys.length <= INS_OPEN_KEEP_DAYS) return;
        keys.sort();
        for(var i = 0; i < keys.length - INS_OPEN_KEEP_DAYS; i++) delete map[keys[i]];
    }
    function insPaintToday(){
        if(!insEl) return;
        var el = insEl.querySelector('.nqc-ip-today-v');
        if(!el) return;
        var sec = insTodaySeconds();
        el.textContent = sec > 0 ? insFmtDur(sec) : '0m';
    }
    /* 只在「窗口可见 + 有焦点 + 3 分钟内有过输入 + 面板收起 + 主页收起 + 有打开的聊天」时计时，
       挂机与翻面板都不计入，避免时长虚高 */
    function insTick(){
        try{ insCreditOpen(); }catch(e){ /* 今日在线失败不影响任何功能 */ }
        try{
            if(document.visibilityState && document.visibilityState !== 'visible') return;
            if(typeof document.hasFocus === 'function' && !document.hasFocus()) return;
            if(Date.now() - insLastInput > INS_IDLE_GAP) return;
            if(isOpen) return;
            if(insEl) return;
            var c = getContext();
            if(!c || !c.chatId) return;
            var chars = c.characters || [];
            var idx = Number(c.characterId);
            var ch = Number.isInteger(idx) ? chars[idx] : null;
            if(!ch || !ch.avatar) return;
            insAddSeconds(ch.avatar, INS_TICK_MS / 1000);
        }catch(e){ /* 计时失败不影响任何功能 */ }
    }
    function insWatchActivity(){
        if(insWatchBound) return;
        insWatchBound = true;
        var mark = function(){ insLastInput = Date.now(); };
        ['pointerdown', 'keydown', 'wheel', 'touchstart', 'mousemove', 'scroll'].forEach(function(ev){
            document.addEventListener(ev, mark, { passive: true, capture: true });
        });
        document.addEventListener('visibilitychange', function(){
            if(document.visibilityState === 'hidden'){
                insDirty = 0;
                insOpenDirty = 0;
                try{ insPruneOpenDays(insOpenMap()); }catch(e){}
                saveSettings();
            }else{
                insOpenMark = Date.now();
            }
        });
        window.addEventListener('pagehide', function(){ insOpenMark = Date.now(); saveSettings(); });
        if(insTickTimer) clearInterval(insTickTimer);
        insTickTimer = setInterval(insTick, INS_TICK_MS);
    }
    function insFmtNum(n){
        var v = Number(n) || 0;
        try{ return v.toLocaleString('en-US'); }catch(e){ return String(v); }
    }
    function insFmtDur(sec){
        sec = Math.max(0, Math.round(Number(sec) || 0));
        if(sec < 60) return sec > 0 ? '1m' : '0m';
        var h = Math.floor(sec / 3600);
        var m = Math.round((sec % 3600) / 60);
        if(m === 60){ h += 1; m = 0; }
        if(h >= 1000) return insFmtNum(h) + 'h';
        if(h >= 1) return h + 'h' + (m ? (' ' + m + 'm') : '');
        return Math.max(1, m) + 'm';
    }
    function insFmtDay(ms){
        if(!ms) return '';
        var d = new Date(ms);
        var p = function(n){ return String(n).padStart(2, '0'); };
        return p(d.getMonth() + 1) + '-' + p(d.getDate());
    }
    function insHandleOf(ch){
        var avatar = ch && ch.avatar;
        /* 1) 用户自己改过的 ID 最优先（点 @handle 即可编辑，存本地） */
        var s = getSettings();
        var map = (s && s.handles && typeof s.handles === 'object') ? s.handles : null;
        if(map && avatar && map[avatar]) return '@' + String(map[avatar]);
        var name = String((ch && ch.name) || '');
        /* 2) 英文名转成 ins 风格 slug：Connor wayne → connorwayne */
        var slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '');
        /* 3) 中文名不做音译，直接用原名（去掉空白与标点），不再退化成一堆 role2 */
        if(!slug) slug = name.replace(/[\s·・.,，。、'"“”‘’()（）\[\]【】<>《》\-_/\\|:：;；!?！？#@*~`]+/g, '').slice(0, 16);
        /* 4) 真·无名角色才用 roleN 兜底 */
        if(!slug){
            var idx = findCharIndex(avatar);
            slug = 'role' + (idx >= 0 ? (idx + 1) : '');
        }
        return '@' + slug;
    }

    function insDataOf(avatar, force){
        var chats = force ? null : chatsCache[avatar];
        if(chats) return Promise.resolve(insSum(avatar, chats));
        return fetchCharacterChats(avatar).then(function(list){
            if(list === null) return { avatar: avatar, chats: [], saves: 0, floors: 0, last: 0, err: true };
            var sorted = sortChats(list, avatar);
            chatsCache[avatar] = sorted;
            if(counts[avatar] !== sorted.length){
                counts[avatar] = sorted.length;
                try{ updateCharBadge(avatar, sorted.length); }catch(e){}
            }
            return insSum(avatar, sorted);
        });
    }
    function insSum(avatar, chats){
        var floors = 0, last = 0, first = 0;
        for(var i=0;i<chats.length;i++){
            var it = chats[i] || {};
            var n = Number(it.chat_items);
            if(Number.isFinite(n) && n > 0) floors += n;
            var t = toMs(it.last_mes);
            if(t > last) last = t;
            if(t > 0 && (!first || t < first)) first = t;
        }
        return { avatar: avatar, chats: chats, saves: chats.length, floors: floors, last: last, first: first, err: false };
    }

    /* 加入日历：只渲染加入那一个月，不翻页；加入那天用心形框住 */
    var insMeetMs = 0;
    var INS_CAL_MN = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    function insCalDay(ms){
        var d = new Date(ms);
        return d.getFullYear() + '.' + String(d.getMonth() + 1).padStart(2, '0') + '.' + String(d.getDate()).padStart(2, '0');
    }
    function insCalPaint(card, meetMs){
        var box = card ? card.querySelector('#nqc-ip-cal') : null;
        if(!box) return;
        if(!meetMs){ box.innerHTML = ''; box.style.display = 'none'; return; }
        box.style.display = '';
        var d = new Date(meetMs);
        var y = d.getFullYear();
        var m = d.getMonth();
        var startDow = new Date(y, m, 1).getDay();
        var daysIn = new Date(y, m + 1, 0).getDate();
        var meetDay = (d.getFullYear() === y && d.getMonth() === m) ? d.getDate() : 0;
        /* 只排到当月最后一天所在的整行，不额外留一行空网格 */
        var rows = Math.ceil((startDow + daysIn) / 7) * 7;
        var cells = '';
        for(var i = 0; i < rows; i++){
            var dn = i - startDow + 1;
            if(dn < 1 || dn > daysIn){ cells += '<span class="nqc-cal-d is-void"></span>'; continue; }
            cells += (dn === meetDay)
                ? ('<span class="nqc-cal-d is-meet"><svg class="nqc-cal-heart" viewBox="0 0 24 22" aria-hidden="true"><path d="M12 20.4S3.4 14.9 3.4 8.8A4.95 4.95 0 0 1 12 5.5a4.95 4.95 0 0 1 8.6 3.3c0 6.1-8.6 11.6-8.6 11.6z"/></svg><i>' + dn + '</i></span>')
                : ('<span class="nqc-cal-d">' + dn + '</span>');
        }
        box.innerHTML =
            '<div class="nqc-cal-hd">' +
                '<span class="nqc-cal-t">' + INS_CAL_MN[m] + ' ' + y + '</span>' +
            '</div>' +
            '<div class="nqc-cal-wk"><i>S</i><i>M</i><i>T</i><i>W</i><i>T</i><i>F</i><i>S</i></div>' +
            '<div class="nqc-cal-g">' + cells + '</div>' +
            '<div class="nqc-cal-ft">相识于 ' + insCalDay(meetMs) + '</div>';
    }
    function insClear(){
        document.removeEventListener('keydown', insOnKey, true);
        if(insEl && insEl.parentNode){ try{ insEl.parentNode.removeChild(insEl); }catch(e){} }
        insEl = null; insAvatar = null; insData = null; insBusy = false;
        try{
            var arc = document.getElementById('nqc-arc');
            if(arc) arc.classList.remove('has-ip');
            var pnlFlow = document.getElementById('nqc-panel');
            if(pnlFlow) pnlFlow.classList.remove('nqc-flow');
        }catch(e){}
    }
    function insOnKey(e){
        if(e.key === 'Escape'){
            if(!insEl) return;
            e.preventDefault();
            e.stopPropagation();
            insClear();
        }
    }
    function insSkeleton(){
        return '' +
            '<div class="nqc-ip-hero">' +
                '<span class="nqc-ip-ring"><img class="nqc-ip-av" alt=""></span>' +
                '<div class="nqc-ip-stats">' +
                    '<div class="nqc-ip-stat"><b data-k="saves">–</b><span>存档</span></div>' +
                    '<div class="nqc-ip-stat"><b data-k="floors">–</b><span>楼层</span></div>' +
                    '<div class="nqc-ip-stat"><b data-k="time">–</b><span>时长</span></div>' +
                '</div>' +
            '</div>' +
            '<div class="nqc-ip-head">' +
                '<div class="nqc-ip-id">' +
                    '<span class="nqc-ip-name"></span>' +
                    '<span class="nqc-ip-sub"><span class="nqc-ip-hd" role="button" tabindex="0" title="点击修改这个角色的 ID"></span>' + INS_ICON_VERIFY + '</span>' +
                '</div>' +
                '<button type="button" class="nqc-ip-ico nqc-ip-rf" aria-label="刷新">' + INS_ICON_REFRESH + '</button>' +
                '<button type="button" class="nqc-ip-ico nqc-ip-x" aria-label="收起">' + INS_ICON_CLOSE + '</button>' +
            '</div>' +
            '<div class="nqc-ip-today"><span class="nqc-ip-today-k">今日在线</span><b class="nqc-ip-today-v">0m</b></div>' +
            '<div class="nqc-ip-meta"></div>' +
            '<div class="nqc-ip-cal" id="nqc-ip-cal"></div>' +
            '<div class="nqc-ip-foot">时长按真实活跃累计 · 今日在线算页面可见时长 · 数据只存本地</div>';
    }
    /* 资料卡固定插在存档面板里、角色头像横条的正下方，不另起浮层；
       切换角色时原地换内容，再次点同一个头像（列表收起）时一起收起 */
    function insOpen(avatar){
        var target = avatar || insCurrentAvatar();
        if(!target || !insCharOf(target)) return;
        if(insEl && insAvatar === target){
            /* 已经打开同一个人：只把它滚进视野，不重建 DOM */
            try{ insEl.scrollIntoView({ block: 'nearest' }); }catch(e){}
            return;
        }
        var host = document.getElementById('nqc-arc-panel');
        if(!host) return;
        insClear();
        var card = document.createElement('div');
        card.className = 'nqc-ip';
        card.id = 'nqc-ip';
        card.setAttribute('role', 'region');
        card.setAttribute('aria-label', '角色资料');
        card.innerHTML = insSkeleton();
        var list = host.querySelector('#nqc-arc-list');
        if(list && list.parentNode === host) host.insertBefore(card, list);
        else host.appendChild(card);

        insEl = card;
        insAvatar = target;
        insMeetMs = 0;

        var xBtn = card.querySelector('.nqc-ip-x');
        if(xBtn) xBtn.addEventListener('click', function(e){ e.stopPropagation(); insClear(); });
        var rfBtn = card.querySelector('.nqc-ip-rf');
        if(rfBtn) rfBtn.addEventListener('click', function(e){
            e.stopPropagation();
            if(!insAvatar || insBusy) return;
            insFill(insAvatar, true);
        });
        var av = card.querySelector('.nqc-ip-av');
        if(av) av.addEventListener('error', function(){ av.src = '/img/user-default.png'; });
        insBindHandle(card);

        var arc = document.getElementById('nqc-arc');
        if(arc) arc.classList.add('has-ip');
        /* 资料卡展开时整块面板一起滚，指令跟着往上走，日历能看全 */
        var pnlFlow = document.getElementById('nqc-panel');
        if(pnlFlow) pnlFlow.classList.add('nqc-flow');
        /* 从顶部头像进入时存档区可能还是收起的：顺手把这一角色的存档区展开，
           否则卡片会被 display:none 的容器藏住 */
        if(activeAvatar !== target){
            activeAvatar = target;
            try{ updateRailActive(); }catch(e){}
            try{ syncPanel(); }catch(e){}
        }
        document.addEventListener('keydown', insOnKey, true);
        requestAnimationFrame(function(){ if(insEl === card) card.classList.add('is-show'); });
        try{ card.scrollIntoView({ block: 'nearest' }); }catch(e){}
        insFill(target, false);
    }
    function insFill(avatar, force){
        var card = insEl;
        if(!card || insAvatar !== avatar) return;
        var ch = insCharOf(avatar);
        if(!ch) return;

        var nameEl = card.querySelector('.nqc-ip-name');
        var hdEl = card.querySelector('.nqc-ip-hd');
        var avEl = card.querySelector('.nqc-ip-av');
        if(nameEl) nameEl.textContent = ch.name || String(avatar).replace(/\.png$/i, '');
        if(hdEl) hdEl.textContent = insHandleOf(ch);
        if(avEl && !avEl.getAttribute('src')) avEl.src = defaultAvatarUrl(avatar);
        /* 打开卡片的瞬间先把这段时间结算掉，免得显示的是上一次 tick 的旧值 */
        try{ insCreditOpen(); }catch(e){}
        insPaintToday();

        /* 读取中：数字轻微呼吸，已缓存的存档数先顶上，避免看起来像坏掉 */
        var statsEl = card.querySelector('.nqc-ip-stats');
        var metaEl = card.querySelector('.nqc-ip-meta');
        if(statsEl) statsEl.classList.add('is-loading');
        if(metaEl) metaEl.textContent = '正在读取存档…';
        var pre = Number(counts[avatar]);
        if(Number.isFinite(pre) && pre > 0){
            var preEl = card.querySelector('[data-k="saves"]');
            if(preEl) preEl.textContent = insFmtNum(pre);
        }

        insBusy = true;
        insDataOf(avatar, force).then(function(data){
            if(!insEl || insAvatar !== avatar) return;
            insBusy = false;
            insData = data;
            if(statsEl) statsEl.classList.remove('is-loading');
            card.querySelector('[data-k="saves"]').textContent = insFmtNum(data.saves);
            card.querySelector('[data-k="floors"]').textContent = insFmtNum(data.floors);
            card.querySelector('[data-k="time"]').textContent = insFmtDur(insSecondsOf(avatar));
            if(metaEl) metaEl.textContent = data.err
                ? '存档读取失败 · 点右上角 ↻ 重试'
                : (data.last ? ('最近活跃 ' + (formatDateTime(data.last) || insFmtDay(data.last))) : '还没有开始这段故事');
            /* 加入日期优先取角色卡的创建时间，老卡没有这个字段才退回最早那份存档 */
            insMeetMs = toMs((insCharOf(avatar) || {}).create_date) || data.first || 0;
            insCalPaint(card, insMeetMs);
        }).catch(function(){
            if(!insEl || insAvatar !== avatar) return;
            insBusy = false;
            if(statsEl) statsEl.classList.remove('is-loading');
        });
    }
    /* ID 编辑：点 @handle 就地变输入框，回车/失焦保存，Esc 取消，存在本地设置里 */
    function insBindHandle(card){
        var hd = card.querySelector('.nqc-ip-hd');
        if(!hd) return;
        hd.addEventListener('click', function(e){ e.stopPropagation(); insEditHandle(); });
        hd.addEventListener('keydown', function(e){
            if(e.key === 'Enter' || e.key === ' '){ e.preventDefault(); e.stopPropagation(); insEditHandle(); }
        });
    }
    function insEditHandle(){
        var card = insEl;
        if(!card || !insAvatar) return;
        var hd = card.querySelector('.nqc-ip-hd');
        if(!hd || hd.dataset.editing === '1') return;
        var avatar = insAvatar;
        var s = getSettings();
        var map = (s && s.handles && typeof s.handles === 'object') ? s.handles : {};
        var cur = String(map[avatar] || hd.textContent || '').replace(/^@/, '');

        hd.dataset.editing = '1';
        hd.classList.add('is-editing');
        hd.textContent = '@';
        var input = document.createElement('input');
        input.type = 'text';
        input.className = 'nqc-ip-hd-in';
        input.value = cur;
        input.maxLength = 24;
        input.setAttribute('aria-label', '编辑角色 ID');
        input.setAttribute('spellcheck', 'false');
        hd.appendChild(input);

        var finished = false;
        var close = function(save){
            if(finished) return;
            finished = true;
            var val = '';
            if(save) val = String(input.value || '').replace(/^@+/, '').replace(/\s+/g, '').slice(0, 24);
            if(save){
                var st = getSettings();
                if(!st.handles || typeof st.handles !== 'object') st.handles = {};
                if(val) st.handles[avatar] = val;
                else delete st.handles[avatar];
                saveSettings();
            }
            hd.dataset.editing = '0';
            hd.classList.remove('is-editing');
            var ch = insCharOf(avatar);
            hd.textContent = ch ? insHandleOf(ch) : '@';
            try{ if(!save) hd.focus(); }catch(e){}
        };

        input.addEventListener('keydown', function(e){
            e.stopPropagation();
            if(e.key === 'Enter'){ e.preventDefault(); close(true); }
            else if(e.key === 'Escape'){ e.preventDefault(); close(false); }
        });
        input.addEventListener('keyup', function(e){ e.stopPropagation(); });
        input.addEventListener('keypress', function(e){ e.stopPropagation(); });
        input.addEventListener('click', function(e){ e.stopPropagation(); });
        input.addEventListener('blur', function(){ close(true); });
        try{ input.focus(); input.select(); }catch(e){}
    }
    var mod = { init:init, destroy:destroy, onPanelOpen:onPanelOpen, dismissConfirm:dismissConfirm, scheduleWorldbookApply:scheduleWorldbookApply, openProfile:insOpen, closeProfile:insClear };
    return mod;
})();

// ========== 角色主题绑定（v1.8.0 自「角色主题绑定」扩展迁入） ==========
/* 原扩展在「扩展设置」页的独立面板已移除，功能整体在这一个插件里：
   - 面板第 3 页「主题绑定」：当前角色卡片 / 自动应用开关 / 角色搜索 / 角色主题列表；
   - 点角色 → 主题选择弹窗（不绑定 / 任选主题），绑定后按原逻辑在角色切换时自动套用；
   - 旧数据 extension_settings['character-theme-binder'].bindings 首次加载自动迁移；
   - 启动阶段零请求：主题列表只在第一次打开主题页/弹窗时读取，之后走内存缓存；
   - 切角色去重 + 150ms 防抖，重复事件不会反复重载主题；列表 DocumentFragment +
     事件委托，角色再多也不逐行挂监听。 */
const NQC_THEME_FETCH_TIMEOUT = 3000;

let nqcThemeView = null;
let nqcThemeListEl = null;
let nqcThemeFilterEl = null;
let nqcThemeHeroAv = null;
let nqcThemeHeroNm = null;
let nqcThemeHeroSub = null;
let nqcThemeAutoEl = null;
let nqcThemePickerEl = null;
let nqcThemePickerClose = null;
let nqcThemeNames = [];
let nqcThemeFetching = null;
let nqcThemeSelectCache = null;
let nqcThemeLastApplied = null;
let nqcThemeApplyTimer = null;
let nqcThemePageTimer = null;
let nqcThemeFilterTimer = null;
let nqcThemeListeners = [];
let nqcThemeHighlightChar = null;
let nqcThemeCharCache = null;

function nqcThemeSelect() {
    if (nqcThemeSelectCache && nqcThemeSelectCache.isConnected) return nqcThemeSelectCache;
    nqcThemeSelectCache = document.getElementById('themes');
    return nqcThemeSelectCache;
}

function nqcInvalidateThemeCharCache() {
    nqcThemeCharCache = null;
}

function nqcCurrentCharName() {
    if (nqcThemeCharCache !== null) return nqcThemeCharCache;
    const c = nqcGetContext();
    nqcThemeCharCache = (c && c.name2) || '';
    return nqcThemeCharCache;
}

function nqcThemeCharEntries() {
    const c = nqcGetContext();
    const chars = (c && c.characters) || [];
    if (!Array.isArray(chars)) return [];
    return chars.map((ch) => (ch && ch.name ? { name: ch.name, avatar: ch.avatar || '' } : null)).filter(Boolean);
}

function nqcThemeCharByName(name) {
    if (!name) return null;
    const chars = nqcThemeCharEntries();
    for (let i = 0; i < chars.length; i++) {
        if (chars[i].name === name) return chars[i];
    }
    return null;
}

function nqcMonogram(text) {
    const s = String(text || '').trim();
    if (!s) return '·';
    return Array.from(s)[0].toUpperCase();
}

// 主题列表：优先取酒馆原生下拉框（内置 + 用户主题都在里面，零请求）；
// 只有下拉框还没填好（极早期）才退回去读主题文件，保证弹窗不空着。
function nqcFetchThemeList(force) {
    if (!force && nqcThemeNames.length) return Promise.resolve(nqcThemeNames);
    if (nqcThemeFetching) return nqcThemeFetching;

    nqcThemeFetching = (async () => {
        const names = new Set();

        try {
            const sel = nqcThemeSelect();
            if (sel) Array.from(sel.options).forEach((opt) => { if (opt.value) names.add(opt.value); });
        } catch (e) { /* 忽略 */ }

        if (!names.size) {
            try {
                const ctrl = new AbortController();
                const timer = setTimeout(() => ctrl.abort(), NQC_THEME_FETCH_TIMEOUT);
                let res = null;
                try {
                    res = await fetch('/api/files/list?dir=themes', { signal: ctrl.signal });
                } finally {
                    clearTimeout(timer);
                }
                if (res && res.ok) {
                    const data = await res.json();
                    const files = Array.isArray(data) ? data : (data.files || data.items || []);
                    files.forEach((f) => {
                        const raw = typeof f === 'string' ? f : (f && (f.name || f.file_name));
                        if (typeof raw !== 'string') return;
                        const base = raw.replace(/^.*[\\/]/, '').replace(/\.(css|json)$/i, '');
                        if (base) names.add(base);
                    });
                }
            } catch (e) {
                console.warn('[nqc-theme] 读取用户主题文件失败', e);
            }
        }

        nqcThemeNames = Array.from(names).sort((a, b) => a.localeCompare(b, 'zh-Hans-CN', { numeric: true, sensitivity: 'base' }));
        return nqcThemeNames;
    })().finally(() => { nqcThemeFetching = null; });

    return nqcThemeFetching;
}

function nqcThemeBindingOf(charName) {
    if (!charName) return '';
    const v = settings.themeBindings[charName];
    return typeof v === 'string' ? v : '';
}

function nqcBindTheme(charName, themeName) {
    if (!charName) return;
    if (themeName) settings.themeBindings[charName] = themeName;
    else delete settings.themeBindings[charName];
    saveSettingsDebounced();
}

// 应用主题：走酒馆原生 #themes 下拉的 change，保留原有保存/适配逻辑
function nqcApplyTheme(themeName) {
    if (!themeName) return false;
    const select = nqcThemeSelect();
    if (!select) {
        console.warn('[nqc-theme] 未找到主题下拉框 #themes');
        return false;
    }
    if (!Array.from(select.options).some((opt) => opt.value === themeName)) {
        console.warn(`[nqc-theme] 主题 "${themeName}" 不在列表中`);
        return false;
    }
    // 已是目标主题：不重复触发（切回同一角色时这是最大的卡顿来源）
    if (select.value === themeName) {
        nqcThemeLastApplied = themeName;
        return true;
    }
    // 已应用过同一主题：原生 change 已生效，不再重复读 CSS / 写变量 / 存档
    if (themeName === nqcThemeLastApplied) return true;

    try {
        select.value = themeName;
        const jq = (typeof window.jQuery === 'function') ? window.jQuery : null;
        if (jq) jq(select).trigger('change');
        else select.dispatchEvent(new Event('change', { bubbles: true }));
        nqcThemeLastApplied = themeName;
        return true;
    } catch (e) {
        console.warn('[nqc-theme] 应用主题失败', e);
        return false;
    }
}

function nqcScheduleThemeApply() {
    if (nqcThemeApplyTimer) clearTimeout(nqcThemeApplyTimer);
    nqcThemeApplyTimer = setTimeout(() => {
        nqcThemeApplyTimer = null;
        if (!settings.themeAutoApply) return;
        const charName = nqcCurrentCharName();
        if (!charName) return;
        const bound = nqcThemeBindingOf(charName);
        if (bound) nqcApplyTheme(bound);
    }, 150);
}

function nqcOnThemeChatChanged() {
    nqcInvalidateThemeCharCache();
    nqcScheduleThemeApply();
    if (!isOpen) return; // 面板关着不重排主题列表
    if (nqcThemePageTimer) clearTimeout(nqcThemePageTimer);
    nqcThemePageTimer = setTimeout(() => {
        nqcThemePageTimer = null;
        if (isOpen && activePage === 3) nqcRenderThemeView();
    }, 150);
}

// 每条消息渲染都触发：仅在面板打开且「当前角色」真的变化时才重建列表（平时零开销）
function nqcUpdateThemeHighlight() {
    if (!isOpen || !nqcThemeView || !nqcThemeView.classList.contains('show')) return;
    const current = nqcCurrentCharName();
    if (current === nqcThemeHighlightChar) return;
    nqcRenderThemeView();
}

function nqcOnThemeCharListLoaded() {
    nqcInvalidateThemeCharCache();
    if (!isOpen) return;
    if (nqcThemePageTimer) clearTimeout(nqcThemePageTimer);
    nqcThemePageTimer = setTimeout(() => {
        nqcThemePageTimer = null;
        if (isOpen && activePage === 3) nqcRenderThemeView();
    }, 150);
}

function nqcUpdateThemeAutoBtn() {
    if (!nqcThemeAutoEl) return;
    const on = !!settings.themeAutoApply;
    nqcThemeAutoEl.classList.toggle('on', on);
    nqcThemeAutoEl.setAttribute('aria-checked', on ? 'true' : 'false');
    nqcThemeAutoEl.title = on ? '已开启：切换角色时自动应用绑定主题' : '已关闭：只记录绑定，不自动切换主题';
}

function nqcToggleThemeAuto() {
    settings.themeAutoApply = !settings.themeAutoApply;
    saveSettingsDebounced();
    nqcUpdateThemeAutoBtn();
    nqcUpdateThemeHero();
    if (settings.themeAutoApply) {
        const charName = nqcCurrentCharName();
        const bound = nqcThemeBindingOf(charName);
        if (bound && nqcApplyTheme(bound)) nqcToast('已开启，并应用「' + bound + '」');
        else nqcToast('已开启自动应用主题');
    } else {
        nqcToast('已关闭自动应用主题');
    }
}

function nqcUpdateThemeHero() {
    if (!nqcThemeHeroNm) return;
    const name = nqcCurrentCharName();
    const bound = nqcThemeBindingOf(name);
    nqcThemeHeroNm.textContent = name || '未选择角色';

    if (nqcThemeHeroSub) {
        if (!name) nqcThemeHeroSub.textContent = '开始聊天后，这里显示当前角色';
        else if (!settings.themeAutoApply) nqcThemeHeroSub.textContent = bound ? ('自动应用已关闭 · 已绑定 ' + bound) : '自动应用已关闭';
        else nqcThemeHeroSub.textContent = bound ? ('当前主题 · ' + bound) : '切换角色时自动套用绑定主题';
    }

    if (!nqcThemeHeroAv) return;
    const c = nqcGetContext();
    const ch = nqcThemeCharByName(name);
    let src = '';
    if (ch && ch.avatar) {
        try {
            src = (c && c.getThumbnailUrl ? c.getThumbnailUrl('avatar', ch.avatar) : '') || ('/characters/' + encodeURIComponent(ch.avatar));
        } catch (e) {
            src = '/characters/' + encodeURIComponent(ch.avatar);
        }
    }
    if (!src) {
        nqcThemeHeroAv.style.display = 'none';
        return;
    }
    nqcThemeHeroAv.style.display = '';
    if (nqcThemeHeroAv.dataset.src !== src) {
        nqcThemeHeroAv.dataset.src = src;
        nqcThemeHeroAv.src = src;
    }
}

function nqcBuildThemeRow(charName, bound) {
    const current = nqcCurrentCharName();
    const row = document.createElement('button');
    row.type = 'button';
    row.className = 'nqc-theme-row' + (charName === current ? ' is-cur' : '');
    row.dataset.char = charName;

    const mono = document.createElement('span');
    mono.className = 'nqc-theme-row-mono';
    mono.textContent = nqcMonogram(charName);

    const txt = document.createElement('span');
    txt.className = 'nqc-theme-row-txt';

    const nm = document.createElement('span');
    nm.className = 'nqc-theme-row-nm';
    const nmText = document.createElement('span');
    nmText.className = 'nqc-theme-row-nmtext';
    nmText.textContent = charName;
    nm.appendChild(nmText);
    if (charName === current) {
        const tag = document.createElement('span');
        tag.className = 'nqc-theme-cur-tag';
        tag.textContent = '当前';
        nm.appendChild(tag);
    }

    const sub = document.createElement('span');
    sub.className = 'nqc-theme-row-sub' + (bound ? '' : ' is-empty');
    sub.textContent = bound || '未绑定主题';

    txt.appendChild(nm);
    txt.appendChild(sub);
    row.appendChild(mono);
    row.appendChild(txt);

    if (bound) {
        const dot = document.createElement('span');
        dot.className = 'nqc-theme-row-dot';
        row.appendChild(dot);
    }
    return row;
}

function nqcRenderThemeView() {
    if (!nqcThemeView || !nqcThemeListEl) return;
    nqcUpdateThemeHero();

    const filter = (nqcThemeFilterEl && nqcThemeFilterEl.value || '').trim().toLowerCase();
    const chars = nqcThemeCharEntries();
    const frag = document.createDocumentFragment();
    let shown = 0;

    for (const ch of chars) {
        const bound = nqcThemeBindingOf(ch.name);
        if (filter && (ch.name + ' ' + bound).toLowerCase().indexOf(filter) === -1) continue;
        frag.appendChild(nqcBuildThemeRow(ch.name, bound));
        shown++;
    }

    nqcThemeListEl.innerHTML = '';
    if (!shown) {
        const empty = document.createElement('div');
        empty.className = 'nqc-theme-empty';
        empty.textContent = chars.length ? '没有匹配的角色' : '未找到角色卡，请先导入角色';
        nqcThemeListEl.appendChild(empty);
    } else {
        nqcThemeListEl.appendChild(frag);
    }
    nqcThemeHighlightChar = nqcCurrentCharName();
}

/* ============================================================
   热更新页（v1.9.0：原独立插件「无刷新热更新」并入）
   只走酒馆公开接口，不改核心代码：
     1) 扩展入口是 <script type="module">，浏览器按 URL 缓存模块实例，
        import(url + '?v=时间戳') 就能重新下载并执行一份新的；
     2) manifest 声明了 hooks.activate / hooks.disable 时，先 import 新模块，
        再 import 原 URL（命中缓存 = 拿到正在跑的那一份）调 disable 卸妆，
        最后让新实例 activate 上岗 —— 旧面板/旧监听/旧定时器全部回收，不叠加；
     3) 样式单独换 <link>：新样式加载完再移除旧的，不闪白，也不重建任何 DOM。
   分级：full（JS+CSS 都能热更）/ css（仅样式）/ none（只能整页刷新）
   ============================================================ */
const NQR_POLL_MS = 3000;
const NQR_MANIFEST_TTL = 5000;
const nqrManifestCache = new Map();
/* 热更换代时整个模块会被重新 import，Map 也跟着清空，
   于是每换一次都要把 40 多个扩展的 manifest 重拉一遍才画得出列表 —— 这就是「更完卡一下」的大头。
   这里把 manifest 快照落到 sessionStorage，换代后第一眼直接命中缓存。 */
const NQR_CACHE_KEY = 'nqcHotManifestCache';
try {
    const rawCache = sessionStorage.getItem(NQR_CACHE_KEY);
    if (rawCache) {
        const saved = JSON.parse(rawCache);
        Object.keys(saved || {}).forEach((k) => {
            const it = saved[k];
            // at 按「刚取到」算：换代后第一眼秒出列表，5 秒后再自然刷一遍版本号
            if (it && it.data) nqrManifestCache.set(k, { at: Date.now(), data: it.data });
        });
    }
} catch (e) { /* 隐私模式读不到就只留内存缓存 */ }
let nqrCacheSaveTimer = 0;
function nqrPersistManifestCache() {
    if (nqrCacheSaveTimer) return;
    nqrCacheSaveTimer = setTimeout(function () {
        nqrCacheSaveTimer = 0;
        try {
            const out = {};
            nqrManifestCache.forEach((v, k) => { out[k] = { at: v.at, data: v.data }; });
            sessionStorage.setItem(NQR_CACHE_KEY, JSON.stringify(out));
        } catch (e) { /* 存不下就只留内存缓存 */ }
    }, 400);
}
const nqrState = {
    loaded: false,
    loading: false,
    busy: false,
    probing: false,
    rows: [],
    filter: '',
    timer: 0,
    baselines: Object.create(null),
    cssSig: Object.create(null),
    pending: '',
    lastTypeAt: 0,
    pullGuardUntil: 0,
};
let nqcHotView = null;
let nqcHotListEl = null;
let nqcHotFilterEl = null;
let nqcHotAutoEl = null;
let nqcHotTipEl = null;
let nqcHotTypeHandler = null;

function nqrAbs(path) {
    try { return new URL(path, location.origin).href; } catch (e) { return path; }
}

function nqrEl(tag, cls, text) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined && text !== null) node.textContent = String(text);
    return node;
}

// 页脚状态条：不弹全局 toast，避免打扰对话
function nqrTip(text, tone) {
    if (!nqcHotTipEl) return;
    nqcHotTipEl.textContent = String(text);
    nqcHotTipEl.classList.remove('is-ok', 'is-bad');
    if (tone === 'ok') nqcHotTipEl.classList.add('is-ok');
    else if (tone === 'bad') nqcHotTipEl.classList.add('is-bad');
}

async function nqrGetManifest(name, force) {
    const now = Date.now();
    const hit = nqrManifestCache.get(name);
    if (!force && hit && now - hit.at < NQR_MANIFEST_TTL) return hit.data;
    let data = null;
    try {
        const res = await fetch('/scripts/extensions/' + name + '/manifest.json?t=' + now, { cache: 'no-store' });
        if (res.ok) data = await res.json();
    } catch (e) { data = null; }
    nqrManifestCache.set(name, { at: now, data: data });
    nqrPersistManifestCache();
    return data;
}

function nqrGradeOf(manifest) {
    if (!manifest) return 'none';
    // nico2 / nicophone 的 js 是数组（多入口），按字符串判会误伤，直接当不可热更处理
    if (typeof manifest.js !== 'string' || !manifest.js) return manifest.css ? 'css' : 'none';
    const hooks = manifest.hooks || {};
    const canActivate = typeof hooks.activate === 'string' && hooks.activate;
    const canDisable = typeof hooks.disable === 'string' && hooks.disable;
    return (canActivate && canDisable) ? 'full' : (manifest.css ? 'css' : 'none');
}

async function nqrDiscover(force) {
    let list = [];
    try {
        const res = await fetch('/api/extensions/discover', { cache: 'no-store' });
        if (res.ok) list = await res.json();
    } catch (e) { list = []; }
    if (!Array.isArray(list)) list = [];

    const rows = [];
    await Promise.all(list.filter((x) => x && x.type !== 'system').map(async (x) => {
        const name = String(x.name);
        const manifest = await nqrGetManifest(name, !!force);
        rows.push({
            name: name,
            scope: (x && x.type === 'global') ? 'global' : 'local',
            display: (manifest && manifest.display_name) || name.split('/').pop(),
            version: (manifest && manifest.version) || '',
            manifest: manifest,
            grade: nqrGradeOf(manifest),
        });
    }));

    const rank = { full: 0, css: 1, none: 2 };
    rows.sort((a, b) => {
        const d = rank[a.grade] - rank[b.grade];
        if (d !== 0) return d;
        return a.display.localeCompare(b.display, 'zh-Hans-CN');
    });

    nqrState.rows = rows;
    nqrState.loaded = true;
    return rows;
}

// 样式的「指纹」：只读响应头，不下载正文。取不到就返回空串，空串一律当作「可能变了」照换不误
async function nqrStyleSig(url) {
    try {
        const res = await fetch(url, { method: 'HEAD', cache: 'no-store' });
        if (!res.ok) return '';
        const len = res.headers.get('content-length') || '';
        const tag = res.headers.get('etag') || res.headers.get('last-modified') || '';
        if (!tag) return '';
        return len + ':' + tag;
    } catch (e) { return ''; }
}

// 换样式：href 属性可能是相对路径，link.href 是绝对路径，两边都要认
function nqrSwapStyle(cssUrl, version) {
    const target = nqrAbs(cssUrl);
    const olds = Array.prototype.slice.call(document.querySelectorAll('link[rel="stylesheet"]')).filter((link) => {
        const abs = String(link.href || '').split('?')[0];
        const raw = String(link.getAttribute('href') || '').split('?')[0];
        return abs === target || raw === target;
    });
    const dropOld = function () {
        olds.forEach((old) => { try { old.remove(); } catch (e) { /* 已被移除 */ } });
    };
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = target + '?v=' + encodeURIComponent(version);
    link.onload = dropOld;
    link.onerror = function () { try { link.remove(); } catch (e) { /* 忽略 */ } };
    (document.head || document.documentElement).appendChild(link);
    setTimeout(dropOld, 500); // onload 偶尔不触发，兜底再清一次
}

/* ---------- v1.17.0 GitHub 源：绑定 owner/repo，先 pull 再热更 ---------- */
function nqrSrcKey(name) {
    return String(name || '').replace(/^third-party\//, '');
}
function nqrNormSrc(v) {
    let t = String(v || '').trim();
    if (!t) return '';
    t = t.replace(/^https?:\/\/(www\.)?github\.com\//i, '').replace(/\.git$/i, '').replace(/\/+$/, '');
    if (t.indexOf('git@github.com:') === 0) t = t.slice('git@github.com:'.length).replace(/\.git$/i, '');
    return t;
}
function nqrSrcOf(name) {
    const map = settings.hotSrc || {};
    return map[nqrSrcKey(name)] || map[String(name)] || '';
}
function nqrSetSrc(name, val) {
    if (!settings.hotSrc || typeof settings.hotSrc !== 'object') settings.hotSrc = {};
    const key = nqrSrcKey(name);
    const v = nqrNormSrc(val);
    if (v) settings.hotSrc[key] = v;
    else delete settings.hotSrc[key];
    try { saveSettingsDebounced(); } catch (e) { /* ignore */ }
}
function nqrScopeOf(name) {
    const rows = Array.isArray(nqrState.rows) ? nqrState.rows : [];
    const key = String(name || '');
    for (let i = 0; i < rows.length; i++) {
        if (String(rows[i].name) === key) return rows[i].scope || 'local';
    }
    return 'local';
}

async function nqrGitPull(name) {
    let c = null;
    try {
        c = (window.SillyTavern && typeof window.SillyTavern.getContext === 'function')
            ? window.SillyTavern.getContext() : null;
    } catch (e) { c = null; }
    if (!c || typeof c.getRequestHeaders !== 'function') throw new Error('酒馆接口不可用');

    const tryOnce = async function (isGlobal) {
        const body = { extensionName: nqrSrcKey(name) };
        if (isGlobal) body.global = true;
        try {
            const r = await fetch('/api/extensions/update', {
                method: 'POST',
                headers: c.getRequestHeaders(),
                body: JSON.stringify(body),
            });
            if (r.ok) return null;
            let t = '';
            try { t = await r.text(); } catch (e) { t = ''; }
            return { status: r.status, text: String(t || '').replace(/\s+/g, ' ').slice(0, 200) };
        } catch (e) {
            return { status: -1, text: String((e && e.message) || e) };
        }
    };

    const first = (nqrScopeOf(name) === 'global');
    let err = await tryOnce(first);
    if (err && /does not exist|not exist|不存在|no such/i.test(err.text)) {
        err = await tryOnce(!first);
    }
    if (err) throw new Error(err.text || ('HTTP ' + err.status));
    return true;
}

async function nqrReload(name) {
    if (nqrState.busy) { nqrTip('正在更新，请稍等'); return; }
    const src = nqrSrcOf(name);
    if (src) {
        nqrTip('正在从 ' + src + ' 拉取代码 …');
        nqrState.busy = true;
        nqrMarkBusy(true);
        nqrState.pullGuardUntil = Date.now() + 15000;
        try {
            await nqrGitPull(name);
            nqrManifestCache.delete(name);
            nqrState.pullGuardUntil = Date.now() + 6000;
        } catch (e) {
            nqrState.busy = false;
            nqrMarkBusy(false);
            nqrState.pullGuardUntil = 0;
            nqrTip('拉取失败：' + (e && e.message ? e.message : e), 'bad');
            return;
        }
        nqrState.busy = false;
        nqrMarkBusy(false);
    }
    const manifest = await nqrGetManifest(name, true);
    if (!manifest) { nqrTip('读不到 ' + name + ' 的 manifest.json', 'bad'); return; }

    const grade = nqrGradeOf(manifest);
    const label = manifest.display_name || name;

    if (grade === 'none') {
        nqrTip('这个扩展没有 hooks 也没有样式，只能刷新页面', 'bad');
        return;
    }
    if (grade === 'css') {
        if (!manifest.css) { nqrTip('这个扩展没有 css 文件', 'bad'); return; }
        nqrSwapStyle('/scripts/extensions/' + name + '/' + manifest.css, String(Date.now()));
        settings.hotFav = name;
        saveSettingsDebounced();
        nqrTip('样式已更新 · ' + label, 'ok');
        nqrRenderList();
        return;
    }

    nqrState.busy = true;
    nqrTip('正在更新 ' + label + ' …');
    nqrMarkBusy(true);
    const t0 = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();

    try {
        const base = '/scripts/extensions/' + name + '/';
        const jsUrl = nqrAbs(base + manifest.js);
        const cssUrl = manifest.css ? nqrAbs(base + manifest.css) : '';
        const versionRaw = String(manifest.version || '0') + '-' + Date.now();
        const hooks = manifest.hooks || {};

        // 1) 先把新代码拉下来执行：新模块有问题会直接抛错，旧实例仍然在跑，界面不消失
        const nextModule = await import(jsUrl + '?v=' + encodeURIComponent(versionRaw));
        if (!nextModule || typeof nextModule[hooks.activate] !== 'function') {
            throw new Error('新版本里找不到 ' + hooks.activate + '()');
        }

        // 1.5) 留一份上一版模块：新版本万一在 activate 里抛错，
        //      可以把旧版重新叫起来，不至于热更完只剩一个空页面、侧边栏再也拉不出来
        let prevModule = null;
        try { prevModule = await import(jsUrl); } catch (e) { prevModule = null; }

        // 2) 旧实例卸妆：优先卸「当前真正在跑的那一份」
        //    import(jsUrl) 命中的是模块缓存里的第一份，连续热更两次就卸错人，
        //    上一份会带着自己的监听和面板继续活着，于是界面越更越乱。
        try {
            const live = window.__nqcLive;
            if (live && typeof live.disable === 'function') {
                await live.disable();
            } else {
                const oldModule = await import(jsUrl);
                const dispose = oldModule && oldModule[hooks.disable];
                if (typeof dispose === 'function') await dispose();
            }
        } catch (e) {
            console.warn('[nicoQuickCommands] 旧实例清理失败（继续装新的）', e);
        }
        // 2.5) 兜一层：把可能残留的旧面板 / 遮罩收干净，别让它们压在聊天区上
        try {
            Array.prototype.slice.call(document.querySelectorAll('#nqc-panel, #nqc-mask')).forEach(function (n) { n.remove(); });
        } catch (e) { /* 忽略 */ }

        // 3) 换样式：CSS 没变就不换。
        //    以前哪怕只改了 JS，也会插一份新的 125KB 样式再摘掉旧的，整页要重算一遍样式，
        //    白卡一下；现在先对一下指纹，没变就完全不动样式表。
        if (cssUrl) {
            const cssKey = nqrSrcKey(name);
            const cssNow = await nqrStyleSig(cssUrl);
            const cssPrev = nqrState.cssSig[cssKey];
            nqrState.cssSig[cssKey] = cssNow;
            if (!cssNow || !cssPrev || cssNow !== cssPrev) nqrSwapStyle(cssUrl, versionRaw);
        }

        // 4) 新实例上岗：挂了就把上一版叫回来，面板与手势都不至于丢
        try {
            await nextModule[hooks.activate]();
        } catch (activateErr) {
            console.warn('[nicoQuickCommands] 新版本启动失败，尝试回滚上一版', activateErr);
            let rolledBack = false;
            try {
                if (prevModule && prevModule !== nextModule && typeof prevModule[hooks.activate] === 'function') {
                    await prevModule[hooks.activate]();
                    rolledBack = true;
                }
            } catch (e2) { /* 回滚也失败就交给下面抛错 */ }
            if (rolledBack) {
                nqrTip('新版本没能启动，已回到上一版（界面可继续用）', 'bad');
                return;
            }
            throw activateErr;
        }
        // 4.5) 换代后只保留最新的一份面板与遮罩（多重面板会让聊天区看起来错位 / 被盖）
        try {
            const ps = document.querySelectorAll('#nqc-panel');
            for (let i = 1; i < ps.length; i++) ps[i].remove();
            const ms = document.querySelectorAll('#nqc-mask');
            for (let i = 1; i < ms.length; i++) ms[i].remove();
        } catch (e) { /* 忽略 */ }

        const cost = Math.round(((typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now()) - t0);
        settings.hotFav = name;
        saveSettingsDebounced();
        // 更新的是自己时，旧面板已被 destroy 移除；留个标记让新面板回到热更页
        if (String(name).indexOf('nicoQuickCommands') >= 0) {
            try { sessionStorage.setItem('nqcHotReturn', '1'); } catch (e) { /* 忽略 */ }
        }
        // 更新的是自己时，旧面板已被 destroy 移除，这里只更新得动还活着的那份界面
        nqrTip('已更新 ' + label + ' · ' + cost + 'ms', 'ok');
        nqrRenderList();
    } catch (e) {
        console.error('[nicoQuickCommands] 热更新失败', e);
        nqrTip('更新失败：' + (e && e.message ? e.message : e), 'bad');
    } finally {
        nqrState.busy = false;
        nqrMarkBusy(false);
    }
}

function nqrMarkBusy(on) {
    if (panel) panel.classList.toggle('hot-busy', !!on);
}

/* ---------- 变化监视 ---------- */

function nqrTypingRecently() {
    if (Date.now() - nqrState.lastTypeAt > 1500) return false;
    const active = document.activeElement;
    if (!active) return false;
    const tag = active.tagName;
    return tag === 'INPUT' || tag === 'TEXTAREA' || active.isContentEditable === true;
}

async function nqrSignatureOf(row) {
    const manifest = row.manifest || {};
    const files = [manifest.js, manifest.css].filter((f) => typeof f === 'string' && f);
    if (!files.length) return '';
    // js 与 css 的 HEAD 并行发，串行会让每轮轮询多等一个往返
    const parts = await Promise.all(files.map(async (file) => {
        try {
            const res = await fetch('/scripts/extensions/' + row.name + '/' + file, { method: 'HEAD', cache: 'no-store' });
            if (!res.ok) return 'x';
            return [
                res.headers.get('content-length') || '',
                res.headers.get('etag') || res.headers.get('last-modified') || '',
            ].join(':');
        } catch (e) { return 'e'; }
    }));
    return parts.join('|');
}

// 只盯「能热更的」和「上次点过的」，避免每 3 秒对所有扩展发请求
function nqrWatchRows(rows) {
    const fav = settings.hotFav || '';
    return rows.filter((r) => r.grade === 'full' || r.name === fav);
}

async function nqrPollOnce() {
    // 上一轮还没回来就跳过这一轮：网络慢的时候否则每 3 秒叠一层请求，越叠越卡
    if (nqrState.probing) return;
    nqrState.probing = true;
    try { await nqrPollBody(); }
    catch (e) { /* 静默：下一轮再试 */ }
    finally { nqrState.probing = false; }
}

async function nqrPollBody() {
    if (!settings.hotAuto) return;
    if (document.hidden || nqrState.busy) return;
    const rows = nqrState.rows.length ? nqrState.rows : await nqrDiscover();
    if (!rows.length) return;

    // 一轮里所有被监视的文件并行取签名，避免逐个往返叠加
    const targets = nqrWatchRows(rows);
    const sigs = await Promise.all(targets.map((row) => nqrSignatureOf(row)));

    for (let i = 0; i < targets.length; i++) {
        const row = targets[i];
        const sig = sigs[i];
        if (!sig) continue;
        const prev = nqrState.baselines[row.name];
        nqrState.baselines[row.name] = sig;
        if (prev === undefined || prev === sig) continue;
        if (nqrTypingRecently()) { nqrState.pending = row.name; return; }
        await nqrReload(row.name);
        return;
    }

    if (nqrState.pending) {
        const name = nqrState.pending;
        if (!nqrTypingRecently()) {
            nqrState.pending = '';
            const row = rows.find((r) => r.name === name);
            if (row) await nqrReload(name);
        }
    }
}

function nqrSeedBaselines(rows) {
    nqrWatchRows(rows).forEach((row) => {
        nqrSignatureOf(row).then((sig) => { if (sig) nqrState.baselines[row.name] = sig; });
    });
}

function nqrStartWatch() {
    nqrStopWatch();
    if (!settings.hotAuto) return;
    // 列表已经在手上就不要再拉一遍：省掉一次 30 个 manifest 请求
    if (nqrState.rows.length) {
        nqrSeedBaselines(nqrState.rows);
    } else {
        // 先取一遍基线，否则第一次轮询会把「没变」误判成「变了」
        nqrDiscover().then((rows) => {
            nqrRenderList();
            nqrSeedBaselines(rows);
        }).catch(() => { /* 读不到就等下一轮 */ });
    }
    nqrState.timer = setInterval(() => { nqrPollOnce(); }, NQR_POLL_MS);
}

function nqrStopWatch() {
    if (nqrState.timer) {
        clearInterval(nqrState.timer);
        nqrState.timer = 0;
    }
}

/* ---------- 第 4 页渲染 ---------- */

/* ---------- 扩展开关 / 删除（不用改代码、不用进酒馆设置页） ---------- */

// 当前插件自己的 id：从模块 URL 反解目录名，改名/换目录都跟着走
const NQC_SELF_ID = (function () {
    try {
        const m = String(import.meta.url).match(/\/extensions\/third-party\/([^/?#]+)/);
        if (m) return 'third-party/' + decodeURIComponent(m[1]);
    } catch (e) { /* 忽略 */ }
    return 'third-party/nicoQuickCommands-v1.6.0';
})();

function nqrIsDisabled(name) {
    try {
        const list = (extension_settings && extension_settings.disabledExtensions) || [];
        return Array.prototype.indexOf.call(list, name) >= 0;
    } catch (e) { return false; }
}

/* 不刷新的启用 / 停用：照酒馆自己的加载方式补模块与样式，再点它的 hook */
const NQR_MANUAL_LIVE = new Set();

function nqrExtUrls(name, manifest) {
    const mf = manifest || {};
    const base = '/scripts/extensions/' + name + '/';
    return {
        base: base,
        js: typeof mf.js === 'string' && mf.js ? base + mf.js : '',
        css: typeof mf.css === 'string' && mf.css ? base + mf.css : '',
    };
}

function nqrExtScript(name) {
    const base = '/scripts/extensions/' + name + '/';
    const nodes = Array.prototype.slice.call(document.querySelectorAll('script[type="module"]'));
    for (let i = 0; i < nodes.length; i++) {
        if (String(nodes[i].getAttribute('src') || '').indexOf(base) >= 0) return nodes[i];
    }
    return null;
}

function nqrExtStyles(name) {
    const base = '/scripts/extensions/' + name + '/';
    return Array.prototype.slice.call(document.querySelectorAll('link[rel="stylesheet"]')).filter(function (l) {
        return String(l.getAttribute('href') || '').indexOf(base) >= 0;
    });
}

function nqrExtLive(name) {
    return !!nqrExtScript(name) || NQR_MANUAL_LIVE.has(name);
}

async function nqrCallHook(name, manifest, which) {
    const mf = manifest || {};
    const fnName = mf.hooks && typeof mf.hooks === 'object' ? mf.hooks[which] : '';
    if (!fnName || typeof fnName !== 'string') return false;
    const u = nqrExtUrls(name, mf);
    if (!u.js) return false;
    try {
        const mod = await import(new URL(u.js, location.origin).href);
        if (!mod || typeof mod[fnName] !== 'function') return false;
        await mod[fnName]();
        return true;
    } catch (e) {
        console.warn('[nqc-mgr] ' + which + ' 失败：' + name, e);
        return false;
    }
}

// 停用：有退场钩子就当场退出；样式一律摘掉，再把这次开机时它新插进来的顶层节点收走
async function nqrExtDown(name, manifest) {
    const ran = await nqrCallHook(name, manifest, 'disable');
    nqrExtStyles(name).forEach(function (l) { try { l.remove(); } catch (e) { /* 忽略 */ } });
    const sc = nqrExtScript(name);
    if (sc) { try { sc.remove(); } catch (e) { /* 忽略 */ } }
    NQR_MANUAL_LIVE.delete(name);
    const trail = NQR_DOM_TRAIL.get(name) || [];
    trail.forEach(function (el) {
        try { if (el && el.parentNode) el.parentNode.removeChild(el); } catch (e) { /* 忽略 */ }
    });
    NQR_DOM_TRAIL.delete(name);
    return { hooked: ran, cleared: trail.length };
}

// 开的时候记一下它往 body/head 顶层插了什么，关的时候好收回去
const NQR_DOM_TRAIL = new Map();

// 启用：先补样式，再用和酒馆一样的 <script type=module> 把它拉起来
// 之前用 import() 是错的——那样页面上没有节点，之后想停根本无从下手
async function nqrExtUp(name, manifest) {
    const u = nqrExtUrls(name, manifest);
    if (!u.js) return false;
    if (nqrExtStyles(name).length === 0 && u.css) {
        const link = document.createElement('link');
        link.rel = 'stylesheet';
        link.type = 'text/css';
        link.href = u.css;
        link.setAttribute('data-nqc-mgr', '1');
        document.head.appendChild(link);
    }
    if (nqrExtScript(name)) return true;
    const bodyBefore = new Set(Array.prototype.slice.call(document.body.children));
    const headBefore = new Set(Array.prototype.slice.call(document.head.children));
    const loaded = await new Promise(function (resolve) {
        const s = document.createElement('script');
        s.type = 'module';
        s.src = u.js;
        s.setAttribute('data-nqc-mgr', '1');
        let done = false;
        const fin = function (ok) { if (done) return; done = true; resolve(ok); };
        s.addEventListener('load', function () { fin(true); });
        s.addEventListener('error', function () { try { s.remove(); } catch (e) { /* 忽略 */ } fin(false); });
        document.head.appendChild(s);
        setTimeout(function () { fin(!!nqrExtScript(name)); }, 5000);
    });
    if (!loaded) return false;
    NQR_MANUAL_LIVE.add(name);
    // 酒馆加载完脚本还会再点一次 activate 钩子，这里保持一致
    if (manifest && manifest.hooks && manifest.hooks.activate) {
        await nqrCallHook(name, manifest, 'activate');
    }
    // 有些扩展是延后往页面挂东西的，等一下再收样式和节点
    const collect = function () {
        const added = [];
        Array.prototype.slice.call(document.body.children).forEach(function (el) {
            if (!bodyBefore.has(el)) added.push(el);
        });
        Array.prototype.slice.call(document.head.children).forEach(function (el) {
            if (!headBefore.has(el) && !el.hasAttribute('data-nqc-mgr')) added.push(el);
        });
        if (added.length) NQR_DOM_TRAIL.set(name, added);
    };
    setTimeout(collect, 1200);
    return true;
}

// 点了立刻翻面，不用等刷新才知道点到了
function nqrPaintToggle(name, off) {
    try {
        if (!nqcHotListEl) return;
        const row = nqcHotListEl.querySelector('.nqc-hot-row[data-name="' + String(name).replace(/"/g, '\\"') + '"]');
        const el = row ? row.querySelector('[data-mg="toggle"]') : null;
        if (!el) return;
        el.textContent = off ? '关' : '开';
        el.classList.toggle('is-off', !!off);
    } catch (e) { /* 反馈失败不影响主流程 */ }
}

async function nqrToggleExt(name, row) {
    if (!name) return;
    if (name === NQC_SELF_ID) { nqrTip('不能关闭当前插件自己', 'bad'); return; }
    if (nqrState.busy) return;
    nqrState.busy = true;
    nqrMarkBusy(true);
    // 自己动的文件也算「外部改动」，把哨兵这几秒的 reload 吞掉，避免刚点完就整页刷新
    nqrState.pullGuardUntil = Date.now() + 12000;
    const off = nqrIsDisabled(name);
    const manifest = (row && row.manifest) || {};
    const label = (row && row.display) || name.split('/').pop();
    try {
        if (!Array.isArray(extension_settings.disabledExtensions)) extension_settings.disabledExtensions = [];
        if (off) {
            const ok = await nqrExtUp(name, manifest);
            extension_settings.disabledExtensions = extension_settings.disabledExtensions.filter((x) => x !== name);
            if (typeof saveSettings === 'function') await saveSettings();
            else saveSettingsDebounced();
            nqrPaintToggle(name, false);
            nqrTip(ok ? ('已启用 ' + label + ' · 当场生效')
                : ('已启用 ' + label + '，但它没有启动钩子，刷新一次才真正起来'), ok ? 'ok' : 'bad');
        } else {
            const r = await nqrExtDown(name, manifest);
            if (extension_settings.disabledExtensions.indexOf(name) < 0) extension_settings.disabledExtensions.push(name);
            if (typeof saveSettings === 'function') await saveSettings();
            else saveSettingsDebounced();
            nqrPaintToggle(name, true);
            const msg = r.hooked ? ('已关闭 ' + label + ' · 当场退出')
                : (r.cleared ? ('已关闭 ' + label + ' · 界面已收走，后台还留着一点，重进页面就干净了')
                    : ('已关闭 ' + label + ' · 重进页面就不再加载'));
            nqrTip(msg, 'ok');
        }
    } catch (e) {
        nqrTip('切换失败：' + (e && e.message ? e.message : e), 'bad');
    } finally {
        nqrState.busy = false;
        nqrMarkBusy(false);
    }
}

async function nqrDeleteExt(name, row) {
    if (!name) return;
    if (name === NQC_SELF_ID) { nqrTip('不能删除当前插件自己', 'bad'); return; }
    if (nqrState.busy) return;
    const short = String(name).replace(/^third-party\//, '');
    const display = (row && row.display) || short;
    const isGlobal = !!(row && row.scope === 'global');
    const ask = window.confirm(
        '删除扩展「' + display + '」？\n\n目录：' + short + '\n' +
        (isGlobal ? '这是全局扩展，需要管理员权限。\n' : '') +
        '整个目录会被直接删除，不能撤销。');
    if (!ask) return;
    nqrState.busy = true;
    nqrMarkBusy(true);
    nqrState.pullGuardUntil = Date.now() + 12000;
    try {
        // 先让它当场退场，再删目录：否则删完代码还在内存里跑
        await nqrExtDown(name, (row && row.manifest) || {});
        const res = await fetch('/api/extensions/delete', {
            method: 'POST',
            headers: getRequestHeaders(),
            body: JSON.stringify({ extensionName: short, global: isGlobal }),
        });
        if (!res.ok) {
            const txt = await res.text();
            throw new Error(String(txt || ('HTTP ' + res.status)).slice(0, 90));
        }
        if (Array.isArray(extension_settings.disabledExtensions)) {
            extension_settings.disabledExtensions = extension_settings.disabledExtensions.filter((x) => x !== name);
        }
        nqrState.rows = nqrState.rows.filter((r) => r.name !== name);
        NQR_MANUAL_LIVE.delete(name);
        nqrRenderList();
        nqrTip('已删除 ' + display + ' · 目录已移除，当场生效', 'ok');
    } catch (e) {
        nqrTip('删除失败：' + (e && e.message ? e.message : e), 'bad');
    } finally {
        nqrState.busy = false;
        nqrMarkBusy(false);
    }
}

function nqrGradeLabel(grade) {
    if (grade === 'full') return '热更';
    if (grade === 'css') return '仅样式';
    return '需刷新';
}

function nqrVisibleRows() {
    const q = nqrState.filter.trim().toLowerCase();
    if (!q) return nqrState.rows;
    return nqrState.rows.filter((row) =>
        row.display.toLowerCase().indexOf(q) >= 0 || row.name.toLowerCase().indexOf(q) >= 0);
}

function nqrRenderList() {
    if (!nqcHotListEl) return;
    const keepTop = nqcHotListEl.scrollTop;
    nqcHotListEl.textContent = '';

    if (!nqrState.loaded) {
        nqcHotListEl.appendChild(nqrEl('div', 'nqc-hot-empty', '读取扩展列表…'));
        return;
    }

    const rows = nqrVisibleRows();
    if (!rows.length) {
        nqcHotListEl.appendChild(nqrEl('div', 'nqc-hot-empty', '没有匹配的扩展'));
        return;
    }

    const frag = document.createDocumentFragment();
    rows.forEach((row) => {
        const item = nqrEl('div', 'nqc-hot-row' + (row.grade === 'none' ? ' is-locked' : ''));
        item.dataset.name = row.name;

        const main = nqrEl('div', 'nqc-hot-main');
        const line = nqrEl('div', 'nqc-hot-nm');
        line.appendChild(nqrEl('span', 'nqc-hot-nm-txt', row.display));
        line.appendChild(nqrEl('span', 'nqc-hot-chip is-' + row.grade, nqrGradeLabel(row.grade)));
        if (row.name === settings.hotFav) line.appendChild(nqrEl('span', 'nqc-hot-chip is-fav', '常用'));

        main.appendChild(line);
        main.appendChild(nqrEl('div', 'nqc-hot-sub',
            row.name.replace(/^third-party\//, '') + (row.version ? ' · v' + row.version : '')));

        item.appendChild(main);
        const srcNow = nqrSrcOf(row.name);
        const srcBtn = nqrEl('span', 'nqc-hot-chip is-src' + (srcNow ? ' on' : ''), srcNow ? 'GH' : '源');
        srcBtn.setAttribute('data-src', '1');
        srcBtn.title = srcNow ? ('GitHub：' + srcNow + '（点击修改）') : '绑定 GitHub 仓库，绑好后点这一行会先拉取再热更';
        item.appendChild(srcBtn);
        /* 开关 / 删除：不用改代码、不用开酒馆设置页，点完自动刷新一次 */
        if (row.name !== NQC_SELF_ID) {
            const off = nqrIsDisabled(row.name);
            const pw = nqrEl('span', 'nqc-hot-mg' + (off ? ' is-off' : ''), off ? '关' : '开');
            pw.setAttribute('data-mg', 'toggle');
            pw.title = off ? '当前已禁用 · 点一下启用（点完自动刷新）' : '当前已启用 · 点一下禁用（点完自动刷新）';
            item.appendChild(pw);
            const del = nqrEl('span', 'nqc-hot-mg is-del', '删');
            del.setAttribute('data-mg', 'delete');
            del.title = '删除这个扩展的整个目录，不能撤销';
            item.appendChild(del);
        }
        item.appendChild(nqrEl('span', 'nqc-hot-act',
            row.grade === 'none' ? '刷新' : (row.grade === 'full' ? '更新' : '换样式')));
        frag.appendChild(item);
    });
    nqcHotListEl.appendChild(frag);
    nqcHotListEl.scrollTop = keepTop;
}

// 只绑一次：元素引用 + 事件委托
function nqcMountHotView() {
    nqcHotView = panel ? panel.querySelector('#nqc-hot') : null;
    nqcHotListEl = panel ? panel.querySelector('#nqc-hot-list') : null;
    nqcHotFilterEl = panel ? panel.querySelector('#nqc-hot-filter') : null;
    nqcHotAutoEl = panel ? panel.querySelector('#nqc-hot-auto') : null;
    nqcHotTipEl = panel ? panel.querySelector('#nqc-hot-tip') : null;

    // 输入时推迟自动重载，避免打断正在打字的人（全局只挂一个）
    if (!nqcHotTypeHandler) {
        nqcHotTypeHandler = function () { nqrState.lastTypeAt = Date.now(); };
        try { document.addEventListener('input', nqcHotTypeHandler, true); } catch (e) { nqcHotTypeHandler = null; }
    }

    if (nqcHotAutoEl) {
        nqcHotAutoEl.checked = !!settings.hotAuto;
        nqcHotAutoEl.addEventListener('change', () => {
            settings.hotAuto = !!nqcHotAutoEl.checked;
            saveSettingsDebounced();
            if (settings.hotAuto) {
                nqrStartWatch();
                nqrTip('已开启自动监视 · 改完文件自动换上');
            } else {
                nqrStopWatch();
                nqrTip('已关闭自动监视');
            }
        });
    }

    if (nqcHotFilterEl) {
        nqcHotFilterEl.addEventListener('input', () => {
            nqrState.filter = nqcHotFilterEl.value || '';
            nqrRenderList();
        });
    }

    if (nqcHotListEl) {
        nqcHotListEl.addEventListener('click', (e) => {
            const row = e.target && e.target.closest ? e.target.closest('.nqc-hot-row') : null;
            if (!row || !row.dataset.name) return;
            e.stopPropagation();
            const mgHit = (e.target && e.target.closest) ? e.target.closest('[data-mg]') : null;
            if (mgHit) {
                const act = mgHit.getAttribute('data-mg');
                const rowData = nqrState.rows.find((r) => r.name === row.dataset.name);
                if (act === 'toggle') nqrToggleExt(row.dataset.name, rowData);
                else if (act === 'delete') nqrDeleteExt(row.dataset.name, rowData);
                return;
            }
            const srcHit = (e.target && e.target.closest) ? e.target.closest('[data-src]') : null;
            if (srcHit) {
                const cur = nqrSrcOf(row.dataset.name);
                const v = window.prompt('填 GitHub 仓库（owner/repo），留空取消绑定：', cur || '');
                if (v === null) return;
                nqrSetSrc(row.dataset.name, v);
                nqrRenderList();
                const now = nqrSrcOf(row.dataset.name);
                nqrTip(now ? ('已绑定 ' + now) : '已取消绑定', 'ok');
                return;
            }
            nqrReload(row.dataset.name);
        });
    }

    const scanBtn = panel ? panel.querySelector('#nqc-hot-scan') : null;
    if (scanBtn) {
        scanBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            nqrState.loaded = false;
            nqrRenderList();
            nqrDiscover(true).then(() => {
                nqrRenderList();
                nqrTip('已重新扫描 ' + nqrState.rows.length + ' 个扩展', 'ok');
            }).catch(() => nqrTip('扫描失败', 'bad'));
        });
    }

    // 全部样式：只换 <link>，不重建任何 DOM，一次把改过的 CSS 全刷掉
    const allBtn = panel ? panel.querySelector('#nqc-hot-all') : null;
    if (allBtn) {
        allBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            if (!nqrState.rows.length) { nqrTip('先扫描一次扩展列表', 'bad'); return; }
            let n = 0;
            nqrState.rows.forEach((row) => {
                const mf = row.manifest || {};
                if (!mf.css || typeof mf.css !== 'string') return;
                nqrSwapStyle('/scripts/extensions/' + row.name + '/' + mf.css, String(Date.now()));
                n++;
            });
            nqrTip(n ? ('已刷新 ' + n + ' 个扩展的样式') : '没有可刷新的样式', n ? 'ok' : 'bad');
        });
    }
}

// 首次进入第 4 页才读扩展列表，不拖慢面板打开
function nqcRenderHotView() {
    if (!nqcHotView) return;
    if (nqrState.loaded) { nqrRenderList(); return; }
    nqrRenderList();
    if (nqrState.loading) return; // 来回切页不重复请求
    nqrState.loading = true;
    nqrDiscover().then(() => {
        nqrRenderList();
        if (settings.hotAuto) nqrSeedBaselines(nqrState.rows);
    }).catch(() => { /* 失败留给手动重扫 */ }).finally(() => { nqrState.loading = false; });
}

function nqrDestroy() {
    nqrStopWatch();
    if (nqcHotTypeHandler) {
        try { document.removeEventListener('input', nqcHotTypeHandler, true); } catch (e) { /* 忽略 */ }
        nqcHotTypeHandler = null;
    }
    nqrState.busy = false;
    nqrState.pending = '';
    nqrState.baselines = Object.create(null);
    nqcHotView = null;
    nqcHotListEl = null;
    nqcHotFilterEl = null;
    nqcHotAutoEl = null;
    nqcHotTipEl = null;
}

// ============================================================
// 第 5 页 · 美化改色
// 读取当前美化：十个标准主题色 + custom_css 里的全部颜色锚点
// 按模块分组列出，点色块改色，改动只作用于所选范围并实时注入
// ============================================================
let nqcColorView = null;
let nqcColorListEl = null;
let nqcColorNameEl = null;
let nqcColorSubEl = null;
let nqcColorFilterEl = null;
let nqcColorTipEl = null;

const NQC_COLOR_STD = [
    { k: 'main_text_color', name: '正文文字', v: '--SmartThemeBodyColor' },
    { k: 'italics_text_color', name: '斜体文字', v: '--SmartThemeEmColor' },
    { k: 'underline_text_color', name: '下划线', v: '--SmartThemeUnderlineColor' },
    { k: 'quote_text_color', name: '引用文字', v: '--SmartThemeQuoteColor' },
    { k: 'blur_tint_color', name: '面板底色', v: '--SmartThemeBlurTintColor' },
    { k: 'chat_tint_color', name: '聊天底色', v: '--SmartThemeChatTintColor' },
    { k: 'user_mes_blur_tint_color', name: '我的气泡', v: '--SmartThemeUserMesBlurTintColor' },
    { k: 'bot_mes_blur_tint_color', name: '对方气泡', v: '--SmartThemeBotMesBlurTintColor' },
    { k: 'shadow_color', name: '阴影色', v: '--SmartThemeShadowColor' },
    { k: 'border_color', name: '描边色', v: '--SmartThemeBorderColor' },
];

const NQC_COLOR_MODS = [
    ['开屏', /#loader|splash|#load-spinner/i],
    ['顶栏', /#top-bar|#top-settings|top-settings-holder|#user-settings|#logo|#nav-toggle|#nav-|#online_status/i],
    ['聊天气泡', /\.mes_block|\.mes_text|\.mesbubble|\.mes_bias|\.mes_text_edit|#chat\s+\.mes(::?before|::?after)?\s*$/i],
    ['聊天楼层', /#chat\b|\.mes\b|\.mes_\b|mesavatar|mesid|mes_block|mes_text|mes_buttons|#chat_form|#message/i],
    ['输入条', /#send_form|#send_holder|#form_sheld|#qr--|#send_textarea|#leftsendform|#rightsendform|#nonqrformitems|#send_but|#options_button|#option_|#extensionsmenu|#extensions_settings|#char-management/i],
    ['角色卡', /avatar|character|\.card\b|#rm_|#right-nav-panel|#persona/i],
    ['侧栏抽屉', /#left-nav-panel|drawer|#worldinfo|#world_|#bg_menu|#sys-|#logs|#bookmark/i],
    ['菜单弹窗', /dialog|popup|toastr|#toast-container|#ctx-|select2|#character_popup|options-content|menu_button/i],
    ['欢迎页', /welcomepanel|recentchat|\.rcg-|#welcome/i],
    ['滑条控件', /input\[type="range"\]|\.neo-range|input\[type="number"\]|::-webkit-slider|::-moz-range/i],
    ['滚动条', /scrollbar/i],
    ['全局底色', /^(html|body|:root|\*)(\s*,\s*(html|body|:root|\*))*\s*$/i],
];

// 选择器 → 这块颜色管界面哪一块（给色块下面那行小字用）
// 顺序＝优先级：越具体的 id 越靠前，menu_button 这种到处都在的类名放到最后兜底
const NQC_COLOR_USE = [
    [/user_mes/i, '我的气泡'],
    [/bot_mes/i, '对方气泡'],
    [/mes_text|message_text/i, '气泡正文'],
    [/mes_edit|mes_buttons|mes_button/i, '消息按钮'],
    [/mesid|mesIDDisplay|mes_timer|tokenCounter/i, '楼层信息'],
    [/mes_block|mes_bias/i, '气泡底'],
    [/ch_name|name_text|timestamp/i, '角色名时间'],
    [/avatar/i, '头像'],
    [/send_textarea|#send_text/i, '输入框'],
    [/send_but|#send_button/i, '发送键'],
    [/qr--|quick.?repl/i, '快捷回复'],
    [/extensionsmenu|#options_button|#option_|extensions_settings|char-management/i, '魔法棒菜单'],
    [/leftsendform|rightsendform|nonqrformitems|send_form|send_holder|form_sheld|qr--bar/i, '输入条'],
    [/#top-bar|#top-settings|top-settings-holder|top-bar|nav-toggle|online_status|#logo|#user-settings/i, '顶栏'],
    [/left-nav-panel|drawer|worldinfo|bg_menu|#logs|bookmark/i, '侧栏抽屉'],
    [/right-nav-panel|#rm_|persona|character_popup|avatar_crop/i, '角色面板'],
    [/welcomepanel|recentchat|rcg-/i, '欢迎页'],
    [/dialog|popup|toastr|select2|ctx-|options-content/i, '弹窗'],
    [/loader|splash/i, '开屏'],
    [/scrollbar/i, '滚动条'],
    [/#chat\s+\.mes(::?before|::?after)?\s*$/i, '气泡底'],
    [/#chat\b|\.mes\b/i, '聊天区'],
];

// 模块名的兜底归组用：只有整条选择器就是 html / body / :root 才算全局底色
const NQC_GLOBAL_SEL = /^(html|body|:root|\*)(\s*,\s*(html|body|:root|\*))*\s*$/i;

function nqcColorUse(sel, modName) {
    const s = String(sel || '').trim();
    for (let i = 0; i < NQC_COLOR_USE.length; i++) {
        if (NQC_COLOR_USE[i][0].test(s)) return NQC_COLOR_USE[i][1];
    }
    if (NQC_GLOBAL_SEL.test(s)) return '全局底色';
    if (/range|neo-range/i.test(s)) return '滑条';
    if (/button|menu_button/i.test(s)) return '按钮';
    return modName && modName !== '其他' ? modName : '其他元素';
}

let nqcColorState = {
    loaded: false,
    theme: '',
    css: '',
    tokens: [],
    mods: [],
    open: { '主题色': true },
    expand: Object.create(null),
    filter: '',
    undo: [],
    edit: null,
    editNext: '',
    pendingText: '',
    previewTimer: 0,
    snapTokens: null,
    snapCss: '',
    snapStd: '',
};

function nqcColorPU() {
    try {
        const ctx = nqcGetContext();
        if (!ctx) return null;
        return ctx.powerUserSettings || ctx.power_user || null;
    } catch (e) {
        return null;
    }
}

function nqcColorNum(v, base) {
    const s = String(v || '').trim();
    if (!s) return base;
    if (s.charAt(s.length - 1) === '%') return parseFloat(s) / 100 * base;
    const n = parseFloat(s);
    return isNaN(n) ? base : n;
}

function nqcColorParse(str) {
    const s = String(str || '').trim().toLowerCase();
    let m;
    if ((m = /^#([0-9a-f]{3,8})$/.exec(s))) {
        const h = m[1];
        if (h.length === 3 || h.length === 4) {
            return {
                r: parseInt(h.charAt(0) + h.charAt(0), 16),
                g: parseInt(h.charAt(1) + h.charAt(1), 16),
                b: parseInt(h.charAt(2) + h.charAt(2), 16),
                a: h.length === 4 ? parseInt(h.charAt(3) + h.charAt(3), 16) / 255 : 1,
            };
        }
        if (h.length === 6 || h.length === 8) {
            return {
                r: parseInt(h.slice(0, 2), 16),
                g: parseInt(h.slice(2, 4), 16),
                b: parseInt(h.slice(4, 6), 16),
                a: h.length === 8 ? parseInt(h.slice(6, 8), 16) / 255 : 1,
            };
        }
        return null;
    }
    if ((m = /^rgba?\(([^)]*)\)$/.exec(s))) {
        const p = m[1].split(/[,\/\s]+/).filter(function (x) { return x !== ''; });
        if (p.length < 3) return null;
        return {
            r: Math.round(nqcColorNum(p[0], 255)),
            g: Math.round(nqcColorNum(p[1], 255)),
            b: Math.round(nqcColorNum(p[2], 255)),
            a: p.length > 3 ? Math.max(0, Math.min(1, nqcColorNum(p[3], 1))) : 1,
        };
    }
    return null;
}

function nqcColorKey(str) {
    const c = nqcColorParse(str);
    if (!c) return String(str || '').trim().toLowerCase();
    return 'rgba(' + c.r + ',' + c.g + ',' + c.b + ',' + (Math.round(c.a * 100) / 100) + ')';
}

function nqcColorHex(c) {
    const h = function (n) {
        const v = Math.max(0, Math.min(255, Math.round(n))).toString(16);
        return v.length < 2 ? '0' + v : v;
    };
    return '#' + h(c.r) + h(c.g) + h(c.b);
}

function nqcColorText(c, forceRgba) {
    const a = Math.round(c.a * 100) / 100;
    if (!forceRgba && a >= 1) return nqcColorHex(c);
    if (a >= 1) return 'rgba(' + c.r + ', ' + c.g + ', ' + c.b + ', 1)';
    return 'rgba(' + c.r + ', ' + c.g + ', ' + c.b + ', ' + a + ')';
}

function nqcClrRgba(c) {
    return 'rgba(' + c.r + ',' + c.g + ',' + c.b + ',' + (Math.round(c.a * 100) / 100) + ')';
}

function nqcColorBucket(sel) {
    const s = String(sel || '');
    for (let i = 0; i < NQC_COLOR_MODS.length; i++) {
        if (NQC_COLOR_MODS[i][1].test(s)) return NQC_COLOR_MODS[i][0];
    }
    return '其他';
}

// 扫描一段 CSS：返回每个颜色字面量的位置、所属规则块与模块
function nqcColorTokens(css) {
    const res = [];
    if (!css) return res;
    const blocks = [];
    const stack = [];
    let selStart = 0;
    for (let i = 0; i < css.length; i++) {
        const ch = css.charAt(i);
        if (ch === '{') {
            const raw = css.slice(selStart, i).replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s+/g, ' ').trim();
            const blk = { s: i + 1, e: css.length, sel: raw.length > 900 ? raw.slice(0, 900) : raw };
            blocks.push(blk);
            stack.push(blk);
        } else if (ch === '}') {
            const b = stack.pop();
            if (b) b.e = i;
            selStart = i + 1;
        } else if (ch === ';' && !stack.length) {
            selStart = i + 1;
        }
    }
    const re = /#[0-9a-fA-F]{3,8}\b|rgba?\([^)]*\)|hsla?\([^)]*\)/g;
    let m;
    while ((m = re.exec(css))) {
        const s = m.index;
        const e = s + m[0].length;
        let hit = null;
        for (let k = blocks.length - 1; k >= 0; k--) {
            if (blocks[k].s <= s && blocks[k].e >= e) { hit = blocks[k]; break; }
        }
        res.push({ s: s, e: e, raw: m[0], key: nqcColorKey(m[0]), mod: nqcColorBucket(hit ? hit.sel : ''), sel: hit ? hit.sel : '' });
    }
    return res;
}

// 把 tokens 归成「模块 → 颜色」两层
function nqcColorGroup(tokens) {
    const map = Object.create(null);
    const order = [];
    tokens.forEach(function (t) {
        let g = map[t.mod];
        if (!g) {
            g = map[t.mod] = { name: t.mod, items: Object.create(null), count: 0 };
            order.push(t.mod);
        }
        g.count++;
        let it = g.items[t.key];
        if (!it) it = g.items[t.key] = { key: t.key, text: '', count: 0, sels: [], use: '' };
        it.count++;
        if (t.sel) {
            if (!it.use) it.use = nqcColorUse(t.sel, t.mod);
            if (it.sels.length < 4 && it.sels.indexOf(t.sel) < 0) it.sels.push(t.sel);
        }
        if (!it.text) {
            const c = nqcColorParse(t.key);
            it.text = c ? nqcColorText(c) : t.key;
        }
    });
    const fixed = NQC_COLOR_MODS.map(function (x) { return x[0]; }).concat(['其他']);
    order.sort(function (a, b) { return fixed.indexOf(a) - fixed.indexOf(b); });
    return order.map(function (n) { return map[n]; });
}

// 只在指定范围内把某个颜色换成新值；mod 为空表示整个主题
function nqcColorReplace(src, targetKey, text, mod, tokens) {
    const list = (tokens || nqcColorTokens(src)).filter(function (t) {
        return t.key === targetKey && (!mod || t.mod === mod);
    });
    let out = src;
    for (let i = list.length - 1; i >= 0; i--) {
        out = out.slice(0, list[i].s) + text + out.slice(list[i].e);
    }
    return { css: out, n: list.length };
}

function nqcColorReadCss() {
    const pu = nqcColorPU();
    if (pu && typeof pu.custom_css === 'string' && pu.custom_css) return pu.custom_css;
    const el = document.getElementById('custom-style');
    return el ? (el.textContent || '') : '';
}

function nqcColorReadStd(key) {
    const pu = nqcColorPU();
    if (pu && pu[key]) return String(pu[key]);
    const def = NQC_COLOR_STD.filter(function (x) { return x.k === key; })[0];
    if (def) {
        try {
            const v = getComputedStyle(document.documentElement).getPropertyValue(def.v).trim();
            if (v) return v;
        } catch (e) { /* 读不到就用兜底 */ }
    }
    return 'rgba(0, 0, 0, 1)';
}

function nqcColorInject(css) {
    let el = document.getElementById('custom-style');
    if (!el) {
        el = document.createElement('style');
        el.id = 'custom-style';
        document.head.appendChild(el);
    }
    el.textContent = css;
    // 复刻界面跟着一起变，拖滑条时能直接看到
    if (nqcMockState.frame) window.requestAnimationFrame(nqcMockSync);
}

function nqcColorSave() {
    try {
        const ctx = nqcGetContext();
        if (ctx && typeof ctx.saveSettingsDebounced === 'function') ctx.saveSettingsDebounced();
    } catch (e) { /* 忽略 */ }
}

function nqcColorSetVar(key, text) {
    const def = NQC_COLOR_STD.filter(function (x) { return x.k === key; })[0];
    if (!def) return;
    const root = document.documentElement;
    try {
        root.style.setProperty(def.v, text);
        if (key === 'main_text_color') {
            const c = nqcColorParse(text);
            if (c) {
                root.style.setProperty('--SmartThemeCheckboxBgColorR', String(c.r));
                root.style.setProperty('--SmartThemeCheckboxBgColorG', String(c.g));
                root.style.setProperty('--SmartThemeCheckboxBgColorB', String(c.b));
                root.style.setProperty('--SmartThemeCheckboxBgColorA', String(Math.round(c.a * 100) / 100));
            }
        }
        if (key === 'blur_tint_color') {
            const meta = document.querySelector('meta[name="theme-color"]');
            if (meta) meta.setAttribute('content', text);
        }
    } catch (e) { /* 忽略 */ }
}

function nqcColorTip(msg) {
    if (!nqcColorTipEl) return;
    nqcColorTipEl.textContent = msg;
}

function nqcColorCv(tag, cls, text) {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text != null) el.textContent = text;
    return el;
}

function nqcColorChip(kind, key, text, count, label, use, sel) {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'nqc-cl-chip';
    chip.setAttribute('data-kind', kind);
    chip.setAttribute('data-key', key);
    chip.title = (use ? use + ' · ' : '') + (label || text) + (count > 1 ? ' · ' + count + ' 处' : '');
    const sw = document.createElement('span');
    sw.className = 'nqc-cl-sw';
    const c = nqcColorParse(text);
    sw.style.background = c ? nqcClrRgba(c) : text;
    chip.appendChild(sw);
    const tw = nqcColorCv('span', 'nqc-cl-tw');
    tw.appendChild(nqcColorCv('span', 'nqc-cl-tx', label || text));
    if (use) tw.appendChild(nqcColorCv('span', 'nqc-cl-use', use));
    chip.appendChild(tw);
    if (count > 1) chip.appendChild(nqcColorCv('span', 'nqc-cl-n', String(count)));
    chip.addEventListener('click', function (e) {
        e.stopPropagation();
        if (chip.classList.contains('on')) {
            nqcColorCloseEditor(true);
            return;
        }
        const hitUse = chip.getAttribute('data-hit-use') || '';
        if (hitUse) chip.removeAttribute('data-hit-use');
        nqcColorOpenEditor({
            kind: kind,
            key: key,
            mod: kind === 'css' ? label2mod(chip) : '',
            label: label || text,
            value: text,
            use: hitUse || use || '',
            count: count || 0,
            sel: sel || '',
        }, chip);
    });
    return chip;
}

function label2mod(chip) {
    const sec = chip.closest ? chip.closest('.nqc-cl-mod') : null;
    return sec ? (sec.getAttribute('data-mod') || '') : '';
}

function nqcColorSection(modName, cnt, open, body) {
    const sec = document.createElement('div');
    sec.className = 'nqc-cl-mod' + (open ? ' open' : '');
    sec.setAttribute('data-mod', modName);
    const hd = document.createElement('button');
    hd.type = 'button';
    hd.className = 'nqc-cl-hd';
    hd.appendChild(nqcColorCv('span', 'nqc-cl-nm', modName));
    hd.appendChild(nqcColorCv('span', 'nqc-cl-cnt', String(cnt)));
    const ar = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    ar.setAttribute('viewBox', '0 0 24 24');
    ar.setAttribute('fill', 'none');
    ar.setAttribute('stroke', 'currentColor');
    ar.setAttribute('stroke-width', '1.9');
    ar.setAttribute('stroke-linecap', 'round');
    ar.setAttribute('class', 'nqc-cl-ar');
    const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    p.setAttribute('d', 'M9 6l6 6-6 6');
    ar.appendChild(p);
    hd.appendChild(ar);
    hd.addEventListener('click', function () {
        nqcColorState.open[modName] = !sec.classList.contains('open');
        sec.classList.toggle('open');
    });
    sec.appendChild(hd);
    const wrap = document.createElement('div');
    wrap.className = 'nqc-cl-body';
    wrap.appendChild(body);
    sec.appendChild(wrap);
    return sec;
}

/* ================= 界面复刻 =================
 * 在面板里开一个 iframe，把酒馆自己的 style.css + 当前美化的 custom-style 原样塞进去，
 * 再把真实聊天楼层与输入条的 DOM 克隆进来——所以它就是「一比一」的样子，
 * 点界面上的任意一块，就展开那块颜色的滑条。
 */
var nqcMockState = { frame: null, doc: null, css: '', builtFor: '', hl: null };

var NQC_MOCK_LINKS = [
    'style.css',
    'css/st-tailwind.css',
    'css/fontawesome.min.css',
    'css/solid.min.css',
    'css/mobile-styles.css',
    'webfonts/NotoSans/stylesheet.css'
];

// 酒馆把主题变量、字号缩放(--fontScale)这些写在 :root 上。
// CSSOM 在扩展里遍历不到（规则读不出声明），所以按固定清单把实时值抄过去：
// 字号缩放、模糊强度、阴影宽度、字体、气泡右侧留白、头像高度这些决定了「长得像不像」
var NQC_MOCK_VARS = [
    '--fontScale', '--mainFontFamily', '--monoFontFamily', '--mainFontSize',
    '--blurStrength', '--shadowWidth', '--mes-right-spacing', '--avatar-base-height',
    '--SmartThemeBlurTintColor', '--SmartThemeChatTintColor'
];

function nqcMockRootCss() {
    var cs = getComputedStyle(document.documentElement);
    var out = '';
    NQC_MOCK_VARS.forEach(function (n) {
        var v = '';
        try { v = cs.getPropertyValue(n).trim(); } catch (e) { v = ''; }
        if (v) out += n + ':' + v + ';';
    });
    NQC_COLOR_STD.forEach(function (def) {
        var v = '';
        try { v = nqcColorReadStd(def.k); } catch (e) { v = ''; }
        if (v) out += def.v + ':' + v + ';';
    });
    // 必须用 :root，写 html 会被 style.css 里 :root 的声明压过去（字号就变回 100%）
    return out ? ':root{' + out + '}' : '';
}

function nqcMockFallbackMes(user) {
    var name = user ? '你' : 'Assistant';
    var txt = user ? '……我也是，先在门口等你。' : '灯还亮着，进来吧。';
    return '<div class="mes" is_user="' + (user ? 'true' : 'false') + '" is_system="false">' +
        '<div class="mesAvatarWrapper"><div class="avatar"><img src="img/five.png" alt=""></div></div>' +
        '<div class="mes_block"><div class="ch_name flex-container"><span class="name_text">' + name + '</span>' +
        '<small class="timestamp">10:10 PM</small></div>' +
        '<div class="mes_text">' + txt + '</div></div></div>';
}

// 拿真实楼层克隆两屏：一条对方、一条我的
function nqcMockBody() {
    var chat = document.getElementById('chat');
    var list = chat ? chat.querySelectorAll('.mes') : [];
    var ai = null;
    var i;
    for (i = list.length - 1; i >= 0; i--) {
        if (list[i].getAttribute('is_user') !== 'true') { ai = list[i]; break; }
    }
    if (!ai && list.length) ai = list[0];

    var aiHtml = '';
    var meHtml = '';
    nqcMockState.fallback = false;
    if (ai) {
        var a = ai.cloneNode(true);
        aiHtml = a.outerHTML;
        var u = ai.cloneNode(true);
        u.setAttribute('is_user', 'true');
        u.setAttribute('is_system', 'false');
        var nm = u.querySelector('.name_text');
        if (nm) nm.textContent = '你';
        var tx = u.querySelector('.mes_text');
        if (tx) tx.innerHTML = '……我也是，先在门口等你。';
        meHtml = u.outerHTML;
    } else {
        nqcMockState.fallback = true;
        aiHtml = nqcMockFallbackMes(false);
        meHtml = nqcMockFallbackMes(true);
    }

    var f = document.getElementById('send_form');
    var formHtml = '';
    if (f) {
        var fc = f.cloneNode(true);
        Array.prototype.forEach.call(fc.querySelectorAll('#qr--bar, .qr--buttons'), function (n) {
            if (n.parentNode) n.parentNode.removeChild(n);
        });
        Array.prototype.forEach.call(fc.querySelectorAll('[id^="script_container_"]'), function (n) {
            if (n.parentNode) n.parentNode.removeChild(n);
        });
        formHtml = fc.outerHTML;
    }

    // 手机宽度下酒馆没有独立顶栏，硬塞一条空 div 只会误导，就不放了
    return '<div id="chat">' + aiHtml + meHtml + '</div>' +
        '<div id="form_sheld">' + formHtml + '</div>';
}

function nqcMockHtml() {
    var links = NQC_MOCK_LINKS.map(function (h) {
        return '<link rel="stylesheet" href="' + h + '">';
    }).join('');
    var fit = [
        'html,body{margin:0;padding:0;height:100%;background:transparent;overflow:hidden}',
        '#sheld{position:relative!important;inset:auto!important;margin:0!important;width:100%!important;',
        'height:100%!important;max-height:100%!important;border-radius:0!important;box-shadow:none!important;',
        'display:flex!important;flex-direction:column;min-height:0}',
        'body>#chat,#sheld>#chat{flex:1 1 auto!important;min-height:0;overflow-y:auto!important;height:auto!important}',
        '#sheld>#form_sheld{flex:0 0 auto}',
        '#chat .mes{margin-left:0!important;margin-right:0!important}',
        '.nqc-hl{outline:2px solid #0a84ff!important;outline-offset:-2px!important;border-radius:6px}',
        '*{cursor:pointer!important}'
    ].join('');
    var pull = [
        '(function(){',
        'var last="",lastV="";',
        'var vars=' + JSON.stringify(NQC_MOCK_VARS) + ';',
        'function varsCss(){',
        '  var cs=parent.getComputedStyle(parent.document.documentElement),o="";',
        '  for(var i=0;i<vars.length;i++){var v="";try{v=(cs.getPropertyValue(vars[i])||"").trim();}catch(e){}if(v)o+=vars[i]+":"+v+";";}',
        '  return o;',
        '}',
        'function pull(){',
        '  try{',
        '    var s=parent.document.getElementById("custom-style"),c=s?s.textContent:"";',
        '    var t=document.getElementById("nqc-m-theme");',
        '    if(t&&c&&c!==last){last=c;t.textContent=c;}',
        '    var v=varsCss(),r=document.getElementById("nqc-m-root");',
        '    if(r&&v&&v!==lastV){lastV=v;r.textContent=":root{"+v+"}";}',
        '  }catch(e){}',
        '}',
        'setInterval(pull,350);pull();',
        '})();'
    ].join('');
    return '<!doctype html><html><head><meta charset="utf-8">' + links +
        '<style id="nqc-m-root">' + nqcMockRootCss() + '</style>' +
        '<style id="nqc-m-theme"></style>' +
        '<style id="nqc-m-fit">' + fit + '</style>' +
        '</head><body><div id="sheld">' + nqcMockBody() + '</div>' +
        '<script>' + pull + '<\/script></body></html>';
}

function nqcMockKey() {
    var n = document.getElementById('nqc-cl-name');
    return (n ? n.textContent : '') + '|' + Date.now();
}

function nqcMockSync() {
    var st = nqcMockState;
    if (!st.doc) return;
    var live = document.getElementById('custom-style');
    var css = live ? live.textContent : '';
    var el = st.doc.getElementById('nqc-m-theme');
    if (!el || css === st.css) return;
    st.css = css;
    el.textContent = css;
}

// 酒馆设置（字号缩放之类）可能比面板晚就绪，起来后再补一次变量
function nqcMockSyncVars() {
    var st = nqcMockState;
    if (!st.doc) return;
    var el = st.doc.getElementById('nqc-m-root');
    var css = nqcMockRootCss();
    if (el && css && el.textContent !== css) el.textContent = css;
}

function nqcMockEnsure() {
    var box = document.getElementById('nqc-cl-mock');
    if (!box) return;
    if (!nqcMockState.frame) {
        if (!box.clientWidth) return;
        nqcMockBuild();
        return;
    }
    // 上次建的时候聊天还是空的（只有占位气泡），等真的有楼层了再换真身
    if (nqcMockState.fallback && !nqcColorState.edit) {
        var chat = document.getElementById('chat');
        if (chat && chat.querySelector('.mes')) {
            nqcMockBuild();
            return;
        }
    }
    // 面板宽度变了（转屏/窗口缩放）就把复刻的视口一起改，别让它按旧宽度排版
    var w = box.clientWidth;
    if (w && Math.abs((parseFloat(nqcMockState.frame.style.width) || 0) - w) > 2) {
        nqcMockState.frame.style.width = w + 'px';
    }
    nqcMockSync();
}

function nqcMockReset() {
    var st = nqcMockState;
    st.css = '';
    st.builtFor = '';
    if (st.frame) nqcMockBuild();
}

function nqcMockBuild() {
    var st = nqcMockState;
    var box = document.getElementById('nqc-cl-mock');
    if (!box) return;
    var w = box.clientWidth || 320;
    if (st.frame) {
        if (st.frame.parentNode) st.frame.parentNode.removeChild(st.frame);
        st.frame = null;
        st.doc = null;
    }
    var fr = document.createElement('iframe');
    fr.className = 'nqc-cl-mockf';
    fr.setAttribute('scrolling', 'no');
    fr.setAttribute('title', '当前美化界面预览（可点击改色）');
    fr.style.width = w + 'px';
    box.appendChild(fr);
    st.frame = fr;
    try {
        var d = fr.contentDocument;
        d.open();
        d.write(nqcMockHtml());
        d.close();
        st.doc = d;
    } catch (e) {
        return;
    }
    st.css = '';
    nqcMockSync();
    nqcMockBind(d);
    try { nqcPickBind(d); if (nqcPick.on) nqcPickBuild(); } catch (e) { }
    setTimeout(nqcMockSyncVars, 1200);
    // 滚到最新一条
    try {
        var c = d.getElementById('chat');
        if (c) c.scrollTop = c.scrollHeight;
    } catch (e) { /* 忽略 */ }
}

function nqcMockBind(d) {
    if (!d || d.__nqcBound) return;
    d.__nqcBound = true;
    d.addEventListener('click', function (e) {
        var t = e.target;
        var hit = nqcMockResolve(t, d);
        if (!hit) return;
        e.preventDefault();
        e.stopPropagation();
        nqcMockHighlight(hit.el);
        // 用真正点到的那个节点算颜色：命中表只会往上套到 .avatar 这类壳子，
        // 而颜色常常在更里面的 img 上（描边色之类）
        nqcMockOpen(hit.use, t);
    }, true);
}

// 点击命中表：从最里面往外套，谁先命中就是谁
var NQC_MOCK_HIT = [
    ['#extensionsMenuButton', '魔法棒菜单'],
    ['#options_button', '魔法棒菜单'],
    ['#extensionsMenu', '魔法棒菜单'],
    ['#qr--bar', '快捷回复'],
    ['#rightSendForm', '发送键'],
    ['#send_but', '发送键'],
    ['#send_textarea', '输入框'],
    ['#leftSendForm', '输入框'],
    ['#nonQRFormItems', '输入框'],
    ['#form_sheld', '输入框'],
    ['#send_form', '输入框'],
    ['.mes_text', '气泡正文'],
    ['.TH-streaming', '气泡正文'],
    ['.mes_text_edit', '气泡正文'],
    ['.mes_buttons', '消息按钮'],
    ['.mes_button', '消息按钮'],
    ['.mes_media_wrapper', '楼层信息'],
    ['.mes_bias', '气泡底'],
    ['.mes_info', '楼层信息'],
    ['.timestamp', '角色名时间'],
    ['.name_text', '角色名时间'],
    ['.ch_name', '角色名时间'],
    ['.mesAvatarWrapper', '头像'],
    ['.mes_avatar', '头像'],
    ['.avatar', '头像'],
    ['.mes_block', '气泡底'],
    ['.mes', '气泡']
];

function nqcMockResolve(el, d) {
    if (!el || !el.closest) return null;
    var i, o;
    for (i = 0; i < NQC_MOCK_HIT.length; i++) {
        o = el.closest(NQC_MOCK_HIT[i][0]);
        if (!o) continue;
        var use = NQC_MOCK_HIT[i][1];
        if (use === '气泡') {
            use = o.getAttribute('is_user') === 'true' ? '我的气泡' : '气泡底';
        }
        return { use: use, el: o };
    }
    if ((o = el.closest('#chat'))) return { use: '气泡底', el: o };
    if ((o = el.closest('#top-bar'))) return { use: '顶栏', el: o };
    if ((o = el.closest('#sheld'))) return { use: '气泡底', el: o };
    return null;
}

function nqcMockHighlight(el) {
    var st = nqcMockState;
    if (st.hl && st.hl.classList) st.hl.classList.remove('nqc-hl');
    st.hl = el || null;
    if (el && el.classList) el.classList.add('nqc-hl');
}

// 从色板里挑出「用途=这块界面」里出现最多的那个颜色
function nqcMockFind(use) {
    var st = nqcColorState;
    var best = null;
    (st.mods || []).forEach(function (mod) {
        Object.keys(mod.items).forEach(function (k) {
            var it = mod.items[k];
            if (it.use !== use) return;
            if (!best || it.count > best.it.count) best = { mod: mod.name, it: it };
        });
    });
    return best;
}

// 元素实际被哪些颜色画出来：记下「哪个节点 / 是不是伪元素」，后面才能要求选择器命中那个节点
function nqcMockColorsOf(el, win) {
    var out = [];
    var push = function (node, color, pseudo) {
        if (!color || color === 'transparent' || color.indexOf('rgba(0, 0, 0, 0)') === 0) return;
        for (var i = 0; i < out.length; i++) {
            if (out[i].node === node && out[i].color === color && out[i].pseudo === pseudo) return;
        }
        out.push({ node: node, color: color, pseudo: pseudo || '' });
    };
    var texty = /mes_text|mes_text_edit|name_text|ch_name|timestamp|mes_info|send_textarea/i.test((el.id || '') + ' ' + (el.className || ''));
    var node = el;
    var deep = 0;
    while (node && node.nodeType === 1 && deep < 5) {
        try {
            var cs = win.getComputedStyle(node);
            if (texty && deep === 0) push(node, cs.color, 'color');
            push(node, cs.backgroundColor, '');
            ['::before', '::after'].forEach(function (ps) {
                try {
                    var p = win.getComputedStyle(node, ps);
                    if (!p || p.content === 'none') return;
                    push(node, p.backgroundColor, ps);
                    if (texty) push(node, p.color, ps + ':color');
                } catch (e) { /* 忽略 */ }
            });
        } catch (e) { /* 忽略 */ }
        node = node.parentElement;
        deep++;
    }
    return out;
}

// —— 主路径：把主题 CSS 真解析成规则表，按「哪条规则真的画在点了的这块上」认 ——
// 只认「选择器命中这个节点（伪元素也要对上）」的 background / background-color / color；
// 声明里是颜色字面量就落到那条色块，是 var(--X) 就落到主题色或主题自己定义的变量。
// 这样点 A 不会再落到别处一条同色规则上，也不会因为元素是透明的就一路爬到父级。
let nqcMockCssCache = { css: null, rules: null, tokByS: null, vars: null };

function nqcMockPseudoN(s) {
    return s ? '::' + String(s).replace(/^::?/, '').toLowerCase() : '';
}

function nqcMockPseudoOf(p) {
    const m = /::?(?:before|after|placeholder|selection|marker|-webkit-[a-z-]+|-moz-[a-z-]+)\s*$/i.exec(p);
    return m ? m[0] : '';
}

// CSS 文本 → 规则表（含 @media 里的规则）、颜色字面量按偏移建索引、变量定义表
function nqcMockParseCss(css) {
    const c = nqcMockCssCache;
    if (c.css === css && c.rules) return c;
    const rules = [];
    const stack = [];
    const n = css.length;
    let i = 0;
    let selStart = 0;
    while (i < n) {
        const ch = css.charAt(i);
        if (ch === '/' && css.charAt(i + 1) === '*') {
            const e = css.indexOf('*/', i + 2);
            i = e < 0 ? n : e + 2;
            selStart = i;
            continue;
        }
        if (ch === '{') {
            const sel = css.slice(selStart, i).replace(/\s+/g, ' ').trim();
            if (sel.charAt(0) === '@') {
                stack.push({ at: true });
            } else {
                const r = { sel: sel, s: i + 1, e: n, decls: [] };
                rules.push(r);
                stack.push(r);
            }
            i++;
            selStart = i;
            continue;
        }
        if (ch === '}') {
            const top = stack.pop();
            if (top && top.decls) top.e = i;
            i++;
            selStart = i;
            continue;
        }
        if (ch === ';' && !stack.length) selStart = i + 1;
        i++;
    }
    const tokByS = new Map();
    nqcColorTokens(css).forEach(function (t) { tokByS.set(t.s, t); });
    const vars = Object.create(null);
    rules.forEach(function (r) {
        const body = css.slice(r.s, r.e);
        if (!body || body.indexOf('data:') >= 0) return;
        let pos = 0;
        while (pos < body.length) {
            let semi = body.indexOf(';', pos);
            if (semi < 0) semi = body.length;
            const seg = body.slice(pos, semi);
            const colon = seg.indexOf(':');
            if (colon > 0) {
                const prop = seg.slice(0, colon).replace(/\s+/g, '').toLowerCase();
                const valRaw = seg.slice(colon + 1);
                const vm = /var\(\s*(--[\w-]+)/.exec(valRaw);
                const colors = [];
                const cre = /#[0-9a-fA-F]{3,8}\b|rgba?\([^)]*\)|hsla?\([^)]*\)/g;
                let cm;
                while ((cm = cre.exec(valRaw))) {
                    colors.push({ abs: r.s + pos + colon + 1 + cm.index, raw: cm[0] });
                }
                r.decls.push({ prop: prop, v: vm ? vm[1] : '', colors: colors });
                if (prop.indexOf('--') === 0 && colors.length && !vars[prop]) {
                    vars[prop] = { abs: colors[0].abs, raw: colors[0].raw };
                }
            }
            pos = semi + 1;
        }
    });
    c.css = css;
    c.rules = rules;
    c.tokByS = tokByS;
    c.vars = vars;
    return c;
}

// 便宜的预筛：选择器文本里得出现这个节点的类名/id/标签，否则不可能命中
function nqcMockSelMaybe(node, sel) {
    if (!sel) return false;
    const cls = node.classList;
    if (cls) {
        for (let i = 0; i < cls.length; i++) {
            if (sel.indexOf('.' + cls[i]) >= 0) return true;
        }
    }
    if (node.id && sel.indexOf('#' + node.id) >= 0) return true;
    if (sel.indexOf('*') >= 0 || sel.indexOf('[') >= 0) return true;
    return sel.toLowerCase().indexOf(node.tagName.toLowerCase()) >= 0;
}

// 这条选择器命中这个节点吗？命中就返回它作用于哪些伪元素（'' = 元素本身）
function nqcMockRuleParts(node, sel) {
    const parts = String(sel || '').split(',');
    let out = null;
    for (let i = 0; i < parts.length; i++) {
        let p = parts[i].trim();
        if (!p) continue;
        const ps = nqcMockPseudoOf(p);
        if (ps) p = p.slice(0, p.length - ps.length).trim();
        if (!p) continue;
        let ok = false;
        try { ok = node.matches(p); } catch (e) { ok = false; }
        if (!ok) continue;
        const key = ps ? nqcMockPseudoN(ps) : '';
        if (!out) out = [];
        if (out.indexOf(key) < 0) out.push(key);
    }
    return out;
}

// 一条声明落到哪个颜色锚点：字面量 → 那条色块；var(--X) → 主题色或主题变量
function nqcMockDeclEntry(decl, cache, ruleSel) {
    if (decl.v) {
        for (let i = 0; i < NQC_COLOR_STD.length; i++) {
            if (NQC_COLOR_STD[i].v === decl.v) {
                return { std: NQC_COLOR_STD[i], color: nqcColorReadStd(NQC_COLOR_STD[i].k), sel: ruleSel };
            }
        }
        const vd = cache.vars[decl.v];
        if (vd) {
            const t = cache.tokByS.get(vd.abs);
            if (t) return { mod: t.mod, key: t.key, color: vd.raw, sel: ruleSel };
        }
        return null;
    }
    if (!decl.colors.length) return null;
    const t = cache.tokByS.get(decl.colors[0].abs);
    if (!t) return null;
    return { mod: t.mod, key: t.key, color: decl.colors[0].raw, sel: ruleSel };
}

function nqcMockSameColor(a, b) {
    const x = nqcColorParse(a);
    const y = nqcColorParse(b);
    if (!x || !y) return false;
    if (Math.abs(x.r - y.r) > 3 || Math.abs(x.g - y.g) > 3 || Math.abs(x.b - y.b) > 3) return false;
    return Math.abs((x.a == null ? 1 : x.a) - (y.a == null ? 1 : y.a)) < 0.06;
}

// token → 色板里的色块（颜色改过之后 key 对不上，就按颜色近似在该模块里找）
function nqcMockTokenItem(t) {
    const mods = nqcColorState.mods || [];
    const home = mods.filter(function (m) { return m.name === t.mod; });
    const pools = home.length ? home : mods;
    for (let i = 0; i < pools.length; i++) {
        const it = pools[i].items[t.key];
        if (it) return { mod: pools[i].name, it: it };
    }
    const c = nqcColorParse(t.raw);
    if (!c) return null;
    for (let i = 0; i < pools.length; i++) {
        const ks = Object.keys(pools[i].items);
        for (let j = 0; j < ks.length; j++) {
            const cc = nqcColorParse(ks[j]);
            if (!cc) continue;
            if (Math.abs(cc.r - c.r) > 2 || Math.abs(cc.g - c.g) > 2 || Math.abs(cc.b - c.b) > 2) continue;
            return { mod: pools[i].name, it: pools[i].items[ks[j]], loose: true };
        }
    }
    return null;
}

// 点中的节点：由里往外，按主题 CSS 的真实规则算「这块是谁画的」
function nqcMockTexty(node) {
    if (!node || node.nodeType !== 1) return false;
    const tag = node.tagName;
    if (tag === 'TEXTAREA' || tag === 'INPUT' || tag === 'SMALL' || tag === 'P' || tag === 'SPAN' || tag === 'EM' || tag === 'I') {
        return true;
    }
    if (/name_text|mes_text|timestamp|mes_info|ch_name/i.test(node.className || '')) return true;
    const kids = node.childNodes;
    for (let i = 0; i < kids.length; i++) {
        if (kids[i].nodeType === 3 && String(kids[i].textContent).trim()) return true;
    }
    return false;
}

function nqcMockPaint(el) {
    if (!el || !el.ownerDocument) return null;
    const win = el.ownerDocument.defaultView;
    if (!win) return null;
    // 用复刻里那份 CSS 来算，保证「算出来的规则」和「看到的界面」是同一份
    const tm = el.ownerDocument.getElementById ? el.ownerDocument.getElementById('nqc-m-theme') : null;
    const mockCss = tm ? (tm.textContent || '') : '';
    const live = document.getElementById('custom-style');
    const cache = nqcMockParseCss(mockCss || (live ? (live.textContent || '') : nqcColorReadCss()));
    const rules = cache.rules;
    if (!rules || !rules.length) return null;
    const nodes = [];
    let n = el, dep = 0;
    while (n && n.nodeType === 1 && dep < 8) { nodes.push(n); n = n.parentElement; dep++; }
    const toHit = function (e) {
        if (!e) return null;
        if (e.std) return { std: e.std };
        const h = nqcMockTokenItem({ mod: e.mod, key: e.key, raw: e.color });
        if (!h) return null;
        // 这条颜色是「按哪条规则画上来的」就标哪块的用途，别用同色条目里第一条规则的用途
        h.use2 = nqcColorUse(e.sel, e.mod);
        return h;
    };
    const recs = [];
    for (let d = 0; d < nodes.length; d++) {
        const node = nodes[d];
        const rec = { node: node, bg: [], fg: [], bd: [], ps: { '::before': [], '::after': [] }, cs: null };
        for (let i = 0; i < rules.length; i++) {
            const r = rules[i];
            if (!nqcMockSelMaybe(node, r.sel)) continue;
            const psList = nqcMockRuleParts(node, r.sel);
            if (!psList) continue;
            for (let j = 0; j < r.decls.length; j++) {
                const decl = r.decls[j];
                const prop = decl.prop;
                const isBg = prop === 'background' || prop === 'background-color';
                const isFg = prop === 'color';
                const isBd = prop.indexOf('border') === 0 && prop.indexOf('radius') < 0 &&
                    prop.indexOf('width') < 0 && prop.indexOf('style') < 0;
                if (!isBg && !isFg && !isBd) continue;
                const e = nqcMockDeclEntry(decl, cache, r.sel);
                if (!e) continue;
                for (let k = 0; k < psList.length; k++) {
                    const ps = psList[k];
                    // 同类留一串候选，最后一条对不上实际渲染的颜色就往前退一条
                    if (ps) (rec.ps[ps] || (rec.ps[ps] = [])).push(e);
                    else if (isBg) rec.bg.push(e);
                    else if (isFg) rec.fg.push(e);
                    else rec.bd.push(e);
                }
            }
        }
        try { rec.cs = win.getComputedStyle(node); } catch (e) { rec.cs = null; }
        if (rec.cs) recs.push(rec);
    }
    const pseudoCs = function (node, ps) {
        try { return win.getComputedStyle(node, ps); } catch (e) { return null; }
    };
    const pickOne = function (list, color) {
        if (!list || !list.length) return null;
        for (let k = list.length - 1; k >= 0; k--) {
            if (!nqcMockSameColor(list[k].color, color)) continue;
            const h = toHit(list[k]);
            if (h) return h;
        }
        return null;
    };
    // 底色（含伪元素画的底：气泡底这类就是伪元素画的）
    const hitBg = function (rec) {
        let h = pickOne(rec.bg, rec.cs.backgroundColor);
        if (h) return h;
        const psx = ['::before', '::after'];
        for (let k = 0; k < psx.length; k++) {
            const list = rec.ps[psx[k]];
            if (!list || !list.length) continue;
            const p = pseudoCs(rec.node, psx[k]);
            if (!p || p.display === 'none') continue;
            h = pickOne(list, p.backgroundColor);
            if (h) return h;
        }
        return null;
    };
    const hitFg = function (rec) { return pickOne(rec.fg, rec.cs.color); };
    const hitBd = function (rec) { return pickOne(rec.bd, rec.cs.borderTopColor); };
    // 只有「自己装着字」的元素才优先算文字色，纯容器（#chat 这种）先找底
    const texty = function (node) {
        const tag = node.tagName;
        if (tag === 'TEXTAREA' || tag === 'INPUT' || tag === 'SMALL' || tag === 'P' || tag === 'SPAN' || tag === 'EM' || tag === 'I') {
            return true;
        }
        if (/name_text|mes_text|timestamp|mes_info|ch_name/i.test(node.className || '')) return true;
        const kids = node.childNodes;
        for (let i = 0; i < kids.length; i++) {
            if (kids[i].nodeType === 3 && String(kids[i].textContent).trim()) return true;
        }
        return false;
    };
    if (recs.length) {
        const text0 = texty(recs[0].node);
        // 1) 点到的那一块：自己的底 → 自己的伪元素底 → 文字色 → 自己的描边
        let hit = hitBg(recs[0]);
        if (hit) return hit;
        if (text0) {
            hit = hitFg(recs[0]);
            if (hit) return hit;
        }
        hit = hitBd(recs[0]);
        if (hit) return hit;
        // 2) 往外找底
        for (let i = 1; i < recs.length; i++) {
            hit = hitBg(recs[i]);
            if (hit) return hit;
        }
        // 3) 点的是字，再往外找文字色
        if (text0) {
            for (let i = 1; i < recs.length; i++) {
                hit = hitFg(recs[i]);
                if (hit) return hit;
            }
        }
        // 4) 最后才看外面的描边
        for (let i = 1; i < recs.length; i++) {
            hit = hitBd(recs[i]);
            if (hit) return hit;
        }
    }
    return null;
}

// 主题色兜底：规则里写的是 var(--X) 时主题 CSS 里没有颜色字面量，
// 但实际渲染出来的就是十个主题色之一，按颜色反查回主题色
function nqcMockStdOf(color) {
    const c = nqcColorParse(color);
    if (!c || c.a < 0.05) return null;
    for (let i = 0; i < NQC_COLOR_STD.length; i++) {
        const d = NQC_COLOR_STD[i];
        if (nqcMockSameColor(nqcColorReadStd(d.k), color)) return d;
    }
    return null;
}

function nqcMockStdPaint(el) {
    if (!el || !el.ownerDocument) return null;
    const win = el.ownerDocument.defaultView;
    if (!win) return null;
    const nodes = [];
    let n = el, dep = 0;
    while (n && n.nodeType === 1 && dep < 6) { nodes.push(n); n = n.parentElement; dep++; }
    for (let i = 0; i < nodes.length; i++) {
        const node = nodes[i];
        let cs = null;
        try { cs = win.getComputedStyle(node); } catch (e) { cs = null; }
        if (!cs) continue;
        let sd = nqcMockStdOf(cs.backgroundColor);
        if (sd) return sd;
        const ps = ['::before', '::after'];
        for (let k = 0; k < ps.length; k++) {
            let p = null;
            try { p = win.getComputedStyle(node, ps[k]); } catch (e) { p = null; }
            if (!p || p.content === 'none') continue;
            sd = nqcMockStdOf(p.backgroundColor);
            if (sd) return sd;
        }
    }
    // 文字色只对「点到的是字」才认，容器别被正文色抢走
    if (nqcMockTexty(el)) {
        for (let i = 0; i < nodes.length; i++) {
            let cs = null;
            try { cs = win.getComputedStyle(nodes[i]); } catch (e) { cs = null; }
            if (!cs) continue;
            const sd2 = nqcMockStdOf(cs.color);
            if (sd2) return sd2;
        }
    }
    return null;
}

// 找出「颜色一样 + 那条选择器真的画在这个节点上」的色块
function nqcMockFindColor(cands, use, el) {
    if (!cands || !cands.length) return null;
    var st = nqcColorState;
    var best = null;
    (st.mods || []).forEach(function (mod) {
        Object.keys(mod.items).forEach(function (k) {
            var it = mod.items[k];
            var c = nqcColorParse(it.text);
            if (!c || !it.sels) return;
            cands.forEach(function (cd, idx) {
                var want = nqcColorParse(cd.color);
                if (!want) return;
                if (Math.abs(want.r - c.r) > 2 || Math.abs(want.g - c.g) > 2 || Math.abs(want.b - c.b) > 2) return;
                var exact = Math.abs((want.a == null ? 1 : want.a) - (c.a == null ? 1 : c.a)) < 0.04;
                for (var i = 0; i < it.sels.length; i++) {
                    var sel = it.sels[i];
                    if (!sel) continue;
                    var ps = cd.pseudo.indexOf('::') === 0 ? cd.pseudo.slice(0, cd.pseudo.indexOf(':color') > 0 ? cd.pseudo.indexOf(':color') : cd.pseudo.length) : '';
                    var ok = false;
                    if (ps) {
                        ok = sel.indexOf(ps) >= 0 && (function () {
                            try { return cd.node.matches(sel.replace(/::?(before|after)/g, '').trim()); } catch (e) { return false; }
                        })();
                    } else {
                        try { ok = cd.node.matches(sel); } catch (e) { ok = false; }
                    }
                    if (!ok) continue;
                    // 命中那条选择器 = 就是它画的；伪元素和父级都给折扣，
                    // 免得点名字被楼上 .mes::after 的装饰层抢走
                    var score = 6000 - idx * 90 + (exact ? 400 : 0);
                    if (ps) score -= 3600;
                    if (idx > 0) score -= 500;
                    // 气泡底就是楼层自己的装饰层画的，这条别被上面那刀砍掉
                    if (ps && cd.node && cd.node.classList && cd.node.classList.contains('mes') &&
                        (use === '气泡底' || use === '我的气泡' || use === '气泡')) score += 3400;
                    if (it.use === use) score += 1500;
                    else if (use) score -= 900;
                    score += it.count;
                    var useOk = it.use === use;
                    if (!best || score > best.score) best = { mod: mod.name, it: it, score: score, sel: sel, useOk: useOk };
                    break;
                }
            });
        });
    });
    return best;
}

// 这块界面属于哪个模块（用来给找不到单独颜色的元素兜底）
function nqcMockModuleOf(el) {
    if (!el || !el.closest) return '';
    if (el.closest('#chat')) return '聊天气泡';
    if (el.closest('#form_sheld') || el.closest('#send_form')) return '输入条';
    if (el.closest('#top-bar')) return '顶栏';
    return '';
}

// 点中界面某块 → 展开对应模块 → 点开那个色块（复用已有内联滑条）
function nqcMockOpen(use, el) {
    var st = nqcColorState;
    var hit = null;
    var bigArea = false;
    if (el) {
        // 点到的是大片空白（聊天区外壳这种只靠背景图/mask 出的底）→ 落回面板底色
        try {
            var cb = el.getBoundingClientRect();
            var vb = el.ownerDocument.defaultView;
            var vh = vb.innerHeight || 0;
            var vw = vb.innerWidth || 0;
            bigArea = (/^(BODY|HTML)$/.test(el.tagName)) || (vh && vw && cb.height > vh * 0.35 && cb.width > vw * 0.5);
        } catch (e) { bigArea = false; }
        try { hit = nqcMockPaint(el); } catch (e) { hit = null; }
        // 颜色值是按「同色合并」分组的，同一条颜色可能被好几个模块用；
        // 点到哪块就以那条真实规则算出来的用途为准，别落到同色的别的模块里
        if (hit && hit.use2 && hit.it && hit.it.text) {
            try {
                var alt = nqcMockFind(hit.use2);
                if (alt && alt.it && alt.it.text) {
                    var c1 = nqcColorParse(alt.it.text);
                    var c2 = nqcColorParse(hit.it.text);
                    if (c1 && c2 && c1.r === c2.r && c1.g === c2.g && c1.b === c2.b) {
                        alt.use2 = hit.use2;
                        hit = alt;
                    }
                }
            } catch (e2) { /* 保底用原结果 */ }
        }
        if (!hit && bigArea) hit = { std: { k: 'blur_tint_color', name: '面板底色' } };
        if (!hit) {
            // 主题 CSS 里没写字面量（用了 var(--X)）时，落回十个主题色
            try {
                var sd = nqcMockStdPaint(el);
                if (sd) hit = { std: sd };
            } catch (e) { hit = null; }
        }
        if (!hit) {
            try {
                hit = nqcMockFindColor(nqcMockColorsOf(el, el.ownerDocument.defaultView), use, el);
                // 颜色对上了但用途完全不是这块（常见于透明元素撞到父级颜色），改按用途找
                if (hit && !hit.useOk && nqcMockFind(use)) hit = null;
            } catch (e) { hit = null; }
        }
    }
    if (hit && hit.std) {
        st.open['主题色'] = true;
        nqcColorCloseEditor(false);
        nqcColorRender();
        var stChip = document.querySelector('.nqc-cl-chip[data-kind="std"][data-key="' + hit.std.k + '"]');
        if (stChip) {
            if (!stChip.classList.contains('on')) stChip.click();
            else if (stChip.scrollIntoView) stChip.scrollIntoView({ block: 'nearest' });
        }
        nqcMockTip(hit.std.name + ' · ' + nqcColorReadStd(hit.std.k));
        return;
    }
    if (!hit) hit = nqcMockFind(use);
    if (!hit && use === '我的气泡') hit = nqcMockFind('气泡底');
    if (!hit && use === '气泡底') hit = nqcMockFind('聊天区');
    if (!hit) {
        // 兜底：这块没有登记过的颜色，就打开它所在模块最主力的那个颜色
        var mn = nqcMockModuleOf(el);
        var mm = (st.mods || []).filter(function (x) { return x.name === mn; })[0];
        if (mm) {
            var top = null;
            Object.keys(mm.items).forEach(function (k) {
                var it = mm.items[k];
                if (!top || it.count > top.count) top = it;
            });
            if (top) hit = { mod: mm.name, it: top, fallback: true };
        }
    }
    if (!hit) {
        nqcMockTip('这块没有可改的颜色');
        return;
    }
    st.filter = '';
    var f = document.getElementById('nqc-cl-filter');
    if (f) f.value = '';
    st.open[hit.mod] = true;
    st.expand[hit.mod] = true;
    nqcColorCloseEditor(false);
    nqcColorRender();
    var sec = document.querySelector('.nqc-cl-mod[data-mod="' + hit.mod + '"]');
    var chips = sec ? sec.querySelectorAll('.nqc-cl-chip') : [];
    var target = null;
    var want = hit.it.key;
    var wantC = nqcColorParse(hit.it.text);
    Array.prototype.forEach.call(chips, function (c) {
        if (target) return;
        var k = c.getAttribute('data-key');
        if (k === want) { target = c; return; }
        if (!wantC) return;
        var cc = nqcColorParse(k || '');
        if (cc && cc.r === wantC.r && cc.g === wantC.g && cc.b === wantC.b) target = c;
    });
    if (target) {
        // 这个色块是同色共用的，用途按「点到的那块」临时改一下再展开，避免张冠李戴
        if (hit.use2) target.setAttribute('data-hit-use', hit.use2);
        // 已经是这块的色块就不要再点一次（再点会把它收起来）
        if (target.classList.contains('on')) {
            if (target.scrollIntoView) target.scrollIntoView({ block: 'nearest' });
        } else {
            target.click();
        }
        if (hit.fallback) nqcMockTip(use + ' 没有单独颜色，先给 ' + hit.mod + ' 的主力色');
        else nqcMockTip((hit.use2 || hit.it.use || use) + ' · ' + hit.it.text);
    } else {
        nqcMockTip('已打开 ' + hit.mod + ' 模块');
    }
}

function nqcMockTip(txt) {
    var el = document.getElementById('nqc-cl-tip');
    if (!el) return;
    el.textContent = txt;
    clearTimeout(nqcMockTip._t);
    nqcMockTip._t = setTimeout(function () {
        el.textContent = '改完即生效';
    }, 2600);
}

/* ===== 吸管取色：像画画 App 的取色针，拖到哪一块就精准定位哪一块 ===== */
var nqcPick = { on: false, doc: null, el: null, chain: [], idx: 0, last: { x: 0, y: 0 }, raf: 0 };
var NQC_PICK_EXTRA = [
    ['#chat', '聊天区'],
    ['.mes_text', '气泡正文'],
    ['.name_text', '角色名'],
    ['.timestamp', '时间'],
    ['.mes_info', '楼层信息'],
    ['.mes_buttons', '消息按钮'],
    ['.mesAvatarWrapper', '头像']
];

function nqcPickLiveDoc() {
    var d = (nqcMockState && nqcMockState.doc) || nqcPick.doc;
    if (d && d.body) nqcPick.doc = d;
    return nqcPick.doc;
}

function nqcPickEl(id) {
    var d = nqcPick.doc;
    return d && d.getElementById ? d.getElementById(id) : null;
}

/* 在复刻界面里铺一层取色层：准星、目标描边、色值标签 */
function nqcPickBuild() {
    var d = nqcPickLiveDoc();
    if (!d || !d.body) return;
    var old = d.getElementById('nqc-pick-layer');
    if (old && old.parentNode) old.parentNode.removeChild(old);
    var layer = d.createElement('div');
    layer.id = 'nqc-pick-layer';
    layer.setAttribute('style', 'position:fixed;left:0;top:0;right:0;bottom:0;z-index:2147483000;pointer-events:none;');
    layer.innerHTML =
        '<div id="nqc-pick-box" style="position:absolute;display:none;border:2px solid #2b8cff;border-radius:5px;background:rgba(43,140,255,.07);box-shadow:inset 0 0 0 1px rgba(255,255,255,.85);pointer-events:none;"></div>' +
        '<div id="nqc-pick-dot" style="position:absolute;display:none;width:16px;height:16px;margin:-8px 0 0 -8px;border-radius:50%;border:2px solid #fff;box-shadow:0 0 0 1px rgba(0,0,0,.28),0 2px 6px rgba(0,0,0,.26);pointer-events:none;"></div>' +
        '<div id="nqc-pick-tag" style="position:absolute;display:none;padding:5px 8px;border-radius:8px;background:#111114;color:#fff;font:600 11px/1.35 -apple-system,BlinkMacSystemFont,sans-serif;white-space:nowrap;pointer-events:none;box-shadow:0 4px 14px rgba(0,0,0,.24);"></div>';
    d.body.appendChild(layer);
    if (!d.getElementById('nqc-pick-css')) {
        var st = d.createElement('style');
        st.id = 'nqc-pick-css';
        st.textContent = 'body.nqc-picking,body.nqc-picking #chat,body.nqc-picking #sheld{touch-action:none!important;}body.nqc-picking,body.nqc-picking *{cursor:crosshair!important;}';
        (d.head || d.documentElement).appendChild(st);
    }
    d.body.classList.add('nqc-picking');
}

function nqcPickClear() {
    var d = nqcPick.doc;
    if (d) {
        if (d.body) d.body.classList.remove('nqc-picking');
        var l = d.getElementById ? d.getElementById('nqc-pick-layer') : null;
        if (l && l.parentNode) l.parentNode.removeChild(l);
    }
    nqcPick.el = null;
    nqcPick.chain = [];
    nqcPick.idx = 0;
}

function nqcPickCur() {
    return (nqcPick.chain && nqcPick.chain[nqcPick.idx]) || null;
}

function nqcPickShort(el) {
    if (!el) return '';
    if (el.id) return '#' + el.id;
    var cn = (el.className && typeof el.className === 'string') ? el.className.split(/\s+/)[0] : '';
    if (cn) return '.' + cn;
    return String(el.tagName || '').toLowerCase();
}

function nqcPickUseName(el) {
    if (!el) return '';
    var i;
    for (i = 0; i < NQC_MOCK_HIT.length; i++) {
        try { if (el.matches && el.matches(NQC_MOCK_HIT[i][0])) return NQC_MOCK_HIT[i][1]; } catch (e) { }
    }
    for (i = 0; i < NQC_PICK_EXTRA.length; i++) {
        try { if (el.matches && el.matches(NQC_PICK_EXTRA[i][0])) return NQC_PICK_EXTRA[i][1]; } catch (e) { }
    }
    var m = '';
    try { m = nqcMockModuleOf(el); } catch (e) { m = ''; }
    return m || nqcPickShort(el);
}

/* 轻量取色：只读 computed，够快，拖动时每帧都能跑 */
function nqcPickInfo(el) {
    var out = { name: '', hex: '', color: '', use: '' };
    if (!el) return out;
    var win = el.ownerDocument && el.ownerDocument.defaultView;
    var cs = null;
    try { cs = win.getComputedStyle(el); } catch (e) { cs = null; }
    out.use = nqcPickUseName(el);
    out.name = out.use;
    if (!cs) return out;
    var isTrans = function (c) { return !c || c === 'transparent' || c.indexOf('rgba(0, 0, 0, 0)') === 0; };
    var bg = cs.backgroundColor || '';
    var fg = cs.color || '';
    var bd = cs.borderTopColor || '';
    var texty = false;
    try { texty = !!nqcMockTexty(el); } catch (e) { texty = false; }
    var pick = '';
    if (texty && !isTrans(fg)) pick = fg;
    if (!pick && !isTrans(bg)) pick = bg;
    if (!pick) {
        try { var pb = win.getComputedStyle(el, '::before').backgroundColor; if (!isTrans(pb)) pick = pb; } catch (e) { }
    }
    if (!pick) {
        try { var pa = win.getComputedStyle(el, '::after').backgroundColor; if (!isTrans(pa)) pick = pa; } catch (e) { }
    }
    if (!pick && !isTrans(bd)) pick = bd;
    if (!pick) pick = fg || '';
    out.color = pick;
    var p = null;
    try { p = nqcColorParse(pick); } catch (e) { p = null; }
    out.hex = p ? nqcColorHex(p) : String(pick || '无底色');
    return out;
}

function nqcPickPaint() {
    nqcPick.raf = 0;
    var el = nqcPickCur();
    var box = nqcPickEl('nqc-pick-box');
    var dot = nqcPickEl('nqc-pick-dot');
    var tag = nqcPickEl('nqc-pick-tag');
    if (!box || !dot || !tag || !el) return;
    var r = null;
    try { r = el.getBoundingClientRect(); } catch (e) { r = null; }
    if (!r) return;
    var info = nqcPickInfo(el);
    box.style.display = 'block';
    box.style.left = Math.max(0, r.left) + 'px';
    box.style.top = Math.max(0, r.top) + 'px';
    box.style.width = Math.max(1, r.width) + 'px';
    box.style.height = Math.max(1, r.height) + 'px';
    dot.style.display = 'block';
    dot.style.left = nqcPick.last.x + 'px';
    dot.style.top = nqcPick.last.y + 'px';
    dot.style.background = (info.hex && info.hex.charAt(0) === '#') ? info.hex : '#2b8cff';
    tag.style.display = 'block';
    tag.textContent = (info.name || '') + ' · ' + (info.hex || '');
    var vw = 0, vh = 0;
    try { vw = nqcPick.doc.defaultView.innerWidth; vh = nqcPick.doc.defaultView.innerHeight; } catch (e) { }
    var tx = nqcPick.last.x + 14, ty = nqcPick.last.y + 14;
    if (vw && tx + 168 > vw) tx = Math.max(6, nqcPick.last.x - 172);
    if (vh && ty + 32 > vh) ty = Math.max(6, nqcPick.last.y - 36);
    tag.style.left = tx + 'px';
    tag.style.top = ty + 'px';
}

function nqcPickTrack() {
    if (!nqcPick.on) return;
    var d = nqcPick.doc;
    if (!d) return;
    var el = null;
    try { el = d.elementFromPoint(nqcPick.last.x, nqcPick.last.y); } catch (e) { el = null; }
    if (!el) return;
    if (el.closest && el.closest('#nqc-pick-layer')) return;
    if (el !== nqcPick.el) {
        nqcPick.el = el;
        nqcPick.chain = [];
        var n = el, dep = 0;
        while (n && n.nodeType === 1 && dep < 10) {
            nqcPick.chain.push(n);
            n = n.parentElement;
            dep++;
        }
        nqcPick.idx = 0;
    }
    if (!nqcPick.raf) {
        var vw = d.defaultView;
        if (vw && vw.requestAnimationFrame) nqcPick.raf = vw.requestAnimationFrame(nqcPickPaint);
        else nqcPick.raf = setTimeout(nqcPickPaint, 16);
    }
}

/* 滚轮 / 上下键在「里一层 ↔ 外一层」之间换，选错层不用重新拖 */
function nqcPickStep(dir) {
    if (!nqcPick.chain.length) return;
    var i = nqcPick.idx + dir;
    if (i < 0) i = 0;
    if (i > nqcPick.chain.length - 1) i = nqcPick.chain.length - 1;
    nqcPick.idx = i;
    nqcPickPaint();
    var info = nqcPickInfo(nqcPickCur());
    nqcPickToast((dir < 0 ? '往里一层：' : '往外一层：') + (info.use || '') + ' · ' + (info.hex || ''));
}

function nqcPickCommit() {
    var el = nqcPickCur();
    if (!el) return;
    var info = nqcPickInfo(el);
    var use = info.use || '气泡底';
    try { nqcMockHighlight(el); } catch (e) { }
    try { nqcMockOpen(use, el); } catch (e) { }
    nqcPickToast(use + ' · ' + (info.hex || '') + ' 已定位');
}

function nqcPickToast(txt) {
    try { nqcColorTip(txt); } catch (e) { }
    var t = document.getElementById('nqc-pick-txt');
    if (!t) return;
    t.textContent = txt;
    clearTimeout(nqcPickToast._t);
    nqcPickToast._t = setTimeout(function () {
        if (!t) return;
        t.textContent = nqcPick.on
            ? '吸管已打开：拖到任意一块上松开就交给它（滚轮换层级，Esc 退出）'
            : '点界面上的任意一块，就改它那块的颜色';
    }, 2600);
}

function nqcPickSet(on) {
    nqcPick.on = !!on;
    var btn = document.getElementById('nqc-pick-toggle');
    if (btn) {
        btn.classList.toggle('on', nqcPick.on);
        btn.setAttribute('aria-pressed', nqcPick.on ? 'true' : 'false');
    }
    var t = document.getElementById('nqc-pick-txt');
    if (t) {
        t.textContent = nqcPick.on
            ? '吸管已打开：拖到任意一块上松开就交给它（滚轮换层级，Esc 退出）'
            : '点界面上的任意一块，就改它那块的颜色';
    }
    if (nqcPick.on) {
        nqcPickLiveDoc();
        nqcPickBuild();
        nqcPickBind(nqcPick.doc);
    } else {
        nqcPickClear();
    }
}

function nqcPickBind(d) {
    if (!d || d.__nqcPickBound) return;
    d.__nqcPickBound = true;
    d.addEventListener('pointermove', function (e) {
        if (!nqcPick.on) return;
        nqcPick.last = { x: e.clientX, y: e.clientY };
        nqcPickTrack();
    }, true);
    d.addEventListener('pointerdown', function (e) {
        if (!nqcPick.on) return;
        nqcPick.last = { x: e.clientX, y: e.clientY };
        nqcPickTrack();
        e.preventDefault();
        e.stopPropagation();
    }, true);
    d.addEventListener('pointerup', function (e) {
        if (!nqcPick.on) return;
        e.preventDefault();
        e.stopPropagation();
        nqcPick.last = { x: e.clientX, y: e.clientY };
        nqcPickTrack();
        nqcPickCommit();
    }, true);
    d.addEventListener('click', function (e) {
        if (!nqcPick.on) return;
        e.preventDefault();
        e.stopPropagation();
    }, true);
    d.addEventListener('wheel', function (e) {
        if (!nqcPick.on) return;
        e.preventDefault();
        nqcPickStep(e.deltaY > 0 ? 1 : -1);
    }, { capture: true, passive: false });
    d.addEventListener('keydown', function (e) {
        if (!nqcPick.on) return;
        if (e.key === 'ArrowUp') { nqcPickStep(1); e.preventDefault(); }
        else if (e.key === 'ArrowDown') { nqcPickStep(-1); e.preventDefault(); }
        else if (e.key === 'Escape') { nqcPickSet(false); e.preventDefault(); }
    }, true);
}

function nqcColorRender() {
    if (!nqcColorListEl) return;
    const st = nqcColorState;
    const keepTop = nqcColorListEl.scrollTop;
    const frag = document.createDocumentFragment();
    const f = (st.filter || '').trim().toLowerCase();

    // 主题色：酒馆自己的十个颜色锚点
    const stdBody = document.createElement('div');
    stdBody.className = 'nqc-cl-chips';
    NQC_COLOR_STD.forEach(function (def) {
        const val = nqcColorReadStd(def.k);
        if (f && def.name.toLowerCase().indexOf(f) < 0 && val.toLowerCase().indexOf(f) < 0) return;
        stdBody.appendChild(nqcColorChip('std', def.k, val, 0, def.name));
    });
    if (stdBody.childNodes.length) frag.appendChild(nqcColorSection('主题色', stdBody.childNodes.length, st.open['主题色'] !== false, stdBody));

    // 美化模块：custom_css 里解析出的色板
    st.mods.forEach(function (mod) {
        let keys = Object.keys(mod.items);
        if (f) {
            keys = keys.filter(function (k) {
                return k.indexOf(f) >= 0 || mod.name.toLowerCase().indexOf(f) >= 0;
            });
        }
        if (!keys.length) return;
        keys.sort(function (a, b) { return mod.items[b].count - mod.items[a].count; });
        const showAll = !!st.expand[mod.name] || !!f;
        const cap = showAll ? keys.length : 24;
        const body = document.createElement('div');
        body.className = 'nqc-cl-chips';
        keys.slice(0, cap).forEach(function (k) {
            const it = mod.items[k];
            body.appendChild(nqcColorChip('css', k, it.text, it.count, it.text, it.use, (it.sels && it.sels[0]) || ''));
        });
        if (keys.length > cap) {
            const more = document.createElement('button');
            more.type = 'button';
            more.className = 'nqc-cl-more';
            more.textContent = '还有 ' + (keys.length - cap) + ' 个';
            more.addEventListener('click', function (e) {
                e.stopPropagation();
                st.expand[mod.name] = true;
                nqcColorRender();
            });
            body.appendChild(more);
        }
        frag.appendChild(nqcColorSection(mod.name, keys.length, !!st.open[mod.name] || !!f, body));
    });

    nqcColorListEl.innerHTML = '';
    nqcColorListEl.appendChild(frag);
    nqcColorListEl.scrollTop = keepTop;
    nqcMockEnsure();
}

function nqcColorRenderView(force) {
    const st = nqcColorState;
    if (!force && st.loaded && st.css) return;
    const pu = nqcColorPU();
    const sel = document.getElementById('themes');
    st.theme = (pu && pu.theme) || (sel ? sel.value : '') || '当前美化';
    st.css = nqcColorReadCss();
    st.tokens = nqcColorTokens(st.css);
    st.mods = nqcColorGroup(st.tokens);
    st.loaded = true;
    if (nqcColorNameEl) nqcColorNameEl.textContent = st.theme;
    if (nqcColorSubEl) {
        nqcColorSubEl.textContent = st.tokens.length
            ? st.tokens.length + ' 个颜色锚点 · ' + st.mods.length + ' 个模块 · 点色块滑动改色'
            : '当前美化没有读到自定义颜色';
    }
    nqcColorTip('改完即生效');
    nqcColorRender();
}

/* 颜色 ⇄ HSL：内联滑条要用 */
function nqcColorToHsl(c) {
    const r = c.r / 255, g = c.g / 255, b = c.b / 255;
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
    const l = (mx + mn) / 2;
    let h = 0, s = 0;
    if (mx !== mn) {
        const d = mx - mn;
        s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
        if (mx === r) h = ((g - b) / d + (g < b ? 6 : 0)) * 60;
        else if (mx === g) h = ((b - r) / d + 2) * 60;
        else h = ((r - g) / d + 4) * 60;
    }
    return { h: Math.round(h), s: Math.round(s * 100), l: Math.round(l * 100), a: c.a };
}

function nqcColorFromHsl(h, s, l) {
    const hh = ((h % 360) + 360) % 360;
    const ss = Math.max(0, Math.min(100, s)) / 100;
    const ll = Math.max(0, Math.min(100, l)) / 100;
    const k = function (n) { return (n + hh / 30) % 12; };
    const amp = ss * Math.min(ll, 1 - ll);
    const f = function (n) {
        return Math.round(255 * (ll - amp * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)))));
    };
    return { r: f(0), g: f(8), b: f(4), a: 1 };
}

function nqcColorSlimRow(box, label, key, max, val, unit) {
    const row = document.createElement('label');
    row.className = 'nqc-cl-er';
    row.appendChild(nqcColorCv('span', 'nqc-cl-elb', label));
    const inp = document.createElement('input');
    inp.type = 'range';
    inp.className = 'nqc-cl-erng';
    inp.min = '0';
    inp.max = String(max);
    inp.step = '1';
    inp.value = String(val);
    inp.setAttribute('data-k', key);
    row.appendChild(inp);
    const out = nqcColorCv('span', 'nqc-cl-evl', val + unit);
    out.setAttribute('data-o', key);
    row.appendChild(out);
    box.appendChild(row);
    return inp;
}

/* 点色块后在该模块下方就地铺开的滑条面板（不弹卡片） */
function nqcColorInlineBuild(cfg, hsl) {
    const st = nqcColorState;
    const box = document.createElement('div');
    box.className = 'nqc-cl-edit';
    box.setAttribute('data-kind', cfg.kind);

    const hd = nqcColorCv('div', 'nqc-cl-eh');
    const sw = nqcColorCv('span', 'nqc-cl-esw');
    sw.appendChild(nqcColorCv('span', 'nqc-cl-eswi'));
    hd.appendChild(sw);
    hd.appendChild(nqcColorCv('span', 'nqc-cl-eval', cfg.value));
    const pick = document.createElement('input');
    pick.type = 'color';
    pick.className = 'nqc-cl-epick';
    pick.value = nqcColorHex(nqcColorFromHsl(hsl.h, hsl.s, hsl.l));
    pick.setAttribute('aria-label', '精准取色');
    hd.appendChild(pick);
    const x = nqcColorCv('button', 'nqc-cl-ex', '✕');
    x.type = 'button';
    x.setAttribute('aria-label', '取消');
    hd.appendChild(x);
    box.appendChild(hd);

    if (cfg.use || cfg.count) {
        const eu = nqcColorCv('div', 'nqc-cl-eu');
        if (cfg.use) eu.appendChild(nqcColorCv('span', 'nqc-cl-eut', cfg.use));
        if (cfg.count > 1) eu.appendChild(nqcColorCv('span', 'nqc-cl-euc', cfg.count + ' 处'));
        box.appendChild(eu);
        if (cfg.sel) box.appendChild(nqcColorCv('div', 'nqc-cl-esel', cfg.sel));
    }

    const hi = nqcColorSlimRow(box, '色调', 'h', 360, hsl.h, '°');
    const si = nqcColorSlimRow(box, '饱和', 's', 100, hsl.s, '%');
    const li = nqcColorSlimRow(box, '明暗', 'l', 100, hsl.l, '%');
    const ai = nqcColorSlimRow(box, '透明', 'a', 100, Math.round((hsl.a == null ? 1 : hsl.a) * 100), '%');

    const ft = nqcColorCv('div', 'nqc-cl-ef');
    let scopeWrap = null;
    if (cfg.kind === 'std') {
        ft.appendChild(nqcColorCv('span', 'nqc-cl-ehint', '酒馆主题色'));
    } else {
        scopeWrap = nqcColorCv('div', 'nqc-cl-escope');
        ['mod', 'all'].forEach(function (sc) {
            const b = nqcColorCv('button', sc === 'mod' ? 'on' : '', sc === 'mod' ? '仅本模块' : '整个主题');
            b.type = 'button';
            b.setAttribute('data-scope', sc);
            scopeWrap.appendChild(b);
        });
        ft.appendChild(scopeWrap);
    }
    const ok = nqcColorCv('button', 'nqc-cl-ebtn', '完成');
    ok.type = 'button';
    ft.appendChild(ok);
    box.appendChild(ft);

    function push() {
        st.hsl.h = Number(hi.value);
        st.hsl.s = Number(si.value);
        st.hsl.l = Number(li.value);
        st.hsl.a = Number(ai.value) / 100;
        nqcColorInlineSync();
    }
    // 黑白美化里几乎所有颜色饱和都是 0：单拖色调会一点变化都没有，
    // 所以动色调时自动把饱和度抬起来（纯白/纯黑也顺带挪进可见区间）
    hi.addEventListener('input', function () {
        st.hsl.h = Number(hi.value);
        if (st.hsl.s < 6) {
            st.hsl.s = 70;
            si.value = '70';
        }
        if (st.hsl.l >= 97) {
            st.hsl.l = 90;
            li.value = '90';
        } else if (st.hsl.l <= 3) {
            st.hsl.l = 12;
            li.value = '12';
        }
        st.hsl.a = Number(ai.value) / 100;
        nqcColorInlineSync();
    });
    si.addEventListener('input', push);
    li.addEventListener('input', push);
    ai.addEventListener('input', push);

    pick.addEventListener('input', function () {
        const c = nqcColorParse(pick.value);
        if (!c) return;
        const h2 = nqcColorToHsl(c);
        st.hsl.h = h2.h;
        st.hsl.s = h2.s;
        st.hsl.l = h2.l;
        if (hi) hi.value = String(h2.h);
        if (li) li.value = String(h2.l);
        nqcColorInlineSync();
    });

    if (scopeWrap) {
        Array.prototype.forEach.call(scopeWrap.querySelectorAll('button'), function (b) {
            b.addEventListener('click', function () {
                if (!st.edit) return;
                st.edit.scope = b.getAttribute('data-scope') === 'all' ? 'all' : 'mod';
                Array.prototype.forEach.call(scopeWrap.querySelectorAll('button'), function (o) {
                    o.classList.toggle('on', o === b);
                });
                nqcColorPreviewFlush();
            });
        });
    }

    x.addEventListener('click', function () { nqcColorCloseEditor(true); });
    ok.addEventListener('click', nqcColorEditorApply);
    return box;
}

/* 把 st.hsl 刷到滑条/色块/轨道上，并触发实时预览 */
function nqcColorInlineSync() {
    const st = nqcColorState;
    const ed = st.edit;
    const box = st.editEl;
    if (!ed || !box) return;
    const hsl = st.hsl;
    const rgb = nqcColorFromHsl(hsl.h, hsl.s, hsl.l);
    const a = hsl.a == null ? 1 : hsl.a;
    // 没动滑条时保持原字符串，避免 HSL 反算带来的 1/255 级漂移
    const same = st.hsl0 && hsl.h === st.hsl0.h && hsl.s === st.hsl0.s && hsl.l === st.hsl0.l &&
        (hsl.a == null ? 1 : hsl.a) === (st.hsl0.a == null ? 1 : st.hsl0.a);
    const text = same ? ed.value : nqcColorText({ r: rgb.r, g: rgb.g, b: rgb.b, a: a }, ed.kind === 'std');
    const swi = box.querySelector('.nqc-cl-eswi');
    const val = box.querySelector('.nqc-cl-eval');
    if (swi) swi.style.background = 'rgba(' + rgb.r + ',' + rgb.g + ',' + rgb.b + ',' + (Math.round(a * 100) / 100) + ')';
    if (val) val.textContent = text;
    const ho = box.querySelector('[data-o="h"]');
    const so = box.querySelector('[data-o="s"]');
    const lo = box.querySelector('[data-o="l"]');
    const ao = box.querySelector('[data-o="a"]');
    if (ho) ho.textContent = hsl.h + '°';
    if (so) so.textContent = hsl.s + '%';
    if (lo) lo.textContent = hsl.l + '%';
    if (ao) ao.textContent = Math.round(a * 100) + '%';
    const hi = box.querySelector('[data-k="h"]');
    const si = box.querySelector('[data-k="s"]');
    const li = box.querySelector('[data-k="l"]');
    const ai = box.querySelector('[data-k="a"]');
    if (hi) hi.style.backgroundImage = 'linear-gradient(90deg,#ff3b30,#ffcc00,#34c759,#32ade6,#5856d6,#ff2d55,#ff3b30)';
    if (si) si.style.backgroundImage = 'linear-gradient(90deg,hsl(' + hsl.h + ',0%,' + hsl.l + '%),hsl(' + hsl.h + ',100%,' + hsl.l + '%))';
    if (li) li.style.backgroundImage = 'linear-gradient(90deg,#000000,hsl(' + hsl.h + ',' + hsl.s + '%,50%),#ffffff)';
    if (ai) {
        ai.style.backgroundImage = 'linear-gradient(90deg,rgba(' + rgb.r + ',' + rgb.g + ',' + rgb.b + ',0),rgba(' + rgb.r + ',' + rgb.g + ',' + rgb.b + ',1)),repeating-conic-gradient(#e8e8ec 0% 25%,#ffffff 0% 50%)';
        ai.style.backgroundSize = 'auto,8px 8px';
    }
    nqcColorPreviewText(text);
}

function nqcColorPreviewText(text) {
    const st = nqcColorState;
    const ed = st.edit;
    if (!ed) return;
    st.pendingText = text;
    // 只是把面板打开、滑条没动过：别去重写 CSS（会把 #fff 这类原写法规范化，白白改动主题）
    if (ed.value && text === ed.value) {
        if (ed.kind === 'std') {
            if (st.snapStd && st.snapStd !== text) nqcColorSetVar(ed.key, st.snapStd);
        } else if (st.editNext && st.editNext !== st.snapCss) {
            st.editNext = st.snapCss;
            nqcColorInject(st.snapCss);
        }
        return;
    }
    if (ed.kind === 'std') {
        nqcColorSetVar(ed.key, text);
        st.editNext = text;
        return;
    }
    // 拖动时合并成每 70ms 一次，避免 600KB 的 CSS 被连续重写
    if (st.previewTimer) return;
    st.previewTimer = setTimeout(function () {
        st.previewTimer = 0;
        nqcColorPreviewFlush();
    }, 70);
}

function nqcColorOpenEditor(cfg, chip) {
    const st = nqcColorState;
    nqcColorCloseEditor(true);
    const c = nqcColorParse(cfg.value) || { r: 0, g: 0, b: 0, a: 1 };
    st.edit = cfg;
    st.editChip = chip || null;
    st.hsl = nqcColorToHsl(c);
    st.hsl0 = { h: st.hsl.h, s: st.hsl.s, l: st.hsl.l, a: st.hsl.a };
    st.editNext = '';
    st.pendingText = cfg.value;
    // 以「页面里真正生效的那份 CSS」为准，取消时才能一字不差地还原；
    // 落盘始终改 pu 里的那份，别把别的扩展临时塞进来的碎片写进主题
    const live = document.getElementById('custom-style');
    st.snapCss = (live && live.textContent) ? live.textContent : st.css;
    st.baseCss = st.css;
    st.snapStd = cfg.value;
    st.snapTokens = nqcColorTokens(st.snapCss);
    cfg.scope = 'mod';
    const box = nqcColorInlineBuild(cfg, st.hsl);
    st.editEl = box;
    const chips = chip && chip.parentNode ? chip.parentNode : null;
    if (chips && chips.parentNode) chips.parentNode.insertBefore(box, chips.nextSibling);
    else if (nqcColorListEl) nqcColorListEl.insertBefore(box, nqcColorListEl.firstChild);
    if (chip) chip.classList.add('on');
    nqcColorInlineSync();
    window.requestAnimationFrame(function () {
        if (box.isConnected && box.scrollIntoView) box.scrollIntoView({ block: 'nearest' });
    });
}

function nqcColorPreviewFlush() {
    const st = nqcColorState;
    const ed = st.edit;
    if (!ed || ed.kind !== 'css') return;
    if (st.previewTimer) {
        clearTimeout(st.previewTimer);
        st.previewTimer = 0;
    }
    const scopeMod = ed.scope === 'all' ? '' : ed.mod;
    const r = nqcColorReplace(st.snapCss, ed.key, st.pendingText, scopeMod, st.snapTokens);
    st.editNext = r.css;
    nqcColorInject(r.css);
    // 同时算出「要存进主题的那份」，基于 pu 里的原文
    if (st.baseCss && st.baseCss !== st.snapCss) {
        st.editNextBase = nqcColorReplace(st.baseCss, ed.key, st.pendingText, scopeMod, nqcColorTokens(st.baseCss)).css;
    } else {
        st.editNextBase = r.css;
    }
}

function nqcColorCloseEditor(restore) {
    const st = nqcColorState;
    const ed = st.edit;
    if (st.previewTimer) {
        clearTimeout(st.previewTimer);
        st.previewTimer = 0;
    }
    if (restore && ed) {
        if (ed.kind === 'std') nqcColorSetVar(ed.key, st.snapStd);
        else nqcColorInject(st.snapCss);
    }
    const box = st.editEl;
    if (box) {
        box.classList.add('gone');
        setTimeout(function () {
            // 手快连点时，别把刚打开的新滑条当成旧的收走
            if (box.parentNode && st.editEl !== box) box.parentNode.removeChild(box);
        }, 150);
    }
    if (st.editChip && st.editChip.classList) st.editChip.classList.remove('on');
    st.editEl = null;
    st.editChip = null;
    st.edit = null;
    st.editNext = '';
    st.pendingText = '';
}

function nqcColorCommit(css) {
    const st = nqcColorState;
    st.css = css;
    const pu = nqcColorPU();
    if (pu) pu.custom_css = css;
    nqcColorInject(css);
    const ta = document.getElementById('customCSS');
    if (ta) ta.value = css;
    nqcColorSave();
    st.tokens = nqcColorTokens(css);
    st.mods = nqcColorGroup(st.tokens);
    if (nqcColorSubEl) {
        nqcColorSubEl.textContent = st.tokens.length + ' 个颜色锚点 · ' + st.mods.length + ' 个模块 · 点色块滑动改色';
    }
    nqcColorRender();
}

function nqcColorEditorApply() {
    const st = nqcColorState;
    const ed = st.edit;
    if (!ed) return;
    if (ed.kind === 'std') {
        const text = st.pendingText || st.snapStd;
        const pu = nqcColorPU();
        if (pu) pu[ed.key] = text;
        nqcColorSetVar(ed.key, text);
        nqcColorSave();
        nqcColorCloseEditor(false);
        nqcColorRender();
        nqcColorTip('已改「' + ed.label + '」');
        return;
    }
    nqcColorPreviewFlush();
    const base = st.baseCss || st.css;
    const finalCss = st.editNextBase || st.editNext || base;
    nqcColorCloseEditor(false);
    if (finalCss === base) {
        nqcColorTip('颜色没变');
        return;
    }
    st.undo.push(base);
    if (st.undo.length > 20) st.undo.shift();
    nqcColorCommit(finalCss);
    nqcColorTip('已生效 · 要固化请点「存回主题」');
}

function nqcColorUndo() {
    const st = nqcColorState;
    if (!st.undo.length) { nqcColorTip('没有可撤销的改动'); return; }
    const prev = st.undo.pop();
    nqcColorCommit(prev);
    nqcColorTip('已撤销上一步');
}

function nqcColorSaveTheme() {
    const pu = nqcColorPU();
    if (!pu) { nqcColorTip('没读到主题数据'); return; }
    const sel = document.getElementById('themes');
    const name = pu.theme || (sel ? sel.value : '');
    if (!name) { nqcColorTip('先选一个主题再存回'); return; }
    const body = {
        name: name,
        blur_strength: pu.blur_strength,
        main_text_color: pu.main_text_color,
        italics_text_color: pu.italics_text_color,
        underline_text_color: pu.underline_text_color,
        quote_text_color: pu.quote_text_color,
        blur_tint_color: pu.blur_tint_color,
        chat_tint_color: pu.chat_tint_color,
        user_mes_blur_tint_color: pu.user_mes_blur_tint_color,
        bot_mes_blur_tint_color: pu.bot_mes_blur_tint_color,
        shadow_color: pu.shadow_color,
        shadow_width: pu.shadow_width,
        border_color: pu.border_color,
        font_scale: pu.font_scale,
        fast_ui_mode: pu.fast_ui_mode,
        waifuMode: pu.waifuMode,
        avatar_style: pu.avatar_style,
        chat_display: pu.chat_display,
        toastr_position: pu.toastr_position,
        noShadows: pu.noShadows,
        chat_width: pu.chat_width,
        timer_enabled: pu.timer_enabled,
        timestamps_enabled: pu.timestamps_enabled,
        timestamp_model_icon: pu.timestamp_model_icon,
        mesIDDisplay_enabled: pu.mesIDDisplay_enabled,
        hideChatAvatars_enabled: pu.hideChatAvatars_enabled,
        message_token_count_enabled: pu.message_token_count_enabled,
        expand_message_actions: pu.expand_message_actions,
        enableZenSliders: pu.enableZenSliders,
        enableLabMode: pu.enableLabMode,
        hotswap_enabled: pu.hotswap_enabled,
        custom_css: pu.custom_css,
        bogus_folders: pu.bogus_folders,
        zoomed_avatar_magnification: pu.zoomed_avatar_magnification,
        reduced_motion: pu.reduced_motion,
        compact_input_area: pu.compact_input_area,
        show_swipe_num_all_messages: pu.show_swipe_num_all_messages,
        click_to_edit: pu.click_to_edit,
        media_display: pu.media_display,
    };
    let headers = { 'Content-Type': 'application/json' };
    try {
        const ctx = nqcGetContext();
        if (ctx && typeof ctx.getRequestHeaders === 'function') headers = ctx.getRequestHeaders();
    } catch (e) { /* 用兜底头 */ }
    nqcColorTip('正在存回…');
    fetch('/api/themes/save', { method: 'POST', headers: headers, body: JSON.stringify(body) })
        .then(function (r) { if (!r.ok) throw new Error('save failed'); nqcColorTip('已存回「' + name + '」'); })
        .catch(function () { nqcColorTip('存回失败，确认酒馆服务在跑'); });
}

function nqcMountColorView() {
    nqcColorView = panel ? panel.querySelector('#nqc-color') : null;
    nqcColorListEl = panel ? panel.querySelector('#nqc-cl-list') : null;
    nqcColorNameEl = panel ? panel.querySelector('#nqc-cl-name') : null;
    nqcColorSubEl = panel ? panel.querySelector('#nqc-cl-sub') : null;
    nqcColorFilterEl = panel ? panel.querySelector('#nqc-cl-filter') : null;
    nqcColorTipEl = panel ? panel.querySelector('#nqc-cl-tip') : null;
    if (!nqcColorView) return;
    if (nqcColorView.getAttribute('data-nqc-cv') === '1') {
        if (nqcColorState.loaded) nqcColorRender();
        return;
    }
    nqcColorView.setAttribute('data-nqc-cv', '1');

    const rf = nqcColorView.querySelector('#nqc-cl-refresh');
    if (rf) rf.addEventListener('click', function () { nqcColorRenderView(true); nqcMockReset(); nqcColorTip('已重新读取'); });
    const undo = nqcColorView.querySelector('#nqc-cl-undo');
    if (undo) undo.addEventListener('click', nqcColorUndo);
    const save = nqcColorView.querySelector('#nqc-cl-save');
    if (save) save.addEventListener('click', nqcColorSaveTheme);
    const pk = nqcColorView.querySelector('#nqc-pick-toggle');
    if (pk) pk.addEventListener('click', function () { nqcPickSet(!nqcPick.on); });
    if (!document.__nqcPickKey) {
        document.__nqcPickKey = 1;
        document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && nqcPick.on) nqcPickSet(false); });
    }
    if (nqcColorFilterEl) {
        nqcColorFilterEl.addEventListener('input', function () {
            nqcColorState.filter = nqcColorFilterEl.value || '';
            nqcColorRender();
        });
    }
}

function nqcSyncThemeMode() {
    const onTheme = activePage === 3;
    const onHot = activePage === 4;
    const onColor = activePage === 5;
    if (panel) {
        panel.classList.toggle('theme-mode', onTheme);
        panel.classList.toggle('hot-mode', onHot);
        panel.classList.toggle('color-mode', onColor);
    }
    if (nqcThemeView) nqcThemeView.classList.toggle('show', onTheme);
    if (nqcHotView) nqcHotView.classList.toggle('show', onHot);
    if (nqcColorView) nqcColorView.classList.toggle('show', onColor);
    if (onColor) window.requestAnimationFrame(nqcMockEnsure);
    updateTabs();
}

function nqcMountThemeView() {
    nqcThemeView = panel ? panel.querySelector('#nqc-theme') : null;
    nqcThemeListEl = panel ? panel.querySelector('#nqc-theme-list') : null;
    nqcThemeFilterEl = panel ? panel.querySelector('#nqc-theme-filter') : null;
    nqcThemeHeroAv = panel ? panel.querySelector('#nqc-theme-hero-av') : null;
    nqcThemeHeroNm = panel ? panel.querySelector('#nqc-theme-hero-nm') : null;
    nqcThemeHeroSub = panel ? panel.querySelector('#nqc-theme-hero-sub') : null;
    nqcThemeAutoEl = panel ? panel.querySelector('#nqc-theme-auto') : null;

    if (nqcThemeHeroAv) {
        nqcThemeHeroAv.addEventListener('error', function () { this.style.display = 'none'; });
    }

    // 事件委托：角色再多也只挂一个监听
    if (nqcThemeListEl) {
        nqcThemeListEl.addEventListener('click', (e) => {
            const row = e.target && e.target.closest ? e.target.closest('.nqc-theme-row') : null;
            if (!row) return;
            e.stopPropagation();
            nqcOpenThemePicker(row.dataset.char || '');
        });
    }

    if (nqcThemeAutoEl) {
        nqcThemeAutoEl.addEventListener('click', (e) => {
            e.stopPropagation();
            nqcToggleThemeAuto();
        });
    }

    if (nqcThemeFilterEl) {
        nqcThemeFilterEl.addEventListener('input', () => {
            if (nqcThemeFilterTimer) clearTimeout(nqcThemeFilterTimer);
            nqcThemeFilterTimer = setTimeout(() => {
                nqcThemeFilterTimer = null;
                nqcRenderThemeView();
            }, 140);
        });
    }

    const rf = panel ? panel.querySelector('#nqc-theme-refresh') : null;
    if (rf) {
        rf.addEventListener('click', (e) => {
            e.stopPropagation();
            if (rf.classList.contains('spin')) return;
            rf.classList.add('spin');
            nqcFetchThemeList(true).catch(() => null).then(() => {
                if (!rf.isConnected) return;
                rf.classList.remove('spin');
                nqcRenderThemeView();
                nqcToast('已刷新主题列表');
            });
        });
    }

    nqcUpdateThemeAutoBtn();
    nqcUpdateThemeHero();
}

function nqcCloseThemePicker() {
    const close = nqcThemePickerClose;
    nqcThemePickerClose = null;
    nqcThemePickerEl = null;
    if (close) {
        try { close(); } catch (e) { /* 忽略 */ }
    }
}

function nqcOpenThemePicker(charName) {
    nqcCloseThemePicker();
    if (!panel || !charName) return;

    const modal = document.createElement('div');
    modal.className = 'nqc-modal nqc-persona-modal nqc-theme-picker';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-label', '选择角色主题');

    const card = document.createElement('div');
    card.className = 'nqc-persona-card nqc-theme-card';
    card.addEventListener('click', (e) => e.stopPropagation());

    const head = document.createElement('div');
    head.className = 'nqc-persona-head';
    const htext = document.createElement('div');
    htext.className = 'nqc-persona-headtext';
    const title = document.createElement('div');
    title.className = 'nqc-persona-title';
    title.textContent = '角色主题';
    const sub = document.createElement('div');
    sub.className = 'nqc-persona-sub';
    htext.appendChild(title);
    htext.appendChild(sub);
    const x = document.createElement('button');
    x.type = 'button';
    x.className = 'nqc-persona-close';
    x.setAttribute('aria-label', '关闭');
    x.innerHTML = '&times;';
    head.appendChild(htext);
    head.appendChild(x);

    const tools = document.createElement('div');
    tools.className = 'nqc-theme-p-tool';
    tools.innerHTML = '<div class="nqc-theme-search">' + NQC_SVG_SEARCH +
        '<input type="text" class="nqc-theme-p-filter" placeholder="搜索主题" autocomplete="off"></div>';
    const filterIn = tools.querySelector('.nqc-theme-p-filter');

    const list = document.createElement('div');
    list.className = 'nqc-persona-list nqc-theme-p-list';

    card.appendChild(head);
    card.appendChild(tools);
    card.appendChild(list);
    modal.appendChild(card);
    panel.appendChild(modal);
    nqcThemePickerEl = modal;

    const close = () => {
        if (!modal.parentNode) return;
        try { modal.parentNode.removeChild(modal); } catch (e) { /* 忽略 */ }
        document.removeEventListener('keydown', onKey, true);
        if (nqcThemePickerEl === modal) {
            nqcThemePickerEl = null;
            nqcThemePickerClose = null;
        }
    };
    nqcThemePickerClose = close;

    function onKey(e) {
        if (e.key === 'Escape') {
            e.preventDefault();
            e.stopPropagation();
            close();
        }
    }
    document.addEventListener('keydown', onKey, true);

    const headerText = () => {
        const bound = nqcThemeBindingOf(charName);
        const tail = nqcThemeNames.length ? (' · ' + nqcThemeNames.length + ' 个主题') : '';
        sub.textContent = charName + (bound ? (' · ' + bound) : ' · 未绑定') + tail;
        sub.title = sub.textContent;
    };

    function pick(themeName) {
        const isCurrent = charName === nqcCurrentCharName();
        if (!themeName) {
            if (!nqcThemeBindingOf(charName)) { close(); return; }
            nqcBindTheme(charName, '');
            nqcRenderThemeView();
            close();
            nqcToast('已解除「' + charName + '」的主题绑定');
            return;
        }

        nqcBindTheme(charName, themeName);
        let applied = false;
        if (isCurrent && settings.themeAutoApply) applied = nqcApplyTheme(themeName);
        nqcRenderThemeView();
        close();

        if (applied) nqcToast('已应用「' + themeName + '」');
        else if (isCurrent && settings.themeAutoApply) nqcToast('已绑定「' + themeName + '」，该主题暂不在主题列表中');
        else nqcToast('已为「' + charName + '」绑定「' + themeName + '」');
    }

    function makeRow(themeName, label, desc, checked) {
        const row = document.createElement('button');
        row.type = 'button';
        row.className = 'nqc-persona-row nqc-theme-p-row' + (checked ? ' is-bound' : '');

        const tile = document.createElement('span');
        tile.className = 'nqc-theme-tile' + (themeName ? '' : ' is-none');
        tile.textContent = themeName ? nqcMonogram(themeName) : '—';

        const txt = document.createElement('span');
        txt.className = 'nqc-persona-txt';
        const nm = document.createElement('span');
        nm.className = 'nqc-persona-name';
        nm.textContent = label;
        txt.appendChild(nm);
        if (desc) {
            const ds = document.createElement('span');
            ds.className = 'nqc-persona-desc';
            ds.textContent = desc;
            txt.appendChild(ds);
        }

        const check = document.createElement('span');
        check.className = 'nqc-persona-check';
        check.innerHTML = NQC_SVG_CHECK;

        row.appendChild(tile);
        row.appendChild(txt);
        row.appendChild(check);
        row.addEventListener('click', () => pick(themeName));
        return row;
    }

    function renderThemes() {
        const filter = String(filterIn.value || '').trim().toLowerCase();
        const bound = nqcThemeBindingOf(charName);
        list.innerHTML = '';

        const frag = document.createDocumentFragment();
        let shown = 0;

        frag.appendChild(makeRow('', '不绑定主题', '只记录绑定，不自动切换', !bound));

        for (const t of nqcThemeNames) {
            if (filter && t.toLowerCase().indexOf(filter) === -1) continue;
            frag.appendChild(makeRow(t, t, '', t === bound));
            shown++;
        }
        list.appendChild(frag);

        if (!nqcThemeNames.length) {
            const tip = document.createElement('div');
            tip.className = 'nqc-persona-empty nqc-theme-p-empty';
            tip.innerHTML = themesLoaded
                ? '<b>还没读到主题</b>返回上一页点刷新，稍后再试'
                : '<b>正在读取主题</b>首次打开只需稍等片刻';
            list.appendChild(tip);
        } else if (!shown) {
            const tip = document.createElement('div');
            tip.className = 'nqc-persona-empty nqc-theme-p-empty';
            tip.innerHTML = '<b>没有匹配的主题</b>换个关键词试试';
            list.appendChild(tip);
        }
        headerText();
    }

    let themesLoaded = false;

    let filterTimer = null;
    filterIn.addEventListener('input', () => {
        if (filterTimer) clearTimeout(filterTimer);
        filterTimer = setTimeout(() => {
            filterTimer = null;
            renderThemes();
        }, 120);
    });

    x.addEventListener('click', close);
    modal.addEventListener('click', (e) => { if (e.target === modal) close(); });

    renderThemes();
    nqcFetchThemeList().catch(() => null).then(() => {
        themesLoaded = true;
        if (!modal.isConnected) return;
        renderThemes();
    });
}

function nqcUnbindThemeEvents() {
    const c = nqcGetContext();
    if (c && c.eventSource) {
        nqcThemeListeners.forEach(({ name, fn }) => {
            try { c.eventSource.removeListener(name, fn); } catch (e) { try { c.eventSource.off(name, fn); } catch (_) { /* 忽略 */ } }
        });
    }
    nqcThemeListeners.length = 0;
}

function nqcBindThemeEvents() {
    nqcUnbindThemeEvents();
    const c = nqcGetContext();
    if (!c || !c.eventSource) return;
    const et = c.eventTypes || {};
    const on = (key, fn) => {
        const name = et[key];
        if (!name) return;
        try {
            c.eventSource.on(name, fn);
            nqcThemeListeners.push({ name, fn });
        } catch (e) { /* 忽略 */ }
    };
    on('CHAT_CHANGED', nqcOnThemeChatChanged);
    on('CHARACTER_MESSAGE_RENDERED', nqcUpdateThemeHighlight);
    on('CHARACTER_PAGE_LOADED', nqcOnThemeCharListLoaded);
}

function nqcInitTheme() {
    // 一次性迁移旧扩展数据：绑定表 + 自动应用开关
    try {
        if (!settings.themeMigrated) {
            const old = extension_settings ? extension_settings['character-theme-binder'] : null;
            if (old && old.bindings && typeof old.bindings === 'object') {
                Object.keys(old.bindings).forEach((key) => {
                    const val = old.bindings[key];
                    if (typeof val === 'string' && val && !settings.themeBindings[key]) settings.themeBindings[key] = val;
                });
                if (typeof old.enabled === 'boolean') settings.themeAutoApply = old.enabled;
            }
            settings.themeMigrated = true;
            saveSettingsDebounced();
            console.log('[nqc-theme] 角色主题绑定已并入快捷指令面板');
        }
    } catch (e) {
        console.warn('[nqc-theme] 旧主题绑定数据迁移失败', e);
    }

    nqcUpdateThemeAutoBtn();
    nqcUpdateThemeHero();
    nqcBindThemeEvents();
}

function nqcDestroyTheme() {
    if (nqcThemeApplyTimer) { clearTimeout(nqcThemeApplyTimer); nqcThemeApplyTimer = null; }
    if (nqcThemePageTimer) { clearTimeout(nqcThemePageTimer); nqcThemePageTimer = null; }
    if (nqcThemeFilterTimer) { clearTimeout(nqcThemeFilterTimer); nqcThemeFilterTimer = null; }
    nqcCloseThemePicker();
    nqcUnbindThemeEvents();
    nqcThemeView = null;
    nqcThemeListEl = null;
    nqcThemeFilterEl = null;
    nqcThemeHeroAv = null;
    nqcThemeHeroNm = null;
    nqcThemeHeroSub = null;
    nqcThemeAutoEl = null;
    nqcThemeHighlightChar = null;
    nqcThemeCharCache = null;
}

// ========== 面板构建 ==========

const NQC_STAR_ROW = (function () {
    let out = '';
    for (let i = 1; i <= 8; i++) {
        out += '<svg class="nqc-star s' + i + '" viewBox="0 0 24 24" aria-hidden="true">'
            + '<path d="M12 2.4c.7 4.7 2.5 6.5 7.2 7.2-4.7.7-6.5 2.5-7.2 7.2-.7-4.7-2.5-6.5-7.2-7.2 4.7-.7 6.5-2.5 7.2-7.2Z"/>'
            + '</svg>';
    }
    return out;
})();

function buildPanel() {
    // 防御：清理可能残留的重复面板
    const stale = document.getElementById('nqc-panel');
    if (stale) stale.remove();
    const staleMask = document.getElementById('nqc-mask');
    if (staleMask) staleMask.remove();

    mask = document.createElement('div');
    mask.id = 'nqc-mask';
    mask.dataset.nqcOwn = NQC_OWNER;
    document.body.appendChild(mask);

    panel = document.createElement('div');
    panel.id = 'nqc-panel';
    panel.dataset.nqcOwn = NQC_OWNER;
    panel.innerHTML =
        '<div id="nqc-handle"></div>' +
        '<div class="nqc-id" id="nqc-id">' +
        '<div class="nqc-id-avs">' +
        '<img class="nqc-id-av char" id="nqc-id-char" alt="">' +
        '<img class="nqc-id-av user" id="nqc-id-user" alt="">' +
        '</div>' +
        '<div class="nqc-id-txt">' +
        '<div class="nqc-id-nm" id="nqc-id-nm"></div>' +
        '<div class="nqc-id-sub">恋与酒馆</div>' +
        '</div>' +
        '</div>' +
        '<button type="button" class="nqc-accent-btn" id="nqc-accent-btn" title="当前为黑白配色，点击跟随 CSS 主题" aria-label="配色：黑白" aria-pressed="false">' + NQC_ICON_CONTRAST + '</button>' +
        '<button type="button" class="nqc-night-btn" id="nqc-night-btn" title="切换到夜间模式">' +
        NIGHT_ICON_MOON +
        '</button>' +
        '<div class="nqc-tabs" id="nqc-tabs">' +
        '<button type="button" class="nqc-tab active" data-pg="1" title="指令">Quick</button>' +
        '<button type="button" class="nqc-tab" data-pg="2" title="指令第二页">More</button>' +
        '<button type="button" class="nqc-tab" data-pg="3" title="主题绑定">Theme</button>' +
        '<button type="button" class="nqc-tab" data-pg="4" title="热更新">Update</button>' +
        '<button type="button" class="nqc-tab" data-pg="5" title="美化改色">Color</button>' +
        '</div>' +
        '<div class="nqc-sec" id="nqc-sec">COMMANDS · I</div>' +
        '<div class="nqc-add-row" id="nqc-add-row">' +
        '<input type="text" class="nqc-input" id="nqc-input" placeholder="输入新指令…" maxlength="500">' +
        '<button type="button" class="nqc-row-btn confirm" id="nqc-confirm" title="确认添加" aria-label="确认添加"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 5.6v12.8M5.6 12h12.8"/></svg></button>' +
        '<button type="button" class="nqc-row-btn" id="nqc-cancel" title="取消" aria-label="取消"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M6.6 6.6 17.4 17.4M17.4 6.6 6.6 17.4"/></svg></button>' +
        '<button type="button" class="nqc-add-del" id="nqc-add-del" title="删除指令" aria-pressed="false">删除</button>' +
        '</div>' +
        '<div class="nqc-list" id="nqc-list"></div>' +
        '<div class="nqc-theme" id="nqc-theme">' +
        '<div class="nqc-theme-hero">' +
        '<img class="nqc-theme-hero-av" id="nqc-theme-hero-av" alt="">' +
        '<div class="nqc-theme-hero-txt">' +
        '<span class="nqc-theme-hero-nm" id="nqc-theme-hero-nm">未选择角色</span>' +
        '<span class="nqc-theme-hero-sub" id="nqc-theme-hero-sub">切换角色时自动套用绑定主题</span>' +
        '</div>' +
        '<button type="button" class="nqc-theme-switch" id="nqc-theme-auto" role="switch" aria-checked="true" title="切换角色时自动应用绑定主题"><span class="nqc-theme-knob"></span></button>' +
        '</div>' +
        '<div class="nqc-theme-tools">' +
        '<div class="nqc-theme-search">' + NQC_SVG_SEARCH +
        '<input type="text" id="nqc-theme-filter" placeholder="搜索角色或主题" autocomplete="off"></div>' +
        '<button type="button" class="nqc-arc-rf nqc-theme-rf" id="nqc-theme-refresh" title="重新读取主题列表">' + NQC_SVG_REFRESH + '</button>' +
        '</div>' +
        '<div class="nqc-theme-list" id="nqc-theme-list"></div>' +
        '</div>' +
        '<div class="nqc-hot" id="nqc-hot">' +
        '<label class="nqc-hot-auto">' +
        '<span class="nqc-hot-auto-txt">' +
        '<span class="nqc-hot-auto-title">自动监视改动</span>' +
        '<span class="nqc-hot-auto-desc">改完文件静默换上新版，不用手点</span>' +
        '</span>' +
        '<input type="checkbox" class="nqc-hot-auto-in" id="nqc-hot-auto">' +
        '<span class="nqc-hot-switch"></span>' +
        '</label>' +
        '<div class="nqc-hot-tools">' +
        '<div class="nqc-hot-search">' + NQC_SVG_SEARCH +
        '<input type="text" id="nqc-hot-filter" placeholder="搜索扩展" autocomplete="off"></div>' +
        '<button type="button" class="nqc-arc-rf" id="nqc-hot-scan" title="重新扫描扩展">' + NQC_SVG_REFRESH + '</button>' +
        '</div>' +
        '<div class="nqc-hot-list" id="nqc-hot-list"></div>' +
        '<div class="nqc-hot-foot">' +
        '<span class="nqc-hot-tip" id="nqc-hot-tip">点一行即更新，当前对话不受影响</span>' +
        '<button type="button" class="nqc-hot-all" id="nqc-hot-all">全部样式</button>' +
        '</div>' +
        '</div>' +
        '<div class="nqc-color" id="nqc-color">' +
        '<div class="nqc-cl-hero">' +
        '<div class="nqc-cl-hero-txt">' +
        '<span class="nqc-cl-hero-nm" id="nqc-cl-name">读取中…</span>' +
        '<span class="nqc-cl-hero-sub" id="nqc-cl-sub">点任意色块即可改色</span>' +
        '</div>' +
        '<button type="button" class="nqc-cl-rf" id="nqc-cl-refresh" title="重新读取当前美化">' + NQC_SVG_REFRESH + '</button>' +
        '</div>' +
        '<div class="nqc-cl-mock" id="nqc-cl-mock"></div>' +
        '<div class="nqc-cl-mocktip"><span id="nqc-pick-txt">点界面上的任意一块，就改它那块的颜色</span>' +
        '<button type="button" class="nqc-pick-btn" id="nqc-pick-toggle" title="吸管：拖到任意一块上松开，精准定位它的颜色" aria-pressed="false">' +
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15.6 3.4a2.7 2.7 0 0 1 3.8 3.8l-2.1 2.1"></path><path d="M13.3 5.7 18 10.4"></path><path d="M11.7 7.3 5 14a3.1 3.1 0 0 0-.8 2.9l.5 2.2 2.2.5a3.1 3.1 0 0 0 2.9-.8l6.7-6.7"></path><path d="M4.1 19.7 2 21.8"></path></svg><span>吸管</span></button></div>' +
        '<div class="nqc-cl-search">' + NQC_SVG_SEARCH +
        '<input type="text" id="nqc-cl-filter" placeholder="搜索颜色或模块" autocomplete="off"></div>' +
        '<div class="nqc-cl-list" id="nqc-cl-list"></div>' +
        '<div class="nqc-cl-foot">' +
        '<button type="button" class="nqc-cl-btn" id="nqc-cl-undo">撤销</button>' +
        '<button type="button" class="nqc-cl-btn" id="nqc-cl-save">存回主题</button>' +
        '<span class="nqc-cl-tip" id="nqc-cl-tip">改完即生效</span>' +
        '</div>' +
        '</div>' +
        '<div class="nqc-add-bar" id="nqc-add-bar">' +
        '<button type="button" class="nqc-add-btn" id="nqc-add-btn" title="新增指令" aria-label="新增指令">' +
        '<svg class="nqc-add-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M12 5.5v13M5.5 12h13"/></svg>' +
        '</button>' +
        '<button type="button" class="nqc-add-del" id="nqc-add-del" title="删除指令" aria-label="删除指令" aria-pressed="false">' +
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true"><path d="M6.6 6.6 17.4 17.4M17.4 6.6 6.6 17.4"/></svg>' +
        '</button>' +
        '</div>' +
        '<div class="nqc-divider" id="nqc-divider">' + NQC_STAR_ROW + '</div>' +
        '<div class="nqc-arc" id="nqc-arc">' +
        '<div class="nqc-arc-bar">' +
        '<span class="nqc-arc-title" id="nqc-arc-title">聊天存档</span>' +
        '<span class="nqc-arc-sel-nm" id="nqc-arc-sel-nm"></span>' +
        '<span class="nqc-arc-sel-sub" id="nqc-arc-sel-sub"></span>' +
        '<span class="nqc-arc-stats" id="nqc-arc-stats"></span>' +
        '<button type="button" class="nqc-arc-newbtn" id="nqc-arc-newbtn">＋ 新聊天</button>' +
        '<button type="button" class="nqc-arc-rf" id="nqc-arc-refresh" title="刷新存档列表"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/></svg></button>' +
        '</div>' +
        '<div class="nqc-arc-search">' +
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="6.4"/><path d="M15.9 15.9 20 20"/></svg>' +
        '<input type="text" id="nqc-arc-filter-in" placeholder="搜索角色或备注" autocomplete="off">' +
        '</div>' +
        '<div class="nqc-arc-rail" id="nqc-arc-rail"></div>' +
        '<div class="nqc-arc-panel" id="nqc-arc-panel">' +
        '<div class="nqc-arc-list" id="nqc-arc-list"></div>' +
        '</div>' +
        '</div>';
    document.body.appendChild(panel);

    listEl = panel.querySelector('#nqc-list');
    idNameEl = panel.querySelector('#nqc-id-nm');
    idCharImg = panel.querySelector('#nqc-id-char');
    idUserImg = panel.querySelector('#nqc-id-user');
    bindImgFallback(idCharImg);
    bindImgFallback(idUserImg);
    // 顶部角色头像 → 角色 Ins 主页（存档 / 总楼层 / 游玩时长）
    if (idCharImg) {
        idCharImg.style.cursor = 'pointer';
        idCharImg.title = '查看角色主页';
        idCharImg.addEventListener('click', (e) => {
            e.stopPropagation();
            try {
                if (nqcArchive && typeof nqcArchive.openProfile === 'function') nqcArchive.openProfile();
            } catch (err) { /* 主页不影响面板主体 */ }
        });
    }
    // 顶栏身份：ID 文字点一下进编辑；头像区空白处/右侧头像也能进（左侧头像仍开角色主页）
    if (idNameEl) {
        idNameEl.style.cursor = 'pointer';
        idNameEl.title = '点击编辑头像与 ID';
        idNameEl.addEventListener('click', (e) => { e.stopPropagation(); openIdentityEditor('label'); });
    }
    if (idUserImg) {
        idUserImg.style.cursor = 'pointer';
        idUserImg.title = '点击更换头像与 ID';
        idUserImg.addEventListener('click', (e) => { e.stopPropagation(); openIdentityEditor('user'); });
    }
    const idAvs = panel.querySelector('.nqc-id-avs');
    if (idAvs) {
        idAvs.title = '点击更换头像与 ID';
        idAvs.addEventListener('click', (e) => { if (e.target === idCharImg) return; openIdentityEditor(); });
    }
    addBtn = panel.querySelector('#nqc-add-btn');
    addRow = panel.querySelector('#nqc-add-row');
    addBar = panel.querySelector('#nqc-add-bar');
    addDelBtn = panel.querySelector('#nqc-add-del');
    inputEl = panel.querySelector('#nqc-input');

    // 页签：切换第一页/第二页（两页指令相互独立，切换只重渲染列表）
    tabBtns = Array.prototype.slice.call(panel.querySelectorAll('.nqc-tab'));
    tabBtns.forEach((btn) => {
        btn.addEventListener('click', () => switchPage(Number(btn.dataset.pg) || 1));
        // 主题常把 button 圆角清零：用内联 important 兜底，保证胶囊页签不被拉直
        try { btn.style.setProperty('border-radius', '999px', 'important'); } catch (e) { /* 忽略 */ }
    });
    try {
        const tabsEl = panel.querySelector('.nqc-tabs');
        if (tabsEl) tabsEl.style.setProperty('border-radius', '999px', 'important');
        panel.style.setProperty('border-radius', '0', 'important');
    } catch (e) { /* 忽略 */ }

    // 夜间模式：灰色大背景 + 黑色子模块 + 白色文本（状态本地持久化）
    const nightBtn = panel.querySelector('#nqc-night-btn');
    // 只钉住位置与尺寸；底色 / 描边交给样式层（样式层已按 id 压住主题的 button 规则）
    try {
        nightBtn.style.setProperty('top', '14px', 'important');
        nightBtn.style.setProperty('right', '14px', 'important');
    } catch (e) { /* 忽略 */ }
    const applyNight = (on) => {
        panel.classList.toggle('night', on);
        mask.classList.toggle('night', on);
        nightBtn.innerHTML = on ? NIGHT_ICON_SUN : NIGHT_ICON_MOON;
        nightBtn.title = on ? '切换到日间模式' : '切换到夜间模式';
        applyAccentTheme();
    };
    applyNight(!!settings.nightMode);
    syncThemeObserver();
    nightBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        settings.nightMode = !panel.classList.contains('night');
        saveSettingsDebounced();
        applyNight(settings.nightMode);
    });

    // 夜间 class 可能由初始化/外部流程切换，监听后同步重算实色强调，避免浅底白字
    // 只认 night 的变化：开合面板（is-open）、切页（theme-mode / hot-mode）都不影响实色强调，
    // 却会让 class 变一次，若无脑重算就是每次开面板多做一次强制重排
    try {
        const accentObserver = new MutationObserver(function (muts) {
            const before = (muts && muts.length ? muts[0].oldValue : '') || '';
            const after = panel.className || '';
            const wasNight = before.indexOf('night') >= 0;
            const isNight = after.indexOf('night') >= 0;
            if (wasNight !== isNight) scheduleAccentTheme();
        });
        accentObserver.observe(panel, { attributes: true, attributeFilter: ['class'], attributeOldValue: true });
    } catch (e) { /* 忽略 */ }

    // 配色模式：默认黑白；点一下切换为跟随当前 CSS 主题，再点切回黑白
    const accentBtn = panel.querySelector('#nqc-accent-btn');
    if (accentBtn) {
        // 同上：位置内联钉住，配色与描边由样式层决定
        try {
            accentBtn.style.setProperty('top', '14px', 'important');
            accentBtn.style.setProperty('right', '46px', 'important');
        } catch (e) { /* 忽略 */ }
        accentBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            settings.accentMode = settings.accentMode === 'theme' ? 'mono' : 'theme';
            saveSettingsDebounced();
            applyAccentTheme();
            syncThemeObserver();
        });
    }

    // 主题绑定页（v1.8.0）：绑定元素引用、事件委托与初始状态
    nqcMountThemeView();
    // 热更页（v1.9.0）：原「无刷新热更新」插件并入，同样只绑一次
    nqcMountHotView();
    // 美化改色页（v1.25.0）：读取当前美化的色板并就地改色
    nqcMountColorView();
    nqcSyncThemeMode();

    // 遮罩点击关闭（桌面端兜底）
    mask.addEventListener('click', closePanel);
    // 收起方式统一交给 bindDismiss：面板外点击（pointerdown / click / touchstart 三重兜底）+ 面板内左滑
    bindDismiss();

    // 新增指令：展开输入行
    addBtn.addEventListener('click', () => {
        nqcSetDelMode(false);
        addRow.classList.add('show');
        if (addBar) addBar.style.display = 'none';
        inputEl.focus();
    });

    // ✕：进入 / 退出「删除指令」模式，气泡上的删除键只在这时出现
    if (addDelBtn) {
        addDelBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            nqcSetDelMode(!delMode);
        });
    }

    // 确认新增
    panel.querySelector('#nqc-confirm').addEventListener('click', addCommand);
    // 取消新增
    panel.querySelector('#nqc-cancel').addEventListener('click', cancelAdd);
    // 回车确认
    inputEl.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            addCommand();
        } else if (e.key === 'Escape') {
            cancelAdd();
        }
    });

    // Esc 关闭面板
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') closePanel();
    });
}

// ========== 分页 ==========

function getCommands() {
    return activePage === 2 ? settings.commands2 : settings.commands;
}

function switchPage(pg) {
    if (pg === activePage) return; // 同页不重复渲染，零开销
    nqcSetDelMode(false); // 离开当前页就退出删除模式，别把状态带过去
    activePage = pg;
    cancelAdd();
    if (pg !== 1) {
        var pnlLeave = document.getElementById('nqc-panel');
        if (pnlLeave) pnlLeave.classList.remove('nqc-flow');
    }
    if (pg !== 5) { try { nqcColorCloseEditor(true); } catch (e) { /* 忽略 */ } } // 离开改色页先还原未应用的预览
    nqcCloseThemePicker(); // 离开主题页时收起可能存在的选择弹窗
    try { nqcSyncCommandChrome(); } catch (e) { /* 忽略 */ } // 分节标题与新增行只属于指令页
    nqcSyncThemeMode();    // 只切显隐/选中态，不重建面板
    if (pg === 3) nqcRenderThemeView(); // 主题页：只重渲染角色主题列表
    else if (pg === 4) nqcRenderHotView(); // 热更页：首次进入才读扩展列表
    else if (pg === 5) nqcColorRenderView(); // 改色页：首次进入才读当前美化
    else renderList(); // 指令页：只重渲染列表（DocumentFragment）
}

function updateTabs() {
    tabBtns.forEach((btn) => {
        btn.classList.toggle('active', (Number(btn.dataset.pg) || 1) === activePage);
    });
    // 页签底下的白色滑块靠这个变量平移（0~4），纯 CSS 过渡，不重建任何节点
    try {
        const box = document.getElementById('nqc-tabs');
        if (box) box.style.setProperty('--nqc-tab-i', String(Math.max(0, Math.min(4, (Number(activePage) || 1) - 1))));
    } catch (e) { /* 忽略 */ }
    try { nqcSyncCommandChrome(); } catch (e) { /* 忽略 */ }
}

// ========== 顶部身份区：用户面具 ⇄ 当前角色 ==========

const identityListeners = [];
let identityBound = false;

// 主面板作用域的上下文桥接（存档 IIFE 内有同名局部函数，这里需独立一份）
function nqcGetContext() {
    try {
        if (window.SillyTavern && typeof window.SillyTavern.getContext === 'function') {
            return window.SillyTavern.getContext() || null;
        }
    } catch (e) { /* 忽略 */ }
    return null;
}

function removeIdentityListeners() {
    const c = nqcGetContext();
    if (c && c.eventSource) {
        identityListeners.forEach(({ name, fn }) => {
            try { c.eventSource.removeListener(name, fn); } catch (e) { try { c.eventSource.off(name, fn); } catch (_) { /* 忽略 */ } }
        });
    }
    identityListeners.length = 0;
    identityBound = false;
}

function bindImgFallback(img) {
    if (!img || img.dataset.fbBound === '1') return;
    img.dataset.fbBound = '1';
    img.addEventListener('error', function () {
        if (this.dataset.fbUsed === '1') { this.style.visibility = 'hidden'; return; }
        this.dataset.fbUsed = '1';
        this.src = '/img/user-default.png';
    });
}

function setImgSrc(img, src) {
    if (!img || !src) return;
    if (img.dataset.src === src) return;
    img.dataset.src = src;
    img.style.visibility = '';
    img.dataset.fbUsed = '0';
    img.src = src;
}

/* ---------- 顶栏身份：头像图片与 ID 文案可自定义并持久化 ----------
   存储跟着扩展设置走（同一个 chat-archive-manager 键），刷新/重启都在。
   char = 左图，user = 右图，label = ID 文案；留空则回落到实时读取的角色/身份卡。 */
const NQC_ID_KEY = 'chat-archive-manager';
function nqcIdStore(){
    try {
        const c = nqcGetContext();
        const es = c && (c.extensionSettings || c.extension_settings);
        if (!es) return null;
        if (!es[NQC_ID_KEY]) es[NQC_ID_KEY] = {};
        const box = es[NQC_ID_KEY];
        if (!box.identity || typeof box.identity !== 'object') box.identity = { char:'', user:'', label:'' };
        if (typeof box.identity.char !== 'string') box.identity.char = '';
        if (typeof box.identity.user !== 'string') box.identity.user = '';
        if (typeof box.identity.label !== 'string') box.identity.label = '';
        return box.identity;
    } catch (e) { return null; }
}
function nqcIdSave(){
    try { const c = nqcGetContext(); if (c && typeof c.saveSettingsDebounced === 'function') c.saveSettingsDebounced(); } catch (e) {}
}
/* 图片裁成正方形再压一层，避免几张原图把设置文件撑大 */
function nqcSquareDataUrl(file, size, cb){
    let done = false;
    const finish = (v) => { if (!done) { done = true; cb(v || ''); } };
    try {
        const fr = new FileReader();
        fr.onload = () => {
            const raw = String(fr.result || '');
            const im = new Image();
            im.onload = () => {
                try {
                    const side = Math.min(im.naturalWidth || im.width, im.naturalHeight || im.height) || 0;
                    if (!side) return finish(raw);
                    const cv = document.createElement('canvas');
                    cv.width = cv.height = size;
                    const cx = cv.getContext('2d');
                    cx.drawImage(im, ((im.naturalWidth || im.width) - side) / 2, ((im.naturalHeight || im.height) - side) / 2, side, side, 0, 0, size, size);
                    let out = '';
                    try { out = cv.toDataURL('image/jpeg', 0.9); } catch (e) { out = raw; }
                    finish(out);
                } catch (e) { finish(raw); }
            };
            im.onerror = () => finish(raw);
            im.src = raw;
        };
        fr.onerror = () => finish('');
        fr.readAsDataURL(file);
    } catch (e) { finish(''); }
}

let nqcIdDlg = null;
let nqcIdDraft = null;
let nqcIdSlot = 'char';
let nqcIdReal = { char:'', user:'' };

function nqcIdBuildDialog(){
    if (nqcIdDlg) return nqcIdDlg;
    const dlg = document.createElement('dialog');
    dlg.id = 'nqc-id-dlg';
    dlg.setAttribute('aria-label', '顶栏头像与 ID');
    dlg.innerHTML =
        '<div class="nqc-idlg-card">' +
            '<div class="nqc-idlg-hd">' +
                '<span class="nqc-idlg-title">头像与 ID</span>' +
                '<span class="nqc-idlg-hint">点图片即可替换</span>' +
            '</div>' +
            '<div class="nqc-idlg-avs">' +
                '<button type="button" class="nqc-idlg-pick" data-slot="char"><img alt=""><span>左 · 角色侧</span></button>' +
                '<button type="button" class="nqc-idlg-pick" data-slot="user"><img alt=""><span>右 · 我的侧</span></button>' +
            '</div>' +
            '<label class="nqc-idlg-fld"><span>ID 文案</span>' +
                '<input type="text" id="nqc-idlg-label" maxlength="60" placeholder="@user_one · @user_two" autocomplete="off" spellcheck="false"></label>' +
            '<div class="nqc-idlg-ft">' +
                '<button type="button" class="nqc-idlg-btn ghost" id="nqc-idlg-reset">恢复默认</button>' +
                '<button type="button" class="nqc-idlg-btn" id="nqc-idlg-close">取消</button>' +
                '<button type="button" class="nqc-idlg-btn primary" id="nqc-idlg-save">保存</button>' +
            '</div>' +
        '</div>' +
        '<input type="file" accept="image/*" id="nqc-idlg-file" hidden>';
    document.body.appendChild(dlg);

    const fileIn = dlg.querySelector('#nqc-idlg-file');
    const labelIn = dlg.querySelector('#nqc-idlg-label');

    dlg.querySelectorAll('.nqc-idlg-pick').forEach((btn) => {
        btn.addEventListener('click', () => {
            nqcIdSlot = btn.dataset.slot === 'user' ? 'user' : 'char';
            fileIn.value = '';
            fileIn.click();
        });
    });
    fileIn.addEventListener('change', () => {
        const f = fileIn.files && fileIn.files[0];
        if (!f || !nqcIdDraft) return;
        nqcSquareDataUrl(f, 320, (url) => {
            if (!url || !nqcIdDraft) return;
            nqcIdDraft[nqcIdSlot] = url;
            nqcIdPaint();
        });
    });
    dlg.querySelector('#nqc-idlg-reset').addEventListener('click', () => {
        nqcIdDraft = { char:'', user:'', label:'' };
        nqcIdPaint();
    });
    dlg.querySelector('#nqc-idlg-close').addEventListener('click', () => { try { dlg.close(); } catch (e) { dlg.removeAttribute('open'); } });
    dlg.querySelector('#nqc-idlg-save').addEventListener('click', () => {
        const box = nqcIdStore();
        if (box && nqcIdDraft) {
            box.char = nqcIdDraft.char || '';
            box.user = nqcIdDraft.user || '';
            box.label = String(nqcIdDraft.label || '').trim();
            nqcIdSave();
        }
        try { dlg.close(); } catch (e) { dlg.removeAttribute('open'); }
        updateIdentity();
        try { window.showToast ? window.showToast('info', '顶栏头像与 ID 已保存') : toastr.info('顶栏头像与 ID 已保存'); } catch (e) {}
    });
    dlg.addEventListener('click', (e) => { if (e.target === dlg) { try { dlg.close(); } catch (er) { dlg.removeAttribute('open'); } } });
    dlg.addEventListener('close', () => { nqcIdDraft = null; });
    nqcIdDlg = dlg;
    return dlg;
}

function nqcIdPaint(){
    if (!nqcIdDlg || !nqcIdDraft) return;
    const pick = {
        char: nqcIdDlg.querySelector('.nqc-idlg-pick[data-slot="char"] img'),
        user: nqcIdDlg.querySelector('.nqc-idlg-pick[data-slot="user"] img'),
    };
    ['char','user'].forEach((k) => {
        const img = pick[k];
        if (!img) return;
        const src = nqcIdDraft[k] || nqcIdReal[k] || '';
        if (src) { img.src = src; img.style.visibility = ''; } else { img.removeAttribute('src'); }
    });
}

function openIdentityEditor(focus){
    const dlg = nqcIdBuildDialog();
    const box = nqcIdStore() || { char:'', user:'', label:'' };
    nqcIdReal = {
        char: (idCharImg && idCharImg.currentSrc) || (idCharImg && idCharImg.src) || '',
        user: (idUserImg && idUserImg.currentSrc) || (idUserImg && idUserImg.src) || '',
    };
    nqcIdDraft = { char: box.char || '', user: box.user || '', label: box.label || '' };
    const labelIn = dlg.querySelector('#nqc-idlg-label');
    labelIn.value = nqcIdDraft.label;
    labelIn.placeholder = nqcOnPanelName() || '@user_one · @user_two';
    dlg.dataset.night = (panel && panel.classList.contains('night')) ? '1' : '0';
    nqcIdPaint();
    try { dlg.showModal(); } catch (e) { dlg.setAttribute('open', ''); }
    if (focus === 'label') setTimeout(() => { try { labelIn.focus(); labelIn.select(); } catch (e) {} }, 60);
    // 打开时把真实图补进草稿预览（没自定图时预览当前角色/身份卡头像）
    nqcIdPaint();
}

/* 当前实时算出来的那行名字，作为 ID 输入框的占位提示 */
function nqcOnPanelName(){
    return idNameEl ? String(idNameEl.dataset.real || idNameEl.textContent || '') : '';
}

function updateIdentity() {
    if (!panel || !idNameEl) return;
    const c = nqcGetContext();
    if (!c) return;

    const pu = c.powerUserSettings || {};
    const personas = pu.personas || {};
    let personaAvatar = (c.chatMetadata && c.chatMetadata.persona) || pu.default_persona || '';
    /* 存档显式绑定的用户设定优先：这份存档绑了 A 就显示 A，
       不再被酒馆全局的默认面具、或上一次残留的 chatMetadata.persona 盖掉（表现为“绑了 A 显示 B 头像”） */
    let boundPersona = '';
    try {
        const esBox = (c.extensionSettings || c.extension_settings || {})['chat-archive-manager'];
        const pb = (esBox && esBox.personaBindings) || {};
        const cIdx0 = (c.characterId === null || c.characterId === undefined || c.characterId === '') ? -1 : Number(c.characterId);
        const ch0 = (Array.isArray(c.characters) && Number.isInteger(cIdx0) && cIdx0 >= 0) ? c.characters[cIdx0] : null;
        const av0 = ch0 && ch0.avatar ? String(ch0.avatar) : '';
        const base0 = String(c.chatId || '').replace(/\.jsonl$/i, '').replace(/\.json$/i, '');
        if (av0 && base0) {
            const cands = [av0 + '::' + base0 + '.jsonl', av0 + '::' + base0, av0 + '::' + base0 + '.json'];
            for (let i0 = 0; i0 < cands.length; i0++) {
                const hit0 = pb[cands[i0]];
                if (hit0 && hit0.avatar) { boundPersona = String(hit0.avatar); break; }
            }
        }
        if (!boundPersona && base0) {
            const want0 = base0.toLowerCase();
            for (const k0 in pb) {
                const sep0 = k0.indexOf('::');
                if (sep0 < 0) continue;
                const file0 = String(k0.slice(sep0 + 2)).replace(/\.(jsonl|json)$/i, '').toLowerCase();
                if (file0 !== want0) continue;
                if (pb[k0] && pb[k0].avatar) { boundPersona = String(pb[k0].avatar); break; }
            }
        }
    } catch (e0) { boundPersona = ''; }
    if (boundPersona) {
        if (personaAvatar && String(personaAvatar) !== boundPersona) {
            try { console.log('[nqc-persona] 顶栏按存档绑定显示', { bound: boundPersona, was: String(personaAvatar) }); } catch (e1) {}
        }
        personaAvatar = boundPersona;
    }
    if (!personaAvatar && c.name1) {
        for (const k in personas) {
            if (personas[k] === c.name1) { personaAvatar = k; break; }
        }
    }
    const userName = c.name1 || personas[personaAvatar] || '';
    const chars = c.characters || [];
    const rawId = c.characterId;
    const idx = (rawId === null || rawId === undefined || rawId === '') ? -1 : Number(rawId);
    let ch = Number.isInteger(idx) && idx >= 0 ? chars[idx] : null;
    let isGroup = false;
    // 群聊：characterId 为空，退化为群组名与群头像
    if (!ch && c.groupId && Array.isArray(c.groups)) {
        const g = c.groups.find((x) => String(x.id) === String(c.groupId));
        if (g) { ch = { name: g.name, avatar: g.avatar_url || '' }; isGroup = true; }
    }
    const charName = ch && ch.name ? ch.name : '';

    const thumb = (type, file) => {
        try { return (c.getThumbnailUrl ? c.getThumbnailUrl(type, file) : '') || ''; } catch (e) { return ''; }
    };

    const ido = nqcIdStore() || { char:'', user:'', label:'' };
    const realUser = personaAvatar ? thumb('persona', personaAvatar) : '/img/user-default.png';
    const realChar = (ch && ch.avatar)
        ? (isGroup ? ('/characters/' + encodeURIComponent(ch.avatar))
                   : (thumb('avatar', ch.avatar) || ('/characters/' + encodeURIComponent(ch.avatar))))
        : '';
    nqcIdReal = { char: realChar, user: realUser || '' };

    if (idUserImg) {
        setImgSrc(idUserImg, ido.user || realUser || '/img/user-default.png');
        idUserImg.style.display = '';
    }
    if (idCharImg) {
        if (ido.char) {
            setImgSrc(idCharImg, ido.char);
            idCharImg.style.display = '';
        } else if (realChar) {
            setImgSrc(idCharImg, realChar);
            idCharImg.style.display = '';
        } else {
            idCharImg.style.display = 'none';
        }
    }
    const realLabel = [userName, charName].filter(Boolean).join(' & ');
    idNameEl.dataset.real = realLabel;
    idNameEl.textContent = (ido.label || '').trim() || realLabel;
    idNameEl.title = idNameEl.textContent + ' · 点击编辑头像与 ID';
}

function bindIdentityEvents() {
    if (identityBound) removeIdentityListeners();
    const c = nqcGetContext();
    if (!c || !c.eventSource) return;
    const et = c.eventTypes || {};
    ['PERSONA_CHANGED', 'PERSONA_UPDATED', 'PERSONA_RENAMED', 'CHAT_CHANGED', 'CHAT_LOADED', 'CHARACTER_PAGE_LOADED'].forEach((key) => {
        const name = et[key];
        if (!name) return;
        try {
            c.eventSource.on(name, updateIdentity);
            identityListeners.push({ name, fn: updateIdentity });
        } catch (e) { /* 忽略 */ }
    });
    identityBound = identityListeners.length > 0;
}

function nqcSetDelMode(on) {
    delMode = !!on;
    if (listEl) listEl.classList.toggle('nqc-del-mode', delMode);
    if (addDelBtn) {
        addDelBtn.classList.toggle('on', delMode);
        addDelBtn.setAttribute('aria-pressed', delMode ? 'true' : 'false');
    }
}

function addCommand() {
    const text = inputEl.value.trim();
    if (!text) return;
    const list = getCommands();
    if (list.includes(text)) {
        inputEl.select();
        return; // 已存在，不重复添加
    }
    list.push(text);
    saveSettingsDebounced();
    renderList();
    cancelAdd();
}

function cancelAdd() {
    addRow.classList.remove('show');
    if (addBar) addBar.style.display = '';
    else if (addBtn) addBtn.style.display = '';
    inputEl.value = '';
}

// ========== 列表渲染 ==========

/* 长指令拆成「标题 + 说明」：先去掉外层的（＄…）包裹与开头符号，
   再按第一个句读断开，首句当标题、其余当说明；
   整句没有句读但很长的，标题取前 24 字，正文保留全文，避免丢内容 */
function nqcSplitCommand(raw) {
    const rawText = String(raw == null ? '' : raw).trim();
    if (!rawText) return { title: '', body: '' };
    const wrapped = /^[（(]/.test(rawText) && /[）)]$/.test(rawText);
    let core = wrapped ? rawText.replace(/^[（(]\s*/, '').replace(/\s*[）)]$/, '') : rawText;
    core = core.replace(/^[＄$#＃*·\-—\s]+/, '').trim();
    if (!core) return { title: rawText, body: '' };

    const m = core.match(/^([^。！？!?，,；;：:\n]{2,26})[。！？!?，,；;：:\n]+/);
    if (m) {
        const head = m[1].trim();
        const rest = core.slice(m[0].length).trim();
        if (head.length >= 2 && rest.length >= 2) return { title: head, body: rest };
    }
    if (core.length > 26) return { title: core.slice(0, 24), body: core };
    return { title: core.replace(/[。！？!?，,；;：:]+$/, ''), body: '' };
}

// 指令页专属的「分节标题 + 新增行」只在前两页出现，切到主题 / 热更页收起
function nqcSyncCommandChrome() {
    const p = document.getElementById('nqc-panel');
    const sec = document.getElementById('nqc-sec');
    const onCmd = activePage === 1 || activePage === 2;
    if (p) p.classList.toggle('nqc-cmd', onCmd);
    if (sec) sec.textContent = activePage === 2 ? 'COMMANDS · II' : 'COMMANDS · I';
}

function renderList() {
    if (!listEl) return;
    listEl.innerHTML = '';

    const list = getCommands();
    const fragment = document.createDocumentFragment();
    for (const cmd of list) {
        const item = document.createElement('div');
        item.className = 'nqc-item';

        // 一条指令拆两行：首句当标题（加粗、字距略宽），剩下的当说明（次要灰字）
        const parts = nqcSplitCommand(cmd);

        const titleSpan = document.createElement('span');
        titleSpan.className = 'nqc-item-title';
        titleSpan.textContent = parts.title; // textContent 防注入
        titleSpan.title = cmd;

        const textSpan = document.createElement('span');
        textSpan.className = 'nqc-item-text';
        textSpan.textContent = parts.body || cmd;
        textSpan.title = cmd;
        if (!parts.body) textSpan.classList.add('is-hidden');

        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'nqc-item-del';
        delBtn.title = '删除该指令';
        delBtn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M6.6 6.6 17.4 17.4M17.4 6.6 6.6 17.4"/></svg>';
        delBtn.addEventListener('click', (e) => {
            e.stopPropagation(); // 不触发注入
            const list = getCommands();
            const idx = list.indexOf(cmd);
            if (idx !== -1) {
                list.splice(idx, 1);
                saveSettingsDebounced();
                renderList();
            }
        });

        item.appendChild(titleSpan);
        item.appendChild(textSpan);
        item.appendChild(delBtn);

        // 点击：注入酒馆输入框（删除模式下只在气泡里点 ✕，不注入）
        item.addEventListener('click', () => {
            if (delMode) return;
            injectToChatInput(cmd);
        });

        fragment.appendChild(item);
    }

    if (list.length === 0) {
        const empty = document.createElement('div');
        empty.className = 'nqc-item is-empty';
        const emptySpan = document.createElement('span');
        emptySpan.className = 'nqc-item-text';
        emptySpan.textContent = activePage === 2 ? '第2页暂无指令，点击下方「新增指令」添加' : '暂无指令，点击下方「新增指令」添加';
        empty.appendChild(emptySpan);
        fragment.appendChild(empty);
    }

    listEl.appendChild(fragment);
    updateTabs();
    try { nqcSyncFlowClass(); } catch (e) { /* 忽略 */ }
}

/* 整页滚动只该在资料卡展开时生效；每次重绘后按真实状态校正一次，
   避免热更、换角色、外部改 DOM 之后留下不该有的滚动容器 */
function nqcSyncFlowClass() {
    var p = document.getElementById('nqc-panel');
    if (!p) return;
    p.classList.toggle('nqc-flow', !!p.querySelector('.nqc-ip.is-show'));
}

// ========== 注入输入框 ==========

function injectToChatInput(text) {
    if (!text) return;
    try {
        // 新版酒馆主输入框 id=send_textarea（酒馆自身即用 $val()+input事件 写入）；
        // 兼容旧版 id=chat_input
        const tArea = document.getElementById('send_textarea') || document.getElementById('chat_input');
        if (tArea) {
            // 基于实时值追加：连续点击多条指令时逐条累加，不会互相覆盖
            const curr = tArea.value || '';
            const br = curr.length > 0 && !curr.endsWith('\n') ? '\n' : '';
            tArea.value = curr + br + text;
            // 触发 input 事件：酒馆据此更新发送按钮/字符计数/自动高度（与酒馆原生写法一致）
            tArea.dispatchEvent(new Event('input', { bubbles: true }));
            tArea.focus();
            return;
        }
    } catch (_) { /* 走降级 */ }
    try {
        navigator.clipboard.writeText(text); // 找不到输入框时降级为复制
    } catch (_) { /* 忽略 */ }
}

// ========== 开关 ==========

function openPanel() {
    /* 以前只认 isOpen：某次被外部改 class 或热更打断后变量残留 true，
       之后怎么划都唤不出。现在只要 DOM 上没开，就把状态纠正过来照常打开。 */
    if (isOpen && panelVisible()) return;
    if (!nqcLivePanel()) { nqcEnsureSelf(); }
    if (!panelVisible()) isOpen = false;
    if (!nqcLivePanel()) { nqcHealingAt = 0; nqcHealPanel(); }
    nqcLivePanel();
    if (!panel) return;
    isOpen = true;
    panel.classList.add('is-open');
    try { if (mask) mask.classList.add('is-open'); } catch (e) { /* 遮罩缺失不影响唤出 */ }
    nqcOpenedAt = Date.now(); // 刚打开的短暂窗口内忽略「点空白收起」，避免唤出手势自身合成的 click 立刻把面板关掉
    // 滑入是合成层动画：先让位移起步，列表 / 身份 / 存档计数统一挪到下一帧再刷新，
    // 避免开面板这一下同步重建列表 DOM、把起始帧顶住（以前点开时会先顿一下再滑）
    if (nqcOpenRefreshRaf) {
        try { cancelAnimationFrame(nqcOpenRefreshRaf); } catch (e) { /* 忽略 */ }
        nqcOpenRefreshRaf = 0;
    }
    nqcOpenRefreshRaf = requestAnimationFrame(() => {
        nqcOpenRefreshRaf = 0;
        if (!panelVisible()) return;
        const run = () => { if (panelVisible()) nqcRefreshOnOpen(); };
        // 列表/身份/存档数是纯刷新，等这一帧站稳再干：rAF 里直接重建 DOM 会和滑入动画抢主线程
        if (typeof window.requestIdleCallback === 'function') {
            try { window.requestIdleCallback(run, { timeout: 220 }); return; } catch (e) { /* 走下面的兜底 */ }
        }
        setTimeout(run, 0);
    });
}

// 开面板后的内容刷新（下一帧执行）
function nqcRefreshOnOpen() {
    // 当前停在主题页就刷新角色主题（指令页照旧刷新指令），都不重建面板
    try {
        if (activePage === 3) {
            nqcSyncThemeMode();
            nqcRenderThemeView();
        } else {
            renderList(); // 每次打开刷新计数与列表（设置可能被其它扩展/标签页改动）
        }
        updateIdentity();
    } catch (e) {
        console.warn('[nqc] 面板内容刷新失败（不影响开关）', e);
    }
    // 存档区：首次打开才拉取角色存档数量（懒加载，启动零请求）
    try { nqcRemountArchive(); } catch (e) { /* 忽略 */ }
    try { nqcArchive.onPanelOpen(); } catch (e) { console.warn('[nqc-arc] 存档区加载失败', e); }
}

// 面板是否真的在屏幕上：只认 DOM 状态，避免 isOpen 变量与 class 不同步时「点空白收不起来」
/* 热更会留下旧模块实例，旧实例手里的 panel 变量指向的节点早就被移除了。
   这里一律按 id 取当前真正挂在页面上的那个节点，谁的手势都能驱动它，
   不会再出现「class 加上了、屏幕没反应」的假死。 */
function nqcLivePanel() {
    try {
        const el = document.getElementById('nqc-panel');
        if (el && el.isConnected) {
            if (el !== panel) panel = el;
            const mk = document.getElementById('nqc-mask');
            if (mk && mk !== mask) mask = mk;
            return el;
        }
    } catch (e) { /* 忽略 */ }
    return null;
}

function panelVisible() {
    try {
        const el = document.getElementById('nqc-panel');
        return !!(el && el.isConnected && el.classList.contains('is-open'));
    } catch (e) { return false; }
}

/* 面板节点整个不存在时（热更换代被打断）重建一次，别让手势彻底失效 */
let nqcHealingAt = 0;
function nqcHealPanel() {
    const now = Date.now();
    if (now - nqcHealingAt < 5000) return false;
    nqcHealingAt = now;
    try {
        console.warn('[nqc] 面板节点丢失，重建一次');
        buildPanel();
        nqcRebindUI();
        return true;
    } catch (e) {
        console.warn('[nqc] 面板重建失败', e);
        return false;
    }
}

/* 面板被重建后，把所有挂在新节点上的模块重新认领一遍。
   以前只补了列表和手势，存档区 / 主题页 / 顶栏身份都还指着已经删掉的旧节点，
   表现就是「存档模块整个空了」。 */
let nqcArcBoundPanel = null;
function nqcRebindUI() {
    try { renderList(); } catch (e) { /* 忽略 */ }
    try { bindGesture(); } catch (e) { /* 忽略 */ }
    try { bindDismiss(); } catch (e) { /* 忽略 */ }
    try { updateIdentity(); } catch (e) { /* 忽略 */ }
    try { bindIdentityEvents(); } catch (e) { /* 忽略 */ }
    try { nqcMountThemeView(); } catch (e) { /* 忽略 */ }
    try { nqcSyncThemeMode(); } catch (e) { /* 忽略 */ }
    try { nqcSyncCommandChrome(); } catch (e) { /* 忽略 */ }
    if (activePage === 3) { try { nqcRenderThemeView(); } catch (e) { /* 忽略 */ } }
    else if (activePage === 4) { try { nqcRenderHotView(); } catch (e) { /* 忽略 */ } }
    return nqcRemountArchive();
}

/* 存档区只在面板换过节点后重挂一次；同一块面板上重复调用是空操作 */
function nqcRemountArchive() {
    try {
        if (nqcArcBoundPanel === panel) return true;
        nqcArchive.init();
        nqcArcBoundPanel = panel;
        return true;
    } catch (e) {
        console.warn('[nqc-arc] 存档区重挂失败', e);
        return false;
    }
}

/* 自检：面板节点、遮罩、手势绑定、样式表任何一样丢了就补齐。
   刷新后被浏览器回收、热更换代中断、外部脚本误删节点，都靠这里原地长回来。 */
let nqcEnsureAt = 0;
let nqcBooted = false;
function nqcEnsureSelf() {
    const now = Date.now();
    if (now - nqcEnsureAt < 800) return;
    nqcEnsureAt = now;
    if (!nqcBooted) return; // 首轮 init 还没跑完，交给 init 自己装配
    try {
        let el = null;
        try { el = document.getElementById('nqc-panel'); } catch (e) { /* 忽略 */ }
        if (!el || !el.isConnected) {
            nqcHealingAt = 0;             // 真缺了就别等冷却，立刻重建
            nqcHealPanel();
            return;
        }
        panel = el;
        try {
            let mk = document.getElementById('nqc-mask');
            if (!mk) {
                mk = document.createElement('div');
                mk.id = 'nqc-mask';
                mk.dataset.nqcOwn = NQC_OWNER;
                document.body.appendChild(mk);
            }
            mask = mk;
        } catch (e) { /* 忽略 */ }
        // 手势监听被别人清掉时补绑（bindGesture 内部会先解绑再绑，重复调用安全）
        try { if (!document._nqcHandlers) bindGesture(); } catch (e) { /* 忽略 */ }
        // 魔法棒里的唤出项也可能被清掉（酒馆重排菜单），顺手补回
        try { nqcMountWand(); } catch (e) { /* 忽略 */ }
        try { nqcSyncOwnStyle(); } catch (e) { /* 忽略 */ }
    } catch (e) {
        console.warn('[nqc] 自检失败', e);
    }
}

function closePanel() {
    // 以前这里只看 isOpen：一旦变量与 DOM 脱节（热更、外部改 class、存档卡跳转）就再也点不动，
    // 现在只要面板可见或 isOpen 为真，都强制收一次，重复调用零成本
    nqcLivePanel();
    if (!isOpen && !panelVisible()) return;
    isOpen = false;
    // 收起时把还没执行的开面板刷新取消掉，避免关掉之后又重建一次列表
    if (nqcOpenRefreshRaf) {
        try { cancelAnimationFrame(nqcOpenRefreshRaf); } catch (e) { /* 忽略 */ }
        nqcOpenRefreshRaf = 0;
    }
    if (panel) panel.classList.remove('is-open', 'nqc-dragging');
    if (mask) mask.classList.remove('is-open');
    nqcSwipeReset();
    cancelAdd();
    nqcCloseThemePicker();
    try { if (nqcArchive && typeof nqcArchive.dismissConfirm === 'function') nqcArchive.dismissConfirm(); } catch (e) {}
    try { if (nqcArchive && typeof nqcArchive.closeProfile === 'function') nqcArchive.closeProfile(); } catch (e) {}
}

// ========== 手势唤醒（passive + rAF 节流，不阻塞滚动） ==========

// 触屏左滑收起：走 touch 事件更稳（pointer 事件在可滚动容器里常被浏览器按滚动取消）
let csActive = false;
let csX = 0;
let csY = 0;
let csDir = 0;

function nqcCloseSwipeStart(e) {
    if (!panelVisible()) return;
    const touch = e.touches && e.touches[0];
    if (!touch) return;
    if (nqcSwipeIgnored(e.target)) return; // 头像横条等可横滚区域不接管
    csActive = true;
    csX = touch.clientX;
    csY = touch.clientY;
    csDir = 0;
}

function nqcCloseSwipeMove(e) {
    if (!csActive) return;
    const touch = e.touches && e.touches[0];
    if (!touch) return;
    const dx = touch.clientX - csX;
    const dy = touch.clientY - csY;
    if (!csDir) {
        if (Math.abs(dx) < 12 && Math.abs(dy) < 12) return;
        if (Math.abs(dy) >= Math.abs(dx)) { csActive = false; return; } // 竖滑：让页面正常滚动
        csDir = dx < 0 ? -1 : 1;
    }
    if (csDir !== -1) { csActive = false; return; } // 只认向左
    if (-dx >= CLOSE_SWIPE_THRESHOLD) { csActive = false; closePanel(); }
}

const handlers = {
    ts(e) {
        if (isOpen && panelVisible()) { nqcCloseSwipeStart(e); return; } // 开着时：触摸左滑收起（触屏走 touch 事件更稳，pointer 会被滚动取消）
        const touch = e.touches && e.touches[0];
        if (!touch) return;
        startX = touch.clientX;
        startY = touch.clientY;
        isEdgeTouch = startX <= EDGE_WIDTH; // 左边缘触发
        if (isEdgeTouch) nqcArmOn(e.target); // 文字/输入框上起手也稳住，避免被选词手势掐断
    },
    tm(e) {
        if (isOpen) { nqcCloseSwipeMove(e); return; }
        if (!isEdgeTouch) return;
        const touch = e.touches && e.touches[0];
        if (!touch) return;
        // 每次 move 都记最新坐标：以前把首个 move 的坐标闭包进 rAF，
        // 快划时后续更大的位移被 ticking 丢掉，判定永远差一点 —— 就是"有时划不出来"
        nqcLiveX = touch.clientX;
        nqcLiveY = touch.clientY;
        if (ticking) return;
        window.requestAnimationFrame(() => {
            ticking = false; // 先解锁，下一帧还能继续收手势
            try {
                const diffX = nqcLiveX - startX; // 向右滑为正
                const diffY = Math.abs(startY - nqcLiveY);
                if (diffX > SWIPE_THRESHOLD && diffX > diffY) {
                    isEdgeTouch = false;
                    nqcArmOff();
                    openPanel();
                }
            } catch (err) {
                console.warn('[nqc] 唤出面板失败', err);
            }
        });
        ticking = true;
    },
    md(e) {
        if (isOpen) return;
        startX = e.clientX;
        startY = e.clientY;
        isEdgeTouch = startX <= EDGE_WIDTH; // 左边缘触发
        isMouseDown = true;
    },
    mm(e) {
        if (!isMouseDown || !isEdgeTouch || isOpen) return;
        if (ticking) return;
        window.requestAnimationFrame(() => {
            try {
                if (e.clientX - startX > SWIPE_THRESHOLD) { // 向右拖为正
                    openPanel();
                    isEdgeTouch = false;
                }
            } catch (err) {
                console.warn('[nqc] 唤出面板失败', err);
            } finally {
                ticking = false; // 同上：异常也要解锁
            }
        });
        ticking = true;
    },
    mu() {
        isMouseDown = false;
        isEdgeTouch = false;
    },
    te() {
        csActive = false;
        csDir = 0;
        ticking = false; // 抬手解锁：万一某一帧的 rAF 没跑到，后面手势也不会一直卡死
        nqcArmOff();
    },
};

// ========== 边缘起手稳固（v1.17.3）：在文字 / 输入框上起手也能稳定唤出 ==========
// 以往在聊天气泡的文字、输入框上起手时，浏览器会把这一下当成「选文字 / 光标拖动」，
// touchmove 中途被 touchcancel 掐掉，手势就唤不出来；头像、空白处没有这个问题。
// 处理：边缘起手那一刻，只给起手元素临时 touch-action:pan-y（放行竖向滚动、按住横向），
// 非可编辑元素再补一层 user-select:none；抬手/超时立刻还原，不改动输入框的选区与点击。
let nqcArmEl = null;
let nqcArmPrev = null;
let nqcArmTimer = 0;

function nqcIsEditable(el) {
    if (!el || el.nodeType !== 1) return false;
    const tag = (el.tagName || '').toUpperCase();
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
    try { if (el.isContentEditable) return true; } catch (e) {}
    return false;
}
function nqcArmKeep() {
    clearTimeout(nqcArmTimer);
    nqcArmTimer = setTimeout(nqcArmOff, 1200);
}
function nqcArmOn(el) {
    if (!el || el.nodeType !== 1) return;
    if (nqcArmEl === el) { nqcArmKeep(); return; }
    nqcArmOff();
    nqcArmEl = el;
    nqcArmPrev = {
        ta: el.style.touchAction || '',
        us: el.style.getPropertyValue('-webkit-user-select') || '',
        us2: el.style.userSelect || ''
    };
    try {
        el.style.touchAction = 'pan-y';
        if (!nqcIsEditable(el)) {
            el.style.setProperty('-webkit-user-select', 'none');
            el.style.userSelect = 'none';
        }
    } catch (e) {}
    nqcArmKeep();
}
function nqcArmOff() {
    clearTimeout(nqcArmTimer);
    nqcArmTimer = 0;
    const el = nqcArmEl, prev = nqcArmPrev;
    nqcArmEl = null;
    nqcArmPrev = null;
    if (!el || !prev) return;
    try {
        el.style.touchAction = prev.ta;
        if (prev.us) el.style.setProperty('-webkit-user-select', prev.us);
        else el.style.removeProperty('-webkit-user-select');
        el.style.userSelect = prev.us2;
    } catch (e) {}
}

// pointer 兜底：即使 touch 序列被浏览器的滚动/选词取消，pointer + 指针捕获仍能把这一下收完
let nqcArmPid = null;
let nqcArmPX = 0;
let nqcArmPY = 0;
let nqcArmGrab = null;

function nqcArmPd(e) {
    if (isOpen) return;
    if (e.pointerType === 'mouse') return; // 鼠标走原有 mousedown 逻辑
    if (!e.isPrimary) return;
    if (e.clientX > EDGE_WIDTH) return;
    nqcArmOn(e.target);
    nqcArmPid = e.pointerId;
    nqcArmPX = e.clientX;
    nqcArmPY = e.clientY;
    nqcArmGrab = e.target;
    try { e.target.setPointerCapture(e.pointerId); } catch (err) {}
}
function nqcArmPm(e) {
    if (nqcArmPid === null || e.pointerId !== nqcArmPid) return;
    if (isOpen) { nqcArmPu(); return; }
    nqcArmKeep();
    const dx = e.clientX - nqcArmPX;
    const dy = e.clientY - nqcArmPY;
    if (Math.abs(dx) < 10 && Math.abs(dy) < 10) return;
    if (Math.abs(dy) > Math.abs(dx)) { nqcArmPu(); return; } // 竖滑：还给页面滚动
    if (dx > SWIPE_THRESHOLD * 0.8 && dx > Math.abs(dy)) {
        nqcArmPu();
        openPanel();
    }
}
function nqcArmPu() {
    if (nqcArmGrab && nqcArmPid !== null) {
        try { nqcArmGrab.releasePointerCapture(nqcArmPid); } catch (e) {}
    }
    nqcArmPid = null;
    nqcArmGrab = null;
    nqcArmOff();
}

function bindGesture() {
    // 防御：先移除旧句柄，确保多轮 init / 热重载不叠加监听
    const doc = document;
    if (doc._nqcHandlers) {
        const h = doc._nqcHandlers;
        doc.removeEventListener('touchstart', h.ts, true);
        doc.removeEventListener('touchmove', h.tm, true);
        doc.removeEventListener('touchend', h.te, true);
        doc.removeEventListener('touchcancel', h.te, true);
        doc.removeEventListener('mousedown', h.md, true);
        doc.removeEventListener('mousemove', h.mm, true);
        doc.removeEventListener('mouseup', h.mu, true);
        if (h.pd) {
            doc.removeEventListener('pointerdown', h.pd, true);
            doc.removeEventListener('pointermove', h.pm, true);
            doc.removeEventListener('pointerup', h.pu, true);
            doc.removeEventListener('pointercancel', h.pu, true);
        }
    }
    doc._nqcHandlers = handlers;
    // 全部 passive: true + 捕获阶段：其它扩展在冒泡阶段 stopPropagation 也掐不断边缘手势
    doc.addEventListener('touchstart', handlers.ts, { passive: true, capture: true });
    doc.addEventListener('touchmove', handlers.tm, { passive: true, capture: true });
    doc.addEventListener('touchend', handlers.te, { passive: true, capture: true });
    doc.addEventListener('touchcancel', handlers.te, { passive: true, capture: true });
    doc.addEventListener('mousedown', handlers.md, { passive: true, capture: true });
    doc.addEventListener('mousemove', handlers.mm, { passive: true, capture: true });
    doc.addEventListener('mouseup', handlers.mu, { passive: true, capture: true });
    // pointer 兜底（捕获阶段，避免主题在冒泡阶段 stopPropagation 掉）
    if (window.PointerEvent) {
        doc.addEventListener('pointerdown', nqcArmPd, { capture: true, passive: true });
        doc.addEventListener('pointermove', nqcArmPm, { capture: true, passive: true });
        doc.addEventListener('pointerup', nqcArmPu, { capture: true, passive: true });
        doc.addEventListener('pointercancel', nqcArmPu, { capture: true, passive: true });
        // 记录了句柄，热重载 / 多轮 init 才能干净解绑
        doc._nqcHandlers.pd = nqcArmPd;
        doc._nqcHandlers.pm = nqcArmPm;
        doc._nqcHandlers.pu = nqcArmPu;
    }
}

// ========== 收起：点面板外 / 面板内左滑 ==========

let swipeActive = false;
let swipePid = null;
let swipeX = 0;
let swipeY = 0;
let swipeT = 0;
let swipeDir = 0; // 0=未定 1=向右 -1=向左
let nqcOpenedAt = 0;      // 面板打开时刻（毫秒）
let nqcDownInside = false; // 本次手势的按下点是否在面板内
let nqcLiveX = 0, nqcLiveY = 0; // 手势过程中最新的触点坐标（rAF 里读这个，避免拿到旧值）
let nqcDownX = null;       // 本次手势起点（用于区分「点」和「拖」）
let nqcDownY = null;
let nqcMoved = 0;          // 本次手势累计位移
const OPEN_GUARD_MS = 420; // 打开后这段时间内的 click 不当成「点空白」
const TAP_SLOP = 8;        // 位移小于这个值才算点击，超过算拖拽

function nqcSwipeReset() {
    swipeActive = false;
    swipePid = null;
    swipeDir = 0;
}

// 起点落在输入框、可横向滚动的列表上时不接管：避免抢走文本光标与头像横条的横滑
function nqcSwipeIgnored(node) {
    if (!(node instanceof Element)) return true;
    if (node.closest('input, textarea, select, [contenteditable="true"]')) return true;
    let el = node;
    while (el && el !== panel) {
        try {
            const ox = getComputedStyle(el).overflowX;
            if ((ox === 'auto' || ox === 'scroll') && el.scrollWidth > el.clientWidth + 4) return true;
        } catch (e) { /* 忽略 */ }
        el = el.parentElement;
    }
    return false;
}

function nqcSwipeStart(e) {
    if (!swipeViable(e)) return;
    swipeActive = true;
    swipePid = e.pointerId;
    swipeX = e.clientX;
    swipeY = e.clientY;
    swipeT = Date.now();
    swipeDir = 0;
}

function swipeViable(e) {
    if (!e.isPrimary) return false;
    if (e.pointerType === 'mouse' && e.button !== 0) return false;
    return !nqcSwipeIgnored(e.target);
}

function nqcSwipeMove(e) {
    if (!swipeActive || e.pointerId !== swipePid) return;
    const dx = e.clientX - swipeX;
    const dy = e.clientY - swipeY;
    if (!swipeDir) {
        if (Math.abs(dx) < 10 && Math.abs(dy) < 10) return; // 抖动阈值，避免误判
        if (Math.abs(dy) >= Math.abs(dx)) { nqcSwipeReset(); return; } // 判为竖滑/滚动，放弃
        swipeDir = dx < 0 ? -1 : 1;
    }
    if (swipeDir !== -1) { nqcSwipeReset(); return; } // 只认向左
    const fast = Date.now() - swipeT < 280;
    if (-dx >= (fast ? CLOSE_SWIPE_THRESHOLD * 0.7 : CLOSE_SWIPE_THRESHOLD)) closePanel();
}

function bindDismiss() {
    const doc = document;
    const old = doc._nqcDismissHandlers;
    if (old) {
        doc.removeEventListener('pointerdown', old.pd, true);
        doc.removeEventListener('click', old.ck, true);
        doc.removeEventListener('touchstart', old.ts, true);
        doc.removeEventListener('pointermove', old.pm, true);
        doc.removeEventListener('pointerup', old.pu, true);
        doc.removeEventListener('pointercancel', old.pu, true);
    }
    const h = {
        // 按下即判：面板外一律收起（鼠标 / 触屏统一，无 300ms 延迟）
        pd(e) {
            nqcDownX = e.clientX;
            nqcDownY = e.clientY;
            nqcMoved = 0;
            if (!panelVisible()) return;
            const inside = e.target instanceof Element && !!e.target.closest('#nqc-panel');
            nqcDownInside = inside;
            if (inside) { nqcSwipeStart(e); return; }
            nqcSwipeReset();
            if (Date.now() - nqcOpenedAt < OPEN_GUARD_MS) return;
            closePanel();
        },
        // click 兜底：某些主题会在 pointerdown 上 stopPropagation / preventDefault
        ck(e) {
            if (!panelVisible()) return;
            if (!e.detail) return; // 程序化 click（酒馆聚焦输入框等）detail 为 0，不算用户点击
            if (e.target instanceof Element && e.target.closest('#nqc-panel')) return;
            if (nqcDownInside) return;      // 手势从面板内开始、在面板外结束（拖拽/左滑），不算点空白
            if (nqcMoved > TAP_SLOP) return; // 拖拽尾巴的 click 不算点空白
            if (Date.now() - nqcOpenedAt < OPEN_GUARD_MS) return;
            closePanel();
        },
        // touchstart 兜底：老浏览器不一定派发 pointer 事件
        ts(e) {
            if (!panelVisible()) return;
            if (e.target instanceof Element && e.target.closest('#nqc-panel')) return;
            if (Date.now() - nqcOpenedAt < OPEN_GUARD_MS) return;
            closePanel();
        },
        pm(e) {
            if (nqcDownX !== null) {
                const d = Math.hypot(e.clientX - nqcDownX, e.clientY - nqcDownY);
                if (d > nqcMoved) nqcMoved = d;
            }
            nqcSwipeMove(e);
        },
        // 不复位 nqcDownInside：click 在 pointerup 之后才派发，留到下一次 pointerdown 再改写
        pu() { nqcSwipeReset(); nqcDownX = null; nqcDownY = null; },
    };
    doc.addEventListener('pointerdown', h.pd, { capture: true, passive: true });
    doc.addEventListener('click', h.ck, { capture: true, passive: true });
    doc.addEventListener('touchstart', h.ts, { capture: true, passive: true });
    doc.addEventListener('pointermove', h.pm, { capture: true, passive: true });
    doc.addEventListener('pointerup', h.pu, { capture: true, passive: true });
    doc.addEventListener('pointercancel', h.pu, { capture: true, passive: true });
    doc._nqcDismissHandlers = h;
}

// ========== 扩展入口 ==========

// ---- 轻量热更新：配合同目录 hot-reload-watcher.js 使用 ----
// watcher 改动扩展文件后写 hot-reload.json；本扩展轮询该文件：
//   mode=self   -> 只热替换本扩展（不刷新整页、不打断聊天）
//   mode=reload -> 安装/卸载/更新其他扩展，自动刷新页面
var nqcHotTimer = null;
var nqcHotLastToken = null;
var nqcHotReloading = false;

function nqcHotTokenUrl() {
    try { return new URL('./hot-reload.json', import.meta.url).href; } catch (e) { return ''; }
}

function nqcRefreshSelfStyle(version) {
    try {
        var base = new URL('./index.css', import.meta.url).href.split('?')[0];
        var href = base + '?v=' + encodeURIComponent(version || String(Date.now()));
        var old = Array.from(document.querySelectorAll('link[rel="stylesheet"]')).find(function (l) {
            return l.href && l.href.split('?')[0] === base;
        });
        if (!old) return;
        var link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = href;
        link.onload = function () { try { old.remove(); } catch (e) {} };
        link.onerror = function () { try { link.remove(); } catch (e) {} };
        old.parentNode.insertBefore(link, old.nextSibling);
    } catch (e) { /* 样式刷新失败不影响脚本热替换 */ }
}

async function nqcHotReloadSelf() {
    if (nqcHotReloading) return;
    nqcHotReloading = true;
    try {
        var manifestUrl = new URL('./manifest.json', import.meta.url).href;
        var manifest = await fetch(manifestUrl + '?t=' + Date.now(), { cache: 'no-store' }).then(function (r) { return r.json(); });
        var version = (manifest && manifest.version) || String(Date.now());
        var next = new URL('./index.js', import.meta.url);
        next.searchParams.set('v', version + '-' + Date.now());
        var nextMod = await import(next.href);
        if (!nextMod || typeof nextMod.init !== 'function') throw new Error('new module has no init');
        // 先确认新模块能加载，再拆旧实例，避免更新失败导致面板消失
        try { destroy(); } catch (e) {}
        nqcRefreshSelfStyle(version);
        await nextMod.init();
        console.log('[nqc-hot] 已热更新到 v' + version);
    } catch (e) {
        console.warn('[nqc-hot] 热更新失败', e);
        // 不回退整页刷新：改完文件却申请刷新，等于替用户做决定
        try { nqcToast('热更失败，需要时手动刷新一次'); } catch (err) { /* 忽略 */ }
    } finally {
        nqcHotReloading = false;
    }
}

function nqcStartHotReload() {
    if (nqcHotTimer) { clearInterval(nqcHotTimer); nqcHotTimer = null; }
    nqcHotLastToken = null;
    var url = nqcHotTokenUrl();
    if (!url) return;
    nqcHotTimer = setInterval(async function () {
        if (document.hidden || nqcHotReloading) return;
        try {
            var res = await fetch(url + '?t=' + Date.now(), { cache: 'no-store' });
            if (!res.ok) return;
            var data = await res.json();
            if (!data || !data.token) return;
            if (nqcHotLastToken === null) { nqcHotLastToken = data.token; return; }
            if (data.token === nqcHotLastToken) return;
            nqcHotLastToken = data.token;
            // v1.17.0：自己触发的 git pull 也会改动文件，watcher 必然误报，这里吞掉
            if (nqrState.pullGuardUntil && Date.now() < nqrState.pullGuardUntil) return;
            if (data.mode === 'self') nqcHotReloadSelf();
            else if (data.mode === 'reload') {
                // 外部扩展目录有增删：只把列表重扫一遍，绝不整页刷新
                // 有些扩展会不停写自己的文件，这里限一下频率，免得反复扫 60 多个 manifest
                var nowMs = Date.now();
                if (!nqrState.lastRescanAt || nowMs - nqrState.lastRescanAt > 30000) {
                    nqrState.lastRescanAt = nowMs;
                    nqrDiscover().then(function () {
                        nqrRenderList();
                        if (nqcHotView && nqcHotView.style.display !== 'none') nqrTip('扩展目录有变化，列表已刷新', 'ok');
                    }).catch(function () { /* 扫描失败就等下次 */ });
                }
            }
        } catch (e) { /* 静默：watcher 未启动时 404 很正常 */ }
    }, 3000);
}

export async function destroy() {
    /* 热更换代前先把全局手势 / 点空白 / 边缘起手这几组监听彻底摘掉，
       否则旧实例的监听会留在 document 上，和一个已经被移除的 panel 节点绑死，
       表现就是「更新后怎么划都唤不出来，刷新页面才行」。 */
    try {
        const doc = document;
        const h = doc._nqcHandlers;
        if (h) {
            doc.removeEventListener('touchstart', h.ts, true);
            doc.removeEventListener('touchmove', h.tm, true);
            doc.removeEventListener('touchend', h.te, true);
            doc.removeEventListener('touchcancel', h.te, true);
            doc.removeEventListener('mousedown', h.md, true);
            doc.removeEventListener('mousemove', h.mm, true);
            doc.removeEventListener('mouseup', h.mu, true);
            if (h.pd) {
                doc.removeEventListener('pointerdown', h.pd, true);
                doc.removeEventListener('pointermove', h.pm, true);
                doc.removeEventListener('pointerup', h.pu, true);
                doc.removeEventListener('pointercancel', h.pu, true);
            }
            doc._nqcHandlers = null;
        }
        const dh = doc._nqcDismissHandlers;
        if (dh) {
            doc.removeEventListener('pointerdown', dh.pd, true);
            doc.removeEventListener('click', dh.ck, true);
            doc.removeEventListener('touchstart', dh.ts, true);
            doc.removeEventListener('pointermove', dh.pm, true);
            doc.removeEventListener('pointerup', dh.pu, true);
            doc.removeEventListener('pointercancel', dh.pu, true);
            doc._nqcDismissHandlers = null;
        }
        try { nqcArmOff(); } catch (e) { /* 忽略 */ }
        isOpen = false;
        try { if (mask) mask.classList.remove('is-open'); } catch (e) { /* 忽略 */ }
    } catch (e) { /* 忽略 */ }
    try { if (nqcHotTimer) { clearInterval(nqcHotTimer); nqcHotTimer = null; } } catch (e) {}
    try { if (nqcToastTimer) { clearTimeout(nqcToastTimer); nqcToastTimer = null; } } catch (e) {}
    try { if (typeof nqcArchive !== 'undefined' && nqcArchive && typeof nqcArchive.destroy === 'function') nqcArchive.destroy(); } catch (e) {}
    try { if (nqcThemeObserver) { nqcThemeObserver.disconnect(); nqcThemeObserver = null; } } catch (e) {}
    try { nqrDestroy(); } catch (e) {}
    try { nqcDestroyTheme(); } catch (e) {}
    try { removeIdentityListeners(); } catch (e) {}
    try { if (nqcToastEl) { nqcToastEl.remove(); nqcToastEl = null; } } catch (e) {}
    try { if (panel) { panel.remove(); panel = null; } } catch (e) {}
    try { if (mask) { mask.remove(); mask = null; } } catch (e) {}
    try {
        const doc = document;
        if (doc._nqcHandlers) {
            const h = doc._nqcHandlers;
            doc.removeEventListener('touchstart', h.ts);
            doc.removeEventListener('touchmove', h.tm);
            doc.removeEventListener('touchend', h.te);
            doc.removeEventListener('touchcancel', h.te);
            doc.removeEventListener('mousedown', h.md);
            doc.removeEventListener('mousemove', h.mm);
            doc.removeEventListener('mouseup', h.mu);
            delete doc._nqcHandlers;
        }
        if (doc._nqcDismissHandlers) {
            const d = doc._nqcDismissHandlers;
            doc.removeEventListener('pointerdown', d.pd, true);
            doc.removeEventListener('click', d.ck, true);
            doc.removeEventListener('touchstart', d.ts, true);
            doc.removeEventListener('pointermove', d.pm, true);
            doc.removeEventListener('pointerup', d.pu, true);
            doc.removeEventListener('pointercancel', d.pu, true);
            delete doc._nqcDismissHandlers;
        }
        nqcSwipeReset();
    } catch (e) {}
    // 热更换代时可能留下上一轮的节点：只清「自己这一份」的残留。
    // 以前这里把页面上所有 #nqc-panel / #nqc-mask 一并清掉，旧实例的 destroy 晚到一步
    // 就会连新实例刚建好的面板一起删，侧边栏从此拉不出来 —— 现在按实例身份证收尾。
    try {
        Array.prototype.slice.call(document.querySelectorAll('[data-nqc-own="' + NQC_OWNER + '"]')).forEach(function (n) {
            try { n.remove(); } catch (e) { /* 忽略 */ }
        });
    } catch (e) { /* 忽略 */ }
    try { if (window.__nqcLive && window.__nqcLive.disable === destroy) delete window.__nqcLive; } catch (e) { /* 忽略 */ }
}

/* ---------- 头像增强（原 nico-st-avatar-plus v1.7.5，已并入本扩展） ----------
   一行代码装卸：注册「存档独立头像」为最高优先级来源，再加载 avatar-plus.js。
   它负责裁剪 / 动态头像 / 长按 520ms / 右键 / 双击调位置，位置与缩放按存档隔离。 */
let nqcAvatarPlusLoaded = false;
function nqcMountAvatarPlus() {
    if (nqcAvatarPlusLoaded) return;
    nqcAvatarPlusLoaded = true;
    /* 热更后旧的头像模块实例还挂在页面上，新旧混装会打架。
       以前这里整页刷新，太打扰：现在只提示一句，等你自然重进页面时一起对齐。 */
    if (window.__STAvatarPlusMounted && window.__STAvatarPlusMounted !== MODULE_VERSION) {
        try { nqcToast('头像模块已更新，下次进页面时一起生效'); } catch (e) { /* 忽略 */ }
    }
    window.NQCModuleVersion = MODULE_VERSION;
    window.NQCAvatarOverride = function (mes) {
        try {
            if (!mes) return '';
            var c = currentCharacter();
            var ctx = getContext();
            if (!c || !c.avatar || !ctx || !ctx.chatId) return '';
            var fileName = ctx.chatId + '.jsonl';
            var vid = cachedChatVideoUrl(c.avatar, fileName);
            var img = getChatAvatar(c.avatar, fileName);
            if (vid) return { src: vid, video: true };
            return img ? { src: img, video: false } : '';
        } catch (e) { return ''; }
    };
    // 头像模块已经在页面上跑着了：只保留上面那份最新的 override 就够，
    // 不再把 98KB 的 avatar-plus.js 重新下载、重新编译一遍（每次热更都白烧一遍主线程）
    if (window.__STAvatarPlusMounted) return;
    let url = './avatar-plus.js';
    try { url = new URL('./avatar-plus.js', import.meta.url).href + '?v=' + encodeURIComponent(MODULE_VERSION); } catch (e) { /* 退回相对路径 */ }
    import(url).catch(function (e) { console.warn('[nqc-av] 头像增强脚本加载失败', e); });
}

/* 样式表跟着版本走：浏览器会把扩展的 index.css 留在缓存里，
   版本没换 URL 时就可能继续用旧样式（改了却看不见变化）。这里给自家样式补上版本参数。 */
function nqcSyncOwnStyle() {
    const links = Array.prototype.slice.call(document.querySelectorAll('link[rel="stylesheet"]'));
    links.forEach(function (l) {
        const raw = l.getAttribute('href') || '';
        if (raw.indexOf('nicoQuickCommands') < 0) return;
        if (raw.indexOf('v=' + MODULE_VERSION) >= 0) return;
        const base = raw.split('?')[0];
        try { l.href = base + '?v=' + encodeURIComponent(MODULE_VERSION); } catch (e) { /* 忽略 */ }
    });
}

function nqrNextFrame() {
    return new Promise(function (resolve) {
        try {
            requestAnimationFrame(function () { setTimeout(resolve, 0); });
        } catch (e) { setTimeout(resolve, 16); }
    });
}

// 这一份实例还是「当前真正在跑的」吗？热更换代后，旧实例若还在 await，
// 后面的步骤就该立刻收手，别往已经拆掉的实例上继续挂东西。
function nqrIsLive() {
    try { return !!(window.__nqcLive && window.__nqcLive.disable === destroy); } catch (e) { return true; }
}

/* 魔法棒菜单里的唤出按钮：左边缘右滑失效时的兜底入口。
   菜单项挂在 #extensionsMenu 里，和酒馆自己往魔法棒里加的项同一套外壳。 */
function nqcMountWand() {
    try {
        var menu = document.getElementById('extensionsMenu');
        if (!menu) return false;
        var cur = menu.querySelector('.nqc-wand-it');
        if (cur && cur.getAttribute('data-nqc-v') === MODULE_VERSION) return true;
        var olds = menu.querySelectorAll('.nqc-wand-it');
        for (var i = 0; i < olds.length; i++) { try { olds[i].parentNode.removeChild(olds[i]); } catch (e) { /* 忽略 */ } }
        var box = menu.querySelector('.nqc-wand-box');
        if (!box) {
            box = document.createElement('div');
            box.className = 'extension_container nqc-wand-box';
            menu.appendChild(box);
        }
        var it = document.createElement('div');
        it.className = 'list-group-item flex-container flexGap5 interactable nqc-wand-it';
        it.setAttribute('data-nqc-v', MODULE_VERSION);
        it.setAttribute('tabindex', '0');
        it.title = '唤出 Nico 侧边栏';
        var ic = document.createElement('div');
        ic.className = 'fa-solid fa-bars-staggered extensionsMenuExtensionButton';
        var tx = document.createElement('span');
        tx.textContent = '侧边栏';
        it.appendChild(ic);
        it.appendChild(tx);
        var nqcWandFire = function (ev) {
            try { if (ev) { ev.preventDefault(); ev.stopPropagation(); } } catch (e) { /* 忽略 */ }
            try { menu.style.display = 'none'; } catch (e) { /* 忽略 */ }
            try {
                if (typeof window.__nqcWake === 'function') window.__nqcWake();
                else openPanel();
            } catch (e) { console.warn('[nqc] 魔法棒唤出失败', e); }
        };
        it.addEventListener('click', nqcWandFire);
        it.addEventListener('keydown', function (ev) {
            if (ev && (ev.key === 'Enter' || ev.key === ' ')) nqcWandFire(ev);
        });
        box.appendChild(it);
        return true;
    } catch (e) { return false; }
}

/* 魔法棒菜单是酒馆在 initExtensions 里才塞进 body 的，早加载时可能还不存在：短轮询补齐 */
var nqcWandTimer = null;
var nqcWandTries = 0;
function nqcWandEnsure() {
    if (nqcMountWand()) {
        if (nqcWandTimer) { clearInterval(nqcWandTimer); nqcWandTimer = null; }
        return;
    }
    if (nqcWandTries++ > 40) {
        if (nqcWandTimer) { clearInterval(nqcWandTimer); nqcWandTimer = null; }
        return;
    }
    if (!nqcWandTimer) {
        nqcWandTimer = setInterval(function () { nqcWandEnsure(); }, 500);
    }
}
/* 模块一加载就把边缘手势挂住：init 被别的事打断、或其它扩展热更打断执行顺序，
   手势依旧在，划一下能自己把面板装出来（openPanel → 自检 → 重建）。 */
try {
    if (!document._nqcHandlers) bindGesture();
    try { window.__nqcWake = function () { try { openPanel(); } catch (e) { /* 忽略 */ } }; } catch (e) { /* 忽略 */ }
} catch (e) {
    console.warn('[nqc] 手势预挂失败，等 init 再挂', e);
}

export async function init() {
    console.log(`[${MODULE_NAME}] v${MODULE_VERSION} 初始化中...`);
    try { window.__nqcLive = { version: MODULE_VERSION, disable: destroy }; } catch (e) { /* 忽略 */ }

    // 先给自家样式表补版本参数，避免浏览器继续用缓存里的旧 CSS
    try { nqcSyncOwnStyle(); } catch (e) { /* 忽略 */ }
    buildPanel();
    renderList();
    bindGesture();
    try { nqcWandEnsure(); } catch (e) { /* 忽略 */ }
    // 先让浏览器把面板画出来，再干后面的活：
    // 建 DOM + 挂事件 + 拉数据挤在一条任务里，热更换代时就是肉眼可见的「卡一下」
    await nqrNextFrame();
    if (!nqrIsLive()) return;
    updateIdentity();
    bindIdentityEvents();
    // 角色主题绑定：迁移旧数据 + 挂角色切换事件（主题列表按需读取，启动零请求）
    try { nqcInitTheme(); } catch (e) { console.warn('[nqc-theme] 主题绑定初始化失败', e); }
    // 存档区：DOM 已就绪，绑定刷新 / 筛选并挂载酒馆事件（数据在首次打开面板时才拉取）
    try { nqcArchive.init(); nqcArcBoundPanel = panel; } catch (e) { console.warn('[nqc-arc] 存档区初始化失败（不影响快捷指令）', e); }
    nqcStartHotReload();
    // 头像增强：裁剪器 / 动态头像 / 位置缩放（独立扩展已并入，无需再装 nico-st-avatar-plus）
    try { nqcMountAvatarPlus(); } catch (e) { console.warn('[nqc-av] 头像增强挂载失败', e); }
    // 热更页：上次开过自动监视就接着盯（未开启时零请求）
    try { if (settings.hotAuto) nqrStartWatch(); } catch (e) { console.warn('[nqc-hot] 自动监视启动失败', e); }
    // 刚热更过自己：新面板直接停在热更页，方便确认结果
    try {
        if (sessionStorage.getItem('nqcHotReturn') === '1') {
            sessionStorage.removeItem('nqcHotReturn');
            switchPage(4);
        }
    } catch (e) { /* 忽略 */ }

    // 页面卸载时清理面板（防止扩展热重载残留）
    // 热更会多次 init，先摘掉上一份监听，避免同一事件挂一串
    try {
        if (window._nqcUnloadHandler) window.removeEventListener('beforeunload', window._nqcUnloadHandler);
    } catch (e) { /* 忽略 */ }
    /* 卸载时只停定时器，绝不再拆面板/解绑手势：
       下拉刷新、返回手势、Safari 预渲染都可能触发 beforeunload 而最终没跳走，
       以前这一拆就再也唤不出来，只能再刷新一次。 */
    window._nqcUnloadHandler = () => {
        try { if (nqcHotTimer) { clearInterval(nqcHotTimer); nqcHotTimer = null; } } catch (e) { /* 忽略 */ }
    };
    window.addEventListener('beforeunload', window._nqcUnloadHandler);
    window.addEventListener('pagehide', window._nqcUnloadHandler);
    /* 从后台 / 往返缓存回来、或刷新后节点被浏览器回收：立刻自检并补齐，不等用户去划 */
    try {
        if (window._nqcPageShow) window.removeEventListener('pageshow', window._nqcPageShow);
        window._nqcPageShow = function () { nqcEnsureSelf(); };
        window.addEventListener('pageshow', window._nqcPageShow);
        if (window._nqcVisHandler) document.removeEventListener('visibilitychange', window._nqcVisHandler);
        window._nqcVisHandler = function () {
            if (!document.hidden) nqcEnsureSelf();
        };
        document.addEventListener('visibilitychange', window._nqcVisHandler);
    } catch (e) { /* 忽略 */ }

    nqcBooted = true;
    console.log(`[${MODULE_NAME}] 初始化完成：左边缘右滑唤出面板（快捷指令 + 聊天存档，iOS 极简风）`);
}

export async function loop() {
    // 无需循环逻辑
}