# eagle-bird电脑手机互导

**bird-eagle手机电脑互导** 是桌面 Eagle 的插件，通过 `.birdpack` 交换包与 [Bird 安卓应用（eagle-bird）](https://github.com/dafeiwu666/eagle-bird) 双向传输素材。

## 安装

- 从 [GitHub Releases](https://github.com/dafeiwu666/eagle-bird-desktop/releases) 下载 `.eagleplugin`，在电脑上双击安装。批注互导需要 Eagle 4.0 build 22 或更高版本。
- Eagle 插件中心上架后，可在 [插件中心](https://community-cn.eagle.cool/plugins) 搜索「bird-eagle手机电脑互导」并安装。

## 使用

在 Eagle 打开插件，可以导出选中素材、导出当前素材库或导入 Bird 的交换包。在手机上可把收到的交换包通过「用其他应用打开」发给 Bird，或从 Bird 的「工具栏 → Eagle 互导」手动导入导出。

本地开发时，执行 `npm ci --omit=dev`，然后在 Eagle 的「插件 → 开发者选项 → 导入本地项目」选择本目录。
