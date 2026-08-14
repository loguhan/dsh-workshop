window.__ModuleLoader__.load({
	id: "dsh-workshop",
	factory: (require) => {
		var module = { exports: {} };
		var exports = module.exports;
		Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
		let react_jsx_runtime = require("react/jsx-runtime");
		let react = require("react");
		let react_dom_client = require("react-dom/client");
		//#region src/client/controller.ts
		/**
		* 创意工坊面板控制器：打开/关闭状态 + 中央列独占切换（与 task-board / ssh 互斥）。
		*/
		const ACTIVE_ATTR$1 = "data-dsh-workshop-active";
		/** 其它面板的激活属性（打开时移除，保证中央列单占用）。 */
		const OTHER_ACTIVE_ATTRS = ["data-dsh-taskboard-active", "data-dsh-ssh-active"];
		/** 跨插件激活事件（task-board / ssh 同协议）。 */
		const ACTIVATE_EVENT$1 = "dsh-panel-activate";
		const PANEL_NAME = "workshop";
		var WorkshopController = class {
			open = false;
			listeners = /* @__PURE__ */ new Set();
			isOpen() {
				return this.open;
			}
			toggle() {
				this.setOpen(!this.open);
			}
			setOpen(v) {
				if (this.open === v) return;
				this.open = v;
				if (v) {
					for (const attr of OTHER_ACTIVE_ATTRS) document.documentElement.removeAttribute(attr);
					document.documentElement.setAttribute(ACTIVE_ATTR$1, "");
				} else document.documentElement.removeAttribute(ACTIVE_ATTR$1);
				document.dispatchEvent(new CustomEvent(ACTIVATE_EVENT$1, { detail: PANEL_NAME }));
				for (const fn of this.listeners) fn();
			}
			/** 其它面板激活时本面板自动关闭。 */
			onOtherActivate = (event) => {
				if (event.detail !== "workshop" && this.open) this.setOpen(false);
			};
			subscribe(fn) {
				this.listeners.add(fn);
				return () => {
					this.listeners.delete(fn);
				};
			}
		};
		//#endregion
		//#region src/client/sidebar.ts
		/** 现代商店风格图标（与 shell 16px nav-icon 一致）。 */
		const ICON = `<svg viewBox="0 0 16 16" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 4.5 3.2 2h9.6l.7 2.5"/><path d="M2.5 4.5a1.75 1.75 0 0 0 3.5 0 1.75 1.75 0 0 0 3.5 0 1.75 1.75 0 0 0 3.5 0"/><path d="M3 6.5v7a.5.5 0 0 0 .5.5h9a.5.5 0 0 0 .5-.5v-7"/><path d="M6.2 14v-3h3.6v3"/></svg>`;
		const ENTRY_STYLE = `
[data-dsh-workshop-entry] {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  height: 32px;
  padding: 0 12px;
  background: transparent;
  border: none;
  border-radius: 8px;
  color: var(--dsw-alias-label-secondary);
  cursor: pointer;
  font-size: 13px;
  white-space: nowrap;
  transition: background-color 120ms ease, color 120ms ease;
}
[data-dsh-workshop-entry]:hover {
  background: var(--dsw-specific-sidebar-nav-item-hover);
  color: var(--dsw-alias-label-primary);
}
[data-dsh-workshop-entry][data-active] {
  background: var(--dsw-specific-sidebar-nav-item-active);
  color: var(--dsw-alias-label-primary);
  font-weight: 600;
}
[data-dsh-workshop-entry] .dsw2-entry-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
}
[data-dsh-workshop-entry][data-active] .dsw2-entry-icon {
  color: var(--dsw-alias-state-business-primary);
}
[data-dsh-workshop-entry] .dsw2-entry-label {
  overflow: hidden;
  text-overflow: ellipsis;
}
[data-dsh-frame][data-sidebar-collapsed] [data-dsh-workshop-entry] {
  justify-content: center;
  padding: 0;
  width: 100%;
}
[data-dsh-frame][data-sidebar-collapsed] [data-dsh-workshop-entry] .dsw2-entry-label {
  display: none;
}
[data-dsh-workshop-entry]:focus-visible {
  outline: 2px solid var(--dsw-alias-state-business-primary);
  outline-offset: 2px;
}
`;
		/** 与 task-board / ssh 共享的「家族」选择器：注入行按相对顺序排布，互不挤占。 */
		const FAMILY_SELECTOR = "[data-dsh-taskboard-entry], [data-dsh-ssh-entry], [data-dsh-workshop-entry]";
		/** 侧边栏外壳根元素。 */
		function sidebarRoot() {
			const column = document.querySelector("[data-pane=\"sidebar\"], [class*=\"sidebarCol\"]");
			if (column === null) return void 0;
			return column.querySelector("[class*=\"logoRow\"]")?.parentElement ?? column.firstElementChild;
		}
		/** 「新会话」按钮：当前 shell 嵌套在 logo 行，旧 shell 为直接子元素。 */
		function newSessionButton(root) {
			const nested = root.querySelector("button[class*=\"newSession\"]");
			if (nested !== null) return nested;
			for (const child of root.children) if (child.tagName === "BUTTON") return child;
		}
		function createEntry(controller) {
			const entry = document.createElement("button");
			entry.type = "button";
			entry.dataset.dshWorkshopEntry = "";
			entry.setAttribute("aria-label", "创意工坊");
			entry.innerHTML = `<span class="dsw2-entry-icon">${ICON}</span><span class="dsw2-entry-label">创意工坊</span>`;
			entry.addEventListener("click", () => {
				controller.toggle();
			});
			return entry;
		}
		/** 插入到「新会话」行之后（家族块之前）。 */
		function placeEntry(root, entry) {
			const button = newSessionButton(root);
			if (button === void 0) return false;
			if (entry.parentElement !== root) {
				const row = button.closest("[class*=\"logoRow\"]");
				const base = row !== null && row.parentElement === root ? row : button;
				const family = Array.from(root.children).filter((el) => el instanceof HTMLElement && el.matches(FAMILY_SELECTOR));
				const anchor = family.length > 0 ? family[0] : base.nextElementSibling;
				root.insertBefore(entry, anchor);
			}
			return true;
		}
		/** 挂载侧边栏入口；React 重渲染被挤掉后自愈重插。 */
		function mountSidebarEntry(controller, styleInjected) {
			if (styleInjected) {
				const style = document.createElement("style");
				style.dataset.dshWorkshopEntryStyle = "";
				style.textContent = ENTRY_STYLE;
				document.head.appendChild(style);
			}
			const entry = createEntry(controller);
			let root;
			let placed = false;
			const tryPlace = () => {
				if (root !== void 0 && !root.isConnected) {
					rootObserver.disconnect();
					root = void 0;
					placed = false;
				}
				if (placed) {
					if (document.body.contains(entry)) return;
					rootObserver.disconnect();
					root = void 0;
					placed = false;
				}
				root ??= sidebarRoot();
				if (root === void 0) return;
				placed = placeEntry(root, entry);
				if (placed) rootObserver.observe(root, {
					childList: true,
					subtree: true
				});
			};
			const waitObserver = new MutationObserver(() => {
				tryPlace();
			});
			waitObserver.observe(document.body, {
				childList: true,
				subtree: true
			});
			const rootObserver = new MutationObserver(() => {
				if (root === void 0 || !root.isConnected) {
					placed = false;
					tryPlace();
					return;
				}
				if (!root.contains(entry)) placed = placeEntry(root, entry);
			});
			const unsubscribe = controller.subscribe(() => {
				entry.dataset.active = controller.isOpen() ? "true" : void 0;
			});
			entry.dataset.active = controller.isOpen() ? "true" : void 0;
			tryPlace();
			return () => {
				waitObserver.disconnect();
				rootObserver.disconnect();
				unsubscribe();
				entry.remove();
			};
		}
		//#endregion
		//#region src/client/mount.tsx
		/**
		* 中央列挂载：把创意工坊 React 树挂进 [data-pane="conversation]，
		* 激活时隐藏会话内容（会话子树保持挂载、有状态）。
		*/
		const CONVERSATION_COLUMN_SELECTOR = "[data-pane=\"conversation\"]";
		const ACTIVE_ATTR = "data-dsh-workshop-active";
		const ACTIVATE_EVENT = "dsh-panel-activate";
		const TAKEOVER_STYLE = `
[data-pane='conversation'] {
  position: relative;
}
[data-dsh-workshop-view] {
  position: absolute;
  inset: 0;
  display: none;
  z-index: 5;
}
html[data-dsh-workshop-active]:not([data-dsh-taskboard-active]):not([data-dsh-ssh-active]) [data-dsh-workshop-view] {
  display: block;
}
html[data-dsh-workshop-active]:not([data-dsh-taskboard-active]):not([data-dsh-ssh-active]) [data-pane='conversation'] > :not([data-dsh-workshop-view]) {
  display: none;
}
`;
		function conversationColumn() {
			return document.querySelector(CONVERSATION_COLUMN_SELECTOR) ?? void 0;
		}
		/** 挂载面板视图 + 全局互斥逻辑。 */
		function mountWorkshopView(controller, renderView) {
			const style = document.createElement("style");
			style.dataset.dshWorkshopViewStyle = "";
			style.textContent = TAKEOVER_STYLE;
			document.head.appendChild(style);
			let root;
			let container;
			const ensure = () => {
				if (container !== void 0) return;
				const column = conversationColumn();
				if (column === void 0) return;
				container = document.createElement("div");
				container.dataset.dshWorkshopView = "";
				column.appendChild(container);
				root = (0, react_dom_client.createRoot)(container);
				root.render(renderView());
			};
			const waitObserver = new MutationObserver(() => {
				ensure();
			});
			waitObserver.observe(document.body, {
				childList: true,
				subtree: true
			});
			const onClickSidebarRow = (event) => {
				if (!controller.isOpen()) return;
				const target = event.target;
				if (target === null) return;
				if (target.closest("[class*=\"sessionRow\"], [class*=\"projectRow\"], [class*=\"searchResultRow\"], [class*=\"searchResultWorkspace\"], [class*=\"newSession\"]") !== null) controller.setOpen(false);
			};
			document.addEventListener("click", onClickSidebarRow, true);
			document.addEventListener(ACTIVATE_EVENT, controller.onOtherActivate);
			ensure();
			return () => {
				document.removeEventListener("click", onClickSidebarRow, true);
				document.removeEventListener(ACTIVATE_EVENT, controller.onOtherActivate);
				waitObserver.disconnect();
				document.documentElement.removeAttribute(ACTIVE_ATTR);
				root?.unmount();
				root = void 0;
				container?.remove();
				container = void 0;
				style.remove();
			};
		}
		//#endregion
		//#region src/client/index.tsx
		/**
		* dsh-workshop 浏览器半入口：独立侧边栏按钮 + 中央列创意工坊面板。
		* 纯 DOM 注入（与 dsh-web-ui 的 task-board / ssh 同构），不依赖 slots/locale。
		*/
		const inject = [];
		const SORTS = [
			{
				key: "score",
				label: "综合分"
			},
			{
				key: "stars",
				label: "★ 星标"
			},
			{
				key: "hot30",
				label: "近30天热门"
			},
			{
				key: "hot7",
				label: "近7天热门"
			},
			{
				key: "updated",
				label: "最近更新"
			},
			{
				key: "created",
				label: "最新发布"
			},
			{
				key: "name",
				label: "名称 A-Z"
			}
		];
		/** 中文关键词 → 英文检索词映射（搜索时自动补充英文关键词）。 */
		const ZH_EN_MAP = [
			["通知", "notification"],
			["提醒", "notification"],
			["微信", "wechat"],
			["电报", "telegram"],
			["记忆", "memory"],
			["会话", "session"],
			["分享", "share"],
			["聊天", "chat"],
			["皮肤", "skin"],
			["主题", "theme"],
			["侧边栏", "sidebar"],
			["面板", "panel"],
			["终端", "terminal"],
			["tui", "tui"],
			["界面", "ui"],
			["美化", "ui"],
			["游戏", "game"],
			["宠物", "pet"],
			["表情", "emoji"],
			["贴纸", "sticker"],
			["搜索", "search"],
			["浏览器", "browser"],
			["工具", "tool"],
			["工作流", "workflow"],
			["自动化", "automation"],
			["定时", "schedule"],
			["定时任务", "cron"],
			["循环", "loop"],
			["导出", "export"],
			["导入", "import"],
			["报告", "report"],
			["数据库", "sql"],
			["图片", "image"],
			["视频", "video"],
			["下载", "download"],
			["渗透", "pentest"],
			["审计", "audit"],
			["安全", "security"],
			["监控", "monitor"],
			["同步", "sync"],
			["备份", "backup"],
			["文档", "doc"],
			["表格", "excel"],
			["代码", "code"],
			["逆向", "reverse"],
			["漏洞", "vuln"],
			["抓包", "proxy"],
			["翻译", "translate"],
			["语音", "voice"],
			["音色", "voice"],
			["git", "git"],
			["终端", "bash"],
			["快捷", "shortcut"],
			["命令", "command"],
			["提示词", "prompt"],
			["模型", "model"],
			["令牌", "token"],
			["统计", "stats"],
			["排行", "rank"],
			["推荐", "recommend"]
		];
		/** 展开搜索词：原始词 + 中英映射补充词。 */
		function expandQuery(q) {
			const terms = [q];
			for (const [zh, en] of ZH_EN_MAP) {
				if (q.includes(zh) && !terms.includes(en)) terms.push(en);
				if (q.includes(en) && !terms.includes(zh)) terms.push(zh);
			}
			return terms;
		}
		const PALETTE = [
			"#66c0f4",
			"#a4d007",
			"#f5c518",
			"#e56c6c",
			"#b48fe2",
			"#5bc8af",
			"#f08c5a",
			"#8ab8ff"
		];
		function hashHue(s) {
			let h = 0;
			for (let i = 0; i < s.length; i += 1) h = h * 31 + s.charCodeAt(i) >>> 0;
			return h;
		}
		function fmtStars(n) {
			if (!n) return "0";
			return n >= 1e4 ? `${(n / 1e3).toFixed(1)}k` : String(n);
		}
		function fmtTime(iso) {
			if (!iso) return "—";
			const d = new Date(iso);
			if (Number.isNaN(d.getTime())) return iso;
			return d.toLocaleDateString("zh-CN");
		}
		function categorize(p) {
			const hay = `${p.name} ${p.fullName} ${p.description ?? ""} ${(p.topics ?? []).join(" ")}`;
			for (const [label, re] of [
				["UI 增强", /ui|skin|theme|tui|sidebar|panel|navbar|nav|visual|web-ui|webui|frontend|status-label|focus-chat|layout|diff-viewer|spotlight|drag|deep-link/i],
				["会话与记忆", /memory|session|conversation|share|rewind|import|message|chat-import|mnem|mneme|crosstalk|distill|explain|prompt-studio/i],
				["工具与能力", /tool|mcp|terminal|bash|browser|search|vision|docker|git|excel|pdf|doc|sql|data|image|video|voice|computer-use|skillport|openpencil/i],
				["工作流与自动化", /workflow|automation|schedule|cron|loop|agent-team|plan|task|routines|sentinel|research|advisor|specflow/i],
				["通知与集成", /notification|notify|telegram|wechat|weixin|desktop|im-bridge|vscode|bitfun|acp|webbridge/i],
				["开发与运行时", /sandbox|llm|model|oauth|auth|provider|runtime|debug|audit|security|hmr|health|manager|updater|plugin-manager|registry/i],
				["趣味娱乐", /pet|game|emoji|sticker|whale|fun|mini|chess|stock|ads|douyin/i]
			]) if (re.test(hay)) return label;
			return "其他";
		}
		const CSS = `
.dsw2-wrap {
  height: 100%;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 16px 18px 24px;
  font-size: 14px;
  line-height: 1.5;
  background: var(--dsw-alias-bg-base, #16202d);
  color: var(--dsw-alias-label-primary, #c7d5e0);
  font-family: var(--dsw-font-family, inherit);
  --dsw2-accent: var(--dsw-alias-state-business-primary, #66c0f4);
  --dsw2-green: var(--dsw-alias-state-success-primary, #75b022);
  --dsw2-red: var(--dsw-alias-state-error-primary, #e56c6c);
  --dsw2-panel: var(--dsw-alias-bg-layer-2, #2a475e);
  --dsw2-panel3: var(--dsw-alias-bg-layer-3, #1f3347);
  --dsw2-text: var(--dsw-alias-label-primary, #c7d5e0);
  --dsw2-text-strong: var(--dsw-alias-label-primary, #ffffff);
  --dsw2-muted: var(--dsw-alias-label-tertiary, #8f98a0);
  --dsw2-mid: var(--dsw-alias-label-secondary, #c7d5e0);
  --dsw2-border: var(--dsw-alias-border-l2, rgba(255,255,255,.09));
  --dsw2-border-hi: var(--dsw-alias-border-l3, rgba(255,255,255,.18));
}
.dsw2-head { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; }
.dsw2-title { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
.dsw2-title h3 { margin: 0; font-size: 19px; font-weight: 800; letter-spacing: .3px; color: var(--dsw2-text-strong); }
.dsw2-title span { font-size: 12.5px; color: var(--dsw2-muted); }
.dsw2-search { display: flex; gap: 8px; margin-left: auto; align-items: center; flex-wrap: wrap; }
.dsw2-search input {
  width: 220px; padding: 8px 12px; font-size: 13.5px;
  color: var(--dsw2-text); background: var(--dsw-specific-input-major, var(--dsw2-panel));
  border: 1px solid var(--dsw2-border); border-radius: 8px; outline: none;
  transition: border-color .15s ease;
}
.dsw2-search input:focus { border-color: var(--dsw2-accent); }
.dsw2-btn {
  display: inline-flex; align-items: center; justify-content: center; gap: 6px;
  padding: 7px 14px; font-size: 13px; font-weight: 700; cursor: pointer; user-select: none;
  color: var(--dsw-alias-label-primary-foreground, #0e151d);
  background: var(--dsw-alias-button-info-fill, #66c0f4);
  border: 1px solid transparent; border-radius: 8px;
  transition: background-color 120ms ease, filter 120ms ease, opacity .15s ease;
}
.dsw2-btn:hover:not(:disabled) { background: var(--dsw-alias-button-info-hover, #4a9fd8); filter: brightness(1.05); }
.dsw2-btn:active:not(:disabled) { filter: brightness(.95); }
.dsw2-btn:disabled { opacity: .55; cursor: not-allowed; filter: none; }
.dsw2-btn.ghost {
  background: transparent; color: var(--dsw2-accent);
  border: 1px solid var(--dsw2-border-hi);
}
.dsw2-btn.ghost:hover:not(:disabled) { background: var(--dsw-alias-interactive-bg-hover, rgba(255,255,255,.06)); }
.dsw2-btn.green { background: var(--dsw2-green); color: #fff; }
.dsw2-btn.green:hover:not(:disabled) { filter: brightness(1.08); }
.dsw2-btn.red { background: var(--dsw2-red); color: #fff; }
.dsw2-btn.small { padding: 4px 10px; font-size: 12px; border-radius: 6px; }
.dsw2-select {
  padding: 8px 10px; font-size: 13px; color: var(--dsw2-text); cursor: pointer;
  background: var(--dsw2-panel); border: 1px solid var(--dsw2-border); border-radius: 8px; outline: none;
}
.dsw2-body { display: grid; grid-template-columns: 168px 1fr; gap: 14px; align-items: start; }
.dsw2-rail {
  display: flex; flex-direction: column; gap: 2px;
  background: var(--dsw2-panel); border: 1px solid var(--dsw2-border); border-radius: 10px; padding: 8px;
  position: sticky; top: 0;
}
.dsw2-rail-item {
  display: flex; align-items: center; justify-content: space-between; gap: 8px;
  padding: 7px 10px; font-size: 13px; border-radius: 7px; cursor: pointer;
  color: var(--dsw2-mid); border: 1px solid transparent; background: transparent;
  transition: background-color 120ms ease;
}
.dsw2-rail-item:hover { background: var(--dsw2-panel3); }
.dsw2-rail-item.active { background: var(--dsw2-panel3); color: var(--dsw2-accent); font-weight: 700; border-color: var(--dsw2-border-hi); }
.dsw2-rail-item .n { font-size: 11.5px; color: var(--dsw2-muted); }
.dsw2-rail-sep { height: 1px; background: var(--dsw2-border); margin: 6px 2px; }
.dsw2-main { display: flex; flex-direction: column; gap: 12px; min-width: 0; }
.dsw2-carousel { display: grid; grid-template-columns: repeat(auto-fill, minmax(210px, 1fr)); gap: 10px; }
.dsw2-featured {
  position: relative; overflow: hidden; min-height: 96px; border-radius: 10px; cursor: pointer;
  border: 1px solid var(--dsw2-border-hi);
  background: linear-gradient(135deg, var(--dsw2-panel3), var(--dsw2-panel));
  display: flex; flex-direction: column; justify-content: flex-end; padding: 12px 14px; gap: 4px;
  transition: transform .15s ease, box-shadow .15s ease;
}
.dsw2-featured:hover { transform: translateY(-2px); box-shadow: var(--dsw-shadow-lv2, 0 6px 18px rgba(0,0,0,.25)); }
.dsw2-featured .tag { position: absolute; top: 8px; left: 10px; font-size: 10.5px; font-weight: 800; letter-spacing: 1px; color: var(--dsw2-accent); }
.dsw2-featured .big { font-size: 15px; font-weight: 800; color: var(--dsw2-text-strong); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.dsw2-featured .sub { font-size: 11.5px; color: var(--dsw2-muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.dsw2-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(250px, 1fr)); gap: 10px; }
.dsw2-card {
  display: flex; flex-direction: column; gap: 8px; padding: 12px 13px;
  background: var(--dsw2-panel); border: 1px solid var(--dsw2-border); border-radius: 10px;
  cursor: pointer; transition: border-color .15s ease, transform .15s ease, box-shadow .15s ease;
  min-width: 0;
}
.dsw2-card:hover { border-color: var(--dsw2-accent); transform: translateY(-1px); box-shadow: var(--dsw-shadow-lv1, none); }
.dsw2-card-top { display: flex; align-items: center; gap: 10px; min-width: 0; }
.dsw2-avatar {
  flex: 0 0 auto; width: 40px; height: 40px; border-radius: 9px;
  display: inline-flex; align-items: center; justify-content: center;
  font-size: 19px; font-weight: 800; color: #0e151d;
}
.dsw2-card-name { min-width: 0; display: flex; flex-direction: column; gap: 1px; }
.dsw2-card-name .nm { font-size: 14px; font-weight: 700; color: var(--dsw2-text-strong); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.dsw2-card-name .ow { font-size: 11.5px; color: var(--dsw2-muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.dsw2-card-desc {
  font-size: 12.5px; color: var(--dsw2-mid); display: -webkit-box;
  -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; min-height: 36px;
}
.dsw2-card-tags { display: flex; flex-wrap: wrap; gap: 5px; }
.dsw2-tag {
  font-size: 10.5px; padding: 2px 7px; border-radius: 5px;
  background: var(--dsw-alias-interactive-bg-hover, rgba(255,255,255,.06));
  border: 1px solid var(--dsw2-border); color: var(--dsw2-muted); white-space: nowrap;
}
.dsw2-tag.lang { color: var(--dsw2-accent); }
.dsw2-card-bottom { display: flex; align-items: center; gap: 8px; margin-top: auto; }
.dsw2-stars { font-size: 12.5px; font-weight: 700; color: #f5c518; white-space: nowrap; display: inline-flex; align-items: center; gap: 3px; }
.dsw2-score { font-size: 11px; color: var(--dsw2-muted); white-space: nowrap; }
.dsw2-card-bottom .dsw2-btn { margin-left: auto; }
.dsw2-empty {
  padding: 40px 20px; text-align: center; color: var(--dsw2-muted); font-size: 13.5px;
  background: var(--dsw2-panel); border: 1px dashed var(--dsw2-border-hi); border-radius: 10px;
}
.dsw2-pager { display: flex; align-items: center; justify-content: center; gap: 12px; }
.dsw2-pager span { font-size: 12.5px; color: var(--dsw2-muted); }
.dsw2-modal-mask {
  position: fixed; inset: 0; z-index: 9999; display: flex; align-items: center; justify-content: center;
  background: var(--dsw-alias-bg-mask-1, rgba(8, 12, 18, .62)); backdrop-filter: blur(3px); padding: 24px;
}
.dsw2-modal {
  width: min(620px, 92vw); max-height: 82vh; overflow: auto;
  background: var(--dsw-alias-bg-base, #16202d); border: 1px solid var(--dsw2-border-hi); border-radius: 14px;
  padding: 20px 22px; display: flex; flex-direction: column; gap: 14px;
  box-shadow: var(--dsw-shadow-lv3, 0 18px 60px rgba(0,0,0,.5));
  color: var(--dsw2-text);
}
.dsw2-modal-head { display: flex; gap: 12px; align-items: flex-start; }
.dsw2-modal-title { display: flex; flex-direction: column; gap: 3px; min-width: 0; }
.dsw2-modal-title .nm { font-size: 17px; font-weight: 800; color: var(--dsw2-text-strong); word-break: break-all; }
.dsw2-modal-title .ow { font-size: 12.5px; color: var(--dsw2-muted); }
.dsw2-modal-desc { font-size: 13.5px; color: var(--dsw2-text); }
.dsw2-modal-meta { display: grid; grid-template-columns: 1fr 1fr; gap: 6px 16px; font-size: 12.5px; color: var(--dsw2-muted); }
.dsw2-modal-meta b { color: var(--dsw2-mid); font-weight: 600; }
.dsw2-modal-links { display: flex; gap: 8px; flex-wrap: wrap; }
.dsw2-modal-actions { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; padding-top: 4px; border-top: 1px solid var(--dsw2-border); }
.dsw2-src { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; }
.dsw2-src-code {
  font-family: var(--dsw-font-markdown-code-block-small, ui-monospace, Consolas, monospace);
  font-size: 12px; padding: 6px 10px;
  background: var(--dsw-alias-bg-layer-2, rgba(255,255,255,.06));
  border: 1px solid var(--dsw2-border); border-radius: 6px; color: var(--dsw2-accent);
}
.dsw2-modal-close { margin-left: auto; }
.dsw2-toast-zone { position: fixed; right: 18px; bottom: 18px; z-index: 10000; display: flex; flex-direction: column; gap: 8px; max-width: 420px; }
.dsw2-toast {
  padding: 10px 14px; border-radius: 9px; font-size: 13px; color: var(--dsw-alias-label-primary, #fff);
  background: var(--dsw-alias-bg-layer-3, #1f3347); border: 1px solid var(--dsw2-border-hi);
  box-shadow: var(--dsw-shadow-lv2, 0 8px 24px rgba(0,0,0,.35));
  white-space: pre-wrap; word-break: break-all;
}
.dsw2-toast.ok { border-color: var(--dsw2-green); }
.dsw2-toast.err { border-color: var(--dsw2-red); }
.dsw2-toast.info { border-color: var(--dsw2-accent); }
.dsw2-spinner {
  width: 14px; height: 14px; border-radius: 50%; display: inline-block;
  border: 2px solid currentColor; border-top-color: transparent; animation: dsw2spin .7s linear infinite;
}
@keyframes dsw2spin { to { transform: rotate(360deg); } }
.dsw2-foot { font-size: 11.5px; color: var(--dsw2-muted); }
.dsw2-panel-other { display: flex; flex-direction: column; gap: 0; margin-top: 4px; }
.dsw2-restart-banner {
  display: flex; align-items: center; gap: 12px; flex-wrap: wrap;
  padding: 10px 14px;
  background: linear-gradient(135deg, var(--dsw2-panel3), var(--dsw2-panel));
  border: 1px solid var(--dsw2-accent); border-radius: 10px;
  font-size: 13px; color: var(--dsw2-text);
}
.dsw2-restart-banner .tip { flex: 1; min-width: 200px; }
.dsw2-progress {
  position: sticky; bottom: 0;
  display: flex; flex-direction: column; gap: 6px;
  padding: 10px 14px;
  background: var(--dsw-alias-bg-layer-3, #1f3347);
  border: 1px solid var(--dsw2-border-hi); border-radius: 10px;
  box-shadow: var(--dsw-shadow-lv2, 0 8px 24px rgba(0,0,0,.35));
}
.dsw2-progress-head { display: flex; align-items: center; gap: 8px; font-size: 13px; font-weight: 600; color: var(--dsw2-text-strong); }
.dsw2-progress-stage { font-size: 12px; color: var(--dsw2-mid); }
.dsw2-progress-lines {
  margin: 0; padding: 8px 10px; max-height: 150px; overflow-y: auto;
  font-family: var(--dsw-font-markdown-code-block-small, ui-monospace, Consolas, monospace);
  font-size: 11.5px; line-height: 1.5; white-space: pre-wrap; word-break: break-all;
  color: var(--dsw2-muted);
  background: var(--dsw-alias-bg-base, rgba(0,0,0,.25));
  border: 1px solid var(--dsw2-border); border-radius: 8px;
}
.dsw2-progress.ok .dsw2-progress-head { color: var(--dsw2-green); }
.dsw2-progress.fail .dsw2-progress-head { color: var(--dsw2-red); }
`;
		function Avatar({ name }) {
			const c = PALETTE[hashHue(name) % PALETTE.length];
			const letter = name.startsWith("@") ? name.slice(1, 2).toUpperCase() : name.slice(0, 1).toUpperCase();
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
				className: "dsw2-avatar",
				style: { background: c },
				children: letter
			});
		}
		function Modal({ children, onClose }) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				className: "dsw2-modal-mask",
				onClick: onClose,
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					className: "dsw2-modal",
					onClick: (e) => e.stopPropagation(),
					children
				})
			});
		}
		function ScoreBar({ score }) {
			if (score == null) return null;
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
				className: "dsw2-score",
				title: `综合分 ${score.toFixed(2)}`,
				children: Math.round(score * 100)
			});
		}
		function WorkshopTab(props) {
			const api = props;
			const [cat, setCat] = (0, react.useState)(null);
			const [err, setErr] = (0, react.useState)(null);
			const [loading, setLoading] = (0, react.useState)(true);
			const [query, setQuery] = (0, react.useState)("");
			const [category, setCategory] = (0, react.useState)("全部");
			const [view, setView] = (0, react.useState)("all");
			const [sort, setSort] = (0, react.useState)("score");
			const [page, setPage] = (0, react.useState)(1);
			const [busy, setBusy] = (0, react.useState)(null);
			const [detail, setDetail] = (0, react.useState)(null);
			const [toasts, setToasts] = (0, react.useState)([]);
			const [progress, setProgress] = (0, react.useState)(null);
			const [mirror, setMirror] = (0, react.useState)(null);
			const PAGE_SIZE = 18;
			const pushToast = (0, react.useCallback)((kind, text) => {
				const id = Date.now() + Math.random();
				setToasts((t) => [...t, {
					id,
					kind,
					text
				}]);
				setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 6e3);
			}, []);
			const load = (0, react.useCallback)(async (refresh = false) => {
				setLoading(true);
				try {
					if (refresh) {
						const r = await api.refresh();
						if (!r.ok) pushToast("err", "刷新失败");
						if (r.total != null) pushToast("ok", `目录已刷新，共 ${r.total} 个插件`);
					}
					const c = await api.loadCatalog();
					setCat(c);
					setErr(null);
				} catch (e) {
					setErr(String(e));
				} finally {
					setLoading(false);
				}
			}, [api, pushToast]);
			(0, react.useEffect)(() => {
				load();
			}, [load]);
			(0, react.useEffect)(() => {
				setPage(1);
			}, [
				query,
				category,
				sort,
				view
			]);
			(0, react.useEffect)(() => {
				let stop = false;
				api.mirror().then((m) => {
					if (!stop) setMirror(m);
				}).catch(() => void 0);
				return () => {
					stop = true;
				};
			}, [api]);
			const retest = (0, react.useCallback)(async () => {
				pushToast("info", "正在测速全部镜像…");
				try {
					const r = await api.retestMirrors();
					if (r.ok && r.chosen) {
						setMirror({
							...r.chosen,
							base: "",
							ok: true
						});
						pushToast("ok", `已切换到最快镜像：${r.chosen.name}（${r.chosen.latencyMs ?? "—"}ms）`);
					} else pushToast("err", "测速失败");
				} catch (e) {
					pushToast("err", `测速出错：${String(e)}`);
				}
			}, [api, pushToast]);
			(0, react.useEffect)(() => {
				if (busy === null) {
					setProgress(null);
					return;
				}
				let stop = false;
				const tick = async () => {
					try {
						const p = await api.progress();
						if (stop) return;
						setProgress(p);
						if (!p.active && (p.lines.length > 0 || p.stage !== "idle")) {
							setTimeout(() => setBusy(null), 2500);
							load();
						}
					} catch {}
				};
				tick();
				const timer = setInterval(() => void tick(), 1200);
				return () => {
					stop = true;
					clearInterval(timer);
				};
			}, [
				busy,
				api,
				load
			]);
			const rows = (0, react.useMemo)(() => {
				if (!cat) return [];
				let list = cat.plugins.filter((p) => !p.excluded);
				if (view === "installed") list = list.filter((p) => cat.installed.includes(p.name));
				if (category !== "全部") list = list.filter((p) => categorize(p) === category);
				const q = query.trim().toLowerCase();
				if (q) {
					const terms = expandQuery(q);
					list = list.filter((p) => {
						const hay = `${p.fullName} ${p.name} ${p.owner} ${p.description ?? ""} ${p.descZh ?? ""} ${categorize(p)}`.toLowerCase();
						return terms.some((t) => hay.includes(t));
					});
				}
				const hot30 = Date.now() - 2592e6;
				const hot7 = Date.now() - 6048e5;
				const sorters = {
					score: (a, b) => (b.score ?? 0) - (a.score ?? 0),
					stars: (a, b) => (b.stars ?? 0) - (a.stars ?? 0),
					updated: (a, b) => (b.pushedAt ?? "").localeCompare(a.pushedAt ?? ""),
					created: (a, b) => (b.createdAt ?? "").localeCompare(a.createdAt ?? ""),
					name: (a, b) => a.name.localeCompare(b.name),
					hot30: (a, b) => {
						const an = new Date(a.pushedAt ?? "").getTime();
						const bn = new Date(b.pushedAt ?? "").getTime();
						const av = an >= hot30 ? a.stars ?? 0 : -1;
						return (bn >= hot30 ? b.stars ?? 0 : -1) - av;
					},
					hot7: (a, b) => {
						const an = new Date(a.pushedAt ?? "").getTime();
						const bn = new Date(b.pushedAt ?? "").getTime();
						const av = an >= hot7 ? a.stars ?? 0 : -1;
						return (bn >= hot7 ? b.stars ?? 0 : -1) - av;
					}
				};
				return [...list].sort(sorters[sort]);
			}, [
				cat,
				query,
				category,
				sort,
				view
			]);
			const totalPages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
			const safePage = Math.min(page, totalPages);
			const pageRows = rows.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);
			const featured = (0, react.useMemo)(() => cat ? [...cat.plugins.filter((p) => !p.excluded)].sort((a, b) => (b.score ?? 0) - (a.score ?? 0)).slice(0, 4) : [], [cat]);
			const installedSet = (0, react.useMemo)(() => new Set(cat?.installed ?? []), [cat]);
			const installedTotal = (cat?.installed.length ?? 0) + (cat?.installedOther?.length ?? 0);
			const doInstall = async (plugin, source) => {
				setBusy(plugin.name);
				try {
					const r = await api.install(source ?? plugin.name);
					if (r.ok) {
						if (r.hotMount && r.hotMount.includes("重启")) pushToast("ok", `已安装 ${plugin.name}\n顶部横幅可一键重启使其生效（也可稍后再重启）`);
						else pushToast("ok", r.fallback ? `已安装 ${plugin.name}\n自动回退 GitHub 源：${r.usedSource}\n${r.hotMount ?? ""}` : `已安装 ${plugin.name}\n${r.hotMount ?? ""}`);
						await load();
					} else {
						const tail = r.output.slice(-220);
						pushToast("err", `安装失败（${r.failReason ?? "unknown"}）：${r.failHint ?? tail}\n${tail}`);
					}
				} catch (e) {
					pushToast("err", `安装出错：${String(e)}`);
				} finally {
					setBusy(null);
				}
			};
			const doUninstall = async (plugin) => {
				setBusy(plugin.name);
				try {
					const r = await api.uninstall(plugin.name);
					if (r.ok) {
						pushToast("ok", `已卸载 ${plugin.name}\n${r.hotMount ?? "重启 dsh web 后完全生效"}`);
						await load();
					} else pushToast("err", `卸载失败：${r.output.slice(-300)}`);
				} catch (e) {
					pushToast("err", `卸载出错：${String(e)}`);
				} finally {
					setBusy(null);
				}
			};
			/** 手动重启服务（用户选择）。 */
			const doRestart = (0, react.useCallback)(async () => {
				pushToast("info", "正在重启服务（约 10 秒），页面将自动刷新…");
				try {
					const r = await api.restart();
					if (r.ok && r.restarting) setTimeout(() => window.location.reload(), 1e4);
					else pushToast("err", "重启请求失败");
				} catch (e) {
					pushToast("err", `重启出错：${String(e)}`);
				}
			}, [api, pushToast]);
			if (loading && !cat) return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: "dsw2-wrap",
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("style", { children: CSS }), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: "dsw2-empty",
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { className: "dsw2-spinner" }), " 正在加载创意工坊…"]
				})]
			});
			if (err && !cat) return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: "dsw2-wrap",
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("style", { children: CSS }), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: "dsw2-empty",
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: ["目录加载失败：", err] }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						style: { marginTop: 10 },
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							className: "dsw2-btn",
							onClick: () => void load(true),
							children: "重试并刷新"
						})
					})]
				})]
			});
			if (!cat) return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: "dsw2-wrap",
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("style", { children: CSS }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					className: "dsw2-empty",
					children: "无数据"
				})]
			});
			const renderCard = (p) => {
				const isInstalled = installedSet.has(p.name);
				return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: "dsw2-card",
					onClick: () => setDetail(p),
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "dsw2-card-top",
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Avatar, { name: p.name }), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "dsw2-card-name",
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: "nm",
									title: p.name,
									children: p.name
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: "ow",
									children: p.owner
								})]
							})]
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: "dsw2-card-desc",
							children: p.descZh ?? p.description ?? "暂无描述"
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "dsw2-card-tags",
							children: [
								p.language ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: "dsw2-tag lang",
									children: p.language
								}) : null,
								p.license ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: "dsw2-tag",
									children: p.license
								}) : null,
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: "dsw2-tag",
									children: p.curatedCategory ?? categorize(p)
								})
							]
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "dsw2-card-bottom",
							children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
									className: "dsw2-stars",
									children: ["★ ", fmtStars(p.stars)]
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)(ScoreBar, { score: p.score }),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									className: `dsw2-btn small ${isInstalled ? "green" : ""}`,
									disabled: busy === p.name,
									onClick: (e) => {
										e.stopPropagation();
										isInstalled ? setDetail(p) : doInstall(p);
									},
									children: busy === p.name ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { className: "dsw2-spinner" }) : isInstalled ? "已安装 ✓" : "安装"
								})
							]
						})
					]
				}, p.fullName);
			};
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: "dsw2-wrap",
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("style", { children: CSS }),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dsw2-head",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "dsw2-title",
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h3", { children: "DSH 创意工坊" }), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", { children: [
								cat.plugins.filter((p) => !p.excluded).length,
								" 个插件 · 数据更新于 ",
								fmtTime(cat.meta.generatedAt),
								" · 收录 ≠ 安全背书"
							] })]
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "dsw2-search",
							children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
									type: "search",
									placeholder: "搜索插件…（如 通知 / TUI / 记忆）",
									value: query,
									onChange: (e) => setQuery(e.target.value)
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("select", {
									className: "dsw2-select",
									value: sort,
									onChange: (e) => setSort(e.target.value),
									children: SORTS.map((s) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
										value: s.key,
										children: s.label
									}, s.key))
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									className: "dsw2-btn ghost",
									disabled: loading,
									onClick: () => void load(true),
									children: loading ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { className: "dsw2-spinner" }) : "刷新"
								})
							]
						})]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dsw2-body",
						children: [
							(cat.pendingRestart?.length ?? 0) > 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "dsw2-restart-banner",
								style: { gridColumn: "1 / -1" },
								children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
										className: "tip",
										children: [
											"⚠ ",
											cat.pendingRestart?.length ?? 0,
											" 个插件（",
											cat.pendingRestart?.join(", ") ?? "",
											"）已安装/卸载，需要重启服务才能完整生效。"
										]
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
										className: "dsw2-btn",
										onClick: () => void doRestart(),
										children: "立即重启"
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
										className: "dsw2-btn ghost small",
										onClick: () => void load(),
										children: "稍后"
									})
								]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "dsw2-rail",
								children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
										className: `dsw2-rail-item ${view === "all" && category === "全部" ? "active" : ""}`,
										onClick: () => {
											setView("all");
											setCategory("全部");
										},
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: "全部" }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
											className: "n",
											children: cat.plugins.filter((p) => !p.excluded).length
										})]
									}),
									cat.categories.map((c) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
										className: `dsw2-rail-item ${view === "all" && category === c.label ? "active" : ""}`,
										onClick: () => {
											setView("all");
											setCategory(c.label);
										},
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: c.label }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
											className: "n",
											children: c.count
										})]
									}, c.label)),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", { className: "dsw2-rail-sep" }),
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
										className: `dsw2-rail-item ${view === "installed" ? "active" : ""}`,
										onClick: () => setView("installed"),
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: "已安装" }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
											className: "n",
											children: installedTotal
										})]
									})
								]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "dsw2-main",
								children: [
									view === "all" && !query && category === "全部" && sort === "score" && featured.length > 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
										className: "dsw2-carousel",
										children: featured.map((p, i) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
											className: "dsw2-featured",
											onClick: () => setDetail(p),
											children: [
												/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
													className: "tag",
													children: ["FEATURED ", i + 1]
												}),
												/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
													className: "big",
													children: p.name
												}),
												/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
													className: "sub",
													children: p.description
												})
											]
										}, p.fullName))
									}),
									pageRows.length === 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
										className: "dsw2-empty",
										children: view === "installed" ? "还没有安装任何插件 —— 去浏览并点击安装吧" : "没有匹配的插件，换个关键词试试"
									}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
										className: "dsw2-grid",
										children: pageRows.map(renderCard)
									}),
									view === "installed" && (cat.installedOther?.length ?? 0) > 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
										className: "dsw2-panel-other",
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
											className: "dsw2-foot",
											style: { marginBottom: 6 },
											children: [
												"其他已安装（不在目录中，共 ",
												cat.installedOther.length,
												" 个）："
											]
										}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
											className: "dsw2-grid",
											children: cat.installedOther.map((key) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
												className: "dsw2-card",
												style: { cursor: "default" },
												children: [
													/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
														className: "dsw2-card-top",
														children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Avatar, { name: key }), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
															className: "dsw2-card-name",
															children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
																className: "nm",
																title: key,
																children: key
															}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
																className: "ow",
																children: "未收录于目录"
															})]
														})]
													}),
													/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
														className: "dsw2-card-tags",
														children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
															className: "dsw2-tag lang",
															children: "手动/其他来源"
														})
													}),
													/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
														className: "dsw2-card-bottom",
														children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
															className: "dsw2-btn red small",
															style: { marginLeft: "auto" },
															disabled: busy === key,
															onClick: () => void (async () => {
																setBusy(key);
																try {
																	const r = await api.uninstall(key);
																	if (r.restarting) {
																		pushToast("ok", `已卸载 ${key}\n服务自动重启中（约 10 秒），页面将自动刷新…`);
																		setTimeout(() => window.location.reload(), 1e4);
																		return;
																	}
																	pushToast(r.ok ? "ok" : "err", r.ok ? `已卸载 ${key}` : `卸载失败：${r.output.slice(-300)}`);
																	await load();
																} catch (e) {
																	pushToast("err", `卸载出错：${String(e)}`);
																} finally {
																	setBusy(null);
																}
															})(),
															children: busy === key ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { className: "dsw2-spinner" }) : "卸载"
														})
													})
												]
											}, key))
										})]
									}),
									totalPages > 1 && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
										className: "dsw2-pager",
										children: [
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
												className: "dsw2-btn ghost small",
												disabled: safePage <= 1,
												onClick: () => setPage(safePage - 1),
												children: "« 上一页"
											}),
											/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", { children: [
												safePage,
												" / ",
												totalPages,
												" · 共 ",
												rows.length,
												" 条"
											] }),
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
												className: "dsw2-btn ghost small",
												disabled: safePage >= totalPages,
												onClick: () => setPage(safePage + 1),
												children: "下一页 »"
											})
										]
									}),
									view === "installed" && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
										className: "dsw2-foot",
										children: "已安装的 bundle 插件在卸载或更新后需要重启 dsh web 生效；非 bundle 插件实时生效。"
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
										className: "dsw2-foot",
										style: {
											display: "flex",
											alignItems: "center",
											gap: 10
										},
										children: [
											/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", { children: [
												"⚡ 加速镜像：",
												mirror?.name ?? "检测中…",
												mirror?.latencyMs != null ? `（${mirror.latencyMs}ms）` : ""
											] }),
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
												className: "dsw2-btn ghost small",
												onClick: () => void retest(),
												children: "重新测速"
											}),
											/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
												style: { marginLeft: "auto" },
												children: [
													"目录更新于 ",
													fmtTime(cat.meta.generatedAt),
													" · 收录 ≠ 安全背书"
												]
											})
										]
									}),
									progress && (progress.active || progress.lines.length > 0) && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
										className: `dsw2-progress ${progress.ok ? "ok" : "fail"}`,
										children: [
											/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
												className: "dsw2-progress-head",
												children: [progress.active ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { className: "dsw2-spinner" }) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: progress.ok ? "✓" : "✕" }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: progress.active ? `正在处理：${progress.source || "—"}` : progress.ok ? "操作完成" : "操作失败" })]
											}),
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
												className: "dsw2-progress-stage",
												children: progress.stage
											}),
											progress.lines.length > 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("pre", {
												className: "dsw2-progress-lines",
												children: progress.lines.slice(-8).join("\n")
											})
										]
									})
								]
							})
						]
					}),
					detail && (() => {
						const p = detail;
						const isInstalled = installedSet.has(p.name);
						return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(Modal, {
							onClose: () => setDetail(null),
							children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									className: "dsw2-modal-head",
									children: [
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Avatar, { name: p.name }),
										/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
											className: "dsw2-modal-title",
											children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
												className: "nm",
												children: p.name
											}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
												className: "ow",
												children: [
													p.owner,
													" · ★ ",
													fmtStars(p.stars),
													" · 综合分 ",
													p.score != null ? p.score.toFixed(2) : "—"
												]
											})]
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
											className: "dsw2-btn ghost small dsw2-modal-close",
											onClick: () => setDetail(null),
											children: "✕"
										})
									]
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									className: "dsw2-modal-desc",
									children: [p.descZh ?? p.description ?? "暂无描述", p.descZh && p.description ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
										style: {
											marginTop: 6,
											fontSize: 12.5,
											color: "var(--dsw2-muted)"
										},
										children: p.description
									}) : null]
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									className: "dsw2-modal-meta",
									children: [
										/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", { children: ["语言：", /* @__PURE__ */ (0, react_jsx_runtime.jsx)("b", { children: p.language || "—" })] }),
										/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", { children: ["协议：", /* @__PURE__ */ (0, react_jsx_runtime.jsx)("b", { children: p.license || "—" })] }),
										/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", { children: ["创建：", /* @__PURE__ */ (0, react_jsx_runtime.jsx)("b", { children: fmtTime(p.createdAt) })] }),
										/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", { children: ["最近更新：", /* @__PURE__ */ (0, react_jsx_runtime.jsx)("b", { children: fmtTime(p.pushedAt) })] }),
										/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", { children: ["分类：", /* @__PURE__ */ (0, react_jsx_runtime.jsx)("b", { children: p.curatedCategory ?? categorize(p) })] }),
										/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", { children: ["标签：", /* @__PURE__ */ (0, react_jsx_runtime.jsx)("b", { children: (p.topics ?? []).slice(0, 4).join(", ") || "—" })] })
									]
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									className: "dsw2-modal-links",
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("a", {
										className: "dsw2-btn ghost small",
										href: p.url,
										target: "_blank",
										rel: "noreferrer",
										children: "打开 GitHub"
									}), p.homepage ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("a", {
										className: "dsw2-btn ghost small",
										href: p.homepage,
										target: "_blank",
										rel: "noreferrer",
										children: "官网 / 文档"
									}) : null]
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
									className: "dsw2-modal-actions",
									children: isInstalled ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
											className: "dsw2-tag lang",
											children: "已安装"
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
											className: "dsw2-btn red small",
											disabled: busy === p.name,
											onClick: () => {
												setDetail(null);
												doUninstall(p);
											},
											children: busy === p.name ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { className: "dsw2-spinner" }) : "卸载"
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
											className: "dsw2-btn small",
											disabled: busy === p.name,
											onClick: () => void doInstall(p),
											children: "重新安装 / 更新"
										})
									] }) : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
										className: "dsw2-btn green",
										disabled: busy === p.name,
										onClick: () => void doInstall(p),
										children: busy === p.name ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { className: "dsw2-spinner" }) : "一键安装（自动选源）"
									}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
										className: "dsw2-btn",
										disabled: busy === p.name,
										onClick: () => void doInstall(p, `github:${p.fullName}`),
										children: "从 GitHub 安装"
									})] })
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									className: "dsw2-src",
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										style: {
											fontSize: 12,
											color: "var(--dsw2-muted)"
										},
										children: "等效命令："
									}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("code", {
										className: "dsw2-src-code",
										children: ["dsh plugin --profile web add ", p.name]
									})]
								})
							]
						});
					})(),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: "dsw2-toast-zone",
						children: toasts.map((t) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: `dsw2-toast ${t.kind}`,
							children: t.text
						}, t.id))
					})
				]
			});
		}
		/** 组装浏览器 API（同源 REST 调用）。 */
		function buildApi() {
			return {
				loadCatalog: async () => {
					const res = await fetch("/dsh-workshop/catalog", { cache: "no-store" });
					if (!res.ok) throw new Error(`目录加载失败：HTTP ${res.status}`);
					return res.json();
				},
				install: async (source) => {
					const res = await fetch("/dsh-workshop/install", {
						method: "POST",
						headers: { "content-type": "application/json" },
						body: JSON.stringify({ source })
					});
					const body = await res.json().catch(() => ({
						ok: false,
						output: `HTTP ${res.status}`
					}));
					return {
						ok: !!body.ok,
						output: String(body.output ?? body.error ?? ""),
						fallback: !!body.fallback,
						usedSource: body.usedSource ?? null,
						hotMount: body.hotMount ?? null,
						restarting: !!body.restarting
					};
				},
				uninstall: async (id) => {
					const res = await fetch("/dsh-workshop/uninstall", {
						method: "POST",
						headers: { "content-type": "application/json" },
						body: JSON.stringify({ id })
					});
					const body = await res.json().catch(() => ({
						ok: false,
						output: `HTTP ${res.status}`
					}));
					return {
						ok: !!body.ok,
						output: String(body.output ?? body.error ?? ""),
						restarting: !!body.restarting,
						hotMount: body.hotMount ?? null
					};
				},
				restart: async () => {
					const body = await (await fetch("/dsh-workshop/restart", { method: "POST" })).json().catch(() => ({ ok: false }));
					return {
						ok: !!body.ok,
						restarting: !!body.restarting
					};
				},
				refresh: async () => {
					const body = await (await fetch("/dsh-workshop/refresh", { method: "POST" })).json().catch(() => ({ ok: false }));
					return {
						ok: !!body.ok,
						total: body.total
					};
				},
				progress: async () => {
					const body = await (await fetch("/dsh-workshop/progress", { cache: "no-store" })).json().catch(() => ({
						active: false,
						source: "",
						stage: "",
						lines: [],
						ok: false
					}));
					return {
						active: !!body.active,
						source: String(body.source ?? ""),
						stage: String(body.stage ?? ""),
						lines: Array.isArray(body.lines) ? body.lines.map(String) : [],
						ok: !!body.ok
					};
				},
				mirror: async () => {
					const body = await (await fetch("/dsh-workshop/mirror", { cache: "no-store" })).json().catch(() => ({
						name: "github.com 直连",
						base: "",
						latencyMs: null,
						ok: true
					}));
					return {
						name: String(body.name ?? "—"),
						base: String(body.base ?? ""),
						latencyMs: body.latencyMs ?? null,
						ok: !!body.ok
					};
				},
				retestMirrors: async () => {
					const body = await (await fetch("/dsh-workshop/mirror/retest", { method: "POST" })).json().catch(() => ({ ok: false }));
					return {
						ok: !!body.ok,
						chosen: body.chosen ?? null
					};
				}
			};
		}
		/** 挂载侧边栏入口 + 中央列面板（自愈 DOM 注入，异常只降级不炸 GUI）。 */
		function apply() {
			let disposers = [];
			try {
				const controller = new WorkshopController();
				const api = buildApi();
				disposers.push(mountSidebarEntry(controller, true));
				disposers.push(mountWorkshopView(controller, () => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(WorkshopTab, { ...api })));
			} catch (error) {
				console.error("[dsh-workshop] mount failed:", error);
			}
		}
		//#endregion
		exports.WorkshopTab = WorkshopTab;
		exports.apply = apply;
		exports.inject = inject;
		return module.exports;
	}
});

//# sourceMappingURL=client.js.map