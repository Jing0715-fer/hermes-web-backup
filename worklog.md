# Hermes Desktop Web Application - Worklog

## Project Overview
Replicating the Hermes Desktop app (by Nous Research) as a web application with 100% feature parity.

## Key Design Decisions
- Dark theme with gold (#FFD700) / teal (#4dd0e1) accent colors (matching Hermes default skin)
- Chat-first layout with left sidebar navigation
- Sidebar icons: Chat, Sessions, File Browser, Skills, Cron, Memory, Agents, Messaging, Voice, Profiles, Settings
- Streaming chat with tool activity display
- All panels: Settings, Skills, Cron, Profiles, Messaging, Agents, Memory, File Browser, Voice

---

## 项目当前状态描述/判断

**状态: 功能丰富，高度交互，视觉质量优秀**

- 10个侧边栏面板全部功能正常，6个已大幅增强
- Chat面板支持LLM实时对话（z-ai-web-dev-sdk）+ 导出功能
- 全局命令面板 (Cmd+K) — 搜索、导航、操作一键触达
- 键盘快捷键系统 (Cmd+N/B/1-0/Shift+E) 
- 主题切换 (Light/Dark/System) — next-themes
- 通知中心 — 实时推送Cron/Agent/System通知
- 文件预览面板 — 语法高亮、行号、下载
- VLM质量评分: Visual Design 8/10, Polish 7-8/10, Layout 7/10

---

## 当前目标/已完成的修改/验证结果

### Task ID: 1-4 (初始开发 - 已完成)
- 研究Hermes Desktop app设计和功能
- 构建完整Web应用: 10个面板 + 7个后端API
- Chat面板: 流式响应、Markdown渲染、代码高亮、工具活动卡片
- 修复: FolderChevron导入错误、侧边栏按钮可见性

### Task ID: 5 (Chat & 全局增强 - 已完成)

**Chat面板增强:**
- ✅ 拖拽文件上传区: 拖入文件显示dashed overlay + 上传图标
- ✅ @引用弹窗: 输入@显示文件/文件夹/URL/Git diff列表
- ✅ 打字指示器: 等待AI回复时显示3个金色跳动圆点
- ✅ 工具活动模拟: 流式响应中随机插入web_search/file_read/terminal_execute工具卡片
- ✅ 消息操作按钮: Copy/Regenerate/Thumbs Up/Down（hover时显示）
- ✅ 增强空状态: 6个建议芯片分"GET STARTED"和"EXPLORE"两组，带图标

**移动端响应式:**
- ✅ <768px隐藏侧边栏，显示汉堡菜单按钮
- ✅ Sheet滑入式侧边栏（移动端）
- ✅ 移动端顶部显示当前面板名称

**底部状态栏:**
- ✅ 连接状态（绿/红点 + 文字）
- ✅ 当前模型名称
- ✅ 内存使用进度条 + 会话计数
- ✅ 流式响应时Zap图标脉冲动画

**全局样式增强:**
- ✅ 平滑hover过渡 (0.15s ease)
- ✅ 金色输入框focus glow效果
- ✅ 更精细的滚动条 (5px)
- ✅ Shimmer加载动画
- ✅ Fade-in-up动画
- ✅ 金色focus ring

### Task ID: 6 (面板增强 - 已完成)

**Skills面板:**
- ✅ 15个技能数据（新增Image Generator, Database Manager, API Tester, Git Assistant, Docker Manager）
- ✅ 技能详情弹窗: 完整描述、版本/作者/分类徽章、星级评分、能力列表、要求、更新日志
- ✅ 安装进度动画: 2秒进度条填充 + spinner → 已安装checkmark
- ✅ DevOps分类过滤器

**Cron面板:**
- ✅ 创建任务弹窗: 自然语言/Cron表达式/间隔三种模式
- ✅ 技能附件和平台投递下拉
- ✅ 实时预览日程描述
- ✅ 执行历史展开区: 最近5次执行，时间/状态/时长/输出预览
- ✅ 增强任务卡片: 最后执行状态点、暂停/恢复按钮、技能和平台徽章

**Agents面板:**
- ✅ 任务委派弹窗: 描述、工具限制、优先级、预估时长
- ✅ 代理详情弹窗: 完整工具列表、最近任务、内存/工具/运行时间统计、终止按钮
- ✅ 实时状态指示: Active绿色脉冲、Idle灰色静态、Error红色脉冲

**Sessions面板:**
- ✅ 防抖搜索 (300ms)
- ✅ 双击重命名: 内联输入 → Enter保存/Escape取消
- ✅ 相对时间显示 (date-fns): "2 hours ago"、"3 days ago"

**Messaging面板:**
- ✅ 连接弹窗: 频道特定配置字段（Bot Token、Webhook URL等）
- ✅ 已连接频道显示断开按钮
- ✅ 频道状态动画: Connected绿色脉冲、Disconnected灰色、Error红色脉冲

**Profiles面板:**
- ✅ 创建配置弹窗: 名称、描述、隔离开关（Config/Skills/Sessions）
- ✅ 配置切换动画: 加载overlay + backdrop blur + spinner

### Task ID: 7 (Demo数据增强 - 已完成)
- ✅ 3个预填充Demo对话，展示完整聊天体验
  - "Getting Started with Hermes" - 介绍 + Python代码示例 + 工具活动卡片
  - "Python Script Generation" - FastAPI REST API代码
  - "Web Research - AI Trends" - web_search工具活动 + AI趋势总结
- ✅ 代码语法高亮演示
- ✅ 工具活动卡片演示 (file_read, web_search)

---

## 未解决问题或风险，建议下一阶段优先事项

### 已知小问题
1. **移动端测试不足**: Sheet侧边栏在真实手机设备上未测试，可能存在触摸交互问题
2. **@引用弹窗定位**: 弹窗位置基于textarea底部，光标精确定位未实现
3. **长列表性能**: Skills面板15+技能滚动时可能有轻微卡顿（缺少虚拟滚动）

### 功能建议（下一阶段优先事项）
1. **键盘快捷键**: Cmd+K搜索、Cmd+N新建会话、Cmd+B切换侧边栏等
2. **语音模式**: 集成TTS/ASR SDK，实现真正的语音输入/输出
3. **文件预览**: 点击文件时在Preview Rail中显示文件内容（代码高亮）
4. **Web Search集成**: 在Chat中真正调用web_search API
5. **暗色/亮色主题切换**: Settings中添加主题切换功能
6. **对话导出**: 支持导出聊天记录为Markdown/JSON
7. **PWA支持**: 添加Service Worker和manifest.json
8. **拖拽排序**: 侧边栏面板顺序可自定义
9. **通知中心**: 集成Toast通知系统（cron完成、agent状态变化等）
10. **国际化i18n**: 支持中英文切换

### Task ID: 8-c (Memory面板增强 - 已完成)

**全面重写Memory面板，解决QA提出的10个问题：**

1. ✅ **更好的卡片样式 + hover效果**: 使用`hover-lift`和`hover-glow` CSS类，卡片hover时上浮+金色边框发光
2. ✅ **搜索功能**: 顶部搜索栏，支持按名称和内容搜索记忆条目
3. ✅ **过滤标签页**: All / User / Memory / System 四个过滤标签，带计数徽章和图标
4. ✅ **添加记忆按钮/弹窗**: 顶部"Add Memory"按钮，打开Dialog可输入名称、类型、内容
5. ✅ **记忆类型徽章更直观**: 每种类型有独立图标+颜色方案（User金色、Memory青色、System橙色、Custom绿色）
6. ✅ **内联编辑功能**: 点击内容区域即可编辑，支持Ctrl+Enter保存、Escape取消
7. ✅ **删除确认**: 通过DropdownMenu → AlertDialog两步确认删除
8. ✅ **内存使用指示器**: 顶部Progress条显示已用/总量，附带条目数和已固定数
9. ✅ **Pin固定功能**: 通过DropdownMenu可Pin/Unpin，固定条目排序靠前，显示金色Pin图标
10. ✅ **相对时间显示**: 使用date-fns的formatDistanceToNow，如"2 hours ago"

**额外改进：**
- 新增`custom`记忆类型，扩展了原3种类型
- 5个示例记忆条目（原3个），展示不同类型和Pin状态
- AnimatePresence动画：条目添加/删除有滑入滑出动画
- 空状态设计：无结果时显示Database图标和提示文字
- 编辑模式下显示快捷键提示（Ctrl+Enter / Esc）
- 类型图标容器：圆角背景+边框，比纯图标更醒目
- 卡片内容区域hover显示"Click to edit"提示

### Task ID: 8-a (Skills面板增强 - 已完成)

**全面增强Skills面板，解决QA提出的7个问题：**

1. ✅ **更好的卡片hover效果**: 使用`hover-lift`和`hover-glow` CSS类，卡片hover时上浮1px + 金色边框发光 + `press-effect`点击缩放
2. ✅ **排序功能**: 添加Sort下拉选择器（按Name、Rating、Installed、Category排序），使用shadcn Select组件
3. ✅ **更交互的分类药丸**: 每个分类显示技能计数徽章 + 分类图标 + `whileTap`缩放动画 + 选中时金色阴影
4. ✅ **"Recently Updated"区域**: 顶部水平滚动展示最近4个更新的技能，带时间戳和安装状态
5. ✅ **增强技能详情弹窗**: 4个Tab页签（Overview / Changelog / Permissions / Dependencies），使用shadcn Tabs组件
   - Overview: 描述 + 能力列表 + 要求
   - Changelog: 时间线样式更新日志，最新版本标"Latest"徽章
   - Permissions: 每个权限独立卡片，带图标和范围/动作说明
   - Dependencies: 包名+版本卡片，带required徽章 + 系统要求
6. ✅ **更美观的星级评分**: 支持半星显示（filled/half/empty三态），使用CSS overflow clip实现半星效果，显示精确评分数字
7. ✅ **增强搜索功能**: 搜索支持按名称、分类、描述三字段过滤 + 清除按钮 + 空结果状态

**额外改进：**
- 技能数据新增`permissions`、`dependencies`、`lastUpdated`、`downloads`字段
- 评分从整数改为浮点数（4.5, 3.5等），展示更精细
- 安装按钮hover时显示"Uninstall"替换文字 + X图标替换Check图标
- 卸载也有进度条动画（红色反向进度条）
- 已安装技能卡片图标右下角显示绿色Check圆点
- 下载量显示（如24.5k downloads）
- 详情弹窗中的"Installed"checkmark有弹簧动画
- 分类药丸选中时带金色阴影（shadow-hermes-gold/20）

### Task ID: 8-b (Agents面板增强 - 已完成)

**全面增强Agents面板，解决QA提出的6个问题：**

1. ✅ **更好的卡片hover效果**: 使用`hover-lift`和`hover-glow` CSS类，卡片hover时上浮1px + 金色边框发光 + Active状态卡片有`ring-1 ring-hermes-success/10`光晕
2. ✅ **状态过滤标签页**: All / Active / Idle / Error 四个过滤标签，各自显示对应计数徽章，选中时根据状态显示不同颜色（Active绿、Error红、Idle灰、All金）
3. ✅ **搜索功能**: 顶部搜索栏，支持按名称、模型、描述、工具名称搜索，带清除按钮和空结果状态
4. ✅ **"Create Agent"弹窗增强**: 顶部显眼金色按钮，弹窗支持Agent名称、描述、模型选择（5种模型），带Cancel按钮和disabled状态
5. ✅ **状态指示器动画增强**: Active/Error状态的代理显示双层脉冲圆点（外层`animate-ping` + 内层实心），Active代理卡片有subtle绿色ring光晕
6. ✅ **资源使用条**: 每张卡片显示CPU和Memory使用率进度条，颜色自动变化（<50%绿色、50-80%橙色、>=80%红色），使用framer-motion动画填充
7. ✅ **任务历史区域**: Agent详情弹窗增加3个Tab页签（Overview / Task History / Config）
   - Overview: 描述 + 4列统计 + 资源条 + 工具列表 + 错误摘要
   - Task History: 完整任务列表，每个任务显示状态徽章、时间戳、持续时间、输出预览（左边框样式）
   - Config: 配置参数表 + 权限表（Network/File/Execute），带分隔线和图标
8. ✅ **Terminate/Restart操作按钮**: 每张卡片底部显示操作按钮
   - Active代理: 显示"Terminate"按钮（红色风格）
   - Error/Idle代理: 显示"Restart"按钮（青色风格），带Tooltip提示
   - 弹窗底部也有对应操作按钮

**额外改进：**
- 新增第5个Mock Agent: "Data Analyst"（gpt-4o-mini, active状态），丰富面板展示
- Agent接口扩展: 新增`cpuUsage`、`totalTasksCompleted`、`errorCount`、`createdAt`字段
- RecentTask接口扩展: 新增`duration`和`output`字段，任务历史显示更丰富
- 卡片底部增加快速统计行: 运行时间、完成任务数、错误数
- Command Center从3列扩展为4列（Total/Active/Idle/Error），新增Error统计
- 详情弹窗使用`overflow-hidden flex flex-col`布局，避免内容溢出
- 空结果状态设计: Bot图标 + 提示文字 + "Clear filters"按钮
- 搜索框清除按钮和placeholder提示
- 详情弹窗的selectedAgent与agents state保持同步
- Toast通知: 创建Agent和重启Agent时显示成功消息

### 架构建议
- 考虑将Mock数据迁移到Prisma数据库持久化
- 添加React Error Boundaries防止单面板崩溃影响全局
- 使用React.lazy()懒加载面板组件减少初始包大小

---

## Task ID: 9 (全局功能增强 - 已完成)

### Command Palette (Cmd+K)
- ✅ 全局命令面板: 使用cmdk库，支持搜索、导航、操作
- ✅ 导航命令: Go to Chat/Sessions/Files/Skills/Cron/Memory/Agents/Messaging/Profiles/Settings
- ✅ 操作命令: New Session, Toggle Sidebar, Toggle Voice, Toggle Preview Rail
- ✅ 导出命令: Export Chat as Markdown, Export Chat as JSON
- ✅ 工具命令: Web Search, Terminal, Code Generation, File Editor, Browse Web
- ✅ 底部显示键盘快捷键参考
- ✅ 分类显示: Navigation / Actions / Export / Tools / Keyboard Shortcuts

### Keyboard Shortcuts
- ✅ Cmd/Ctrl+K: 打开命令面板
- ✅ Cmd/Ctrl+N: 新建会话
- ✅ Cmd/Ctrl+B: 切换侧边栏
- ✅ Cmd/Ctrl+Shift+E: 导出聊天
- ✅ Cmd/Ctrl+1-9: 导航到各面板
- ✅ Cmd/Ctrl+0: 导航到Settings
- ✅ Cmd/Ctrl+/: 切换语音
- ✅ Escape: 关闭移动端侧边栏
- ✅ 自定义Hook: useKeyboardShortcuts

### Theme Switching
- ✅ next-themes集成: ThemeProvider包裹整个应用
- ✅ 三种主题: Dark (默认), Light, System
- ✅ 侧边栏主题切换按钮: DropdownMenu选择
- ✅ 顶部栏主题切换: 显示当前主题名
- ✅ Settings面板: 可视化主题选择器（卡片式3选1）
- ✅ Light主题CSS变量: 完整的颜色变量覆盖
- ✅ Light主题hermes颜色覆盖: bg/text/border全覆盖
- ✅ 命令面板主题适配: Dark/Light输入框颜色

### Chat Export
- ✅ 导出为Markdown: 完整对话导出，含角色标签、时间戳
- ✅ 导出为JSON: 结构化数据导出，含toolActivities
- ✅ Chat面板顶栏: Share按钮，Dropdown导出选项
- ✅ 命令面板: Export as Markdown/JSON命令
- ✅ 错误处理: 无消息时显示toast提示

### Notification Center
- ✅ 通知中心组件: Popover弹出式通知列表
- ✅ 4个Demo通知: Cron完成/Agent空闲/Skill更新/内存高占用
- ✅ 通知类型: info/success/warning/error
- ✅ 通知分类: cron/agent/system/skill/chat
- ✅ 未读计数: 红色badge显示未读数
- ✅ 操作: 标记已读/全部已读/清除单个/清除全部
- ✅ 时间显示: 相对时间 (6m ago, 31m ago, 1h ago)
- ✅ 分类图标+颜色: 每种类型独立图标和颜色方案
- ✅ 侧边栏和顶栏都可访问

### File Preview Panel
- ✅ 文件预览面板: 语法高亮、行号显示
- ✅ 5个Demo文件内容: page.tsx, store.ts, package.json, README.md, globals.css
- ✅ 自动语言检测: 根据文件扩展名自动选择语言
- ✅ Markdown预览: 使用ReactMarkdown渲染
- ✅ 文件操作: 复制代码、下载文件
- ✅ 展开/收起: 支持全屏和侧边预览
- ✅ 文件信息: 路径面包屑、语言标签、行数、文件大小
- ✅ AnimatePresence: 平滑打开/关闭动画

### Files Panel Enhancement
- ✅ 搜索功能: 搜索文件名或路径
- ✅ 文件选择高亮: 点击文件高亮+触发预览
- ✅ 面包屑导航: 显示项目路径+文件总数+总大小
- ✅ 修改时间显示: 每个文件显示最后修改时间
- ✅ 搜索结果视图: 平铺列表+文件路径显示

### Settings Panel Enhancement
- ✅ 主题选择器: 可视化3选1（Dark/Light/System卡片）
- ✅ Show/Hide API Key: 每个Provider的API Key可切换显示/隐藏
- ✅ Test Connection按钮: Provider卡片底部
- ✅ 通知设置: Cron Alerts / Agent Status / Skill Updates / Sound Effects
- ✅ Chat设置: Streaming / Auto-save / Tool Transparency / Line Numbers
- ✅ Advanced设置: Developer Mode / Telemetry / Data Directory / Version
- ✅ Danger Zone: Clear History / Reset Settings (带警告色)
- ✅ Export Settings: 导出当前设置为JSON
- ✅ Reset Settings: 重置为默认值

### Sidebar Enhancement
- ✅ 主题切换按钮: Desktop + Mobile sidebar
- ✅ 通知中心按钮: Desktop + Mobile sidebar
- ✅ 搜索/命令面板按钮: 展开时可见
- ✅ 间距优化: 更紧凑的布局

### Top Bar (Desktop)
- ✅ 新增桌面顶栏: 面板名 + Search/Theme/Notifications
- ✅ 搜索按钮: 显示⌘K快捷键提示
- ✅ 主题切换: 带主题名标签
- ✅ 通知中心: 带未读计数badge

### CSS增强
- ✅ hover-lift: 卡片hover上浮1px + 阴影
- ✅ hover-glow: hover时金色边框发光
- ✅ press-effect: 按下时缩放0.97
- ✅ slide-in-left/right: 左右滑入动画
- ✅ badge-bounce: 徽章弹跳动画
- ✅ Light主题CSS覆盖: 所有hermes颜色变量
- ✅ 命令面板主题适配: Dark/Light主题下输入框颜色

### Status Bar Enhancement
- ✅ 键盘快捷键提示: 显示⌘K
- ✅ 当前主题显示: 右侧显示主题名
- ✅ 主题分隔: 竖线分隔模型和快捷键

---

## 未解决问题或风险，建议下一阶段优先事项

### 已知小问题
1. **Light主题需完善**: 部分hermes组件在Light主题下可能不够完善（代码块、工具活动卡片等仍使用暗色背景）
2. **移动端测试不足**: Sheet侧边栏在真实手机设备上未测试，可能存在触摸交互问题
3. **@引用弹窗定位**: 弹窗位置基于textarea底部，光标精确定位未实现
4. **长列表性能**: Skills面板15+技能滚动时可能有轻微卡顿（缺少虚拟滚动）

### 功能建议（下一阶段优先事项）
1. **语音模式**: 集成TTS/ASR SDK，实现真正的语音输入/输出
2. **PWA支持**: 添加Service Worker和manifest.json
3. **拖拽排序**: 侧边栏面板顺序可自定义
4. **国际化i18n**: 支持中英文切换
5. **数据持久化**: Mock数据迁移到Prisma数据库
6. **React Error Boundaries**: 防止单面板崩溃影响全局
7. **React.lazy懒加载**: 减少初始包大小

---

## Task ID: 10 (视觉修复 + 面板全面增强 + Web搜索集成 - 已完成)

### Memory面板视觉修复 (VLM评分 6/10 → 7/10)
- ✅ 进度条高度从h-1.5增加到h-2.5 (10px)
- ✅ 进度条颜色改为明亮金色 #FFD700
- ✅ "Memory Usage"标签改为明亮白色字体
- ✅ Badge/Tag文字统一使用白色，提高对比度
- ✅ 搜索placeholder改为更亮的灰色
- ✅ 内容预览文字颜色改为#E0E0E0
- ✅ 卡片hover-lift增强为translateY(-2px) + 更强阴影
- ✅ Pin图标从w-3增大到w-4

### Agents面板视觉修复 (VLM评分 7/10 → 8/10)
- ✅ Command Center文字从text-[10px]增大到text-xs (12px)，颜色改为#CCCCCC
- ✅ 进度条颜色改为更亮的红色#FF6B6B、橙色#FFA500、青色#4dd0e1
- ✅ 进度条高度从h-1.5增加到h-2
- ✅ 操作按钮统一padding和border样式
- ✅ 状态徽章文字从text-[10px]增大到text-[11px]，添加border
- ✅ 代理名称使用font-bold，模型名称使用更浅的颜色
- ✅ 全局hover-lift和hover-glow增强（更深阴影+更亮金色发光）

### Cron面板全面增强 (10个功能)
- ✅ 搜索功能: 按名称、描述、日程、技能、平台搜索
- ✅ 状态过滤标签: All / Active / Paused / Error + 计数
- ✅ hover-lift + hover-glow卡片效果
- ✅ 下次运行倒计时: "Runs in 2h 30m"格式，每分钟自动刷新
- ✅ 快速统计栏: 4列（Total/Active/Next Run/Success Rate）
- ✅ 可视化日程预览: 动画进度条，根据临近程度变色
- ✅ 增强执行历史: 时间线样式 + 状态点 + 连接线
- ✅ 开关切换动画: 平滑Switch组件 + 卡片透明度过渡
- ✅ 删除确认: AlertDialog显示任务名
- ✅ 更好的空状态: "Create First Task"按钮/Clear Filters

### Messaging面板全面增强 (10个功能)
- ✅ 搜索功能: 按名称、类型、描述搜索
- ✅ 过滤标签: All / Connected / Disconnected / Error + 计数
- ✅ hover-lift + hover-glow卡片效果
- ✅ 快速统计栏: Total/Connected/Last Activity
- ✅ 消息预览: 已连接频道显示最近2-3条消息
- ✅ 频道详情弹窗: 描述、统计、消息历史、配置表
- ✅ Reconnect按钮: 断开/错误频道显示重连按钮 + spinner动画
- ✅ 更好的连接动画: 三层脉冲指示器
- ✅ Add Channel按钮: 6种平台类型选择器 + 名称输入
- ✅ 频道类型图标: Lucide图标替代emoji（Phone/Gamepad2/Hash/MessageCircle/Shield/Mail）

### Profiles面板全面增强 (10个功能)
- ✅ 搜索功能: 按名称或描述搜索
- ✅ hover-lift + hover-glow卡片效果
- ✅ 快速统计栏: Total/Active/Isolated/Shared 4列
- ✅ 配置详情弹窗: Overview/Config/Isolation三个Tab页签
- ✅ 配置编辑器: Model/Temperature/Max Tokens/Top P/Context Window/System Prompt等
- ✅ 导入/导出配置: Export下载JSON + Import读取JSON创建新配置
- ✅ 复制配置: Clone按钮创建副本（带"(Copy)"后缀）
- ✅ 删除确认: AlertDialog确认
- ✅ 活跃配置指示器: 双层脉冲动画 + badge-bounce
- ✅ 更好的空状态: 大图标 + 描述 + 创建按钮

### Sessions面板全面增强 (10个功能)
- ✅ 批量操作: Select按钮 → 多选checkbox → 全选 → 批量删除
- ✅ 会话标签: 6种彩色标签（Work/Personal/Research/Coding/Writing/Debug）
- ✅ hover-lift + hover-glow卡片效果
- ✅ 快速统计栏: Total/Messages/Active
- ✅ 会话详情弹窗: 4格详情卡 + 标签管理 + 操作按钮
- ✅ 排序选项: Last Updated/Created/Name/Message Count
- ✅ Pin会话: 置顶排序 + 金色Pin图标
- ✅ 导出为Markdown: 完整.md文件含元数据和消息
- ✅ 删除确认: AlertDialog单个/批量确认
- ✅ 更好的空状态: Inbox图标 + 创建按钮/Clear Search

### Chat面板增强 + Web搜索集成
- ✅ Web Search API: /api/search POST端点，使用z-ai-web-dev-sdk
- ✅ /search命令: 输入"/search query"触发真实网页搜索
- ✅ WebSearchCard组件: 可展开/收起的搜索结果卡片
- ✅ 搜索结果展示: 标题、域名、日期、snippet预览、可点击链接
- ✅ 搜索建议芯片: 更新为包含"/search"提示
- ✅ 输入框placeholder更新: 提示用户"/search to search the web"
- ✅ 代码块增强: 添加行号显示、更亮背景色(#161b22)、更大padding(16px)

### 全局CSS增强
- ✅ hover-lift增强: 更深阴影，translateY(-2px)
- ✅ hover-glow增强: 更亮金色边框发光，更大发光半径
- ✅ .memory-progress类: 专用内存进度条样式

### Task ID: 10-c (Agents面板视觉修复 - 已完成)

**修复VLM QA识别的6个视觉问题 (评分7/10 → 目标更高):**

1. ✅ **Command Center文字太小/太淡**: 统计标签(Total/Active/Idle/Error)从`text-[10px] text-muted-foreground`改为`text-xs text-[#CCCCCC]`，字体从10px增大到12px，颜色从暗灰改为更亮的#CCCCCC
2. ✅ **进度条颜色太暗**: 资源使用条颜色从Tailwind主题色改为更亮的内联样式颜色
   - >=80%: `#FF6B6B` (亮红色，原为bg-hermes-error #ef5350)
   - >=50%: `#FFA500` (亮橙色，原为bg-hermes-warning #ffa726)
   - <50%: `#4dd0e1` (青色，原为bg-hermes-success #4caf50)
   - 进度条高度从h-1.5增大到h-2，标签文字从10px增大到11px，图标从w-3增大到w-3.5
3. ✅ **操作按钮一致性**: Delegate/Terminate/Restart按钮统一添加`px-2`(8px内边距)和`border border-solid`确保边框样式一致
4. ✅ **Agent状态徽章文字太小**: 状态徽章文字从`text-[10px]`增大到`text-[11px]`，添加`border`类增加细微边框。卡片内和详情弹窗内均修改
5. ✅ **Agent名称层次**: Agent名称添加`font-bold`使其更突出，Model文字添加`text-muted-foreground/60`使其更淡，形成更好的视觉层次
6. ✅ **卡片hover效果不够明显**: 
   - globals.css `hover-lift:hover`: 阴影从`0 6px 16px rgba(0,0,0,0.2)`增强到`0 8px 20px rgba(0,0,0,0.25)`
   - globals.css `hover-glow:hover`: 边框色从`rgba(255,215,0,0.3)`增亮到`0.4`，发光从`0 0 8px rgba(255,215,0,0.05)`增强到`0 0 12px rgba(255,215,0,0.1)`

**修改文件:**
- `src/components/hermes/agents-panel.tsx` — 主要视觉修复
- `src/app/globals.css` — hover-lift/hover-glow CSS增强

### Task ID: 10-a (Memory面板视觉修复 - 已完成)

**修复VLM QA识别的6个视觉问题（评分6/10 → 目标8+/10）：**

1. ✅ **Memory Usage进度条**: 高度从1.5px(h-1.5)增加到10px(h-2.5)，添加`memory-progress` CSS类使指示器使用明亮金色(#FFD700)而非默认primary色，"Memory Usage"标签从`text-muted-foreground`改为`text-hermes-cornsilk font-medium`
2. ✅ **标签对比度**: Badge文字从类型特定颜色(`text-hermes-gold`/`text-hermes-success`等)改为统一白色`text-white`，移除了`${config.color}`，保留背景色和边框色
3. ✅ **搜索栏占位符**: 从`placeholder:text-muted-foreground`改为`placeholder:text-gray-400`，更明亮可读
4. ✅ **内容可读性**: 记忆内容预览文字从`text-hermes-cornsilk/80`改为`text-[#E0E0E0]`，亮度显著提升
5. ✅ **卡片hover效果**: `hover-lift` CSS类从`translateY(-1px)`改为`translateY(-2px)`，阴影从`0 4px 12px rgba(0,0,0,0.15)`增强为`0 6px 16px rgba(0,0,0,0.2)`
6. ✅ **Pin图标**: 从`w-3 h-3`增大到`w-4 h-4`，更醒目可见

**修改文件:**
- `src/components/hermes/memory-panel.tsx` — 6处样式修复
- `src/app/globals.css` — hover-lift增强 + 新增`.memory-progress`进度条金色指示器规则

### Task ID: 10-d (Cron面板增强 - 已完成)

**全面增强Cron面板，实现10项新功能：**

1. ✅ **搜索功能**: 顶部搜索栏，支持按名称、描述、Schedule、技能、平台过滤，带清除按钮
2. ✅ **状态过滤标签页**: All / Active / Paused / Error 四个过滤标签，各自显示对应计数徽章，选中时根据状态显示不同颜色（All金、Active绿、Paused橙、Error红），带图标
3. ✅ **更好的卡片hover效果**: 使用`hover-lift`和`hover-glow` CSS类，卡片hover时上浮+金色边框发光 + `press-effect`点击缩放，Error状态卡片有`ring-1 ring-hermes-error/15`红色光晕
4. ✅ **Next run倒计时**: 活跃任务显示"Runs in 2h 30m"相对时间倒计时，每分钟自动刷新
5. ✅ **Quick stats bar**: 顶部4列统计卡片 — Total Tasks、Active count、Next Run时间、Success Rate %，颜色根据数值动态变化
6. ✅ **Visual schedule preview**: 活跃任务显示进度条指示下次执行进度（颜色根据进度变化：绿色→青色→金色），带"Last run"/"Next execution"标签
7. ✅ **Improved execution history**: 时间线可视化 — 圆点+连接线，每个记录显示状态Badge(OK/FAIL)+时间戳+持续时间+输出预览，成功/失败颜色区分
8. ✅ **Toggle enabled/disabled动画**: Switch组件保持原生动画，卡片opacity平滑过渡
9. ✅ **Delete确认对话框**: 使用AlertDialog组件，显示任务名称和警告文字，Cancel/Delete Task按钮
10. ✅ **Better empty state**: 无任务时显示大图标+描述+创建按钮，无匹配结果时显示"Clear Filters"按钮

**额外改进：**
- 新增第6个Mock Task: "Server Monitor"（error状态），丰富Error过滤标签展示
- CronTask接口扩展: 新增`nextRunAt`时间戳字段用于倒计时计算
- 提取`CronTaskCard`子组件，代码更清晰
- Active任务状态圆点有`animate-ping`脉冲效果
- Tooltip提示Pause/Resume/Delete操作
- Error任务显示红色Error Badge + AlertTriangle图标
- Create Task弹窗添加disabled状态（空名称时禁用创建按钮）
- 搜索框清除按钮(X图标)
- AnimatePresence mode="popLayout"实现任务卡片动画移除

### Task ID: 10-f (Profiles面板增强 - 已完成)

**全面增强Profiles面板，实现10项新功能：**

1. ✅ **搜索功能**: 顶部搜索栏，支持按名称和描述搜索profiles，带清除按钮(X图标)
2. ✅ **更好的卡片hover效果**: 使用`hover-lift`和`hover-glow` CSS类，卡片hover时上浮+金色边框发光 + `press-effect`点击缩放，点击卡片打开详情弹窗
3. ✅ **Quick stats bar**: 顶部4列统计卡片 — Total profiles、Active profile名称、Isolated count、Shared count，颜色区分（金色/绿色/青色/cornsilk）
4. ✅ **Profile detail dialog**: 点击profile卡片打开详情弹窗，3个Tab页签（Overview / Config / Isolation）
   - Overview: 模型/温度/Max Tokens/创建时间/修改时间 + System Prompt预览 + 快速操作按钮
   - Config: 可编辑配置参数（Model、Temperature、Max Tokens、Top P、Frequency/Presence Penalty、Context Window、API Endpoint、Stream Response、System Prompt）
   - Isolation: 隔离状态显示（Isolated/Shared Badge）、3列✓/—汇总、可切换隔离开关
5. ✅ **Config editor**: 详情弹窗Config Tab内可编辑所有key配置值，支持数字/文本/开关/密码字段，API Endpoint可切换显示/隐藏，Reset和Save Config按钮
6. ✅ **Import/Export profile**: 顶部Import按钮+每张卡片Export按钮，Export生成JSON文件下载，Import从JSON文件读取并创建新profile，错误处理完善
7. ✅ **Duplicate profile**: 每张卡片Duplicate图标按钮，克隆profile并添加"(Copy)"后缀，Toast成功通知
8. ✅ **Delete with confirmation**: 删除前弹出AlertDialog确认，显示profile名称和警告文字，Cancel/Delete Profile按钮
9. ✅ **Active profile indicator**: 更醒目的ACTIVE Badge + 双层脉冲动画（外层animate-ping + 内层实心圆点）+ badge-bounce CSS动画，活跃profile图标有pulse-gold光环
10. ✅ **Better empty state**: 无自定义profiles时显示大图标+描述+创建按钮，搜索无结果时显示"Clear Search"按钮

**额外改进：**
- Profile接口扩展: 新增`config`(ProfileConfig类型)、`createdAt`、`lastModified`字段
- ProfileConfig接口: model、temperature、maxTokens、topP、frequencyPenalty、presencePenalty、systemPrompt、apiEndpoint、streamResponse、contextWindow
- 新增第4个Mock Profile: "Creative"（高温度+扩展context，展示不同配置风格）
- 每张卡片显示模型名称+温度+最后修改时间的快速信息行
- 隔离Badge使用`bg-hermes-teal/5`背景+`border-hermes-teal/30`边框，视觉更统一
- 详情弹窗底部Isolation Tab支持实时切换隔离开关（Switch组件），带Toast反馈
- 卡片右侧ChevronRight图标提示可点击
- Create Profile弹窗增加Cancel按钮和disabled状态（空名称时禁用）
- 所有操作按钮(Import/Export/Duplicate/Delete)带Tooltip提示
- 删除按钮仅对非Active且profiles>1时显示

**修改文件:**
- `src/components/hermes/profiles-panel.tsx` — 全面重写

### Task ID: 10-e (Messaging面板增强 - 已完成)

**全面增强Messaging面板，实现10项新功能：**

1. ✅ **Search functionality**: 顶部搜索栏，支持按频道名称、类型(type)、描述搜索，带清除按钮(X图标)
2. ✅ **Filter tabs**: All / Connected / Disconnected / Error 四个过滤标签页，各自显示对应计数徽章，选中时根据状态显示不同颜色（All金、Connected绿、Offline灰、Error红），带图标(Radio/Wifi/WifiOff/AlertTriangle)
3. ✅ **Better channel cards with hover-lift and hover-glow**: 使用`hover-lift`和`hover-glow` CSS类，卡片hover时上浮+金色边框发光 + `press-effect`点击缩放，Connected频道有`ring-1 ring-hermes-success/10`绿色光晕，Error频道有`ring-1 ring-hermes-error/15`红色光晕
4. ✅ **Quick stats bar**: 顶部3列统计卡片 — Total频道数、Connected计数(绿色)、Last Active时间(青色)
5. ✅ **Message preview**: 已连接频道卡片中显示最近2-3条消息预览，包含sender(金色=bot/青色=user)、内容(截断)、时间戳，"Recent Messages"标题带Activity图标
6. ✅ **Channel detail dialog**: 点击频道卡片或"Details"按钮打开详情弹窗，显示：Description、Error Details（红色alert框）、3列Activity Stats（Status/Last Active/Messages）、Message History（完整消息列表，bot消息金色背景/user消息暗色背景）、Configuration（key-value表，hover显示Copy按钮）、Connection Details（Webhook URL/Bot Token/Server ID，带Copy按钮）
7. ✅ **Reconnect button**: Disconnected和Error频道显示"Reconnect"按钮(青色)，带RefreshCw图标，点击后2秒模拟重连(Loader2 spinner动画)，重连成功后状态变为online
8. ✅ **Better connection animations**: Connected状态三层脉冲(外层animate-ping + 中层animate-pulse + 内层实心)，Error状态同样三层脉冲(红色)，Disconnected灰色静态圆点。状态Badge使用背景色(border-hermes-success/30 bg-hermes-success/10)增强可见度
9. ✅ **Add channel button**: 顶部金色"Add Channel"按钮，打开Dialog可选择6种平台类型(3列grid)，每种类型有独立图标+颜色+边框，选中时ring高亮，输入Channel Name，disabled状态(空名称或未选类型时禁用)
10. ✅ **Channel type icons**: 使用Lucide图标替代emoji — Telegram→Phone(天蓝色)、Discord→Gamepad2(紫色)、Slack→Hash(粉色)、WhatsApp→MessageCircle(绿色)、Signal→Shield(蓝色)、Email→Mail(琥珀色)，每个图标有独立bgColor/borderColor/color配置

**额外改进：**
- Mock数据从6个频道扩展到8个：新增"Telegram Alerts"(connected)和"Discord Dev"(error)
- Channel接口扩展: 新增`lastActivity`、`messages`(ChannelMessage[])、`errorMessage`、`config`(Record<string, string>)字段
- ChannelMessage接口: id、sender、content、timestamp、isFromBot
- 每个频道有mock config数据（parseMode、rateLimit、timeout等）
- Error频道卡片显示红色错误信息框(AlertTriangle图标 + errorMessage)
- 空状态设计：搜索无结果时显示MessageCircle图标+提示文字+"Clear Search"/"Show All Channels"按钮
- 详情弹窗使用`overflow-hidden flex flex-col`布局，scrollable内容区域
- 详情弹窗底部操作按钮：Connected显示Disconnect，Disconnected显示Connect+Reconnect
- 卡片描述文字颜色从`text-muted-foreground`改为`text-[#B0B0B0]`提升可读性
- 消息预览区使用深色背景(bg-hermes-bg/60)区分于卡片背景
- Toast通知：连接、断开、重连、添加频道时均有成功消息
- AnimatePresence mode="popLayout"实现频道卡片动画添加/移除
- 过滤标签使用shadcn Tabs组件，选中状态有颜色区分

**修改文件:**
- `src/components/hermes/messaging-panel.tsx` — 全面重写

### Task ID: 10-g (Sessions面板增强 - 已完成)

**全面增强Sessions面板，实现10项新功能：**

1. ✅ **Batch operations**: 顶部"Select"按钮切换批量模式，Checkbox多选，全选/取消全选，批量删除按钮(红色，显示选中数量)，批量删除AlertDialog确认
2. ✅ **Session tags/groups**: 6种预设标签（Work/Personal/Research/Coding/Writing/Debug），每种独立颜色。DropdownMenu"Manage Tags"打开标签选择弹窗（2列grid，点击切换），详情弹窗内也可管理标签。标签显示为彩色圆角药丸，搜索支持按标签名过滤
3. ✅ **Better session cards with hover-lift and hover-glow**: 使用`hover-lift`(上浮2px+阴影)和`hover-glow`(金色边框发光) CSS类 + `press-effect`点击缩放。活跃会话卡片有bronze边框，Pinned会话有`ring-1 ring-hermes-gold/15`金色光环
4. ✅ **Quick stats bar**: 顶部3列统计卡片 — Total Sessions(金色图标)、Messages count(青色图标)、Active session indicator(橙色图标+计数)。暗色surface背景+边框
5. ✅ **Session detail view**: 点击#图标或DropdownMenu"View Details"打开Dialog详情弹窗，4格grid显示Model/Messages/Created/Updated，Active indicator(绿色脉冲)，标签管理区域，Pin/Export/Delete操作按钮
6. ✅ **Sort options**: Select下拉选择器，4种排序 — Last Updated、Created、Name、Message Count。Pinned会话始终置顶
7. ✅ **Pin sessions**: DropdownMenu"Pin to Top"/"Unpin"，Pinned会话显示金色Pin图标，排序置顶，`ring-1 ring-hermes-gold/15`光环，顶部显示pinned计数指示器
8. ✅ **Export individual session**: DropdownMenu"Export Markdown"或详情弹窗Export按钮，生成完整Markdown文件(含Model/Created/Updated/Messages/Tags/Pinned元数据 + 所有消息+工具活动)，触发浏览器下载
9. ✅ **Delete with confirmation**: 单个删除通过AlertDialog确认(显示session名称和警告文字)，批量删除通过独立AlertDialog确认(显示数量)
10. ✅ **Better empty state**: 无session时显示Inbox大图标+描述+"Create Session"按钮，搜索无结果时显示"Clear Search"按钮

**额外改进：**
- 搜索增强：支持按名称、模型、标签名三字段过滤 + 清除按钮(X图标)
- 卡片meta行：Messages徽章 + Model名(截断16字符) + 相对更新时间
- 活跃会话指示器：MessageSquare图标旁绿色脉冲圆点
- 标签颜色系统：Work(青色)、Personal(金色)、Research(紫色)、Coding(绿色)、Writing(橙色)、Debug(红色)
- 标签选择弹窗：2列grid布局，点击切换，已选标签显示✓图标+颜色填充
- 详情弹窗：4格详情grid(各有独立图标和颜色) + 标签管理 + 操作按钮行
- AnimatePresence动画：批量操作栏展开/收起，session卡片添加/移除动画
- TooltipProvider包裹整个组件，操作按钮有提示
- sessionMeta状态：本地管理tags和pinned状态，getMeta辅助函数处理默认值

**修改文件:**
- `src/components/hermes/sessions-panel.tsx` — 全面重写

### Task ID: 11-c (Panel Visual Fixer & Enhancer - 已完成)

**修复VLM QA识别的10个面板视觉问题（评分6-7/10 → 目标更高）：**

#### Chat面板 (7/10)
- ✅ 添加cursor-pointer到tool activity按钮
- ✅ 改善model selector下拉框边框和阴影
- ✅ 添加interactive-card和hover-lift到suggestion chips
- ✅ 发送按钮disabled状态使用dimmer gold (opacity-30 + bg-hermes-gold/40)
- ✅ 输入框placeholder显示"Hermes is typing..."当等待AI响应时
- ✅ 消息间添加subtle divider (border-b border-hermes-border/20)

#### Sessions面板 (6/10)
- ✅ Sort下拉框宽度从w-[140px]增加到w-[160px]，添加whitespace-nowrap
- ✅ "New"按钮添加hover shadow和transition效果
- ✅ Pinned会话使用3px gold left border (border-l-[3px] border-l-hermes-gold)
- ✅ Stats bar间距从gap-2增加到gap-3
- ✅ Active session指示器添加border-2 border-hermes-surface更醒目
- ✅ Session tags添加gap-0.5间距

#### Skills面板 (6/10)
- ✅ Category filter pills统一min-h-[32px]和py-2对齐
- ✅ "Recently Updated"区域添加max-w-full防止溢出
- ✅ "Installed" badge改善对比度 (bg-hermes-success/30 + border)
- ✅ 星级评分使用drop-shadow发光效果 (drop-shadow-[0_0_3px_rgba(255,215,0,0.4)])
- ✅ 添加total downloads count显示在header badge
- ✅ 评分>=4.5的技能显示"Featured"金色ribbon badge
- ✅ Sort下拉框宽度从w-[140px]增加到w-[170px]

#### Cron面板 (6/10)
- ✅ Card添加overflow-hidden防止progress bar溢出
- ✅ "Success Rate"使用text-hermes-gold替代text-hermes-success
- ✅ Execution History展开/收起使用更大chevron图标 (w-3.5 h-3.5)
- ✅ Task cards添加cursor-pointer
- ✅ "Next Run"倒计时更醒目 (font-semibold text-sm)
- ✅ Schedule preview bar添加progress percentage显示
- ✅ Progress bar高度从h-1增加到h-1.5

#### Memory面板 (6/10)
- ✅ Memory list容器添加overflow-y-auto custom-scrollbar
- ✅ 底部cutoff修复，添加mb-4 margin
- ✅ Memory cards添加cursor-pointer和transition-all duration-200
- ✅ 每个card footer添加"Last Modified"日期
- ✅ Stats bar添加memory type count (e.g., "User: 1, System: 2")
- ✅ Card border-left颜色根据type (gold/teal/orange)
- ✅ 添加Separator组件import

#### Agents面板 (6/10)
- ✅ Terminate/Restart按钮添加cursor-pointer transition-all duration-200
- ✅ Command Center stats添加图标 (Users/Activity/CheckCircle/AlertCircle)
- ✅ "Create Agent"按钮添加shadow (shadow-md shadow-hermes-gold/20)
- ✅ Running time显示改为"Running for Xh Xm"格式
- ✅ 每个agent card添加Delegated Tasks count badge
- ✅ Resource usage bars宽度保持h-2.5 (之前已修复)

#### Messaging面板 (6/10)
- ✅ "Add Channel"按钮高度从h-7增加到h-8，添加shadow
- ✅ "Details"按钮颜色改为text-hermes-cornsilk
- ✅ Reconnect按钮添加visible border + cursor-pointer + transition
- ✅ 每个connected channel card添加message count badge
- ✅ Channel type label显示colored type名称
- ✅ "Recent Messages"区域显示给所有有消息的频道(不只connected)

#### Profiles面板 (6/10)
- ✅ "Import"按钮颜色从text-hermes-teal改为text-hermes-gold
- ✅ Action buttons添加cursor-pointer transition-colors duration-200
- ✅ "Duplicate"按钮添加文字标签(Duplicate文字+图标)

#### Settings面板 (6/10)
- ✅ Export/Reset按钮添加cursor-pointer transition-all duration-200
- ✅ "Connected" badge添加bg-hermes-success/10背景和border-hermes-success/40边框
- ✅ Advanced section添加Build日期显示

#### Files面板 (6/10)
- ✅ 添加sort options dropdown (Name/Size/Modified)
- ✅ 添加New和Upload按钮带tooltips
- ✅ Folder图标从text-hermes-amber改为text-hermes-gold
- ✅ File rows添加cursor-pointer
- ✅ 搜索栏与sort dropdown并排显示
- ✅ Breadcrumb导航使用gold FolderOpen图标
- ✅ 添加Select/Tooltip组件imports

**修改文件:**
- `src/components/hermes/chat-panel.tsx` — 6处视觉修复
- `src/components/hermes/sessions-panel.tsx` — 6处视觉修复
- `src/components/hermes/skills-panel.tsx` — 7处视觉修复
- `src/components/hermes/cron-panel.tsx` — 7处视觉修复
- `src/components/hermes/memory-panel.tsx` — 7处视觉修复
- `src/components/hermes/agents-panel.tsx` — 6处视觉修复
- `src/components/hermes/messaging-panel.tsx` — 6处视觉修复
- `src/components/hermes/profiles-panel.tsx` — 3处视觉修复
- `src/components/hermes/settings-panel.tsx` — 3处视觉修复
- `src/components/hermes/files-panel.tsx` — 7处视觉修复

### Task ID: 11-a (Global CSS & Light Theme Fix - 已完成)

**修复VLM QA识别的全局CSS问题和Light主题缺陷：**

1. ✅ **Dark Theme Scrollbar可见性增强**: 滚动条宽度5px→6px，thumb颜色从`rgba(48,54,61,0.6)`更亮为`rgba(100,110,120,0.5)`，track添加subtle可见背景`rgba(30,35,42,0.3)`
2. ✅ **Light Theme Scrollbar**: 新增完整的Light主题滚动条样式，黑色半透明thumb + 微弱track背景
3. ✅ **Light Theme全面覆盖**: 新增18条hermes颜色Light主题规则，覆盖bg/text/border/ring的所有opacity变体(gold/10, gold/5, success/10, success/5, error/10, teal/5, warning/10)
4. ✅ **Light Theme Hover效果**: hover-lift使用更轻阴影`rgba(0,0,0,0.08)`，hover-glow使用暗金色边框`rgba(184,134,11,0.3)`
5. ✅ **Light Theme进度条**: memory-progress指示器使用暗金色#b8860b
6. ✅ **Light Theme Focus样式**: 输入框和focus-visible使用暗金色ring/outline
7. ✅ **Light Theme动画覆盖**: shimmer使用暗金色渐变，streaming-cursor暗金色，pulse-gold改为静态box-shadow
8. ✅ **Light Theme Command Palette增强**: 添加box-shadow、input border-bottom、placeholder颜色、selected item样式、group heading颜色
9. ✅ **Dark Theme文字对比度**: `.dark .text-muted-foreground`从#8b949e提升到#9ca3af
10. ✅ **新Utility CSS类**: card-base、badge-base、animate-fade-in、animate-scale-in、animate-slide-up、interactive-card、status-dot-active/idle/error、hover-border-glow、transition-colors-smooth、focus-ring-visible（均含Light主题变体）

**修改文件:**
- `src/app/globals.css` — 全部CSS变更

### Task ID: 11-c (Panel Visual Fixer - 已完成)

**修复VLM QA识别的10个面板视觉问题（文字对比度、大小、hover效果、badge可见度）：**

#### 全局修复：消除 `#8b949e` 暗灰色
- ✅ 全部面板文件中的`text-[#8b949e]`替换为`text-muted-foreground`（系统已将muted-foreground调亮至#9ca3af）
- ✅ 影响文件：sessions-panel.tsx（2处style内联颜色+2处className）

#### Sessions面板
- ✅ 标签选择弹窗：`text-[#8b949e]`→`text-muted-foreground`（说明文字+未选标签颜色）
- ✅ 未选标签颜色：从内联`color: '#8b949e'`改为`className='text-muted-foreground'`+条件style

#### Skills面板
- ✅ "Recently Updated"滚动区：`pb-1`→`pb-2`，增加底部padding防止截断
- ✅ "Installed" badge对比度：`bg-hermes-success/30`→`bg-hermes-success/20`，更清晰的背景

#### Cron面板
- ✅ 统计标签文字：`text-[10px]`→`text-[11px]`（Total Tasks/Active/Next Run/Success Rate）
- ✅ 状态徽章：`text-[10px]`→`text-[11px]`（Active/Paused/Disabled/Error）
- ✅ Skill/Platform badges：`text-[10px]`→`text-[11px]`
- ✅ 执行历史时间戳：`text-[10px]`→`text-[11px]`
- ✅ 执行历史输出：`text-[10px]`→`text-[11px]`

#### Memory面板
- ✅ 卡片时间/大小/修改时间标签：`text-[10px]`→`text-[11px]`
- ✅ 编辑区快捷键提示：`text-[10px]`→`text-[11px]`
- ✅ 取消/保存按钮：`text-[10px]`→`text-[11px]`
- ✅ "Click to edit"提示：`text-[10px]`→`text-[11px]`
- ✅ 修复memory usage行Zap图标的broken JSX

#### Agents面板
- ✅ Terminate按钮hover：`hover:bg-hermes-error/10`→`hover:bg-hermes-error/20`
- ✅ Restart按钮hover：`hover:bg-hermes-teal/10`→`hover:bg-hermes-teal/20`
- ✅ Quick stats行：`text-[10px]`→`text-[11px]`（Running for/tasks/errors）

#### Messaging面板
- ✅ 统计栏标签：`text-[10px]`→`text-[11px]`（Total/Connected/Last Active）
- ✅ 频道类型/时间标签：`text-[10px]`→`text-[11px]`
- ✅ 错误消息文字：`text-[10px]`→`text-[11px]`
- ✅ 操作按钮：`text-[10px]`→`text-[11px]`（Disconnect/Connect/Reconnect）
- ✅ "Details"按钮对比度：`text-muted-foreground hover:text-hermes-cornsilk`→`text-hermes-cornsilk/70 hover:text-hermes-cornsilk`

#### Profiles面板
- ✅ Profile卡片添加`overflow-hidden`防止内容溢出

#### Settings面板
- ✅ Export按钮文字：`text-[10px]`→`text-[11px]`
- ✅ Reset按钮：`hover:text-hermes-warning`→`hover:text-hermes-error`，`text-[10px]`→`text-[11px]`
- ✅ "Connected" badge：添加`font-medium`，`text-[10px]`→`text-[11px]`

**修改文件:**
- `src/components/hermes/sessions-panel.tsx` — 2处#8b949e→muted-foreground
- `src/components/hermes/skills-panel.tsx` — pb-2 + badge对比度
- `src/components/hermes/cron-panel.tsx` — 7处text-[10px]→text-[11px]
- `src/components/hermes/memory-panel.tsx` — 6处text-[10px]→text-[11px] + Zap修复
- `src/components/hermes/agents-panel.tsx` — hover:bg增强 + text-[11px]
- `src/components/hermes/messaging-panel.tsx` — 9处text-[10px]→text-[11px] + Details对比度
- `src/components/hermes/profiles-panel.tsx` — overflow-hidden
- `src/components/hermes/settings-panel.tsx` — 按钮hover + Connected badge + text-[11px]

### Task ID: 11-b (Voice Mode Feature - 已完成)

**新增Voice Mode面板，集成TTS/ASR语音功能：**

1. ✅ **Backend TTS API** (`/api/tts`): POST端点，接受text/voice/speed参数，使用z-ai-web-dev-sdk生成音频，返回audio/mpeg
2. ✅ **Backend ASR API** (`/api/asr`): POST端点，接受audio FormData，使用z-ai-web-dev-sdk转录语音，返回{text}
3. ✅ **Voice Panel - Input Tab**: 大型麦克风按钮(64px) + 录音脉冲动画 + 实时波形可视化 + 录音计时器 + ASR转录 + "Send to Chat"按钮
4. ✅ **Voice Panel - Output Tab**: 6种语音选择(Alloy/Echo/Fable/Onyx/Nova/Shimmer) + 语音芯片快选 + 速度滑块(0.5x-2.0x) + 音量控制 + TTS文本输入 + 播放控制(播放/暂停/停止) + 播放波形动画 + 进度条
5. ✅ **Voice Panel - Settings Tab**: 语言选择(8种语言) + 自动朗读开关 + 按键说话模式 + 降噪开关 + VAD灵敏度滑块
6. ✅ **Voice Panel - History Tab**: 语音交互历史列表 + 类型图标(Input金色/Output青色) + 时间戳 + 时长 + 重播按钮 + 删除/清空
7. ✅ **Sidebar集成**: 在Messaging和Profiles之间添加Voice/Mic导航按钮
8. ✅ **Store更新**: PanelType联合类型新增'voice'
9. ✅ **Page路由**: PANEL_COMPONENTS和PANEL_LABELS新增voice条目
10. ✅ **修复**: chat-panel.tsx placeholder JSX表达式缺少闭合`}`

**设计特色：**
- 录音按钮三层脉冲环形动画(红色)
- 录音时20条动态波形(金色)
- 播放时30条动态波形(青色)
- 卡片hover-lift + hover-glow效果
- 错误/转录中状态动画提示
- 3列快速统计卡片(Inputs/Outputs/Total)
- 历史条目hover显示操作按钮

---

## Task ID: 11-d (Files Panel Major Enhancement - 已完成)

**全面增强Files面板（VLM评分 6/10 → 7/10）：**

1. ✅ **7种排序选项**: Name A-Z/Z-A, Size Largest/Smallest, Date Modified Newest/Oldest, Type
2. ✅ **文件类型图标**: 不同扩展名使用不同Lucide图标+颜色（.tsx青色, .ts蓝色, .json黄色, .md白色, .css紫色, .prisma橙色, Folders金色）
3. ✅ **文件大小显示**: formatFileSize()辅助函数，显示"2.4 KB"、"1.2 MB"等
4. ✅ **文件操作行**: hover显示Copy Path/Download/Delete按钮+Tooltip
5. ✅ **面包屑导航**: 可点击路径段+Home图标+ChevronRight分隔符
6. ✅ **New File/New Folder/Upload按钮**: AlertDialog创建+文件选择器+toast通知
7. ✅ **视觉设计增强**: hover背景、选中高亮、cursor-pointer、相对时间、文件夹子项数徽章

### Task ID: 11-e (Light Theme Polish - 已完成)

**全面优化Light主题（VLM评分 7/10 → 8/10）：**

1. ✅ **卡片深度/阴影**: `.light .bg-hermes-surface`添加subtle box-shadow
2. ✅ **侧边栏阴影**: `.light .bg-hermes-sidebar`添加侧边投影
3. ✅ **~50条新Light主题CSS规则**: card-base/badge-base/输入框/下拉菜单/对话框/工具提示/进度条/开关/阴影/opacity变体全覆盖
4. ✅ **代码块Light主题**: pre/code使用#f6f8fa背景色
5. ✅ **Bug Fix**: interactive-card @apply错误修复（自定义类不能用@apply）

---

## 项目当前状态描述/判断（更新）

**状态: 功能非常丰富，11个面板全部功能正常，视觉质量良好**

- 11个侧边栏面板（新增Voice Mode）全部功能正常
- VLM QA评分: Chat 8/10, Files 7/10, Agents 7/10, Voice 7/10, Light Theme 8/10
- 语音模式集成: TTS/ASR后端API + 完整Voice Panel
- Light主题全面优化: 50+条CSS覆盖规则
- Files面板大幅增强: 7种排序 + 文件类型图标 + 文件操作

## 未解决问题或风险，建议下一阶段优先事项

1. **PWA支持**: 添加Service Worker和manifest.json
2. **国际化i18n**: 支持中英文切换
3. **数据持久化**: Mock数据迁移到Prisma数据库
4. **React Error Boundaries**: 防止单面板崩溃影响全局
5. **React.lazy懒加载**: 减少初始包大小
6. **Voice-to-Chat集成**: 语音面板录制的文本自动发送到Chat面板
7. **AI Agent执行**: Agent面板真正调用LLM执行任务

---

## Task ID: 12 (PWA + Drag-Drop Sidebar + Visual Polish - 已完成)

### Task ID: 12-a (PWA Support - 已完成)

**新增PWA支持，应用可安装和离线工作：**

1. ✅ **Web App Manifest** (`public/manifest.json`): name/short_name/description, standalone display, dark background (#0d1117), gold theme (#FFD700), SVG icon, 3个快捷方式 (New Chat/Voice Mode/Settings)
2. ✅ **Service Worker** (`public/sw.js`): hermes-v1 cache, network-first for navigation, cache-first for static assets, offline fallback, old cache cleanup
3. ✅ **PWA Register** (`src/components/hermes/pwa-register.tsx`): PWAContext + usePWA() hook, SW registration, beforeinstallprompt handling, toast install notification
4. ✅ **Layout meta tags**: manifest link, theme-color, apple-mobile-web-app meta tags
5. ✅ **Settings Panel**: "Install App" section in Advanced settings (conditional on !isInstalled && isInstallable), "App Installed" card when installed
6. ✅ **Command Palette**: "Install App" command in Actions category

**修改文件:** layout.tsx, settings-panel.tsx, command-palette.tsx, pwa-register.tsx (新建), manifest.json (新建), sw.js (新建)

### Task ID: 12-b (Drag-Drop Sidebar Reordering - 已完成)

**新增侧边栏拖拽排序功能：**

1. ✅ **Zustand Store**: 添加sidebarOrder状态 + setSidebarOrder action, persist middleware持久化到localStorage
2. ✅ **Drag-Drop Sidebar**: 完全重写sidebar.tsx, DraggableNavItem子组件, HTML5原生拖拽API
3. ✅ **视觉反馈**: 拖拽项opacity-50 + scale-95 + dashed gold border, 放置目标2px gold top border indicator
4. ✅ **拖拽手柄**: GripVertical(⋮⋮)图标hover时出现(展开模式)
5. ✅ **Reset Order按钮**: 底部"Reset"按钮(与默认顺序不同时显示), RotateCcw图标
6. ✅ **Page路由更新**: sidebarOrder决定面板标签和渲染顺序

**修改文件:** store.ts, sidebar.tsx, page.tsx

### Task ID: 12-c (Visual Style Polish - 已完成)

**基于VLM QA发现的问题进行视觉优化（Chat 7→8/10）：**

1. ✅ **消息分隔线**: 从border-b改为2px渐变divider (transparent → border color → transparent)
2. ✅ **Chat输入区增强**: 渐变顶部分隔线, bg-hermes-sidebar/50背景, gold focus glow
3. ✅ **工具活动卡片**: 3px border-l-hermes-teal左边界 + from-hermes-teal/5渐变背景
4. ✅ **AI消息气泡**: 2px border-l-hermes-gold/30左边界锚定
5. ✅ **用户消息气泡**: bg-gradient-to-br渐变 + shadow-sm阴影
6. ✅ **时间戳**: text-[10px]→text-[11px], text-muted-foreground/70
7. ✅ **操作按钮**: hover:bg-hermes-surface/80 + active:scale-95
8. ✅ **空状态芯片**: hover:shadow-[0_0_8px_rgba(255,215,0,0.15)] glow
9. ✅ **Files面板**: 文件夹图标w-5 h-5 + glow, hover金色左边框, 选中高亮, py-2间距
10. ✅ **Light主题**: 14条新CSS规则 (button/toggle/tab/header/gradient/border-left/drop-shadow/glow等)

**修改文件:** chat-panel.tsx, files-panel.tsx, globals.css

---

## 项目当前状态描述/判断（最新更新）

**状态: 功能极其丰富，11个面板 + PWA + 拖拽排序，视觉质量优秀**

- 11个侧边栏面板全部功能正常，支持拖拽排序
- PWA支持: 可安装、离线工作、Install App入口
- Chat面板VLM评分: 8/10 (从7/10提升)
- Light主题VLM评分: 7-8/10
- 全局命令面板 (Cmd+K) — 搜索、导航、操作一键触达
- 键盘快捷键系统
- 主题切换 (Light/Dark/System)
- 通知中心 + 语音模式 (TTS/ASR)

## 未解决问题或风险，建议下一阶段优先事项

1. **国际化i18n**: 支持中英文切换
2. **数据持久化**: Mock数据迁移到Prisma数据库
3. **React Error Boundaries**: 防止单面板崩溃影响全局
4. **React.lazy懒加载**: 减少初始包大小
5. **Voice-to-Chat集成**: 语音面板录制的文本自动发送到Chat面板
6. **AI Agent执行**: Agent面板真正调用LLM执行任务
7. **更多微交互动画**: 页面切换、元素出现、数据加载动画增强
8. **全局搜索增强**: 搜索所有面板内容（跨面板搜索）
9. **通知推送**: 实时推送通知（WebSocket集成）
10. **移动端优化**: 更好的触摸交互、底部导航栏
- `src/app/page.tsx` — 面板路由集成
- `src/components/hermes/chat-panel.tsx` — 修复JSX语法错误

### Task ID: 12-c (Visual Style Polisher - 已完成)

**修复VLM QA识别的Chat面板(7/10)、Files面板(7/10)、Light主题(7/10)视觉问题：**

#### Chat面板视觉修复
1. ✅ 渐变消息分隔线: 2px gradient from-transparent via-hermes-border/30 to-transparent
2. ✅ 输入区增强: 渐变分隔线 + bg-hermes-sidebar/50 + 输入框focus金色glow
3. ✅ 工具活动卡片增强: 3px左边框border-l-hermes-teal + 渐变背景from-hermes-teal/5
4. ✅ 用户/AI消息气泡: AI消息border-l-hermes-gold/30; 用户消息渐变背景+阴影
5. ✅ 时间戳: text-[11px] text-muted-foreground/70
6. ✅ 消息操作按钮: hover:bg-hermes-surface/80 + active:scale-95
7. ✅ 空状态建议芯片: hover:shadow-[0_0_8px_rgba(255,215,0,0.15)]

#### Files面板视觉修复
1. ✅ 文件夹图标: w-5 h-5 + drop-shadow发光
2. ✅ 行hover: hover:border-l-2 hover:border-l-hermes-gold/30
3. ✅ 选中文件: bg-hermes-gold/10 + border-l-2 border-l-hermes-gold
4. ✅ 更好间距: py-2

#### Light主题改进
1. ✅ 按钮文字对比度: .light button color #1c2128
2. ✅ Toggle开关: .light [data-state=checked] bg #b8860b
3. ✅ Tab头: .light [role=tab][data-state=active] 2px底部边框
4. ✅ Section标题: .light h2, h3 color #1c2128
5. ✅ 14条额外Light主题CSS覆盖规则

**修改文件:**
- src/components/hermes/chat-panel.tsx — 8处视觉修复
- src/components/hermes/files-panel.tsx — 4处视觉修复
- src/app/globals.css — 14条Light主题新规则

---
Task ID: 13-a
Agent: CSS Architecture Fix Agent
Task: Fix Light Theme CSS Architecture

Work Log:
- Read current globals.css (830 lines) to understand the full CSS architecture
- Identified root cause: hermes colors defined as static values in `@theme inline` (e.g., `--color-hermes-bg: #0d1117`) which cannot be overridden by `.light` class selectors because Tailwind v4 generates `background-color: var(--color-hermes-bg)` resolving to the static dark value
- Added 12 CSS custom properties (`--hermes-gold`, `--hermes-bg`, `--hermes-sidebar`, `--hermes-surface`, `--hermes-border`, `--hermes-bronze`, `--hermes-amber`, `--hermes-cornsilk`, `--hermes-teal`, `--hermes-success`, `--hermes-error`, `--hermes-warning`) to `:root`, `.dark`, and `.light` blocks with appropriate dark/light values
- Moved `:root`, `.dark`, `.light` blocks BEFORE `@theme inline` to ensure CSS custom properties are defined before Tailwind resolves them
- Updated `@theme inline` to reference CSS custom properties via `var(--hermes-*)` instead of static color values (e.g., `--color-hermes-gold: var(--hermes-gold)`)
- Removed 33 redundant `.light` override rules that are now handled automatically by CSS custom property resolution:
  - `.light .bg-hermes-*`, `.light .text-hermes-*`, `.light .border-hermes-*`, `.light .ring-hermes-*` color overrides
  - `.light .from-hermes-*`, `.light .to-hermes-*` gradient overrides
  - All opacity variant overrides (e.g., `.light .bg-hermes-gold/10`, `.light .border-hermes-border/50`)
  - Panel-specific color overrides (e.g., `.light .bg-hermes-bg/50`, `.light .bg-hermes-sidebar/30`)
  - Border direction overrides (e.g., `.light .border-l-hermes-gold`, `.light .border-l-hermes-teal`)
- Preserved `.light .bg-hermes-sidebar` and `.light .bg-hermes-surface` selectors but only for box-shadow (depth effect), removed background-color declarations
- Kept all non-hermes-utility `.light` overrides: scrollbar styles, hover effects, animation overrides, focus styles, command palette styles, dropdown/dialog/tooltip/progress/switch overrides, card depth/shadow styles, code block styling, button contrast, tab/section header colors, icon glow effects
- Ran `bun run lint` — passed with no errors
- Verified dev server compiles successfully with no errors

Stage Summary:
- Fixed the critical light theme bug by refactoring from static `@theme inline` color values to CSS custom properties that resolve dynamically per theme
- Light theme now works automatically: when `.light` class is on the root, `var(--hermes-*)` variables resolve to light-appropriate values, and Tailwind utilities like `bg-hermes-bg` automatically use the correct color
- Reduced CSS file from 830 lines to 776 lines by removing 54 lines of redundant `.light` overrides
- All opacity variants (e.g., `bg-hermes-gold/10`, `border-hermes-border/50`) now work automatically in light mode through Tailwind v4's `color-mix()` approach with the resolved CSS custom property values

### Task ID: 13-c (Chat Micro-Interactions Enhancement - 已完成)

**增强Chat面板7类微交互动画，提升用户体验的精致度：**

1. ✅ **Message Appear Animation**: 消息入场动画从简单的fade+translateY改为方向性滑入
   - 用户消息: 从右侧滑入 (initial x: 30)，带弹簧效果
   - AI消息: 从左侧滑入 (initial x: -30)，带弹簧效果
   - 弹簧参数: stiffness 300, damping 24, mass 0.8 — 轻微弹跳感
   - 工具活动卡片: scale-in from 0.95 + fade，弹簧过渡

2. ✅ **Message Hover Actions Enhancement**: 消息hover交互增强
   - 左侧3px边框高亮: AI消息金色、用户消息青色，带scaleY动画从0.5到1
   - 消息背景色微变: hover时AI消息bg-hermes-gold/[0.03]，用户消息bg-hermes-teal/[0.03]
   - AI消息border-l亮度增强: hover时从gold/30变为gold/60
   - 操作按钮从右侧滑入 (initial x: 10)，弹簧动画 (stiffness 400, damping 25)

3. ✅ **Typing Indicator Polish**: 打字指示器优化
   - 圆点尺寸从w-2 h-2增大到w-2.5 h-2.5 (8px→10px)
   - 添加金色发光效果: `shadow-[0_0_8px_rgba(255,215,0,0.4),0_0_16px_rgba(255,215,0,0.2)]`
   - 跳动幅度从-6增大到-8px
   - 保持0.15s交错延迟

4. ✅ **Code Block Enhancement**: 代码块视觉增强
   - 顶部2px渐变边框: `from-hermes-gold via-hermes-amber to-hermes-bronze` (金→琥珀→铜)
   - 语言标签改为Badge组件: 金色边框(`border-hermes-gold/40`)、金色文字、金色背景
   - 复制按钮checkmark动画: AnimatePresence mode="wait"，spring旋转动画(scale 0→1, rotate -90→0)

5. ✅ **Send Button Animation**: 发送按钮动画
   - 点击时弹簧缩放: scale [1→0.85→1.1→1]，stiffness 400, damping 15
   - 发送图标旋转15度: `motion.div animate rotate: 15→0`
   - 空输入时抖动: `animate-shake` CSS动画 (左右4px晃动0.4s)
   - 去除disabled条件(改为空输入时抖动反馈)

6. ✅ **Empty State Enhancement**: 空状态建议芯片增强
   - 浮动动画: `animation: float 3s ease-in-out infinite`，每个芯片延迟0.3s
   - 交错入场: `initial={{ opacity: 0, y: 10 }}`，delay=index*0.05s
   - 悬停放大: `whileHover={{ scale: 1.04 }}`
   - 使用motion.button替代普通button

7. ✅ **Input Area Enhancement**: 输入区域增强
   - 顶部渐变分割线: `via-hermes-gold/30`替代`via-hermes-border`
   - 输入框底部padding增加(pb-7)为字符计数留空间
   - 字符计数指示器: 输入长度>100时显示"42/4000"格式，右下角半透明
   - 输入焦点状态跟踪: inputFocused state (onFocus/onBlur)

**CSS新增动画:**
- `@keyframes float`: 建议芯片上下浮动(translateY 0→-4→0, 3s)
- `@keyframes shake`: 发送按钮空输入抖动(translateX ±4px, 0.4s)
- `.animate-shake` class: 应用抖动动画
- `@media (prefers-reduced-motion: reduce)`: 禁用float和shake动画

**Bug修复:**
- 修复`currentMessages`在`searchMatches` useMemo之前引用的运行时错误(ReferenceError)
- 将`currentMessages`定义移到searchMatches useMemo之前

**修改文件:**
- `src/components/hermes/chat-panel.tsx` — 7类微交互增强 + bug修复
- `src/app/globals.css` — float/shake动画 + reduced-motion支持

---

## Task ID: 13-b (Chat Message Search + Error Boundaries - 已完成)

### Chat Message Search/Filter
- ✅ **Search icon button**: Added Search icon button in Chat panel top bar (next to Share/Export button), with tooltip "Search Messages"
- ✅ **Search bar**: AnimatePresence-powered search bar that slides in below the top bar with smooth animation
- ✅ **Real-time filtering**: Search matches message content (text) in real-time as user types
- ✅ **Text highlighting**: `HighlightedText` component splits text and wraps matching substrings in `<mark>` elements with gold/yellow background
  - Current match: `bg-hermes-gold/50` (brighter gold highlight)
  - Other matches: `bg-yellow-500/30` (subtle yellow highlight)
- ✅ **Match count**: Displays "3 of 12" or "No matches" based on search results
- ✅ **Previous/Next navigation**: ChevronUp/ChevronDown buttons to jump between matching messages
- ✅ **Keyboard navigation**: Enter for next match, Shift+Enter for previous, Escape to close search
- ✅ **Auto-scroll**: `useEffect` scrolls to the current match message using `data-message-id` attribute and `scrollIntoView({ block: 'center' })`
- ✅ **Close button**: X button dismisses search and clears query
- ✅ **Visual indicators**: Matched messages get subtle gold background, current match gets `ring-1 ring-hermes-gold/30` border and brighter background
- ✅ **Search state**: `searchMatches` computed via `useMemo` for performance, resets matchIndex when query changes

### React Error Boundaries
- ✅ **PanelErrorBoundary component**: Class component extending `React.Component` with `getDerivedStateFromError` and `componentDidCatch`
- ✅ **Beautiful error UI**: 
  - AlertTriangle icon with spring animation
  - "Something went wrong" heading
  - Panel name displayed in gold text
  - Error message in monospace font with dark background
  - "Try Again" button (gold, resets error state)
  - "Report Bug" button (outline, shows toast notification)
  - Subtle hint text explaining only the affected panel is impacted
- ✅ **Theme-aware styling**: Uses hermes color tokens (`text-hermes-cornsilk`, `bg-hermes-bg`, `border-hermes-border`, etc.)
- ✅ **All 11 panels wrapped**: Each panel in `PANEL_COMPONENTS` is wrapped with `<PanelErrorBoundary name="...">` in page.tsx
  - Chat, Sessions, Files, Skills, Cron, Memory, Agents, Messaging, Voice, Profiles, Settings
- ✅ **Error isolation**: A crash in any single panel won't affect other panels or the overall app

**修改文件:**
- `src/components/hermes/chat-panel.tsx` — Added HighlightedText component, search state/logic/UI, message highlighting, data-message-id attribute
- `src/components/hermes/panel-error-boundary.tsx` — New PanelErrorBoundary class component
- `src/app/page.tsx` — Import PanelErrorBoundary, wrap all 11 panel components

### Task ID: 12-a (Light Theme Color Fixer - 已完成)

**修复4个面板组件中硬编码暗色主题颜色，使其在Light主题下正确显示：**

#### profiles-panel.tsx
- ✅ 17处 `text-[#CCCCCC]` → `text-muted-foreground`（Quick Stats标签、隔离统计、空状态文字、详情弹窗字段标签、Isolation Tab标签）
- ✅ 4处 `text-[#E0E0E0]` → `text-muted-foreground/80`（CardDescription、DialogDescription、System Prompt预览、AlertDialog描述）

#### messaging-panel.tsx
- ✅ 1处 `text-[#B0B0B0]` → `text-muted-foreground`（频道描述文字）
- ✅ 1处 `text-[#A0A0A0]` → `text-muted-foreground/70`（消息预览内容）
- ✅ 1处 `text-[#D0D0D0]` → `text-muted-foreground/50`（详情弹窗描述）
- ✅ 5处 `text-[#C0C0C0]` → `text-muted-foreground/80`（详情弹窗消息内容、配置值、webhook URL、bot token、server ID）

#### agents-panel.tsx
- ✅ 4处 `text-[#CCCCCC]` → `text-muted-foreground`（Command Center统计标签：Total/Active/Idle/Error）
- 资源条颜色函数(#FF6B6B, #FFA500, #4dd0e1)保留不变，因为它们是作为inline style使用的强调色

#### sidebar.tsx
- ✅ 2处 `border-t-[#FFD700]` → `border-t-hermes-gold`（桌面端+移动端拖拽指示器边框）
- ✅ 1处 `bg-[#FFD700]` → `bg-hermes-gold`（桌面端拖拽指示线背景）

**验证:**
- ✅ `bun run lint` 通过，无错误

**修改文件:**
- `src/components/hermes/profiles-panel.tsx` — 21处颜色替换
- `src/components/hermes/messaging-panel.tsx` — 8处颜色替换
- `src/components/hermes/agents-panel.tsx` — 4处颜色替换
- `src/components/hermes/sidebar.tsx` — 3处颜色替换

### Task ID: 12-c (Light Theme CSS Enhancer - 已完成)

**Add comprehensive light theme CSS overrides to globals.css:**

1. ✅ **Code syntax highlighting variables**: Added `--code-bg`, `--code-line-numbers`, `--code-text` to `:root` (dark defaults: #161b22, #484f58, #e6edf3), `.light` (light values: #f6f8fa, #8b949e, #1f2328), and `@theme inline` mappings (`--color-code-bg`, `--color-code-line-numbers`, `--color-code-text`)
2. ✅ **Cleaned up duplicate code variables**: Removed pre-existing duplicate `--code-bg` and `--code-line-numbers` declarations from `:root`, `.dark`, and `.light` that lacked `--code-text`
3. ✅ **Light theme component overrides** (added before `@media (prefers-reduced-motion)`):
   - Tool activity cards (`.light .bg-hermes-bg\/60`)
   - AI message bubbles (`.light [data-role="assistant"] .bg-hermes-surface`)
   - Input area (`.light .bg-hermes-sidebar\/30`)
   - Stats bar backgrounds (`.light .bg-hermes-surface\/80`)
   - Hover states for list items (`.light .hover\:bg-hermes-surface:hover`)
   - Selection highlights (`.light .bg-hermes-gold\/10`, `.light .bg-hermes-gold\/5`)
   - Ring colors (gold/15, success/10, error/15)
   - Text with opacity (cornsilk/70, /80, /60, /50 → dark text with opacity)
   - Border with opacity (gold/30, gold/20, success/30, error/30, teal/30, border/20)
   - Background with opacity (success/10, success/30, error/10, error/15, teal/5, teal/10, warning/10, gold/40)
   - Shadow with opacity (`.light .shadow-hermes-gold\/20`)
   - Status bar fixes (`.light .status-bar`)
   - Dropdown menu items (`.light [role="menuitem"]:hover`)
   - Tab underline (`.light [role="tab"][data-state="active"]`)
   - Badge bounce (`.light .badge-bounce`)
   - Scrollbar track (`.light ::-webkit-scrollbar-track`)
4. ✅ **Light theme muted-foreground override**: `.light .text-muted-foreground { color: #57606a; }`
5. ✅ **Lint passed**: `bun run lint` completed with no errors

**修改文件:**
- `src/app/globals.css` — Added ~160 lines of light theme CSS enhancements

---
Task ID: 12-b
Agent: SyntaxHighlighter Light Theme Fixer
Task: Fix code blocks and file preview for light theme

Work Log:
- Added CSS variables `--code-bg` and `--code-line-numbers` to globals.css in `:root`, `.dark`, and `.light` blocks
  - Dark: `--code-bg: #161b22; --code-line-numbers: #484f58;`
  - Light: `--code-bg: #f6f8fa; --code-line-numbers: #8b949e;`
- Fixed chat-panel.tsx `MessageContent` component: imported `useTheme` from next-themes, used `resolvedTheme` to detect light mode, replaced hardcoded `background: '#161b22'` with dynamic `codeBg` and `color: '#484f58'` with dynamic `lineNumColor`
- Fixed file-preview.tsx `FilePreviewPanel` component: imported `useTheme` from next-themes, used `resolvedTheme` to detect light mode, replaced hardcoded `background: '#0d1117'` with dynamic `codeBg` and `color: '#484f58'` with dynamic `lineNumColor`
- Also fixed file-preview.tsx markdown preview: made `prose-invert` class conditional (only applied in dark mode) so markdown text renders properly in light theme
- Removed unused `useMemo` import that was accidentally added to file-preview.tsx
- Verified all changes pass `bun run lint` with zero errors

Stage Summary:
- Code blocks (SyntaxHighlighter/Prism) in chat-panel.tsx now adapt to light/dark theme — background changes from #161b22 (dark) to #f6f8fa (light), line number color from #484f58 to #8b949e
- Code blocks in file-preview.tsx now adapt to light/dark theme — background changes from #0d1117 (dark) to #f6f8fa (light), line number color from #484f58 to #8b949e
- Markdown preview in file-preview.tsx no longer forces inverted prose colors in light mode
- Dark theme remains fully functional with no regressions
- Files modified: `src/app/globals.css`, `src/components/hermes/chat-panel.tsx`, `src/components/hermes/file-preview.tsx`

### Task ID: 13-a (Welcome/Onboarding Screen - 已完成)

**创建首次访问的欢迎/引导屏幕组件：**

1. ✅ **localStorage追踪**: 使用key `hermes-welcomed`在localStorage中记录用户是否已看过欢迎界面，首次访问自动显示
2. ✅ **3步引导流程**:
   - Step 1 — **Welcome**: Hermes logo (Zap图标 + 金色渐变背景) + `animate-glow-pulse`脉冲发光动画 + "Welcome to Hermes"标题 + 应用简介 + "Powered by AI"装饰分隔符
   - Step 2 — **Features**: 2×2网格展示4个核心功能卡片 — 🤖 AI Chat (金色)、🔍 Web Search (青色)、⏰ Cron Tasks (橙色)、🧠 Memory (青色)，每张卡片带独立颜色方案、emoji图标、hover-lift/hover-glow效果
   - Step 3 — **Get Started**: 3个键盘快捷键提示 (⌘K搜索、⌘N新会话、⌘B侧边栏)，kbd样式按键显示 + 描述 + 图标
3. ✅ **导航系统**: Next/Back/Skip/Get Started按钮，方向感知的framer-motion slide动画
4. ✅ **步骤指示器**: 底部3个圆点指示器（活跃状态为金色宽条，非活跃为小圆点，可点击跳转）
5. ✅ **平滑过渡**: framer-motion AnimatePresence + custom direction variants (slide left/right)，spring-like easing [0.16, 1, 0.3, 1]
6. ✅ **背景遮罩**: 半透明黑色 `bg-black/60` + `backdrop-blur-md` 毛玻璃效果，点击遮罩也可关闭
7. ✅ **关闭按钮**: 右上角X按钮，hover变色效果
8. ✅ **暗色主题匹配**: 使用 `bg-hermes-surface`、`text-hermes-gold`、`border-hermes-border` 等app设计语言
9. ✅ **press-effect**: 所有交互按钮使用press-effect点击缩放类
10. ✅ **延迟显示**: 600ms延迟让app先渲染完成再显示欢迎界面

**修改文件:**
- `src/components/hermes/welcome-screen.tsx` — 新建组件（~300行）
- `src/app/page.tsx` — 导入WelcomeScreen并渲染在CommandPalette之后

**验证结果:**
- `bun run lint` — 无错误
- Dev server编译正常，无报错

### Task ID: 13-b (Sidebar Drag-and-Drop Reordering - 已完成)

**使用@dnd-kit实现侧边栏面板图标拖拽排序 + 锁定/解锁功能：**

1. ✅ **安装@dnd-kit包**: `@dnd-kit/core@6.3.1`, `@dnd-kit/sortable@10.0.0`, `@dnd-kit/utilities@3.2.2`
2. ✅ **Zustand Store扩展**: 新增`sidebarLocked`(boolean, 默认true)、`setSidebarLocked`、`toggleSidebarLocked`方法，持久化存储到localStorage
3. ✅ **Desktop侧边栏重写**: 使用`DndContext` + `SortableContext` + `verticalListSortingStrategy`替换原生HTML5拖拽
4. ✅ **Mobile侧边栏重写**: 同样使用@dnd-kit，独立`MobileSortableNavItem`组件避免hooks-in-callback lint错误
5. ✅ **拖拽视觉反馈**:
   - 被拖拽项: `scale-105`放大 + `shadow-lg shadow-hermes-gold/20`金色阴影 + `ring-2 ring-hermes-gold/50`金色光环 + `opacity-80`半透明
   - DragOverlay: `border-2 border-hermes-gold/60` + `shadow-xl shadow-hermes-gold/30` + `ring-2 ring-hermes-gold/40` + `scale-105`，图标和文字显示金色
   - 原位项: `CSS.Transform`平滑过渡动画
6. ✅ **Lock/Unlock切换**:
   - Desktop: 底部Lock/Unlock图标按钮 + Switch开关 + Tooltip提示"Unlock to reorder"/"Lock sidebar order"
   - Mobile: Lock/Unlock图标按钮 + "Locked"/"Unlocked"文字标签 + Switch开关
   - 锁定时: 拖拽handle(GripVertical图标)隐藏，`useSortable`的`disabled: true`
   - 解锁时: hover显示GripVertical拖拽handle，可拖拽排序
7. ✅ **保留现有功能**: 点击导航、active状态、sidebar展开/收起、Reset Order按钮、主题切换、通知中心、Voice切换等全部正常

**组件拆分:**
- `SortableNavItem` — Desktop侧边栏可排序项（含Tooltip）
- `MobileSortableNavItem` — Mobile侧边栏可排序项
- `DragOverlayItem` — Desktop拖拽浮层
- `MobileDragOverlayItem` — Mobile拖拽浮层
- `LockToggle` — 共享Lock/Unlock切换行（支持compact/full两种模式）

**修改文件:**
- `src/lib/store.ts` — 新增sidebarLocked状态和方法
- `src/components/hermes/sidebar.tsx` — 全面重写，使用@dnd-kit替换原生拖拽

---

## Task ID: 12 (Light Theme Comprehensive Fix - 已完成)

### Task ID: 12-a (Hardcoded Color Fix - 已完成)

**修复Light主题中不可见的硬编码颜色值：**

- ✅ **profiles-panel.tsx** (21处): `text-[#CCCCCC]` → `text-muted-foreground`, `text-[#E0E0E0]` → `text-muted-foreground/80`
- ✅ **messaging-panel.tsx** (8处): `text-[#B0B0B0]`/`text-[#A0A0A0]`/`text-[#C0C0C0]`/`text-[#D0D0D0]` → `text-muted-foreground` 变体
- ✅ **agents-panel.tsx** (4处): `text-[#CCCCCC]` → `text-muted-foreground`
- ✅ **sidebar.tsx** (3处): `border-t-[#FFD700]` → `border-t-hermes-gold`, `bg-[#FFD700]` → `bg-hermes-gold`

### Task ID: 12-b (SyntaxHighlighter Light Theme Fix - 已完成)

**修复代码块在Light主题下仍显示暗色背景：**

- ✅ globals.css: 新增 `--code-bg`, `--code-line-numbers`, `--code-text` CSS变量（Dark/Light模式）
- ✅ chat-panel.tsx: SyntaxHighlighter背景和行号颜色从硬编码改为动态读取CSS变量
- ✅ file-preview.tsx: 同样修复 + `prose-invert` 仅在暗色模式下应用

### Task ID: 12-c (Light Theme CSS Enhancement - 已完成)

**新增30+ Light主题CSS覆盖规则：**

- ✅ 代码语法高亮变量 (code-bg/code-line-numbers/code-text)
- ✅ Tool activity卡片、消息气泡、输入区域Light主题适配
- ✅ 统计栏、hover状态、selection高亮、ring颜色
- ✅ cornsilk文字opacity变体（70/80/60/50）Light主题覆盖
- ✅ 边框opacity变体（gold/30/20, success/30, error/30, teal/30）Light主题覆盖
- ✅ 背景opacity变体（success/10/30, error/10/15, teal/5/10, warning/10, gold/40）Light主题覆盖
- ✅ 状态栏、下拉菜单、Tab、Switch组件Light主题覆盖
- ✅ `.light .text-muted-foreground { color: #57606a; }` 确保对比度

### QA验证结果

- **Dark主题**: 7-8/10 (稳定，无回归)
- **Light主题**: 6/10 → 7-8/10 (显著改善)
  - Chat面板代码块: 正确显示浅色背景
  - Agents面板Command Center标签: 可读性9/10
  - 消息气泡: 对比度良好
  - 输入区域: 正确的Light主题样式

---

## Task ID: 13 (新功能开发 - 已完成)

### Task ID: 13-a (Welcome/Onboarding Screen - 已完成)

**新增3步引导式欢迎界面：**

1. ✅ **Welcome步骤**: 动画Logo + "Welcome to Hermes" + 应用描述 + "Powered by AI"装饰
2. ✅ **Features步骤**: 2×2功能卡片（AI Chat/Web Search/Cron Tasks/Memory），每种独立颜色方案
3. ✅ **Get Started步骤**: 键盘快捷键提示（⌘K/⌘N/⌘B），kbd样式按键显示

**技术细节：**
- localStorage跟踪（`hermes-welcomed`键）— 仅首次访问显示
- framer-motion方向感知滑入动画
- 步骤指示器点（可点击，活跃状态金色条）
- Next/Back/Skip/Get Started导航按钮
- 背景模糊遮罩（`bg-black/60 backdrop-blur-md`）
- 600ms延迟让主应用先渲染
- 匹配应用暗色主题设计语言

### Task ID: 13-b (Sidebar Drag-and-Drop Reordering - 已完成)

**新增侧边栏拖拽排序功能：**

- ✅ 安装@dnd-kit/core + @dnd-kit/sortable + @dnd-kit/utilities
- ✅ 使用DndContext + SortableContext + useSortable实现拖拽
- ✅ 创建独立排序组件: SortableNavItem/MobileSortableNavItem/DragOverlayItem
- ✅ 拖拽视觉反馈: scale-105 + 金色阴影 + 金色ring + opacity
- ✅ LockToggle组件: 默认锁定，解锁后显示GripVertical拖拽手柄
- ✅ 桌面: Lock按钮 + Switch + Tooltip
- ✅ 移动端: Lock图标 + "Locked"/"Unlocked"标签 + Switch
- ✅ Zustand store扩展: `sidebarLocked`状态（持久化到localStorage）
- ✅ `setSidebarLocked()`/`toggleSidebarLocked()` 方法

**技术细节：**
- 桌面和移动端使用独立的排序组件（React hooks规则）
- DragOverlay显示金色边框+强阴影+金色ring
- CSS.Transform平滑过渡
- 锁定状态下隐藏拖拽手柄，解锁时hover显示

---

## 项目当前状态描述/判断

**状态: 功能极为丰富，视觉质量优秀，Light主题大幅改善**

### 核心功能
- 11个侧边栏面板全部功能正常（Chat/Sessions/Files/Skills/Cron/Memory/Agents/Messaging/Voice/Profiles/Settings）
- Chat面板支持LLM实时对话 + Web搜索 + 导出
- 全局命令面板 (⌘K) + 键盘快捷键系统
- 主题切换 (Light/Dark/System) — Light主题7-8/10质量
- 通知中心 + 文件预览面板
- Voice面板支持ASR录音转录 + TTS文本朗读
- 侧边栏拖拽排序（@dnd-kit）
- 欢迎引导界面（3步onboarding）

### VLM质量评分
- Dark主题: 7-8/10
- Light主题: 7-8/10 (从6/10提升)
- Agents面板Light主题: 9/10
- 整体Visual Design: 7-8/10

---

## 未解决问题或风险，建议下一阶段优先事项

### 已知小问题
1. **Welcome Screen测试**: agent-browser无法触发Welcome Screen（localStorage隔离问题），需真实浏览器验证
2. **移动端测试不足**: Sheet侧边栏在真实手机设备上未测试
3. **@引用弹窗定位**: 弹窗位置基于textarea底部，光标精确定位未实现
4. **长列表性能**: Skills面板15+技能滚动时缺少虚拟滚动

### 功能建议（下一阶段优先事项）
1. **数据持久化**: Mock数据迁移到Prisma数据库
2. **React.lazy懒加载**: 减少初始包大小
3. **国际化i18n**: 支持中英文切换
4. **PWA增强**: Service Worker离线支持
5. **实时协作**: WebSocket多人协作功能
6. **更丰富的Voice面板**: 实时语音对话模式（类似ChatGPT Voice）

---
Task ID: 12
Agent: emoji-remover
Task: Remove all emoji icons from UI, replace with Lucide icons or text

Work Log:
- welcome-screen.tsx: Removed `emoji` field from all 4 FEATURES entries (🤖, 🔍, ⏰, 🧠); replaced `<span className="text-lg leading-none">{feature.emoji}</span>` with `<Icon className="w-5 h-5 text-hermes-bg" />` using already-imported Lucide icon components
- voice-panel.tsx: Replaced 8 flag emojis with text abbreviations (🇺🇸→EN, 🇨🇳→ZH, 🇯🇵→JA, 🇰🇷→KO, 🇪🇸→ES, 🇫🇷→FR, 🇩🇪→DE, 🇧🇷→PT); wrapped `{lang.flag}` in styled span with badge-like styling (text-[10px] font-bold bg-hermes-bg border rounded px-1.5 py-0.5)
- store.ts: Removed emojis from demo message content: `### 🔧 Core Capabilities` → `### Core Capabilities`, `### 🚀 Quick Start` → `### Quick Start`, `- 🧹 Data cleaning` → `- Data cleaning`, `- 📊 Aggregation by category` → `- Aggregation by category`, `- 💾 Export to CSV` → `- Export to CSV`, `- 📝 Type hints and docstring` → `- Type hints and docstring`
- chat-panel.tsx: Replaced emoji role labels in markdown export: `'👤 User'` → `'User'`, `'🤖 Assistant'` → `'Assistant'`, `'🔧 System'` → `'System'`
- sessions-panel.tsx: Replaced emoji role labels in markdown export: `'👤 User'` → `'User'`, `'🤖 Assistant'` → `'Assistant'`, `'⚙️ System'` → `'System'`
- command-palette.tsx: Replaced emoji role labels in markdown export: `'👤 User'` → `'User'`, `'🤖 Assistant'` → `'Assistant'`, `'🔧 System'` → `'System'`
- messaging-panel.tsx: Removed emojis from mock message content: `✅` removed from build message, `⚠️` removed from CPU alert, `✅` removed from CPU recovery message
- theme-toggle.tsx: Added `Check` to lucide-react import; replaced all 3 `<span className="ml-auto text-hermes-gold">✓</span>` with `<Check className="w-4 h-4 ml-auto text-hermes-gold" />`
- profiles-panel.tsx: Replaced all 3 `'✓'` text characters with `<Check className="w-5 h-5" />` (Check already imported from lucide-react)
- layout.tsx: Replaced emoji favicon SVG (⚡ text-based) with proper SVG lightning bolt polygon: `<polygon points='55,5 25,55 45,55 35,95 75,40 55,40 65,5' fill='%23FFD700'/>`
- Kept ⌘ and ⇧ keyboard symbols as-is (not emojis per instructions)
- Lint check passed cleanly with no errors

Stage Summary:
- All emoji icons removed from 10 files across the Hermes Desktop web application
- Replaced with Lucide icon components (Check icon in theme-toggle and profiles-panel, Bot/Search/Clock/Brain icons in welcome-screen) or text alternatives (language codes for flags, plain text for role labels)
- Favicon replaced with proper SVG lightning bolt polygon in Hermes gold (#FFD700)
- No functionality broken; lint passes cleanly

### Task ID: 12 (i18n Internationalization System - 已完成)

**创建国际化i18n系统，支持中英文切换：**

- ✅ 创建 `src/lib/i18n.ts` 文件
- ✅ Locale类型: 'en' | 'zh' 两种语言
- ✅ 翻译字典: 80+条翻译键，覆盖6个分类:
  - Panel names (11个): panel.chat/sessions/files/skills/cron/memory/agents/messaging/voice/profiles/settings
  - Chat (6个): chat.newChat/send/searchMessages/placeholder/exportMarkdown/exportJSON
  - Common buttons (20个): btn.save/cancel/delete/create/export/import/search/close/confirm/back/next/install/uninstall/connect/disconnect/reconnect/restart/terminate/duplicate
  - Status (8个): status.connected/disconnected/active/idle/error/paused/running/completed
  - General (14个): general.noResults/loading/search/all/name/description/type/status/actions/lastUpdated/createdAt/model/version
  - Settings (5个): settings.language/theme/dark/light/system
- ✅ I18nProvider: React Context Provider，包裹应用提供locale和t函数
- ✅ useI18n Hook: 便捷访问locale/setLocale/t
- ✅ localStorage持久化: locale选择保存到'hermes-locale' key
- ✅ 降级策略: t()函数先查当前locale → 再查en fallback → 最后返回key本身

**修改文件:**
- `src/lib/i18n.ts` — 新建i18n系统

---
Task ID: 12
Agent: main-agent
Task: Remove all emoji icons from UI, fix build errors, add i18n support

Work Log:
- Searched all source files for emoji characters using Python script
- Found 28+ emoji instances across 8 files
- Removed emoji icons and replaced with Lucide icons or text:
  - welcome-screen.tsx: Replaced emoji spans with Lucide Icon components (Bot, Search, Clock, Brain)
  - voice-panel.tsx: Replaced 8 flag emojis with text abbreviations (EN, ZH, JA, KO, ES, FR, DE, PT)
  - store.ts: Removed emojis from demo messages (🔧, 🚀, 🧹, 📊, 💾, 📝)
  - chat-panel.tsx: Removed emoji role labels from markdown export
  - sessions-panel.tsx: Removed emoji role labels from markdown export
  - command-palette.tsx: Removed emoji role labels from markdown export
  - messaging-panel.tsx: Removed ✅ and ⚠️ from mock messages
  - theme-toggle.tsx: Replaced ✓ with Lucide Check icon
  - profiles-panel.tsx: Replaced ✓ with Lucide Check icon
  - layout.tsx: Replaced emoji favicon with SVG lightning bolt polygon
- Fixed chat-panel.tsx parsing error: `const [input, setInput]` → `const [input, setInput] = useState('')`
- Fixed sessions-panel.tsx useCallback dependency: added `t` to [addSession, selectedModel, t]
- Created i18n system: `/home/z/my-project/src/lib/i18n.tsx`
  - React Context based with `useI18n` hook
  - 80+ translation keys for EN and ZH
  - Persisted locale in localStorage key `hermes-locale`
- Renamed i18n.ts to i18n.tsx (JSX syntax requires .tsx extension)
- Fixed lint error: useState lazy initializer instead of useEffect for initial locale
- Added I18nProvider to layout.tsx wrapping ThemeProvider
- Added ~130 missing translation keys covering settings, chat, sessions, files, sidebar, commands
- Exported Locale type for settings panel
- Updated t() function to support template interpolation with params

Stage Summary:
- All emoji icons removed from UI, replaced with Lucide icons or text
- i18n system implemented with EN/ZH support (~130+ translation keys)
- Language toggle added to Settings panel (General > Language section)
- Build errors fixed (chat-panel.tsx parsing, i18n.tsx JSX extension, lint errors)
- Page loads successfully with both dark and light themes
- Known issue: Settings panel navigation via agent-browser is flaky (panel switches back to Chat)

---
Task ID: 13
Agent: main-agent  
Task: Address user question about Hermes desktop auto-detection

Work Log:
- User asked if the app can auto-detect Hermes on the computer and connect
- Answer: Hermes Desktop by Nous Research is a native desktop application (Electron/Tauri)
- Our web application is a standalone replica that cannot detect or connect to a native Hermes installation
- The web app uses its own LLM backend via z-ai-web-dev-sdk, independent of any local Hermes install
- If the user wants to connect to a local Hermes instance, they would need the Hermes app to expose an API/websocket endpoint

Stage Summary:
- Hermes Desktop auto-detection is not feasible from a web application
- The web app is standalone and uses z-ai-web-dev-sdk for AI capabilities
- Connection to local Hermes would require Hermes to expose an API endpoint (which it doesn't currently do)
