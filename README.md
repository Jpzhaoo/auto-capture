# 📸 Auto Capture - 网页全屏截图扩展

一键截取整个网页（包括需要滚动的部分）为图片或PDF的Chrome浏览器扩展。

[![Chrome Extension](https://img.shields.io/badge/Chrome-Extension-blue?logo=google-chrome)](https://github.com/yourusername/auto-capture)
[![Manifest V3](https://img.shields.io/badge/Manifest-V3-green)](https://developer.chrome.com/docs/extensions/mv3/intro/)
[![License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

## ✨ 功能特点

- 🖼️ **完整截图** - 自动滚动并拼接整个网页，包括超出视口的内容
- 📄 **多格式导出** - 支持PNG、JPEG、PDF三种格式
- 🎯 **智能拼接** - 自动处理滚动重叠，确保内容完整无缺失
- ⚡ **高效处理** - 优化的截图算法，处理速度快
- 🎨 **现代界面** - 美观的渐变UI设计，操作简单直观
- 📱 **自适应** - 支持各种网页布局和响应式设计
- 🔒 **隐私保护** - 所有处理在本地完成，不上传任何数据

## 📦 安装

### 方式一：从源码安装

1. **克隆或下载项目**
   ```bash
   git clone https://github.com/yourusername/auto-capture.git
   cd auto-capture
   ```

2. **生成图标文件**（如果icons目录中没有图标）
   - 在浏览器中打开 `generate_icons.html`
   - 点击每个"下载"按钮保存对应尺寸的图标
   - 将图标保存到 `icons/` 目录，命名为 `icon16.png`、`icon48.png`、`icon128.png`

3. **加载到Chrome**
   - 打开Chrome浏览器
   - 访问 `chrome://extensions/`
   - 启用右上角的"开发者模式"
   - 点击"加载已解压的扩展程序"
   - 选择项目文件夹
   - 完成！扩展会出现在工具栏

### 方式二：从Chrome Web Store安装

> 即将上线...

## 🚀 使用方法

1. 访问任何你想截图的网页
2. 点击浏览器工具栏中的 📸 图标
3. 在弹出窗口中选择导出格式：
   - **PNG图片** - 无损压缩，支持透明（推荐）
   - **JPEG图片** - 较小文件，白色背景
   - **PDF文档** - 便于打印和分享
4. 点击"截取整个网页"按钮
5. 等待处理完成（会显示实时进度）
6. 文件自动下载到默认下载文件夹

## 🎬 工作原理

1. **页面分析** - 获取网页完整高度和视口尺寸
2. **分段截图** - 自动滚动页面，逐段截取可见区域
3. **智能拼接** - 计算重叠区域，精确拼接所有截图
4. **格式转换** - 根据选择转换为PNG/JPEG/PDF格式
5. **自动下载** - 生成文件并触发浏览器下载

## 📂 项目结构

```
auto-capture/
├── manifest.json           # Chrome扩展配置文件（Manifest V3）
├── popup.html             # 弹出窗口界面
├── popup.js               # 截图逻辑和UI交互
├── content.js             # 页面注入脚本（滚动控制）
├── styles.css             # 界面样式
├── jspdf.umd.min.js       # PDF生成库
├── icons/                 # 扩展图标
│   ├── icon16.png        # 16x16工具栏图标
│   ├── icon48.png        # 48x48管理页图标
│   └── icon128.png       # 128x128商店图标
├── generate_icons.html    # 图标生成工具
├── generate_icons.py      # 图标生成脚本（Python）
├── CHANGELOG.md          # 版本更新日志
├── FEATURE_EXPORT.md     # 多格式导出功能说明
├── INSTALL.md            # 详细安装指南
├── UPDATE.md             # 更新说明
└── README.md             # 本文档
```

## 🔧 技术栈

- **Manifest V3** - Chrome扩展最新规范
- **Chrome Extension API**
  - `chrome.tabs` - 标签页管理和截图
  - `chrome.scripting` - 动态脚本注入
  - `chrome.runtime` - 消息传递
- **jsPDF** - PDF文件生成
- **Canvas API** - 图像拼接和格式转换
- **原生JavaScript** - 无依赖框架

## 🛠️ 核心特性说明

### 智能分段截图

```javascript
// 计算截图段数（10%重叠避免内容缺失）
const stepHeight = Math.floor(viewportHeight * 0.9);
const numScreenshots = Math.ceil(fullHeight / stepHeight);
```

### 精确图像拼接

- 自动处理设备像素比（Retina显示屏）
- 裁剪重叠区域确保无重复内容
- 准确定位最后一段截图到页面底部

### 多格式支持

- **PNG** - 完整质量，支持透明背景
- **JPEG** - 85%质量压缩，白色背景，更小文件
- **PDF** - 70%JPEG压缩后嵌入PDF，适合打印

## ⚠️ 注意事项

- **跨域资源** - 某些跨域图片可能显示为空白（浏览器安全限制）
- **动态内容** - 懒加载内容需要先滚动加载后再截图
- **超大页面** - 非常长的页面（>50000px）可能需要较长处理时间
- **速率限制** - Chrome API限制每秒最多2次截图，程序已自动处理
- **内存占用** - 超大页面会临时占用较多内存

## 🐛 故障排除

### 扩展无法加载
- 检查所有文件是否完整
- 确保 `icons/` 目录包含所有图标文件
- 查看 `chrome://extensions/` 页面的错误信息

### 截图失败或不完整
- 等待页面完全加载后再截图
- 刷新页面后重试
- 打开开发者工具(F12)查看控制台错误
- 某些特殊页面（如Chrome内部页面）无法截图

### PDF生成失败
- 检查是否有足够的内存
- 尝试使用PNG或JPEG格式
- 超大页面建议分段截图

## 📝 开发

### 本地开发

```bash
# 克隆仓库
git clone https://github.com/yourusername/auto-capture.git
cd auto-capture

# 修改代码
# ... 编辑文件 ...

# 在Chrome中重新加载扩展
# chrome://extensions/ → 点击刷新按钮
```

### 目录说明

- `popup.*` - 扩展弹窗相关文件
- `content.js` - 注入到网页的脚本
- `manifest.json` - 扩展配置和权限声明

### 调试技巧

- **弹窗调试**: 右键扩展图标 → 检查弹出内容
- **内容脚本调试**: 在网页中按F12，Console中可以看到content.js的日志
- **查看截图**: 进度条显示实时处理状态

## 🤝 贡献

欢迎贡献代码、报告问题或提出建议！

1. Fork 本仓库
2. 创建特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 开启 Pull Request

## 📄 许可证

本项目基于 MIT 许可证开源 - 查看 [LICENSE](LICENSE) 文件了解详情。

## 🙏 致谢

- [jsPDF](https://github.com/parallax/jsPDF) - PDF生成库
- Chrome Extension API 文档

## 📧 联系方式

如有问题或建议，请通过以下方式联系：

- 提交 [Issue](https://github.com/yourusername/auto-capture/issues)
- 发起 [Discussion](https://github.com/yourusername/auto-capture/discussions)

---

⭐ 如果这个项目对你有帮助，请给个Star支持一下！
