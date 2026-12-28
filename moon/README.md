# 日地月模型

可以拖动的太阳、地球、月亮 3D 模型，用来理解月相，以及不同地方每天几点能看到月亮、是什么形状。

- 「抬头看」：站在当地的地面上看月亮，标出方向、高度、全天路线；手机上可以用罗盘对准真实天空
- 「示意」和「真实比例」两种模式，可以切换
- 选城市、点地球、输入经纬度或用定位，看当地的月出、月落、方向、高度和月亮的倾斜角度
- 整月的月升月落图，接下来能看到的满月、新月、日食、月食
- 打开过一次后可以离线用，也能加到手机主屏幕

纯静态网页，没有构建步骤，也不收集数据。选过的地点只存在自己的浏览器里。本地运行：在这个文件夹里执行 `python3 -m http.server`，再打开 http://localhost:8000 。

更新文件后，把 `sw.js` 里的 版本号 加一。

用到的开源项目：[three.js](https://threejs.org)（MIT）、[Astronomy Engine](https://github.com/cosinekitty/astronomy)（MIT）、[Natural Earth](https://www.naturalearthdata.com) 海岸线（公有领域）。
