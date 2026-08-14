import { c as installPluginSmart, d as testAllMirrors, f as uninstallPlugin, i as clearMirrorCache, l as resetProgress, o as currentMirror, r as clearCatalogCache, s as getProgress, t as buildCatalogView, u as serial } from "./core-CkkFjkAm.mjs";
//#region src/host/web.ts
const name = "dsh-workshop-web";
const inject = ["webServer"];
function send(res, status, body) {
	const payload = typeof body === "string" ? body : JSON.stringify(body);
	res.writeHead(status, {
		"content-type": "application/json; charset=utf-8",
		"cache-control": "no-store"
	});
	res.end(payload);
}
function readBody(req) {
	return new Promise((resolvePromise, reject) => {
		let data = "";
		req.on("data", (c) => {
			data += c.toString();
			if (data.length > 65536) reject(/* @__PURE__ */ new Error("body too large"));
		});
		req.on("end", () => {
			try {
				resolvePromise(data ? JSON.parse(data) : {});
			} catch (e) {
				reject(e);
			}
		});
		req.on("error", reject);
	});
}
/**
* 同源校验：阻止跨站请求伪造（CSRF）与端口暴露后的远程滥用。
* 规则：
*  - Host 必须是本机回环地址（127.0.0.1 / localhost / ::1）
*  - 带 Origin/Referer 的请求，来源必须与 Host 一致（浏览器同源）
*  - 无 Origin/Referer 的请求视为本地 CLI/脚本调用，允许
*/
function checkSameOrigin(req) {
	const host = (req.headers.host ?? "").toLowerCase();
	if (!/^(127\.0\.0\.1|localhost|\[::1\])(:\d+)?$/.test(host)) return {
		ok: false,
		reason: `非本机 Host（${host || "空"}），拒绝访问`
	};
	const origin = req.headers.origin ?? "";
	const referer = req.headers.referer ?? "";
	if (!origin && !referer) return { ok: true };
	const m = (origin || referer).toLowerCase().match(/^https?:\/\/([^/]+)/);
	if (!m) return {
		ok: false,
		reason: "无法解析来源"
	};
	if (m[1] !== host) return {
		ok: false,
		reason: `跨站请求被拒绝：来源 ${m[1]} ≠ Host ${host}`
	};
	return { ok: true };
}
function apply(ctx, config) {
	const profile = config.profileName ?? "web";
	const cfg = {
		dataUrl: config.dataUrl,
		backupUrl: config.backupUrl,
		cachePath: config.cachePath,
		profileName: profile
	};
	const route = (method, path, handler) => {
		ctx.effect(() => ctx.webServer.register({
			kind: "exact",
			path,
			handler: (req, res) => {
				if (req.method !== method) {
					send(res, 405, { error: `method ${req.method} not allowed` });
					return;
				}
				handler(req, res);
			}
		}), `dsh-workshop: ${method} ${path}`);
	};
	/** 带同源校验的 POST 路由封装。 */
	const guardedRoute = (method, path, handler) => {
		ctx.effect(() => ctx.webServer.register({
			kind: "exact",
			path,
			handler: (req, res) => {
				if (req.method !== method) {
					send(res, 405, { error: `method ${req.method} not allowed` });
					return;
				}
				const guard = checkSameOrigin(req);
				if (!guard.ok) {
					send(res, 403, { error: guard.reason });
					return;
				}
				handler(req, res);
			}
		}), `dsh-workshop: ${method} ${path} (guarded)`);
	};
	route("GET", "/dsh-workshop/catalog", async (_req, res) => {
		try {
			send(res, 200, await buildCatalogView(cfg));
		} catch (e) {
			send(res, 500, { error: String(e) });
		}
	});
	route("GET", "/dsh-workshop/installed", async (_req, res) => {
		try {
			const { readInstalled } = await import("./core-CkkFjkAm.mjs").then((n) => n.a);
			send(res, 200, await readInstalled(profile));
		} catch (e) {
			send(res, 500, { error: String(e) });
		}
	});
	route("GET", "/dsh-workshop/progress", async (_req, res) => {
		send(res, 200, getProgress());
	});
	route("GET", "/dsh-workshop/mirror", async (_req, res) => {
		send(res, 200, currentMirror());
	});
	guardedRoute("POST", "/dsh-workshop/mirror/retest", async (_req, res) => {
		try {
			clearMirrorCache();
			const list = await testAllMirrors("omdsh-dev/dsh-tool-time");
			send(res, 200, {
				ok: true,
				chosen: list[0],
				mirrors: list
			});
		} catch (e) {
			send(res, 500, { error: String(e) });
		}
	});
	guardedRoute("POST", "/dsh-workshop/install", async (req, res) => {
		try {
			const body = await readBody(req);
			const source = String(body.source ?? "").trim();
			if (!source) {
				send(res, 400, { error: "缺少 source" });
				return;
			}
			resetProgress();
			const result = await serial(() => installPluginSmart(source, cfg, profile));
			send(res, 200, {
				ok: result.code === 0,
				code: result.code,
				output: result.output.slice(-4e3),
				fallback: result.fallback ?? false,
				usedSource: result.usedSource ?? null
			});
		} catch (e) {
			send(res, 500, { error: String(e) });
		}
	});
	guardedRoute("POST", "/dsh-workshop/uninstall", async (req, res) => {
		try {
			const body = await readBody(req);
			const id = String(body.id ?? "").trim();
			if (!id) {
				send(res, 400, { error: "缺少 id" });
				return;
			}
			resetProgress();
			const result = await serial(() => uninstallPlugin(id, profile));
			send(res, 200, {
				ok: result.code === 0,
				code: result.code,
				output: result.output.slice(-4e3)
			});
		} catch (e) {
			send(res, 500, { error: String(e) });
		}
	});
	guardedRoute("POST", "/dsh-workshop/refresh", async (_req, res) => {
		try {
			await clearCatalogCache(config.cachePath);
			send(res, 200, {
				ok: true,
				total: (await buildCatalogView(cfg)).plugins.filter((p) => !p.excluded).length
			});
		} catch (e) {
			send(res, 500, { error: String(e) });
		}
	});
}
//#endregion
export { apply, inject, name };

//# sourceMappingURL=web.mjs.map