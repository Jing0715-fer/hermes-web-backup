'use client'

import { createContext, useContext, useState, useCallback, useEffect, type ReactNode } from 'react'

export type Locale = 'en' | 'zh'

const STORAGE_KEY = 'hermes-locale'

// ─── Translations ──────────────────────────────────────────────────────────────

export const translations: Record<Locale, Record<string, string>> = {
  en: {
    // Sidebar panel names
    'panel.chat': 'Chat',
    'panel.sessions': 'Sessions',
    'panel.files': 'File Browser',
    'panel.skills': 'Skills',
    'panel.cron': 'Cron',
    'panel.memory': 'Memory',
    'panel.agents': 'Agents',
    'panel.messaging': 'Messaging',
    'panel.voice': 'Voice',
    'panel.profiles': 'Profiles',
    'panel.settings': 'Settings',

    // Status bar
    'status.connected': 'Connected',
    'status.disconnected': 'Disconnected',
    'status.streaming': 'Streaming',
    'status.sessions': '{count} session{plural}',
    'status.session': '1 session',

    // Chat panel
    'chat.newChat': 'New Chat',
    'chat.send': 'Send',
    'chat.searchMessages': 'Search Messages',
    'chat.searchPlaceholder': 'Search messages...',
    'chat.inputPlaceholder': 'Type a message... (Shift+Enter for new line)',
    'chat.noMessages': 'No messages yet',
    'chat.startConversation': 'Start a conversation or type /search to search the web',
    'chat.error': 'Sorry, I encountered an error. Please check your API configuration in Settings and try again.',
    'chat.regenerate': 'Regenerating response...',
    'chat.regenerateDesc': 'The AI will generate a new response.',
    'chat.copy': 'Copy',
    'chat.regenerateBtn': 'Regenerate',
    'chat.goodResponse': 'Good response',
    'chat.badResponse': 'Bad response',
    'chat.searching': 'searching...',
    'chat.results': '{count} results',
    'chat.input': 'Input',
    'chat.output': 'Output',
    'chat.reference': 'Reference',
    'chat.model': 'Model',
    'chat.getStarted': 'Get Started',
    'chat.explore': 'Explore',
    'chat.writeScript': 'Write a Python script',
    'chat.searchAI': '/search AI news today',
    'chat.analyzeFiles': 'Analyze my project files',
    'chat.runCommand': 'Run a terminal command',
    'chat.createCron': 'Create a cron job',
    'chat.searchTrends': '/search latest tech trends',

    // Common buttons
    'btn.save': 'Save',
    'btn.cancel': 'Cancel',
    'btn.delete': 'Delete',
    'btn.create': 'Create',
    'btn.export': 'Export',
    'btn.import': 'Import',
    'btn.search': 'Search',
    'btn.reset': 'Reset',
    'btn.add': 'Add',
    'btn.new': 'New',
    'btn.install': 'Install',
    'btn.done': 'Done',
    'btn.select': 'Select',
    'btn.close': 'Close',
    'btn.back': 'Back',
    'btn.next': 'Next',
    'btn.skip': 'Skip',
    'btn.show': 'Show',
    'btn.hide': 'Hide',
    'btn.testConnection': 'Test Connection',

    // Settings panel
    'settings.title': 'Settings',
    'settings.providers': 'Providers',
    'settings.models': 'Models',
    'settings.tools': 'Tools',
    'settings.credentials': 'Credentials',
    'settings.mcp': 'MCP',
    'settings.gateway': 'Gateway',
    'settings.general': 'General',
    'settings.appearance': 'Appearance',
    'settings.language': 'Language',
    'settings.theme': 'Theme',
    'settings.dark': 'Dark',
    'settings.light': 'Light',
    'settings.system': 'System',
    'settings.notifications': 'Notifications',
    'settings.chatSettings': 'Chat',
    'settings.advanced': 'Advanced',
    'settings.dangerZone': 'Danger Zone',
    'settings.apiKey': 'API Key',
    'settings.baseUrl': 'Base URL',
    'settings.connected': 'Connected',
    'settings.notConfigured': 'Not configured',
    'settings.set': 'Set',
    'settings.missing': 'Missing',
    'settings.resetToDefaults': 'Settings have been reset to defaults',
    'settings.exported': 'Settings exported',
    'settings.selectModel': 'Select the default model for chat interactions.',
    'settings.toggleTools': 'Toggle tools on/off to control agent capabilities.',
    'settings.apiKeysSecrets': 'API Keys & Secrets',
    'settings.apiKeysDesc': 'Manage your API keys and secrets securely. Keys are stored locally and never sent to external servers.',
    'settings.mcpDesc': 'Model Context Protocol servers for extended capabilities.',
    'settings.addMcpServer': 'Add MCP Server',
    'settings.gatewayConfig': 'Gateway Configuration',
    'settings.localGateway': 'Local Gateway',
    'settings.active': 'Active',
    'settings.disabled': 'Disabled',
    'settings.remoteGateway': 'Remote Gateway',
    'settings.configureRemote': 'Configure Remote',
    'settings.cronAlerts': 'Cron Job Alerts',
    'settings.cronAlertsDesc': 'Notify when scheduled tasks complete',
    'settings.agentStatus': 'Agent Status Changes',
    'settings.agentStatusDesc': 'Alert when agents go idle or error',
    'settings.skillUpdates': 'Skill Updates',
    'settings.skillUpdatesDesc': 'Alert when skills have updates',
    'settings.soundEffects': 'Sound Effects',
    'settings.soundEffectsDesc': 'Play sounds for notifications',
    'settings.streamingMode': 'Streaming Mode',
    'settings.streamingModeDesc': 'Stream responses token by token',
    'settings.autoSave': 'Auto-save Sessions',
    'settings.autoSaveDesc': 'Automatically save chat history',
    'settings.toolTransparency': 'Tool Transparency',
    'settings.toolTransparencyDesc': 'Show tool activity in chat',
    'settings.codeLineNumbers': 'Code Block Line Numbers',
    'settings.codeLineNumbersDesc': 'Show line numbers in code blocks',
    'settings.developerMode': 'Developer Mode',
    'settings.developerModeDesc': 'Show debug info and raw API responses',
    'settings.telemetry': 'Telemetry',
    'settings.telemetryDesc': 'Send anonymous usage data',
    'settings.installApp': 'Install App',
    'settings.installAppDesc': 'Install Hermes as a desktop app for offline support',
    'settings.appInstalled': 'App Installed',
    'settings.appInstalledDesc': 'Hermes is installed as a desktop app',
    'settings.dataDirectory': 'Data Directory',
    'settings.version': 'Version',
    'settings.build': 'Build',
    'settings.clearChatHistory': 'Clear All Chat History',
    'settings.resetAllSettings': 'Reset All Settings',

    // Sidebar
    'sidebar.unlockToReorder': 'Unlock to reorder',
    'sidebar.lockSidebarOrder': 'Lock sidebar order',
    'sidebar.locked': 'Locked',
    'sidebar.edit': 'Edit',
    'sidebar.unlocked': 'Unlocked',
    'sidebar.voiceOn': 'Voice On',
    'sidebar.voiceOff': 'Voice Off',
    'sidebar.voice': 'Voice',
    'sidebar.resetOrder': 'Reset Order',
    'sidebar.commandPalette': 'Command Palette (⌘K)',

    // Sessions panel
    'sessions.title': 'Sessions',
    'sessions.searchPlaceholder': 'Search sessions, tags, models...',
    'sessions.new': 'New',
    'sessions.sessions': 'Sessions',
    'sessions.messages': 'Messages',
    'sessions.active': 'Active',
    'sessions.noSessions': 'No sessions yet',
    'sessions.startNew': 'Start a new conversation to see it appear here',
    'sessions.createSession': 'Create Session',
    'sessions.noMatching': 'No matching sessions',
    'sessions.adjustSearch': 'Try adjusting your search or filters',
    'sessions.clearSearch': 'Clear Search',
    'sessions.deleteSession': 'Delete Session',
    'sessions.deleteConfirm': 'Are you sure you want to delete "{name}"? All messages will be lost. This action cannot be undone.',
    'sessions.rename': 'Rename',
    'sessions.pinToTop': 'Pin to Top',
    'sessions.unpin': 'Unpin',
    'sessions.manageTags': 'Manage Tags',
    'sessions.viewDetails': 'View Details',
    'sessions.exportMarkdown': 'Export Markdown',
    'sessions.currentlyActive': 'Currently Active',
    'sessions.updated': 'Updated',
    'sessions.created': 'Created',
    'sessions.tags': 'Tags',
    'sessions.batchSelect': 'Batch select sessions',
    'sessions.exitBatch': 'Exit batch mode',
    'sessions.selected': '{count} selected',
    'sessions.selectAll': 'Select all',
    'sessions.deleteAll': 'Delete All ({count})',
    'sessions.pinnedSessions': '{count} pinned session{plural}',

    // Files panel
    'files.title': 'File Browser',
    'files.newFile': 'New File',
    'files.newFolder': 'New Folder',
    'files.upload': 'Upload',
    'files.searchFiles': 'Search files...',
    'files.noFilesFound': 'No files found for "{query}"',
    'files.filesFound': '{count} file{plural} found',
    'files.createFile': 'Create New File',
    'files.createFolder': 'Create New Folder',
    'files.enterName': 'Enter the name for the new {type}.',
    'files.deleteFile': 'Delete File',
    'files.deleteConfirm': 'Are you sure you want to delete {name}? This action cannot be undone.',
    'files.pathCopied': 'Path copied',
    'files.downloadStarted': 'Download started',
    'files.fileDeleted': 'File deleted',
    'files.fileCreated': 'File created',
    'files.folderCreated': 'Folder created',
    'files.fileUploaded': 'File uploaded',
    'files.filesRefreshed': 'Files refreshed',
    'files.copyPath': 'Copy Path',
    'files.download': 'Download',
    'files.delete': 'Delete',
    'files.previewHint': 'Click a file to preview • Use @file in chat to reference • Hover for actions',

    // Command palette
    'command.title': 'Hermes Command Palette',
    'command.placeholder': 'Type a command or search...',
    'command.noResults': 'No results found.',
    'command.navigation': 'Navigation',
    'command.actions': 'Actions',
    'command.export': 'Export',
    'command.tools': 'Tools',
    'command.keyboardShortcuts': 'Keyboard Shortcuts',

    // Welcome screen
    'welcome.title': 'Welcome to Hermes',
    'welcome.description': 'Your AI-powered desktop assistant. Chat, search the web, automate tasks, and build persistent knowledge — all in one place.',
    'welcome.whatCanDo': 'What Hermes Can Do',
    'welcome.powerfulFeatures': 'Powerful features at your fingertips',
    'welcome.quickTips': 'Quick Tips',
    'welcome.keyboardShortcuts': 'Keyboard shortcuts to get you moving fast',
    'welcome.readyStart': 'Ready to start? Click Get Started below',
    'welcome.getStarted': 'Get Started',
    'welcome.aiChat': 'AI Chat',
    'welcome.aiChatDesc': 'Talk to Hermes with real-time streaming',
    'welcome.webSearch': 'Web Search',
    'welcome.webSearchDesc': 'Search the web from within your chat',
    'welcome.cronTasks': 'Cron Tasks',
    'welcome.cronTasksDesc': 'Schedule automated tasks',
    'welcome.memory': 'Memory',
    'welcome.memoryDesc': 'Persistent knowledge across sessions',
    'welcome.openSearch': 'Open search & command palette',
    'welcome.startNewChat': 'Start a new chat session',
    'welcome.toggleSidebar': 'Toggle the sidebar',
    'welcome.poweredByAI': 'Powered by AI',

    // Language names
    'lang.en': 'English',
    'lang.zh': '中文',
    'lang.label': 'Language',

    // Chat panel extended
    'chat.dropFiles': 'Drop files here',
    'chat.dropFilesDesc': 'Files will be attached to your message',
    'chat.searchInConversation': 'Search in conversation...',
    'chat.noMatches': 'No matches',
    'chat.contextReference': 'Context Reference',
    'chat.attachFile': 'Attach File',
    'chat.exportMarkdown': 'Export as Markdown',
    'chat.exportMarkdownDesc': '.md file',
    'chat.exportJSON': 'Export as JSON',
    'chat.exportJSONDesc': '.json file',
    'chat.previewRail': 'Preview Rail',
    'chat.noMessagesExport': 'No messages to export',
    'chat.chatExport': 'Chat Export',
    'chat.exportedMd': 'Chat exported as Markdown',
    'chat.exportedJson': 'Chat exported as JSON',
    'chat.searchFailed': 'Web search failed. Please try again.',
    'chat.fileAttached': '{count} file{plural} attached',
    'chat.ofMatch': '{current} of {total}',

    // Sessions panel extended
    'sessions.sortUpdatedAt': 'Last Updated',
    'sessions.sortCreatedAt': 'Created',
    'sessions.sortName': 'Name',
    'sessions.sortMessageCount': 'Message Count',
    'sessions.msgs': 'msgs',
    'sessions.doubleClickRename': 'Double-click to rename',

    // Command palette extended
    'command.goToChat': 'Go to Chat',
    'command.goToSessions': 'Go to Sessions',
    'command.goToFiles': 'Go to File Browser',
    'command.goToSkills': 'Go to Skills',
    'command.goToCron': 'Go to Cron',
    'command.goToMemory': 'Go to Memory',
    'command.goToAgents': 'Go to Agents',
    'command.goToMessaging': 'Go to Messaging',
    'command.goToProfiles': 'Go to Profiles',
    'command.goToSettings': 'Go to Settings',
    'command.newChatSession': 'New Chat Session',
    'command.toggleSidebar': 'Toggle Sidebar',
    'command.toggleVoice': '{action} Voice',
    'command.enable': 'Enable',
    'command.disable': 'Disable',
    'command.togglePreview': 'Toggle Preview Rail',
    'command.installApp': 'Install App',
    'command.installAppDesc': 'Install Hermes as a desktop app',
    'command.exportMd': 'Export Chat as Markdown',
    'command.exportMdDesc': 'Download current conversation as .md file',
    'command.exportJson': 'Export Chat as JSON',
    'command.exportJsonDesc': 'Download current conversation as .json file',
    'command.webSearch': 'Web Search',
    'command.webSearchDesc': 'Search the web for information',
    'command.openTerminal': 'Open Terminal',
    'command.openTerminalDesc': 'Execute terminal commands',
    'command.codeGen': 'Code Generation',
    'command.codeGenDesc': 'Generate code from description',
    'command.fileEditor': 'File Editor',
    'command.fileEditorDesc': 'Read and write files',
    'command.browseWeb': 'Browse Web',
    'command.browseWebDesc': 'Navigate and interact with web pages',
    'command.noMessagesExport': 'No messages to export',
    'command.newSessionCreated': 'New session created',
    'command.chatExportedMd': 'Chat exported as Markdown',
    'command.chatExportedJson': 'Chat exported as JSON',

    // Welcome screen extended
    'welcome.skip': 'Skip',
    'welcome.back': 'Back',
    'welcome.next': 'Next',

    // Files panel extended
    'files.newFileDialog': 'Create New File',
    'files.newFolderDialog': 'Create New Folder',
    'files.enterNameFile': 'Enter the name for the new file.',
    'files.enterNameFolder': 'Enter the name for the new folder.',
    'files.createFileBtn': 'Create File',
    'files.createFolderBtn': 'Create Folder',
    'files.filesRefreshed': 'Files refreshed',
    'files.noFilesSearch': 'No files found for "{query}"',
    'files.filesFoundCount': '{count} file{plural} found',
    'files.clearSearch': 'Clear Search',
    'files.sortNameAsc': 'Name (A\u2013Z)',
    'files.sortNameDesc': 'Name (Z\u2013A)',
    'files.sortSizeDesc': 'Size (Largest)',
    'files.sortSizeAsc': 'Size (Smallest)',
    'files.sortModifiedNew': 'Modified (Newest)',
    'files.sortModifiedOld': 'Modified (Oldest)',
    'files.sortType': 'Type (Folders first)',

    // Empty states / errors
    'error.general': 'Something went wrong',
    'error.retry': 'Please try again',
    'empty.noData': 'No data available',
  },

  zh: {
    // Sidebar panel names
    'panel.chat': '聊天',
    'panel.sessions': '会话',
    'panel.files': '文件浏览',
    'panel.skills': '技能',
    'panel.cron': '定时任务',
    'panel.memory': '记忆',
    'panel.agents': '代理',
    'panel.messaging': '消息',
    'panel.voice': '语音',
    'panel.profiles': '配置',
    'panel.settings': '设置',

    // Status bar
    'status.connected': '已连接',
    'status.disconnected': '已断开',
    'status.streaming': '输出中',
    'status.sessions': '{count} 个会话',
    'status.session': '1 个会话',

    // Chat panel
    'chat.newChat': '新聊天',
    'chat.send': '发送',
    'chat.searchMessages': '搜索消息',
    'chat.searchPlaceholder': '搜索消息...',
    'chat.inputPlaceholder': '输入消息...（Shift+Enter 换行）',
    'chat.noMessages': '暂无消息',
    'chat.startConversation': '开始对话或输入 /search 搜索网络',
    'chat.error': '抱歉，遇到了错误。请检查设置中的 API 配置后重试。',
    'chat.regenerate': '正在重新生成回复...',
    'chat.regenerateDesc': 'AI 将生成新的回复。',
    'chat.copy': '复制',
    'chat.regenerateBtn': '重新生成',
    'chat.goodResponse': '好的回复',
    'chat.badResponse': '差的回复',
    'chat.searching': '搜索中...',
    'chat.results': '{count} 条结果',
    'chat.input': '输入',
    'chat.output': '输出',
    'chat.reference': '引用',
    'chat.model': '模型',
    'chat.getStarted': '开始使用',
    'chat.explore': '探索',
    'chat.writeScript': '编写 Python 脚本',
    'chat.searchAI': '/search 搜索 AI 新闻',
    'chat.analyzeFiles': '分析项目文件',
    'chat.runCommand': '运行终端命令',
    'chat.createCron': '创建定时任务',
    'chat.searchTrends': '/search 搜索最新技术趋势',

    // Common buttons
    'btn.save': '保存',
    'btn.cancel': '取消',
    'btn.delete': '删除',
    'btn.create': '创建',
    'btn.export': '导出',
    'btn.import': '导入',
    'btn.search': '搜索',
    'btn.reset': '重置',
    'btn.add': '添加',
    'btn.new': '新建',
    'btn.install': '安装',
    'btn.done': '完成',
    'btn.select': '选择',
    'btn.close': '关闭',
    'btn.back': '返回',
    'btn.next': '下一步',
    'btn.skip': '跳过',
    'btn.show': '显示',
    'btn.hide': '隐藏',
    'btn.testConnection': '测试连接',

    // Settings panel
    'settings.title': '设置',
    'settings.providers': '提供商',
    'settings.models': '模型',
    'settings.tools': '工具',
    'settings.credentials': '凭证',
    'settings.mcp': 'MCP',
    'settings.gateway': '网关',
    'settings.general': '通用',
    'settings.appearance': '外观',
    'settings.language': '语言',
    'settings.theme': '主题',
    'settings.dark': '深色',
    'settings.light': '浅色',
    'settings.system': '系统',
    'settings.notifications': '通知',
    'settings.chatSettings': '聊天',
    'settings.advanced': '高级',
    'settings.dangerZone': '危险操作',
    'settings.apiKey': 'API 密钥',
    'settings.baseUrl': '基础 URL',
    'settings.connected': '已连接',
    'settings.notConfigured': '未配置',
    'settings.set': '已设置',
    'settings.missing': '缺失',
    'settings.resetToDefaults': '设置已重置为默认值',
    'settings.exported': '设置已导出',
    'settings.selectModel': '选择聊天交互的默认模型。',
    'settings.toggleTools': '开启/关闭工具以控制代理能力。',
    'settings.apiKeysSecrets': 'API 密钥和密钥',
    'settings.apiKeysDesc': '安全管理您的 API 密钥。密钥仅存储在本地，不会发送到外部服务器。',
    'settings.mcpDesc': '模型上下文协议服务器，用于扩展功能。',
    'settings.addMcpServer': '添加 MCP 服务器',
    'settings.gatewayConfig': '网关配置',
    'settings.localGateway': '本地网关',
    'settings.active': '活跃',
    'settings.disabled': '已禁用',
    'settings.remoteGateway': '远程网关',
    'settings.configureRemote': '配置远程',
    'settings.cronAlerts': '定时任务提醒',
    'settings.cronAlertsDesc': '计划任务完成时通知',
    'settings.agentStatus': '代理状态变更',
    'settings.agentStatusDesc': '代理空闲或出错时提醒',
    'settings.skillUpdates': '技能更新',
    'settings.skillUpdatesDesc': '技能有更新时提醒',
    'settings.soundEffects': '音效',
    'settings.soundEffectsDesc': '通知时播放声音',
    'settings.streamingMode': '流式模式',
    'settings.streamingModeDesc': '逐 token 流式返回响应',
    'settings.autoSave': '自动保存会话',
    'settings.autoSaveDesc': '自动保存聊天历史',
    'settings.toolTransparency': '工具透明度',
    'settings.toolTransparencyDesc': '在聊天中显示工具活动',
    'settings.codeLineNumbers': '代码块行号',
    'settings.codeLineNumbersDesc': '在代码块中显示行号',
    'settings.developerMode': '开发者模式',
    'settings.developerModeDesc': '显示调试信息和原始 API 响应',
    'settings.telemetry': '遥测',
    'settings.telemetryDesc': '发送匿名使用数据',
    'settings.installApp': '安装应用',
    'settings.installAppDesc': '将 Hermes 安装为桌面应用以支持离线使用',
    'settings.appInstalled': '应用已安装',
    'settings.appInstalledDesc': 'Hermes 已安装为桌面应用',
    'settings.dataDirectory': '数据目录',
    'settings.version': '版本',
    'settings.build': '构建',
    'settings.clearChatHistory': '清除所有聊天记录',
    'settings.resetAllSettings': '重置所有设置',

    // Sidebar
    'sidebar.unlockToReorder': '解锁以重新排序',
    'sidebar.lockSidebarOrder': '锁定侧边栏顺序',
    'sidebar.locked': '已锁定',
    'sidebar.edit': '编辑',
    'sidebar.unlocked': '已解锁',
    'sidebar.voiceOn': '语音已开启',
    'sidebar.voiceOff': '语音已关闭',
    'sidebar.voice': '语音',
    'sidebar.resetOrder': '重置顺序',
    'sidebar.commandPalette': '命令面板 (⌘K)',

    // Sessions panel
    'sessions.title': '会话',
    'sessions.searchPlaceholder': '搜索会话、标签、模型...',
    'sessions.new': '新建',
    'sessions.sessions': '会话',
    'sessions.messages': '消息',
    'sessions.active': '活跃',
    'sessions.noSessions': '暂无会话',
    'sessions.startNew': '开始新对话后将在此显示',
    'sessions.createSession': '创建会话',
    'sessions.noMatching': '没有匹配的会话',
    'sessions.adjustSearch': '请尝试调整搜索条件',
    'sessions.clearSearch': '清除搜索',
    'sessions.deleteSession': '删除会话',
    'sessions.deleteConfirm': '确定要删除"{name}"吗？所有消息将丢失。此操作无法撤销。',
    'sessions.rename': '重命名',
    'sessions.pinToTop': '置顶',
    'sessions.unpin': '取消置顶',
    'sessions.manageTags': '管理标签',
    'sessions.viewDetails': '查看详情',
    'sessions.exportMarkdown': '导出 Markdown',
    'sessions.currentlyActive': '当前活跃',
    'sessions.updated': '更新时间',
    'sessions.created': '创建时间',
    'sessions.tags': '标签',
    'sessions.batchSelect': '批量选择会话',
    'sessions.exitBatch': '退出批量模式',
    'sessions.selected': '已选 {count} 项',
    'sessions.selectAll': '全选',
    'sessions.deleteAll': '删除全部 ({count})',
    'sessions.pinnedSessions': '{count} 个置顶会话',

    // Files panel
    'files.title': '文件浏览',
    'files.newFile': '新建文件',
    'files.newFolder': '新建文件夹',
    'files.upload': '上传',
    'files.searchFiles': '搜索文件...',
    'files.noFilesFound': '未找到与"{query}"匹配的文件',
    'files.filesFound': '找到 {count} 个文件',
    'files.createFile': '创建新文件',
    'files.createFolder': '创建新文件夹',
    'files.enterName': '输入新{type}的名称。',
    'files.deleteFile': '删除文件',
    'files.deleteConfirm': '确定要删除 {name} 吗？此操作无法撤销。',
    'files.pathCopied': '路径已复制',
    'files.downloadStarted': '下载已开始',
    'files.fileDeleted': '文件已删除',
    'files.fileCreated': '文件已创建',
    'files.folderCreated': '文件夹已创建',
    'files.fileUploaded': '文件已上传',
    'files.filesRefreshed': '文件已刷新',
    'files.copyPath': '复制路径',
    'files.download': '下载',
    'files.delete': '删除',
    'files.previewHint': '点击文件预览 • 在聊天中使用 @file 引用 • 悬停查看操作',

    // Command palette
    'command.title': 'Hermes 命令面板',
    'command.placeholder': '输入命令或搜索...',
    'command.noResults': '未找到结果。',
    'command.navigation': '导航',
    'command.actions': '操作',
    'command.export': '导出',
    'command.tools': '工具',
    'command.keyboardShortcuts': '键盘快捷键',

    // Welcome screen
    'welcome.title': '欢迎使用 Hermes',
    'welcome.description': '您的 AI 驱动的桌面助手。聊天、搜索网络、自动化任务和构建持久知识——一站式完成。',
    'welcome.whatCanDo': 'Hermes 能做什么',
    'welcome.powerfulFeatures': '强大功能触手可及',
    'welcome.quickTips': '快速提示',
    'welcome.keyboardShortcuts': '让您快速上手的键盘快捷键',
    'welcome.readyStart': '准备好了？点击下方的"开始使用"',
    'welcome.getStarted': '开始使用',
    'welcome.aiChat': 'AI 聊天',
    'welcome.aiChatDesc': '与 Hermes 实时流式对话',
    'welcome.webSearch': '网络搜索',
    'welcome.webSearchDesc': '在聊天中搜索网络',
    'welcome.cronTasks': '定时任务',
    'welcome.cronTasksDesc': '调度自动化任务',
    'welcome.memory': '记忆',
    'welcome.memoryDesc': '跨会话的持久知识',
    'welcome.openSearch': '打开搜索和命令面板',
    'welcome.startNewChat': '开始新的聊天会话',
    'welcome.toggleSidebar': '切换侧边栏',
    'welcome.poweredByAI': '由 AI 驱动',

    // Chat panel extended
    'chat.dropFiles': '拖放文件到此处',
    'chat.dropFilesDesc': '文件将作为附件发送',
    'chat.searchInConversation': '在对话中搜索...',
    'chat.noMatches': '无匹配结果',
    'chat.contextReference': '上下文引用',
    'chat.attachFile': '附件',
    'chat.exportMarkdown': '导出为 Markdown',
    'chat.exportMarkdownDesc': '.md 文件',
    'chat.exportJSON': '导出为 JSON',
    'chat.exportJSONDesc': '.json 文件',
    'chat.previewRail': '预览面板',
    'chat.noMessagesExport': '没有可导出的消息',
    'chat.chatExport': '聊天导出',
    'chat.exportedMd': '聊天已导出为 Markdown',
    'chat.exportedJson': '聊天已导出为 JSON',
    'chat.searchFailed': '网页搜索失败，请重试。',
    'chat.fileAttached': '已附加 {count} 个文件',
    'chat.ofMatch': '第 {current} 个，共 {total} 个',

    // Sessions panel extended
    'sessions.sortUpdatedAt': '最近更新',
    'sessions.sortCreatedAt': '创建时间',
    'sessions.sortName': '名称',
    'sessions.sortMessageCount': '消息数',
    'sessions.msgs': '条消息',
    'sessions.doubleClickRename': '双击重命名',

    // Command palette extended
    'command.goToChat': '前往聊天',
    'command.goToSessions': '前往会话',
    'command.goToFiles': '前往文件浏览',
    'command.goToSkills': '前往技能',
    'command.goToCron': '前往定时任务',
    'command.goToMemory': '前往记忆',
    'command.goToAgents': '前往代理',
    'command.goToMessaging': '前往消息',
    'command.goToProfiles': '前往配置',
    'command.goToSettings': '前往设置',
    'command.newChatSession': '新建聊天会话',
    'command.toggleSidebar': '切换侧边栏',
    'command.toggleVoice': '{action}语音',
    'command.enable': '启用',
    'command.disable': '禁用',
    'command.togglePreview': '切换预览面板',
    'command.installApp': '安装应用',
    'command.installAppDesc': '将 Hermes 安装为桌面应用',
    'command.exportMd': '导出聊天为 Markdown',
    'command.exportMdDesc': '下载当前对话为 .md 文件',
    'command.exportJson': '导出聊天为 JSON',
    'command.exportJsonDesc': '下载当前对话为 .json 文件',
    'command.webSearch': '网页搜索',
    'command.webSearchDesc': '搜索网络信息',
    'command.openTerminal': '打开终端',
    'command.openTerminalDesc': '执行终端命令',
    'command.codeGen': '代码生成',
    'command.codeGenDesc': '根据描述生成代码',
    'command.fileEditor': '文件编辑器',
    'command.fileEditorDesc': '读写文件',
    'command.browseWeb': '浏览网页',
    'command.browseWebDesc': '导航和交互网页',
    'command.noMessagesExport': '没有可导出的消息',
    'command.newSessionCreated': '新会话已创建',
    'command.chatExportedMd': '聊天已导出为 Markdown',
    'command.chatExportedJson': '聊天已导出为 JSON',

    // Welcome screen extended
    'welcome.skip': '跳过',
    'welcome.back': '返回',
    'welcome.next': '下一步',

    // Files panel extended
    'files.newFileDialog': '创建新文件',
    'files.newFolderDialog': '创建新文件夹',
    'files.enterNameFile': '输入新文件的名称。',
    'files.enterNameFolder': '输入新文件夹的名称。',
    'files.createFileBtn': '创建文件',
    'files.createFolderBtn': '创建文件夹',
    'files.filesRefreshed': '文件已刷新',
    'files.noFilesSearch': '未找到与"{query}"匹配的文件',
    'files.filesFoundCount': '找到 {count} 个文件',
    'files.clearSearch': '清除搜索',
    'files.sortNameAsc': '名称 (A\u2013Z)',
    'files.sortNameDesc': '名称 (Z\u2013A)',
    'files.sortSizeDesc': '大小（最大）',
    'files.sortSizeAsc': '大小（最小）',
    'files.sortModifiedNew': '修改时间（最新）',
    'files.sortModifiedOld': '修改时间（最旧）',
    'files.sortType': '类型（文件夹优先）',

    // Language names
    'lang.en': 'English',
    'lang.zh': '中文',
    'lang.label': '语言',

    // Empty states / errors
    'error.general': '出了点问题',
    'error.retry': '请重试',
    'empty.noData': '暂无数据',
  },
}

