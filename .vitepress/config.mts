import { defineConfig } from "vitepress";
import container from "markdown-it-container";

// xpi 不在 vitepress 的静态资源扩展名白名单里，不加就会被当成页面并改写成 .html 链接
process.env.VITE_EXTRA_EXTENSIONS ??= "xpi";

const base = "/Atlas-Docs/";

// https://vitepress.dev/reference/site-config
export default defineConfig({
  lang: "zh-CN",
  title: "Atlas",
  base,
  description: "你的首页，由你定义",
  head: [
    [
      "link",
      { rel: "icon", type: "image/svg+xml", href: `${base}images/favicon.svg` },
    ],
    [
      "script",
      {},
      `var _hmt = _hmt || [];
(function () {
  var hm = document.createElement("script");
  hm.src = "https://hm.baidu.com/hm.js?df4bd7beb058635288dd3606ff494b27";
  var s = document.getElementsByTagName("script")[0];
  s.parentNode.insertBefore(hm, s);
})();`,
    ],
  ],
  outline: {
    level: [2, 3],
    label: "本页目录",
  },
  markdown: {
    config: (md) => {
      md.use(container, "cols", {
        render: (tokens, idx) =>
          tokens[idx].nesting === 1 ? '<div class="md-cols">\n' : "</div>\n",
      });

      md.use(container, "col", {
        render: (tokens, idx) => {
          if (tokens[idx].nesting !== 1) return "</div>\n";

          const classes = ["md-col"];
          for (const flag of tokens[idx].info.trim().split(/\s+/)) {
            if (flag === "hcenter") classes.push("md-col-hcenter");
            else if (flag === "vcenter") classes.push("md-col-vcenter");
          }

          return `<div class="${classes.join(" ")}">\n`;
        },
      });
    },
  },
  vite: {
    server: {
      // 共享站只放行 mrkinte.github.io，本地开发直连会被 CORS 拦截
      proxy: {
        "/card-extensions": {
          target: "https://share.mrkinte.dpdns.org",
          changeOrigin: true,
        },
      },
    },
  },
  themeConfig: {
    // https://vitepress.dev/reference/default-theme-config
    logo: "/images/favicon.svg",

    nav: [
      { text: "文档", link: "/docs/introduction" },
      { text: "常见问题", link: "/docs/faq" },
      { text: "演示", link: "https://atlas.mrkinte.dpdns.org" },
    ],

    sidebar: [
      {
        text: "开始",
        items: [
          { text: "介绍", link: "/docs/introduction" },
          { text: "快速开始", link: "/docs/quick-start" },
        ],
      },
      {
        text: "功能",
        items: [
          { text: "首页与布局", link: "/docs/features/home" },
          { text: "卡片", link: "/docs/features/cards" },
          { text: "卡片扩展", link: "/docs/features/card-extensions" },
          { text: "站点设置", link: "/docs/features/settings" },
          { text: "系统状态", link: "/docs/features/system-status" },
          { text: "Docker", link: "/docs/features/docker" },
          { text: "备份与恢复", link: "/docs/features/backup" },
          { text: "HTTPS", link: "/docs/features/https" },
          { text: "账户与安全", link: "/docs/features/account" },
        ],
      },
      {
        text: "Live2D",
        items: [
          { text: "Live2D 看板娘", link: "/docs/live2d" },
          { text: "Live2D Studio", link: "/docs/live2d-studio" },
        ],
      },
      {
        text: "扩展与部署",
        items: [
          { text: "浏览器扩展", link: "/docs/guides/extension" },
          { text: "部署与运维", link: "/docs/guides/deployment" },
        ],
      },
      {
        text: "参考",
        items: [
          { text: "命令行", link: "/docs/reference/cli" },
          { text: "配置项", link: "/docs/reference/configuration" },
          { text: "API 概览", link: "/docs/reference/api" },
          { text: "常见问题", link: "/docs/faq" },
          { text: "忘记密码", link: "/docs/forgot-password" },
        ],
      },
    ],

    search: {
      provider: "local",
      options: {
        translations: {
          button: {
            buttonText: "搜索文档",
            buttonAriaLabel: "搜索文档",
          },
          modal: {
            noResultsText: "没有找到结果",
            resetButtonTitle: "清除",
            footer: {
              selectText: "选择",
              navigateText: "切换",
              closeText: "关闭",
            },
          },
        },
      },
    },

    socialLinks: [{ icon: "github", link: "https://github.com/Mrkinte/Atlas" }],

    footer: {
      message: "Powered by marjin",
    },
  },
});
