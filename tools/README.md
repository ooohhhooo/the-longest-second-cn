# 录成视频

这里的工具把 `../index.html` 逐帧录成 1920×1080、30fps 的视频。

## 原理

- 网页里的 `Math.random`、`setTimeout`、`performance.now`、`Date.now` 都被替换掉：随机数用固定种子，时间是虚拟的，一帧一帧手动推进。所以每次渲染的结果完全一样。
- 画面和声音分两遍跑同一份导演脚本。画面用无头 Chrome 一帧帧截图，交给 ffmpeg 编码。声音用 `OfflineAudioContext` 离线渲染，再按录进成片的帧切出来。两遍严格对齐。
- `director.js` 是导演脚本，决定每一幕从几秒剪到几秒、点哪个彩蛋、打什么字、井喷段怎么排、结尾怎么留白。

## 需要

- Node.js 22+（用到内置的 `fetch` 和 `WebSocket`）
- Python 3
- ffmpeg
- Google Chrome。不在默认的 macOS 路径的话，用环境变量 `CHROME` 指定。

## 步骤

```bash
cd tools

# 1. 生成导出专用页面 cap.html（定稿网页 + 确定性补丁 + 导演脚本）
python3 build_cap.py

# 2. 抽几帧看看（最后一个参数是要截图的帧号列表；JUMP=1 直接从第 14 幕开始）
node run.mjs dry out "[300,1800,3600]"
JUMP=1 node run.mjs dry out "[300,900]"

# 3. 导出画面和音效
node run.mjs pic out      # → out/picture.mp4（libx264 crf 16）
node run.mjs audio out    # → out/sfx.wav

# 4. 混入配乐（需要你自己提供合法取得的音频），最后一个参数是总增益（dB）
bash mix.sh Says.flac Experience.flac out/sfx.wav 5.5     # 输出混音 wav 的路径

# 5. 合成
ffmpeg -i out/picture.mp4 -i <混音.wav> -vf scale=in_range=full:out_range=tv \
  -c:v libx264 -crf 18 -pix_fmt yuv420p -c:a aac -b:a 320k final.mp4
```

两遍日志（`out/log-pic.txt` 和 `out/log-audio.txt`）应该一致，一致就说明画面和声音对齐。

## 其他工具

- `music/chroma.py`：粗测一段音频的调性。网页的落地铃声是 E 调五声音阶，配乐要和它合得上。
- `music/edit_point.py`：在一首曲子里找和弦、节拍都对得上的两个剪接点。成片里《Experience》那一刀就是用它找的。
- `cover/`：用网页排版给截图加字，生成封面。用法是 `node shot.mjs jobs.json`，配置格式见 `jobs.example.json`，里面的 `room.png` 是用 `COVER=1 DSF=2 node run.mjs dry ...` 渲染出的 4K 干净截图。
