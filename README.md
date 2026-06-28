# 🍅 Pomodoro Timer - 桌面番茄钟

一款基于 Electron + React + TypeScript 的桌面番茄钟应用，帮助你高效管理时间。

## 功能特性

- 🍅 经典番茄工作法（25分钟专注 + 5分钟休息）
- ⏱️ 圆形进度条实时显示倒计时
- 🔔 系统通知 + 提示音提醒
- 📋 托盘图标快捷控制
- ⚙️ 自定义时长、自动开始等设置
- 🎨 深色主题，三种模式配色切换

## 技术栈

- **Electron** — 桌面应用框架
- **React 18 + TypeScript** — 前端 UI
- **Tailwind CSS** — 样式
- **Vite** — 构建工具

## 快速开始

```bash
# 安装依赖
npm install

# 开发模式（浏览器预览）
npm run dev

# 开发模式（Electron 窗口）
npm run dev:electron

# 打包为 Windows 安装包
npm run build
```

## 项目结构

```
├── electron/              # Electron 主进程
│   ├── main.ts            # 主进程入口
│   └── preload.ts         # 安全桥接
├── src/                   # React 前端源码
│   ├── components/        # UI 组件
│   ├── hooks/             # 自定义 Hooks
│   ├── types/             # TypeScript 类型
│   └── App.tsx            # 主应用
├── public/                # 静态资源
└── package.json
```

## 许可证

MIT
