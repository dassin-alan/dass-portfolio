# Dass World · V11

打开离线[作品目录](site/index.html#works)或进入小镇的作品面板，可读六篇工程案例。研究所收录排程和材料实验，AI 实验室讲任务签收，图书馆讲事务，游戏厅讲空间通行，小屋讲画布故障。两种阅读方式使用[同一份内容](src/exhibits.json)。

![驾驶小镇](docs/driving.png)

[工程案例与设计取舍](docs/engineering.md) · [项目来源与贡献范围](PROVENANCE.md) · [持续集成记录](https://github.com/dassin-alan/dass-portfolio/actions/workflows/ci.yml)
[English](README.md)

从六座建筑进入七篇项目专题和五篇花园手记。可以先驾车到工作室，给一个画面加批注，再切到平面版阅读同一专题。

下载源码后用支持 WebGL 2 的浏览器打开 [山谷版](site/world.html)。低性能设备可直接打开[平面版](site/index.html)。两个文件放在一起即可离线切换。浏览器可能限制本地存储，重要进度建议导出。

## 从源码重建

需要 Node.js 24 和 npm。在仓库根目录执行以下命令，首次安装需要网络或已有缓存。

~~~sh
npm ci --prefix town --ignore-scripts
node build.mjs
node town/build.mjs
node --test --test-concurrency=1 town/tests/*.test.js checks/dom/studio.test.mjs
node town/build.mjs --check-lab
node checks/dom/integration.mjs
node checks/reproducibility/driving-stress.mjs
~~~

[操作](docs/controls.md) · [工程目录](docs/architecture.md) · [兼容性](docs/compatibility.md) · [依赖与许可](THIRD_PARTY_NOTICES.md)

交互测试使用模拟输入和渲染环境。真机性能与操作观感需另行验证。
