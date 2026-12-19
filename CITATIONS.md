# 技术实现与引用

本地 Python 版按配置调用赛事模型，也可只用人工接待。在线版用赛事模型作客服 [5]。开发时曾借助编程助手，本机拟真样机也使用过图像生成工具，其底图未随公开代码发布。无法核验的模型版本不作推断。

<a id="signal"></a>
## [1] 声音与插画

浏览器用 Web Audio API 解码音频，截取第一声道开头至多 15 秒，计算 128 段振幅，再平滑映射到装饰图形。原始录音不会随订单发送。本项目自行实现从音量变化到曲线、花瓣与云带的映射。参考 W3C Audio Working Group (2021), [Web Audio API, decodeAudioData](https://www.w3.org/TR/webaudio-1.0/#dom-baseaudiocontext-decodeaudiodata)。

<a id="sqlite"></a>
## [2] 订单与持久化

门店用 SQLite 写事务、唯一约束和外键管理订单。参考 SQLite 项目 [Transaction](https://www.sqlite.org/lang_transaction.html) 与 Python Software Foundation [sqlite3](https://docs.python.org/3/library/sqlite3.html)。浏览器端的草稿使用 [Indexed Database API](https://www.w3.org/TR/IndexedDB-3/)。

## [3] 自提与复购流程

设计参考 [Printful Design Maker](https://help.printful.com/hc/en-us/articles/50264179910673-How-does-the-Design-Maker-work)、[Shopify 到店取货](https://help.shopify.com/zh-CN/manual/fulfillment/setup/delivery-methods/pickup-in-store) 和 [Etsy 收藏](https://help.etsy.com/hc/en-gb/articles/115015439627-How-to-Keep-Track-of-Items-and-Shops-You-Love)。未接入上述平台，也未包含其私有素材。

## [4] 图案与排版

图案使用 SVG 和 Canvas 实现。题材依据保存在 [studio/app.js](studio/app.js) 的 reference 数组，设计室可以按所选主题导出来源表。样机为风貌与产品示意，没有建筑测绘或实物性能保证。

<a id="support"></a>
## [5] 门店对话

[5] DeepSeek. DeepSeek V4.1 Flash 1214, Chat Completions API. [版本公告](https://api-docs.deepseek.com/news/news261214/)及[请求格式](https://api-docs.deepseek.com/api/create-chat-completion/)，2026-12-19 查阅。赛事使用的模型标识为 `deepseek-v4.1-flash-1214`，来自赛事环境。本项目未使用本地模型权重。

顾客客服使用店铺资料、咨询文字和当前访客订单状态。商家店助使用同一型号 [5]，按任务接收门店统计与店主问题，或选定会话的近期咨询、商品资料和订单状态。模型不能操作订单。浏览器内的照片、录音和定稿不随咨询主动发送。AI 暂不可用时，页面标明常见问答或转交店员。
