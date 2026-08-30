# Zen Tab - 极简起始页

<div align="center">

![Version](https://img.shields.io/badge/version-2.0.3-blue.svg)
![License](https://img.shields.io/badge/license-MIT-green.svg)
![Chrome](https://img.shields.io/badge/Chrome-Extension-yellow.svg)

一个优雅、功能强大的 Chrome 浏览器扩展，为你打造极简而高效的浏览器起始页体验。

[功能特性](#-功能特性) • [安装方法](#-安装方法) • [使用指南](#-使用指南) • [安全特性](#-安全特性) • [常见问题](#-常见问题)

</div>

---

## 📸 预览

- 🎨 **毛玻璃设计** - 现代化的半透明效果
- 🌈 **渐变色主题** - 每个模块独特配色
- 🔐 **端到端加密** - AES-GCM 256位加密保护隐私
- ☁️ **云端同步** - WebDAV 和 GitHub 双重支持
- 📱 **响应式布局** - 5列网格自适应设计

---

## ✨ 功能特性

### 🔐 安全工具

**随机密码生成器**
- 支持 8-128 位自定义长度
- 可选包含/排除特殊字符
- 包含大小写字母、数字和特殊字符
- 一键生成并自动复制到剪贴板

**UUID 生成器**
- 符合 UUID v4 标准
- 一键生成并自动复制

**文本翻译**
- 在左侧工具栏打开翻译弹窗
- 支持单词和句子翻译、自动检测源语言
- 支持 Google 免费接口和 Microsoft Translator API（Azure F0 免费额度，每月 200 万字符）
- Google 接口限流时自动重试并切换 MyMemory 免费备用接口
- 可在设置中保存翻译服务、密钥、区域和目标语言

### 🔍 智能搜索

**多搜索引擎支持**
- 内置 Google、Bing、Baidu
- 支持添加自定义搜索引擎
- 可编辑和删除自定义引擎
- 下拉快速切换

### 📝 效率工具

**待办清单 (ToDo)**
- 快速添加、编辑任务
- 标记完成/未完成状态
- 一键删除
- 双击编辑

**笔记系统**
- 支持标题和内容
- 自动保存时间戳
- 预览和编辑模式
- 右键删除
- 支持按最近更新、更新时间和标题排序
- 支持笔记置顶，以及“自定义顺序”拖拽排序

**快捷方式管理**
- 自定义标签页分组
- 添加常用网站快捷方式
- 自动获取网站图标
- 最多6个标签页，每页12个快捷方式

### 🎨 个性化定制

**主题自定义**
- 自定义主题颜色
- 上传自定义背景图片
- 恢复默认背景

**诗词展示**
- 内置 120+ 经典诗词
- 支持添加自定义诗词
- 竖排显示，优雅呈现

### 📊 浏览管理

**最近打开**
- 显示当前打开的所有标签页
- 显示最近关闭的标签页（自动去重）
- 点击即可快速跳转

**历史记录**
- 实时显示浏览历史
- 无限滚动加载（上限 500 条）
- 快速访问最近浏览的页面

### 💾 配置管理与云备份

**本地导入导出**
- 加密导出配置为 JSON 文件
- 支持密码保护（AES-GCM 256位加密）
- 导入时自动检测并解密
- 兼容未加密的旧版配置

**WebDAV 云备份**
- 支持任何 WebDAV 服务器（坚果云、Nextcloud、ownCloud 等）
- 端到端加密，服务器无法读取
- 自动创建备份文件夹
- 跨设备同步配置

**GitHub 云备份**
- 使用 GitHub Gist API
- 私有 Gist，仅自己可见
- 加密存储，安全可靠
- 自动更新已有备份

---

## 🎯 设计特色

- **毛玻璃效果 (Glassmorphism)** - 现代化的半透明设计
- **渐变色主题** - 每个功能模块使用不同的渐变色
- **流畅动画** - 所有交互都配有平滑的过渡动画
- **响应式布局** - 5 列网格自适应布局
- **暗色主题** - 护眼的深色配色方案
- **标签页设计** - 设置面板使用标签页组织内容

---

## 🚀 安装方法

### 方法一：从源码安装（开发者模式）

1. 克隆或下载此仓库
```bash
git clone https://github.com/xuyi-github/zentab-chrome-extension-public.git
```

2. 打开 Chrome 浏览器，进入扩展管理页面
   - 地址栏输入：`chrome://extensions/`
   - 或通过菜单：更多工具 → 扩展程序

3. 开启右上角的"开发者模式"

4. 点击"加载已解压的扩展程序"

5. 选择项目文件夹

6. 完成！打开新标签页即可使用

### 方法二：从 Chrome Web Store 安装

_即将上线..._

---

## 📖 使用指南

### 基础功能

#### 🔍 智能搜索

1. 在搜索框中输入关键词
2. 使用下拉菜单切换搜索引擎（Google、Bing、Baidu）
3. 按 Enter 键搜索
4. 在设置中可以添加自定义搜索引擎

**添加自定义搜索引擎：**
- 点击左下角设置按钮 ⚙️
- 在"基础设置"标签页找到"搜索引擎管理"
- 点击"+ 添加搜索引擎"
- 输入引擎名称和搜索URL（使用 `{query}` 作为搜索词占位符）
- 例如：`https://www.google.com/search?q={query}`

#### 🔖 快捷方式管理

1. **添加快捷方式**
   - 在快捷方式区域右键点击空白处
   - 输入网站名称和URL
   - 系统会自动获取网站图标

2. **管理标签页**
   - 点击标签页名称切换不同的快捷方式组
   - 点击 ➕ 按钮添加新标签页
   - 右键点击标签页可以重命名或删除
   - 最多支持 6 个标签页，每页 12 个快捷方式

3. **编辑快捷方式**
   - 右键点击快捷方式可以编辑或删除

#### ✅ 待办清单 (ToDo)

1. **添加任务**
   - 点击 ToDo 面板右上角的 ➕ 按钮
   - 输入任务内容
   - 按 Enter 或点击确定

2. **管理任务**
   - 点击任务前的复选框标记完成/未完成
   - 悬停任务时显示 ✎ 编辑按钮和 ✕ 删除按钮
   - 也可以双击任务直接编辑内容

#### 📝 笔记系统

1. **创建笔记**
   - 点击 Notes 面板右上角的 ➕ 按钮
   - 输入笔记标题和内容
   - 点击"保存笔记"

2. **查看和编辑**
   - 点击笔记列表中的任意笔记查看详情
   - 在弹出的编辑器中修改内容
   - 系统会自动记录创建和修改时间

3. **删除笔记**
   - 右键点击笔记可以删除

4. **排序和置顶**
   - 使用 Notes 标题右侧的下拉菜单按更新时间或标题排序
   - 点击笔记右侧星标可置顶/取消置顶
   - 选择"自定义顺序"后，可拖拽笔记调整顺序

#### 🕐 浏览管理

- 右侧面板有两个标签页："最近打开"和"历史记录"
- "最近打开"显示当前打开的标签页和最近关闭的标签页
- "历史记录"支持无限滚动加载更多历史记录
- 点击任意条目快速访问对应页面

#### 🔐 安全工具

**随机密码生成器：**
1. 点击左侧"密码"按钮
2. 设置密码长度（8-128位）
3. 选择是否包含特殊字符
4. 点击"生成并复制"
5. 密码会自动复制到剪贴板

**UUID 生成器：**
1. 点击左侧"UUID"按钮
2. 系统自动生成符合 UUID v4 标准的唯一标识符
3. 自动复制到剪贴板

**文本翻译：**
1. 点击左侧"翻译"按钮打开翻译弹窗
2. 选择源语言和目标语言，输入单词或句子
3. 点击"翻译"；中文可翻译为英语、日语、韩语、法语、德语、西班牙语、俄语、意大利语和葡萄牙语
4. 默认使用 Google 免费接口；Google 限流时会自动重试并切换 MyMemory 免费备用接口
5. 也可以在设置中选择 Microsoft Translator。官方 API 的 Azure F0 层每月提供 200 万字符免费额度，但需要 Azure 订阅密钥

#### 🎨 个性化设置

1. **更改主题颜色**
   - 打开设置 → 基础设置
   - 使用颜色选择器选择喜欢的颜色

2. **自定义背景**
   - 打开设置 → 基础设置
   - 点击"背景图片"上传本地图片（限 2MB 以内,推荐 JPG/WebP 压缩后使用）
   - 点击"恢复默认"还原默认背景

3. **添加自定义诗词**
   - 点击诗词下方的 ➕ 按钮
   - 输入诗词内容
   - 系统会随机显示内置和自定义诗词

### 💾 配置备份与同步

Zen Tab 提供三种备份方式，所有备份数据均采用 **AES-GCM 256位加密**，确保您的隐私安全。

#### 📦 本地备份

**导出配置：**
1. 打开设置 → 备份与同步
2. 点击"导出配置"
3. 输入加密密码（请牢记此密码）
4. 确认密码
5. 配置文件将以加密形式下载到本地

**导入配置：**
1. 打开设置 → 备份与同步
2. 点击"导入配置"
3. 选择之前导出的配置文件
4. 输入导出时设置的密码
5. 系统会自动解密并恢复配置

#### ☁️ WebDAV 云备份

支持任何 WebDAV 服务器，如坚果云、Nextcloud、ownCloud 等。

**配置 WebDAV：**
1. 打开设置 → 备份与同步
2. 找到"WebDAV 云备份"区域
3. 填写以下信息：
   - **服务器地址**：WebDAV 服务器 URL
     - 坚果云示例：`https://dav.jianguoyun.com/dav/`
     - Nextcloud示例：`https://your-domain.com/remote.php/dav/files/username/`
   - **用户名**：WebDAV 账户用户名
   - **密码**：WebDAV 账户密码或应用专用密码

**备份到 WebDAV：**
1. 配置好 WebDAV 信息后，点击"备份到WebDAV"
2. 输入加密密码（用于加密配置数据）
3. 系统会自动创建 `ZenTab` 文件夹并上传加密配置
4. 备份文件路径：`ZenTab/zentab-config-encrypted.json`

**从 WebDAV 恢复：**
1. 点击"从WebDAV恢复"
2. 输入备份时使用的加密密码
3. 系统会自动下载并解密配置

**坚果云配置示例：**
```
服务器地址: https://dav.jianguoyun.com/dav/
用户名: your-email@example.com
密码: 应用密码（在坚果云账户安全中生成）
```

#### 🐙 GitHub 云备份

使用 GitHub Gist 存储加密配置，私有且安全。

**获取 GitHub Token：**
1. 登录 GitHub
2. 进入 Settings → Developer settings → Personal access tokens → Tokens (classic)
3. 点击 "Generate new token (classic)"
4. 设置 Token 名称（如：ZenTab Backup）
5. 勾选权限：`gist`（创建和管理 Gist）
6. 点击 "Generate token"
7. **复制并保存 Token**（只显示一次）

**配置 GitHub 备份：**
1. 打开设置 → 备份与同步
2. 找到"GitHub 云备份"区域
3. 粘贴您的 GitHub Personal Access Token

**备份到 GitHub：**
1. 配置好 Token 后，点击"备份到GitHub"
2. 输入加密密码
3. 系统会创建私有 Gist 并上传加密配置
4. Gist 描述：`ZenTab Configuration Backup (Encrypted)`

**从 GitHub 恢复：**
1. 点击"从GitHub恢复"
2. 输入备份时使用的加密密码
3. 系统会自动查找并恢复最新的备份

**注意事项：**
- GitHub 备份会自动排除背景图片以减小文件大小
- 每次备份会更新已有的 Gist，不会创建多个副本
- Token 仅存储在本地，不会上传到任何服务器

---

## 🔒 安全特性

Zen Tab 非常重视您的隐私和数据安全，采用了多层安全措施：

### 端到端加密

- **加密算法**：AES-GCM 256位加密
- **密钥派生**：PBKDF2 算法，100,000 次迭代
- **随机盐值**：每次加密使用唯一的随机盐值
- **初始化向量**：每次加密使用随机 IV，防止重放攻击

### 数据隐私

- **本地存储**：所有数据默认存储在浏览器本地
- **云端加密**：主动上传到云端的数据经过端到端加密
- **服务器无法解密**：只有您知道加密密码，服务器无法读取您的数据
- **不收集数据**：扩展不会主动收集数据；使用翻译时，输入文本会发送到所选翻译服务，使用云备份时配置会发送到您指定的备份服务

### 权限说明

- **storage**：用于在本地存储配置和数据
- **history**：用于读取浏览历史记录并显示
- **tabs**：用于获取当前打开的标签页列表
- **sessions**：用于获取最近关闭的标签页
- **alarms**：用于定时自动备份调度
- **host_permissions**：用于访问 WebDAV、GitHub 以及 Google/Microsoft/MyMemory 翻译 API

### 安全建议

1. **使用强密码**：为备份设置强密码（建议使用密码生成器）
2. **妥善保管密码**：密码丢失将无法恢复加密的备份
3. **定期备份**：建议定期备份配置到多个位置
4. **保护 Token**：GitHub Token 具有访问权限，请妥善保管
5. **使用应用密码**：WebDAV 建议使用应用专用密码而非主密码

---

## ❓ 常见问题

### 安装和使用

**Q: 为什么安装后没有生效？**
A: 请确保在 Chrome 扩展管理页面中启用了该扩展，并刷新或打开新标签页。

**Q: 可以在其他浏览器使用吗？**
A: 目前仅支持 Chrome 和基于 Chromium 的浏览器（如 Edge、Brave 等）。

**Q: 数据存储在哪里？**
A: 所有数据默认存储在浏览器的本地存储中（chrome.storage.local）。

### 备份和同步

**Q: 忘记加密密码怎么办？**
A: 很遗憾，加密密码无法找回。这是端到端加密的特性，确保只有您能访问数据。建议使用密码管理器保存密码。

**Q: WebDAV 备份失败怎么办？**
A: 请检查：
- 服务器地址是否正确（需要以 `/` 结尾）
- 用户名和密码是否正确
- 是否使用了应用专用密码（如坚果云）
- 网络连接是否正常

**Q: GitHub 备份失败怎么办？**
A: 请检查：
- Token 是否有效且具有 `gist` 权限
- 网络是否能访问 GitHub API
- Token 是否已过期

**Q: 可以在多台设备间同步吗？**
A: 可以。使用 WebDAV 或 GitHub 备份功能，在不同设备上恢复相同的备份即可实现同步。

**Q: 为什么 GitHub 备份不包含背景图片？**
A: 背景图片通常较大（几 MB），会导致 Gist 文件过大。系统会自动排除背景图片，其他所有配置都会备份。

### 功能相关

**Q: 最多可以添加多少个快捷方式？**
A: 最多 6 个标签页，每个标签页 12 个快捷方式，共 72 个。

**Q: 如何删除标签页？**
A: 右键点击标签页名称，选择删除。注意：删除标签页会同时删除其中的所有快捷方式。

**Q: 诗词可以自定义吗？**
A: 可以。点击诗词下方的 ➕ 按钮添加自定义诗词，系统会随机显示内置和自定义诗词。

**Q: 历史记录会占用很多空间吗？**
A: 不会。扩展只是读取浏览器的历史记录并显示，不会额外存储。

---

## 🛠️ 技术栈

### 前端技术

- **HTML5** - 语义化标签和现代化结构
- **CSS3** - Glassmorphism 设计、Grid 布局、动画效果
- **Vanilla JavaScript** - 无框架依赖，纯原生 JS 实现
- **Web Crypto API** - 浏览器原生加密功能

### Chrome 扩展

- **Manifest V3** - 最新的扩展清单版本
- **Chrome Storage API** - 本地数据存储
- **Chrome History API** - 浏览历史读取

### 云服务集成

- **WebDAV Protocol** - 标准化的文件存储协议
- **GitHub Gist API** - 代码片段存储服务
- **RESTful API** - 标准的 HTTP 请求

### 加密技术

- **AES-GCM** - 高级加密标准（256位）
- **PBKDF2** - 基于密码的密钥派生函数
- **Base64** - 二进制数据编码

---

## 📁 项目结构

```
ZenTab/
├── manifest.json          # Chrome 扩展配置文件
├── index.html            # 主页面结构
├── style.css             # 样式表（Glassmorphism 设计）
├── crypto.js             # 共享加密工具函数
├── script.js             # 核心应用逻辑
├── background.js         # Service Worker（自动备份调度）
├── icons/                # 扩展图标
│   ├── icon16.png
│   ├── icon48.png
│   ├── icon128.png
│   └── beijingye.png     # 默认背景图
└── README.md             # 项目文档
```

### 核心模块说明

**crypto.js 加密模块：**
- 密钥派生（PBKDF2）、加密/解密（AES-GCM 256位）
- Base64 与 Uint8Array 高效转换
- 云备份数据准备（排除大文件）
- 被 `script.js`（页面端）和 `background.js`（Service Worker）共用

**script.js 主要模块：**

1. **工具函数** - XSS 转义、防抖、节流
2. **配置管理** - 默认配置、加载、防抖保存
3. **搜索引擎** - 内置引擎、自定义引擎管理
4. **快捷方式** - 标签页管理、快捷方式 CRUD（事件委托）
5. **待办清单** - 任务管理、状态切换（事件委托）
6. **笔记系统** - 笔记 CRUD、时间戳（事件委托）
7. **浏览管理** - 最近打开/关闭的标签页、历史记录（节流滚动，上限 500 条）
8. **诗词展示** - 随机显示、自定义添加
9. **安全工具** - 密码生成、UUID 生成
10. **备份系统** - 本地导入导出、WebDAV、GitHub、自动备份
11. **UI 管理** - 模态框（统一 `.modal-close`）、标签页切换、主题设置

**background.js Service Worker：**
- 定时自动备份调度（Chrome Alarms API）
- 执行 WebDAV / GitHub 备份
- 复用 `crypto.js` 加密功能

---

## 👨‍💻 开发指南

### 本地开发

1. **克隆项目**
```bash
git clone https://github.com/xuyi-github/zentab-chrome-extension-public.git
cd zen-tab
```

2. **加载到浏览器**
   - 打开 Chrome 浏览器
   - 进入 `chrome://extensions/`
   - 开启"开发者模式"
   - 点击"加载已解压的扩展程序"
   - 选择项目文件夹

3. **开发调试**
   - 修改代码后，在扩展管理页面点击刷新按钮
   - 打开新标签页查看效果
   - 使用 F12 打开开发者工具调试

### 代码规范

- 使用 ES6+ 语法
- 函数命名采用驼峰命名法
- 添加必要的注释说明
- 保持代码简洁和可读性

### 测试建议

- 测试所有功能模块的基本操作
- 测试加密和解密功能
- 测试 WebDAV 和 GitHub 备份
- 测试不同浏览器的兼容性
- 测试数据导入导出功能

---

## 📝 更新日志

### v2.0.3 (2026-05-22)

**新增功能:**
- ✨ **暗色/亮色模式** — 跟随系统,可在设置里手动覆盖为亮色/暗色
- ⌨️ **全局快捷键** — `/` 或 `Ctrl+K` 聚焦搜索,`1-6` 切换 tab,`Esc` 关弹窗
- 📥 **导入 Chrome 书签** — 设置里勾选书签批量导入到指定 tab 的快捷方式
- 📝 **Markdown 笔记** — 笔记编辑器支持编辑/预览切换,基于 snarkdown 渲染(白名单 sanitize)

**安全加固:**
- 🔒 修复 4 处 XSS 隐患:模态框 `value="${...}"` 等用户输入处加 `escapeHtml` 转义
- 🔐 PBKDF2 迭代次数从 100k 提升到 600k(OWASP 2025 推荐),向下兼容旧备份
- 🧨 修复 `crypto.js` 大数组 `String.fromCharCode(...)` 栈溢出隐患(改为 32KB 分块)

**健壮性:**
- 🐛 `chrome.storage.local.set` 全部加 `runtime.lastError` 检查,配额超限不再静默丢
- 🐛 favicon 加载失败自动回退到首字母图标(域名 hash 配色,同站固定颜色)

**代码质量:**
- 🔧 `script.js` 按职责拆分为 10 个 § 区块,文件顶部加目录,便于导航

### v2.0.2 (2026-05-22)

**新增功能：**
- ✨ ToDo 条目添加显式编辑按钮（悬停时显示 ✎ 图标），原有的双击编辑保留

**Bug 修复：**
- 🐛 修复背景图片上传静默失败的问题：文件 >2MB 或非图片格式时,现在会弹出明确提示
- 🐛 背景图保存改用立即持久化（不再依赖防抖），避免快速刷新导致设置丢失
- 🐛 存储配额超限等保存错误现在会显示具体原因

### v1.0.8 (2026-03-16)

**新增功能：**
- ✨ "最近打开"面板新增显示最近关闭的标签页（`chrome.sessions` API）
- ♿ 添加无障碍支持：`aria-label`、`role`、`tabindex`，关闭按钮和标签页支持键盘操作

**性能优化：**
- ⚡ `saveConfig()` 添加 300ms 防抖，减少高频存储写入
- ⚡ `renderAll()` 调用点改为按需渲染（切 tab 不再重建 todo/notes 等）
- ⚡ 历史记录滚动添加 200ms 节流，减少滚动时的重复调用
- ⚡ Todo/Notes/Tabs/Shortcuts 改用事件委托，渲染时不再创建闭包
- ⚡ 历史记录加载上限 500 条（`MAX_HISTORY_ITEMS`），防止无限 DOM 增长
- ⚡ 颜色选择器 `input` 事件实时预览，`change` 事件才写存储
- ⚡ Base64 转 Uint8Array 改用直接循环，避免 `split('').map()` 中间数组

**安全修复：**
- 🔒 修复 XSS 漏洞：所有用户输入通过 `escapeHtml()` 转义后再插入 DOM

**Bug 修复：**
- 🐛 修复编辑笔记时 ID 被覆盖为 `Date.now()` 的问题
- 🐛 修复删除标签页后 `activeTabIndex` 始终归零的问题

**代码质量：**
- 🔧 提取 `crypto.js` 共享加密模块，消除 `script.js` 和 `background.js` 之间的代码重复
- 🔧 合并 5 个 `.close-modal-*` CSS 类为统一的 `.modal-close`

### v1.0.7 (2026-01-16)

**新增功能：**
- ✨ 添加 WebDAV 云备份支持
- ✨ 添加 GitHub Gist 云备份支持
- 🔐 实现端到端加密（AES-GCM 256位）
- 🎨 设置面板改为标签页设计
- 📦 优化云备份数据大小（排除背景图片）

**改进：**
- 🔧 修复 WebDAV 备份路径问题
- 🔧 添加 host_permissions 支持外部 API
- 💡 改进加密密码输入体验
- 📖 完善项目文档

### v1.0.6

**功能：**
- 🎨 Glassmorphism 毛玻璃设计
- 🔍 多搜索引擎支持
- 📝 待办清单和笔记系统
- 🔖 快捷方式管理（6个标签页）
- 🕐 浏览历史无限滚动
- 🔐 密码和 UUID 生成器
- 📖 诗词展示系统
- 💾 本地配置导入导出
- 🎨 主题和背景自定义

---

## 🤝 贡献指南

欢迎贡献代码、报告问题或提出建议！

### 如何贡献

1. **Fork 项目**
2. **创建特性分支** (`git checkout -b feature/AmazingFeature`)
3. **提交更改** (`git commit -m 'Add some AmazingFeature'`)
4. **推送到分支** (`git push origin feature/AmazingFeature`)
5. **提交 Pull Request**

### 报告问题

如果您发现 Bug 或有功能建议，请在 GitHub Issues 中提交：
- 描述问题或建议
- 提供复现步骤（如果是 Bug）
- 附上截图或错误信息

### 代码贡献规范

- 遵循现有的代码风格
- 添加必要的注释
- 测试您的更改
- 更新相关文档

---

## 📄 许可证

本项目采用 MIT 许可证。详见 [LICENSE](LICENSE) 文件。

```
MIT License

Copyright (c) 2026 Zen Tab

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

---

## 📧 联系方式

- **项目主页**: [GitHub Repository](https://github.com/xuyi-github/zentab-chrome-extension-public)
- **问题反馈**: [GitHub Issues](https://github.com/xuyi-github/zentab-chrome-extension-public/issues)
- **功能建议**: [GitHub Discussions](https://github.com/xuyi-github/zentab-chrome-extension-public/discussions)

---

## 🌟 致谢

感谢所有为这个项目做出贡献的开发者和用户！

特别感谢：
- 所有提交 Issue 和 PR 的贡献者
- 提供反馈和建议的用户
- 开源社区的支持

---

<div align="center">

**如果这个项目对您有帮助，请给它一个 ⭐️**

Made with ❤️ by Zen Tab Team

</div>
