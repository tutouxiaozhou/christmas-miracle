# A Christmas Miracle 2.0 · 圣诞奇迹

### 小红书出片

左上角雪花打开「圣诞魔法」。在「回放与拍摄」里点「记录奇迹」即可导出。默认使用精简布局，地址加上 ?full=1 可进入完整版，显示录制快捷按钮并启用场景彩蛋。推荐先在「专属定制」填写署名、收件人、纪念日、祝福和信件，再上传照片。双手比心或点爱心模式会显示名字和相识天数，纪念日算第一天。

1. 在「变换主题」选择香槟金、樱花粉、冰雪蓝、银河紫、圣诞红或月光白。点主题会先散开再聚合。
2. 「时光隧道」依次展示照片和回忆。「纯净拍摄」淡出控件，点屏幕唤回退出按钮，或按 Esc。手写时可在屏幕上画字，画出闭合爱心触发粉色主题。
3. 「记录奇迹」选择 9:16 或 3:4。壁纸输出 PNG，视频为 15 或 30 秒，分辨率为 1080×1920 或 1080×1440。保持页面在前台，等待作品预览，再保存。视频采用自动运镜与编排，包含星云、相册、比心、流星和烟花。短片按时长展示部分照片。优先导出 MP4，具体格式、流畅度和音轨取决于浏览器的 MediaRecorder 与编码能力。桌面 Chrome 已验证。拍摄时尽量用与成片相近的窗口比例，居中裁切可能裁掉边缘装饰。画布输出不包含摄像头和操作界面。
4. 可从「专属定制」点击曲名选择本地音频。音乐只在本次会话有效，录制包含场景声音，静音时无声。请使用有权发布的音频和照片。

### 魔法与彩蛋

- 开启手势控制后，单食指在空中写字，双手合十进入许愿，食指和中指比耶触发烟花并尝试保存壁纸。嘟嘴略停再放松触发飞吻，使用 Face Landmarker 的 mouthPucker 分数。菜单也可直接触发飞吻。画面仅在本机推理。
- 「吹气许愿」中可输入心愿。点击开启麦克风后先安静半秒，再向麦克风吹气。按连续音量检测，嘈杂环境可能误触，可改用轻触。关闭窗口或许愿后停止采集。麦克风不会录入视频。
- 「摇一摇」启用运动传感器。手机浏览器和权限支持时可摇动降雪，也有手动降雪按钮。
- 连点星星五次、长按树身三秒、快速横扫、双击或长按空白天空、拆完五个礼物，以及 12 月 25 日打开都有彩蛋。详情见「彩蛋指南」。

### 私人贺卡链接

在「赠送贺卡」确认内容，点生成后才会提交加密贺卡。浏览器用 AES-GCM 加密，密钥在网址 # 之后，完整链接即访问凭证。相册会压缩，整个加密请求约 4 MB 上限。不要公开含私人内容的链接。收到的卡片不会覆盖接收者本来的本地相册。链接有效期七天。本机开发与预览通过 Vite 中间件写入 .cards，过期文件在下一次请求时清理，默认仅本机可访问。

公网分享需要部署整个项目及 api/card.js。Vercel 项目中为服务端设置 Upstash Redis 的 UPSTASH_REDIS_REST_URL 和 UPSTASH_REDIS_REST_TOKEN，重新部署。不要使用 VITE_ 前缀，不要把令牌写入源码。未配置存储时，Vercel 分享接口返回不可用。纯静态 dist 不含此接口。Redis 按七天 TTL 保存密文。大范围公开发布前建议在部署平台限制 /api/card 的请求频率和存储额度。

### 本地测试

在项目根目录使用 Node 24 执行 node tests/gestures.mjs 可验证七类手部坐标判定。人脸模型来自 [MediaPipe Face Landmarker](https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task)。


一个无需后端的 React + TypeScript + Vite 贺卡。建议使用带硬件加速的现代浏览器。需要 WebGL 2 才能看到三维场景。

## 本地运行

