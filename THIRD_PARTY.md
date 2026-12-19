# 代码与素材范围

- 生成手机入口二维码使用 Kazuhiko Arase 的 [qrcode-generator 1.4.4](https://github.com/kazuhikoarase/qrcode-generator)，源码见 [二维码.js](二维码.js)，MIT 声明见 [第三方许可](第三方许可.txt)。该许可仅适用于对应组件。
- 示例节奏由 [build.py](build.py) 合成。顾客上传的照片、定稿和语音不属于仓库内容。
- 工作台由本地程序生成图案与装饰字。没有分发字库，跨平台字形会回退。产品示意由 SVG 绘制，开瓶结构需针对所选实物核验。
- Playwright 和 Chromium 只在自动测试中使用，未打包开发环境或二进制程序。
