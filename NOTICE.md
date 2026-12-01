# 致谢与第三方资源

## 原作

- **《The Longest Second》**：作者 [@jayypatel18](https://x.com/jayypatel18)，原作地址 <https://claude.ai/artifact/Nt5GbWMBecG8HA28Xw5qTD>。
- 本项目是这部作品的中文复刻。结构、镜头语言和第 4–9 幕的画面写法沿用原作，网页里约三分之一的代码直接来自原作。
- 原作没有附带许可证，原作部分的版权归原作者所有。本仓库没有获得原作者授权，不对 `index.html` 提供开源许可。原作者如有要求，我们会立即修改或删除。

## 本仓库自己写的部分

- `tools/` 目录下的导出管线、导演脚本、混音和封面工具都是本项目自己写的，按 MIT 许可提供，见 [tools/LICENSE](tools/LICENSE)。
- 中文故事、文案、字幕和第 12–14 幕的重写由「小明造物所」完成。
- 网页里的 DeepSeek 拟人立绘是「小明造物所」账号自制的 AI 生成图。DeepSeek 的名称和标志归深度求索所有，本项目和深度求索没有任何关联。

## 第三方库、字体与数据

- [three.js](https://threejs.org/)（MIT），网页通过 jsDelivr CDN 加载 0.182.0 版。
- 字体通过 Google Fonts 和 jsDelivr 加载，都是 SIL Open Font License：
  - 思源宋体、思源黑体（Noto Serif SC / Noto Sans SC）
  - IBM Plex Mono
  - 马善政楷体（Ma Shan Zheng）
  - 霞鹜文楷（LXGW WenKai），仅视频导出用
- 中国行政区划和边界数据来自 [阿里云 DataV.GeoAtlas](https://datav.aliyun.com/portal/school/atlas/area_selector)（areas_v3，含台湾、南海诸岛和九段线）。项目做了抽稀和坐标转换。全国地图出现时都附「南海诸岛」附图。

## 不在仓库里的内容

- 成片里的两首配乐（Nils Frahm《Says》、Ludovico Einaudi《Experience》）有版权，不在仓库里。`tools/mix.sh` 需要你自己提供合法取得的音频文件。
- 成片视频文件太大，也没有放进仓库。
