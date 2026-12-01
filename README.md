# 最长的一秒

**《The Longest Second》中文复刻版**

> **本项目复刻自 [@jayypatel18](https://x.com/jayypatel18) 的互动作品《The Longest Second》。**
> 原作：<https://claude.ai/artifact/Nt5GbWMBecG8HA28Xw5qTD>
>
> 整体结构、镜头语言，以及第 4–9 幕的画面写法（程序化着色器、实例化几何、编排好的镜头），都沿用了原作，网页里约三分之一的代码直接来自原作。原作没有附带许可证，原作部分的版权归原作者所有。本仓库**没有获得原作者的授权**，因此不对网页本体（`index.html`）提供开源许可。原作者如有要求，我们会立即修改或删除。

![封面](docs/cover.jpg)

## 这是什么

凌晨 2:47，深圳的出租屋。你睡不着，在给妈的对话框里打了「妈，我今年」，又删掉，转头去问 AI：

> 睡不着。今年不回家过年，怎么跟我妈说？

这个网页把 AI 回答这句话的那不到一秒放慢，带你走一遍它真实经过的路：这句话变成电波飞出窗外，钻进光纤一路往西，进到山里的机房，被拆成一串数字，穿过模型的每一层，再从十几万个候选里一个字一个字挑出来。0.6 秒后答案到了。

接下来回到人身上。全国不只你一个人在这样问。你放下手机，2:49，锁屏亮了：「妈看到了。没事，早点睡。」原来她也没睡。一夜过去，天亮了，输入框留给你。

对它来说是一秒，对你来说是一夜。

| | | |
|---|---|---|
| ![](docs/shot-40.jpg) | ![](docs/shot-75.jpg) | ![](docs/shot-112.jpg) |
| ![](docs/shot-136.jpg) | ![](docs/shot-178.jpg) | ![](docs/shot-203.jpg) |

## 和原作不一样的地方

- 故事、文案、旁白字幕全部改成中文，背景换成在外打工的人过年不回家这件事，AI 换成 DeepSeek。
- 全国地图用中国县级行政区数据（2889 个县、区、县级市），出现全国地图时加「南海诸岛」附图。
- 第 12–14 幕（「不只是你」全国地图、「她也没睡」、「轮到你了」）按中文故事重写。
- 结尾可以自选起点和终点，能搜到县级；也支持用 `?routes=深圳-太原,北京-洪洞县` 预设路线，方便录视频。
- 第 1 幕出租屋、彩蛋、手机界面、过年的音效都按中文语境重做。

## 怎么打开

直接用浏览器打开 `index.html` 就行，需要联网，因为要加载 three.js 和字体。也可以在仓库目录下起一个本地服务：

```bash
python3 -m http.server 8000
# 浏览器打开 http://localhost:8000
```

## 录成视频

`tools/` 里是把网页逐帧录成视频的工具：随机数固定、时间是虚拟的、一帧一帧推进，画面和声音分两遍渲染，所以严格对齐。另外还有导演脚本（每一幕停多久、字幕、井喷段、结尾留白）、配乐混音、封面生成。用法见 [tools/README.md](tools/README.md)。

成片里用的两首配乐（Nils Frahm《Says》、Ludovico Einaudi《Experience》）有版权，**不在仓库里**。

## 致谢与第三方资源

见 [NOTICE.md](NOTICE.md)。

---

## English

**A Chinese re-creation of [@jayypatel18](https://x.com/jayypatel18)'s interactive piece *The Longest Second*** (original: <https://claude.ai/artifact/Nt5GbWMBecG8HA28Xw5qTD>).

The overall structure, camera language and the visuals of scenes 4–9 follow the original, and roughly a third of the page's code comes directly from it. The original carries no license, so all rights to those parts remain with the original author. This repository has **not** been authorized by the original author, and no open-source license is granted for the web page (`index.html`). We will change or remove it on the author's request.

This version retells the story in Chinese: a migrant worker in Shenzhen, 2:47 a.m., trying to tell his mom he won't come home for the Lunar New Year, asks DeepSeek. The page slows down the 0.6 seconds it takes the model to answer. The national map uses county-level data for China. The tools in `tools/` (frame-exact video export, director script, music mix, cover generator) are our own work and are MIT-licensed.