// ─── Context ───────────────────────────────────────────────────────────────────

interface I18nContextType {
  t: (key: string, params?: Record<string, string | number>) => string
  locale: Locale
  setLocale: (locale: Locale) => void
}

const I18nContext = createContext<I18nContextType>({
  t: (key) => key,
  locale: 'en',
  setLocale: () => {},
})

export { I18nContext }

// ─── Hook ──────────────────────────────────────────────────────────────────────

export function useI18n() {
  const context = useContext(I18nContext)
  if (!context) {
    throw new Error('useI18n must be used within an I18nProvider')
  }
  return context
}

// ─── Helper: resolve translation with interpolation ────────────────────────────

function resolveTranslation(
  locale: Locale,
  key: string,
  params?: Record<string, string | number>
): string {
  let value = translations[locale]?.[key] || translations.en?.[key] || key

  if (params) {
    for (const [paramKey, paramValue] of Object.entries(params)) {
      value = value.replace(
        new RegExp(`\\{${paramKey}\\}`, 'g'),
        String(paramValue)
      )
    }
  }

  return value
}

// ─── Provider component ────────────────────────────────────────────────────────

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(() => {
    // Load saved locale on initial render
    try {
      const saved = typeof window !== 'undefined'
        ? localStorage.getItem(STORAGE_KEY) as Locale | null
        : null
      if (saved && (saved === 'en' || saved === 'zh')) {
        return saved
      }
    } catch {
      // localStorage not available
    }
    return 'en'
  })

  const setLocale = useCallback((newLocale: Locale) => {
    setLocaleState(newLocale)
    try {
      localStorage.setItem(STORAGE_KEY, newLocale)
    } catch {
      // localStorage not available
    }
  }, [])

  const t = useCallback(
    (key: string, params?: Record<string, string | number>) => {
      return resolveTranslation(locale, key, params)
    },
    [locale]
  )

  return (
    <I18nContext.Provider value={{ t, locale, setLocale }}>
      {children}
    </I18nContext.Provider>
  )
}
