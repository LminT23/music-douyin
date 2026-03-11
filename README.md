# 抖音小程序 - 同步音频播放器

## 📱 项目概述

将 Web 版同步音频播放器转换为抖音小程序，支持多人实时同步播放。

## 🎯 功能特性

- ✅ 创建/加入房间
- ✅ 实时同步播放/暂停
- ✅ 进度条同步拖动
- ✅ 音频 URL 播放
- ✅ 文件上传播放
- ✅ 耳机线控支持
- ✅ 后台播放支持

## 🚀 快速开始

### 1. 注册抖音小程序账号

访问 [抖音开放平台](https://developer.open-douyin.com/) 注册小程序账号。

### 2. 安装抖音开发者工具

下载 [抖音开发者工具](https://developer.open-douyin.com/docs/resource/zh-CN/mini-app/develop/developer-instrument/overview)

### 3. 导入项目

1. 打开抖音开发者工具
2. 选择"导入项目"
3. 选择本项目目录 `music-douyin/`
4. 填写 AppID（从开放平台获取）

### 4. 配置服务器域名

在抖音开放平台 → 小程序管理 → 开发设置 → 服务器域名，添加：

```
request合法域名: https://106.53.132.155:3000
socket合法域名: wss://106.53.132.155:3000
uploadFile合法域名: https://106.53.132.155:3000
downloadFile合法域名: https://106.53.132.155:3000
```

### 5. 编译预览

点击"编译"按钮，使用抖音 App 扫码预览。

## 📁 项目结构

```
music-douyin/
├── app.js              # 应用入口
├── app.json            # 全局配置
├── app.ttss            # 全局样式
├── pages/
│   └── index/          # 首页
│       ├── index.js    # 页面逻辑
│       ├── index.ttml  # 页面模板
│       └── index.ttss  # 页面样式
└── utils/              # 工具函数
```

## 🔧 核心 API 对比

| 功能 | Web 版本 | 抖音小程序 |
|------|---------|-----------|
| 音频播放 | HTML5 Audio | tt.createInnerAudioContext |
| WebSocket | Socket.IO | tt.connectSocket |
| 文件上传 | Multer | tt.uploadFile |
| 网络请求 | fetch | tt.request |

## 📋 注意事项

1. **域名备案**：服务器域名必须备案
2. **HTTPS**：必须使用 HTTPS/WSS
3. **音频格式**：支持 MP3, WAV, OGG, M4A
4. **文件大小**：上传限制 50MB

## 🌐 与 Web 版本互通

抖音小程序可以与 Web 版本互通：
- 使用相同的房间 ID
- 连接相同的服务器
- 同步播放状态

## 📝 更新日志

### v1.0.0
- 初始版本
- 支持基本的播放同步
- 支持文件上传

## 📞 联系方式

如有问题，请提交 Issue 或联系开发者。

---

**基于 Web 版 v1.1.0 转换**