使用 Node.js 22.12+ 或 24。在含 package.json 的目录执行

```sh
npm ci
npm run dev
```

访问终端打印的 localhost 地址。端口被占用时，Vite 会自动换一个端口。生产构建和预览使用

```sh
npm run build
npm run preview
```

## 体验

- 开场约 7 秒，可跳过。第一次点按后开始播放《Last Christmas》纯音乐改编版。右上角扬声器控制静音，悬停或聚焦后可调音量。
- 横向拖动旋转，滚轮或双指捏放改变距离。双击树身可短暂散开，底部的「粒子散开」可保持星云状态。轻触空白处或移动鼠标可唤回工具栏。
- 点击星星看烟花，点礼盒拆开祝福。点击照片编辑日期、文案。点背景或按 Esc 返回。
- 第一次上传会替换示例，之后会追加。照片缩放到最长边 1800 像素以内，在当前浏览器当前站点的 IndexedDB 保存。清除站点数据、隐私浏览结束或更换设备、端口后可能无法看到原相册。可在照片右上角删除自己的照片，删完恢复示例。此功能不提供原图备份。
- 「手势控制」使用本地摄像头，再次点击可关闭。在光线均匀的环境中让手腕和指尖完整入镜，保持姿势约半秒。张掌散开，握拳聚合，左右移手带动旋转，食指与拇指捏合选取最近的可见照片。双手食指尖相接、拇指尖相接，食指高于拇指，组成爱心。切换有约 0.8 秒锁定。摄像头要求 localhost 或 HTTPS。模型、WASM、字体和示例照片均从本站加载，不上传画面。
- WebGL 2 不可用时展示简化相册。全屏取决于浏览器支持。

## 自定义

编辑 src/config.ts 中的 title、greeting、love、wishes、colors、particles、mobile、volume、musicTitle 和 musicUrl。内置音乐放在 public，录制从主旋律第一拍开始。配色的光晕和粒子亮度还可在 src/points.ts 和 src/tree.vert 中微调。建议 particles 设置为 20000 到 50000，mobile 不超过 particles。持续低帧率会降低分辨率和抽样数量。

在 public 放入 JPG 并修改 samples 中不带扩展名的文件名与对应文案。示例日期在 src/main.tsx 的 samples 中设置。发布到公网时 public 中的照片会随网站公开。浏览器内上传的私人相册不会随部署发布。

## Vercel

将此目录的源码、package-lock.json 和 public 提交到自己的仓库，排除 node_modules 和 dist。在 Vercel 导入仓库，Root Directory 指向含 package.json 的目录，框架选 Vite，安装命令 npm ci，构建命令 npm run build，输出目录 dist。使用站点根路径部署，视频和场景可独立运行，贺卡链接另需配置上述 Redis 存储。部署后在 HTTPS 地址上检查首次相机授权。

## 资源

- 默认照片来自 [Unsplash](https://unsplash.com/license)，原图地址为 https://images.unsplash.com/photo- 加上 samples 中的 ID。建议正式发布前换成自己的回忆。
- Great Vibes 与 Noto Serif SC 由 Fontsource 提供，采用 SIL OFL。默认曲目为 George Michael 作曲的《Last Christmas》纯音乐改编，使用 tools/last_christmas.py 合成，无 Wham! 原唱录音。旋律参考 [Piano Keyboard Notes](https://www.pianokeyboardnotes.com/last-christmas-wham-piano.html)。未取得本曲的公开发布授权。发小红书前请确认音乐使用权限，或将网页静音录制并在平台内选择可用的授权版本。备用曲目《圣诞铃响》是为本项目合成的《铃儿响叮当》和《Deck the Halls》器乐串烧，未使用第三方录音。用 Python 3 + NumPy 运行 tools/sleigh.py 生成 WAV，再用 FFmpeg 转为 public/sleigh.mp3。
- [MediaPipe Hand Landmarker 模型](https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task) 与 @mediapipe/tasks-vision 的 WASM 文件已放在 public。更新依赖时请同步 wasm 文件。
