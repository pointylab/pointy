# Changelog

## v0.6.2

### 修复

- **浏览器扩展配对失效后自动重新配对**（#66、#70）：Pointy 不再认识扩展保存的配对时，会明确告诉扩展，扩展随即清掉旧配对并重新请求配对。之前扩展会每分钟静默重连，弹窗一直显示「已配对，Pointy 没在运行」，网页指认全部退回到系统指认。
- **评论里指住一段只引用这一段**（#67、#71）：在 GitHub、B 站评论里指住某一段或选中几个字时，卡片引用并发送的是指住的文字，整条评论作为上下文一起带上。之前会引用并发送整条评论。
- **UWP 窗口上的卡片保持置顶**（#68、#69）：在「设置」等 UWP 应用上指认时，Windows 不允许把卡片挂到这类窗口下，卡片现在保持置顶，不会被窗口盖住。

---

### Fixes

- **Re-pair when the extension's pairing is gone** (#66, #70): when Pointy no longer knows the extension's pairing, it now tells the extension, which drops it and asks to pair again. Before, the extension reconnected silently every minute, its popup said Pointy wasn't running, and every web pick fell back to the system pick.
- **Quote only the paragraph picked in a comment** (#67, #71): pointing at one paragraph or selecting a phrase in a GitHub or Bilibili comment now quotes and sends that text, with the whole comment as context, instead of the whole comment.
- **Keep cards on top over UWP apps** (#68, #69): Windows won't let a UWP window such as Settings own the card, so the card now stays always on top instead of falling behind it.

**Full Changelog**: https://github.com/pointylab/pointy/compare/v0.6.1...v0.6.2

## v0.6.1

### 改进与修复

- **兼容 DSH 0.3 模型目录与快答思考档位**（#58、#60，感谢 @Nagi-ovo）：优先从 `modelController.catalog()` 读取模型目录（保留 DSH 0.2 回退），修复 DSH 0.3 下卡片模型按钮不可用的问题；快答模式改为通过 `agent.model.select` 仅降低当前会话的思考深度，不再改写 DSH 默认模型。
- **修复中文输入法选词回车误发送**（#59，感谢 @Nagi-ovo）：修复 macOS（WebKit）下在卡片输入框与会话搜索框中使用输入法选词按回车时直接发送消息或选中会话的问题。
- **保留对话失败原因**（#61，感谢 @Nagi-ovo）：轮次出错结束时卡片不再被「结束（error）」覆盖，继续保留具体失败原因与 HTTP 状态码；修正失败状态详情出现 `[object Object]` 的问题。
- **会话列表过滤已归档与子会话**（#62、#63，感谢 @Nagi-ovo）：从卡片会话列表中隐藏已在 DSH 中归档的会话以及 subagent / side 子会话，不再将它们视为当前活跃会话或向其发送拖入的文件。
- **修复纯 TUI 下「在 DSH 里继续」误报**（#55，感谢 @bagpipe1289）：仅运行 DSH TUI 且没有桌面或网页前端时，点击「在 DSH 里继续」不再误报已在浏览器中切换，改为提示当前界面不支持自动跳转并保留会话。
- **修复会话菜单搜索框与弹出方向**（#53、#54，感谢 @bagpipe1289）：修复搜索输入框超出菜单右边界的问题；展开工作区时菜单保持在打开一侧并在空间不足时允许滚动，避免靠近任务栏时选项被截断。
- **浏览器扩展商店版适配**（#51）：非开发模式安装的扩展不再触发自动重载，避免与桌面端版本不一致时循环刷新；新增 `PRIVACY.md`。

---

### Improvements & Fixes

- **DSH 0.3 model catalog and quick-mode thinking level** (#58, #60, thanks @Nagi-ovo): reads the model catalog from `modelController.catalog()` with a DSH 0.2 fallback so the card's model button works on DSH 0.3; lowers thinking effort for quick asks via `agent.model.select` without overwriting DSH's default model.
- **IME commit Enter in card input and search** (#59, thanks @Nagi-ovo): stops WebKit on macOS from sending the message or picking a session when pressing Enter to commit an IME candidate.
- **Preserve failure reason when a turn fails** (#61, thanks @Nagi-ovo): keeps the actual error message and HTTP status on the card instead of overwriting it with `error` on `turn/end`, and formats `LlmFailure` details instead of `[object Object]`.
- **Hide archived, side, and subagent sessions** (#62, #63, thanks @Nagi-ovo): excludes sessions archived in DSH as well as subagent and side conversations from the card's session list and active-session tracking.
- **Fix false browser-switch notice in TUI-only mode** (#55, thanks @bagpipe1289): when running DSH TUI without a desktop or web frontend, clicking "Continue in DSH" now reports that automatic switching is unavailable and keeps the session instead of claiming it switched in the browser.
- **Session menu search width and placement** (#53, #54, thanks @bagpipe1289): keeps the search field inside the menu bounds, and keeps the menu on its opening side with scrolling when expanding workspaces near the screen edge.
- **Store-installed browser extension compatibility** (#51): limits extension auto-reload to development installs so store installs don't reload in a loop against a different desktop version, and adds `PRIVACY.md`.

**Full Changelog**: https://github.com/pointylab/pointy/compare/v0.6.0...v0.6.1

## v0.6.0

### 新功能

- **快捷键指认**（#39）：托盘 / 菜单栏新增「快捷键」子菜单（默认关闭），提供 `Ctrl+Alt+P`、`Alt+Shift+Space`、`Ctrl+Shift+Space`（macOS 为 `⌘⌥P`、`⌥⇧Space`、`⌘⇧Space`）三个预设以及「自定义…」录制窗口，按下即可从鼠标位置开始指认。关掉晃动后也能单独使用；快捷键被其他程序占用时会在录制窗口或托盘提示中说明。
- **关闭卡片时自动归档会话**（#35、#37、#45，感谢 @ShirazuNagisa）：关闭已答完的卡片或右下角胶囊后，自动归档 Pointy 为该问题新建的 DSH 会话（可在 DSH 中恢复）；「接着」选中的已有会话、通过 ↗ 在 DSH 中打开过的会话以及出错卡片不会归档。运行中的任务在关闭胶囊后会等本轮结束再归档；归档中的会话也不会出现在新卡片的续问列表里。托盘 / 菜单栏新增「关闭卡片时归档会话」开关（默认开启）。

### 改进与修复

- **改进晃动检测**（#30）：改为沿光标移动的主方向统计折返并用相对跨度比过滤，斜向、竖向和弧线晃动都能识别，明显改善 MacBook 触控板上的触发率，同时仍会过滤单向扫动、漂移抖动和画圈。
- **macOS 应用图标**（#36）：改用 Icon Composer 图标（`AppIcon.icon`），修复 macOS 15 及以前启动台图标显示为直角方块的问题，macOS 26 及以上使用原生 asset catalog。
- **macOS 授权重开后重新托管**（#31，感谢 @Nagi-ovo）：授予「屏幕录制」权限后系统自动重开 Pointy 时，插件会自动重新接管其生命周期，退出 DSH 后不再残留，更新时也能正常替换。

---

### New

- **Keyboard shortcut to start picking** (#39): adds a "Keyboard Shortcut" submenu in the tray / menu bar (off by default) with three presets (`Ctrl+Alt+P`, `Alt+Shift+Space`, `Ctrl+Shift+Space`; `⌘⌥P`, `⌥⇧Space`, `⌘⇧Space` on macOS) and a "Custom…" recorder. Works even with shake-to-pick turned off, and warns if a shortcut is taken by another app.
- **Auto-archive sessions when a card closes** (#35, #37, #45, thanks @ShirazuNagisa): closing a finished card or pill archives the DSH session Pointy created for that question (still restorable in DSH). Existing sessions chosen via continue, sessions opened in DSH via ↗, and errored cards are kept. Closing a running pill waits for the turn to finish before archiving, and sessions being archived are excluded from a new card's session list. Toggleable via "Archive the Session When a Card Closes" in the tray / menu bar (on by default).

### Improvements & Fixes

- **Principal-axis shake detection** (#30): counts reversals along the cursor's main movement axis with a cross-span ratio filter instead of horizontal-only reversals and a fixed vertical cap, making diagonal, vertical, and arc shakes on MacBook trackpads reliable while still ignoring sweeps, drifts, and circles.
- **macOS app icon** (#36): switches to an Icon Composer icon (`AppIcon.icon`) so Pointy renders with the standard rounded shape and margin on macOS 15 and earlier, and uses the native asset catalog on macOS 26+.
- **Re-adopt reopened Pointy on macOS** (#31, thanks @Nagi-ovo): when macOS reopens Pointy after granting Screen Recording permission, the plugin re-adopts it as a managed process so it exits with DSH and is replaced on updates.

**Full Changelog**: https://github.com/pointylab/pointy/compare/v0.5.1...v0.6.0
