# OnlineMediaPlayer

![OnlineMediaPlayer 封面](assets/cover.svg)

一个纯前端、零后端的在线媒体播放器。通过 URL 参数传入媒体地址，自动根据文件扩展名选择合适的播放器并播放。

## 功能特性

- 根据 URL 扩展名自动分发播放器，无需手动选择
- 按需异步加载第三方播放库，只在需要时才加载对应脚本
- 加载依赖期间显示全屏 "Loading..." 提示
- 支持设置页面标题
- 基于 Webpack 打包，产物为单个 `omp.js` 入口脚本

## 支持的格式

| 格式 | 扩展名 | 播放实现 | 依赖库 |
| --- | --- | --- | --- |
| MP3 音频 | `.mp3` | 原生 `<audio>` | 无 |
| MP4 视频 | `.mp4` | 原生 `<video>` | 无 |
| HLS 流 | `.m3u8` | hls.js | `lib/hls/hls.min.js` |
| FLV 流 | `.flv` | flv.js | `lib/flv/flv.min.js` |
| MPEG-DASH 流 | `.mpd` | dash.js | `lib/dash/dash.all.min.js` |
| Flash 动画 | `.swf` | Ruffle（WASM 实现的 Flash 模拟器） | `lib/ruffle/ruffle.js` |

> 扩展名匹配不区分大小写；其他格式会弹出 `Unsupported` 提示。

## 使用方式

播放页面为 `omp.html`，通过查询参数传入媒体地址：

```
omp.html?url=<媒体地址>&title=<页面标题>
```

- `url`：媒体文件地址，支持相对路径，需进行 URL 编码（如 `res%2Fvideo.mp4`）
- `title`：可选，设置浏览器标签页标题

示例：

```
omp.html?url=res%2Fmusic.mp3
omp.html?url=res%2Fvideo.mp4
omp.html?url=res%2Fvideo.flv
omp.html?url=res%2Fsong%2Fstream.m3u8
omp.html?url=res%2Fdashvideo%2Fstream.mpd
omp.html?url=res%2FHealthTest.swf
```

项目中的 `public/index.html` 提供了上述示例的入口列表页。

## 快速开始

```bash
# 安装依赖
npm install

# 启动开发服务器（默认 http://localhost:8080）
npm run serve
```

构建：

```bash
# 开发模式构建（生成 source-map）
npm run debug_build

# 生产模式构建
npm run release_build
```

构建输出位于 `dist/`，包含：

```
dist/
├── omp.html
├── omp.js
└── lib/          # 从 public/lib 复制而来的第三方播放库与字体
```

> 注意：`public/index.html` 与 `public/res/`（示例媒体资源）不会被打包复制，仅由开发服务器从 `public/` 目录提供。部署时如需示例页面/资源，请自行一并托管，或直接使用 `omp.html?url=...` 播放在线资源。

## 项目结构

```
OnlineMediaPlayer/
├── src/
│   ├── Main.js          # 入口：解析查询参数、按扩展名选择播放器
│   ├── Player.js        # 播放器基类：依赖异步加载、Loading 提示
│   ├── MP3Player.js     # 原生 audio 播放
│   ├── MP4Player.js     # 原生 video 播放
│   ├── HLSPlayer.js     # hls.js 播放 HLS
│   ├── FlvPlayer.js     # flv.js 播放 FLV
│   ├── DashPlayer.js    # dash.js 播放 MPEG-DASH
│   └── FlashPlayer.js   # Ruffle 播放 SWF
├── public/
│   ├── index.html       # 示例入口页
│   ├── omp.html         # 播放器页面（会被复制到 dist）
│   ├── lib/             # 第三方库（hls/flv/dash/ruffle）与字体
│   └── res/             # 示例媒体资源（mp3/mp4/flv/HLS/DASH/SWF）
├── webpack.config.js
└── package.json
```

## 实现原理

1. `Main.js` 解析 `location.search`，读取 `url` 与 `title`。
2. 根据 `url` 的小写扩展名实例化对应的播放器子类。
3. 子类构造时调用基类 `Player`：先通过 `dependencies()` 获取所需脚本列表，若存在依赖则显示 Loading 提示并依次异步插入 `<script>`，加载完成后移除提示。
4. 调用子类的 `play()`，创建 `<audio>` / `<video>` / Ruffle 播放器并挂载到页面。
5. `FlashPlayer` 额外为 Ruffle 配置了中文字体（Alibaba PuHuiTi），并根据 SWF 地址推导 `base` 路径，以便正确加载 SWF 内部引用的相对资源。

## 技术栈

- 原生 JavaScript（ES Module）+ Webpack 5
- [hls.js](public/lib/hls/hls.min.js)、[flv.js](public/lib/flv/flv.min.js)、[dash.js](public/lib/dash/dash.all.min.js)
- [Ruffle](https://ruffle.rs/)（Flash 模拟器，WASM）

## License

[MIT](LICENSE) © 2025 梦宇