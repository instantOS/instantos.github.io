import { copyFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { defineConfig } from 'vitepress'
import { keyboardShortcutsPlugin } from './plugins/keyboard-shortcuts.mjs'
import { RELEASES_PAGE } from './downloads.mjs'
import releases from './releases.json' with { type: 'json' }

// Links to public files (.py/.json harness scripts) are not pages. Without
// this, the client router treats unknown extensions as HTML and appends
// .html, turning /benchmarks/foo.py into a 404.
process.env.VITE_EXTRA_EXTENSIONS ||= 'py'

// https://vitepress.dev/reference/site-config
export default defineConfig({
  title: 'instantOS',
  description: 'instantOS website and docs',
  // Raw benchmark data and harness scripts live in public/benchmarks/.
  ignoreDeadLinks: [/^\/benchmarks\/.*\.(?:py|json)$/],
  head: [
    ['link', { rel: 'icon', href: '/favicon.ico' }],
    ['link', { rel: 'apple-touch-icon', sizes: '180x180', href: '/apple-touch-icon.png' }],
    ['link', { rel: 'icon', type: 'image/png', sizes: '32x32', href: '/favicon-32x32.png' }],
    ['link', { rel: 'icon', type: 'image/png', sizes: '16x16', href: '/favicon-16x16.png' }],
    ['link', { rel: 'manifest', href: '/manifest.json' }],
  ],
  async buildEnd(siteConfig) {
    // Serve the same installer script at /install and /install.sh
    // without keeping a duplicate copy in the repo.
    copyFileSync(resolve(siteConfig.outDir, 'install'), resolve(siteConfig.outDir, 'install.sh'))
  },
  markdown: {
    theme: {
      light: 'catppuccin-latte',
      dark: 'catppuccin-mocha',
    },
    config: (md) => {
      md.use(keyboardShortcutsPlugin)
      md.core.ruler.before('block', 'download-checksums', (state) => {
        if (!state.src.includes('<!-- download-checksums -->')) return
        state.src = state.src.replace(
          '<!-- download-checksums -->',
          [
            `[Live ISO SHA256](${releases.release?.sha256Url ?? RELEASES_PAGE})`,
            `[Offline ISO SHA256](${releases.offline?.sha256Url ?? RELEASES_PAGE})`,
          ].join('\n\n'),
        )
      })
    },
  },
  themeConfig: {
    // https://vitepress.dev/reference/default-theme-config
    search: {
      provider: 'local',
    },

    nav: [
      { text: 'Download', link: '/download' },
      { text: 'Documentation', link: '/docs/' },
      { text: 'Tips', link: '/tips/vim' },
      { text: 'Development', link: '/development/development' },
      { text: 'FAQ & Support', link: '/faq' },
      { text: 'Donate', link: '/docs/donate' },
    ],

    sidebar: {
      '/development/': [
        {
          text: 'Development',
          items: [
            { text: 'Overview', link: '/development/development' },
            { text: 'About me', link: '/developer' },
            { text: 'instantMENU', link: '/development/instantMENU' },
            { text: 'Roadmap', link: '/roadmap' },
            { text: 'Links', link: '/links' },
            { text: 'iConf', link: '/development/iconf' },
            { text: 'Menu API', link: '/development/menu' },
            { text: 'Status Bar', link: '/development/status' },
          ],
        },
      ],
      '/archive/': [
        {
          text: 'Archive',
          items: [
            { text: 'Overview', link: '/archive' },
            { text: 'st terminal', link: '/archive/terminal' },
            { text: 'instantARCH', link: '/archive/instantarch' },
            { text: 'imosid', link: '/archive/imosid' },
            { text: 'instantTHEMES', link: '/archive/instantthemes' },
            { text: 'Terminal Theme', link: '/archive/terminaltheme' },
            { text: 'iBuild', link: '/archive/ibuild' },
          ],
        },
      ],
      '/tips/': [
        {
          text: 'General Linux Tips',
          items: [
            { text: 'Vim hotkeys', link: '/tips/vim' },
            { text: 'Game Begin Guide', link: '/tips/gamebegin' },
          ],
        },
      ],
      '/docs/': [
        {
          text: 'Getting Started',
          items: [
            { text: 'Get Started', link: '/docs/' },
            { text: 'Arch Installer (ins arch)', link: '/docs/insarch' },
            { text: 'Update', link: '/docs/update' },
          ],
        },
        {
          text: "Beginner's Guide",
          items: [{ text: 'Installation Guide', link: '/docs/beginner/installguide' }],
        },
        {
          text: 'Configuration',
          items: [
            { text: 'ins CLI', link: '/docs/ins' },
            { text: 'instantWM', link: '/docs/instantwm' },
            { text: 'WM Settings', link: '/docs/wmsettings' },
            { text: 'instantwmctl', link: '/docs/instantwmctl' },
            { text: 'Dotfile management', link: '/docs/insdot' },
            { text: 'Customize', link: '/docs/customize' },
          ],
        },
        {
          text: 'Basic Features',
          items: [
            { text: 'Start Apps', link: '/docs/apps' },
            { text: 'Shortcuts', link: '/docs/shortcuts' },
            { text: 'Instant Assist', link: '/docs/instantassist' },
            { text: 'Screen Lock', link: '/docs/instantlock' },
            { text: 'Audio', link: '/docs/audio' },
          ],
        },
        {
          text: 'Wayland',
          items: [
            { text: 'Sway', link: '/docs/sway' },
            { text: 'Hyprland', link: '/docs/hyprland' },
            { text: 'Niri', link: '/docs/niri' },
          ],
        },
        {
          text: 'Tools & Utilities',
          items: [
            { text: 'Screenshots', link: '/docs/screenshots' },
            { text: 'Game Save Management', link: '/docs/insgame' },
            { text: 'Video Editing', link: '/docs/insvideo' },
            { text: 'Neovim', link: '/docs/neovim' },
            { text: 'File Search', link: '/docs/filesearch' },
            { text: 'Open With (ins open)', link: '/docs/insopen' },
            { text: 'Clipboard History', link: '/docs/clip' },
            { text: 'Passwords', link: '/docs/pass' },
            { text: 'Notifications', link: '/docs/notify' },
            { text: 'Programs', link: '/docs/programs' },
            { text: 'Quick Menu', link: '/docs/quickmenu' },
          ],
        },
        {
          text: 'Window Management',
          items: [
            { text: 'instantWM Overview', link: '/docs/instantwm' },
            { text: 'Hotkeys', link: '/docs/hotkeys' },
            { text: 'Modes', link: '/docs/modes' },
            { text: 'Overlays', link: '/docs/overlays' },
            { text: 'Layouts', link: '/docs/layouts' },
            { text: 'Floating Windows', link: '/docs/floating' },
            { text: 'Sticky Windows', link: '/docs/sticky' },
            { text: 'Scratchpad', link: '/docs/scratchpad' },
            { text: 'Fullscreen', link: '/docs/fullscreen' },
            { text: 'Tags', link: '/docs/tags' },
            { text: 'Alt-Tab', link: '/docs/alttab' },
            { text: 'Close Apps', link: '/docs/close' },
            { text: 'Shutdown', link: '/docs/shutdown' },
            { text: 'Visibility', link: '/docs/visibility' },
            { text: 'Drawing', link: '/docs/drawing' },
          ],
        },
        {
          text: 'Gaming',
          items: [{ text: 'Gaming', link: '/docs/gaming/gaming' }],
        },
      ],
      '/': [
        {
          text: 'General',
          items: [
            { text: 'About', link: '/about' },
            { text: 'Download', link: '/download' },
            { text: 'FAQ & Support', link: '/faq' },
            { text: 'Discord', link: 'https://dsc.gg/instantos' },
            { text: 'Links', link: '/links' },
            { text: 'Releases', link: '/releases/beta6' },
            { text: 'Archive', link: '/archive/' },
            { text: 'Thanks', link: '/thanks' },
          ],
        },
      ],
    },

    socialLinks: [
      { icon: 'github', link: 'https://github.com/instantOS/instantOS' },
      { icon: 'discord', link: 'https://dsc.gg/instantos' },
      { icon: 'youtube', link: 'https://youtube.com/paperbenni' },
      { icon: 'homepage', link: 'https://paperbenni.xyz' },
      {
        icon: {
          svg: '<svg role="img" viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg"><path fill="currentColor" d="M512 194.8c0 101.3-82.4 183.8-183.8 183.8-101.7 0-184.4-82.4-184.4-183.8 0-101.6 82.7-184.3 184.4-184.3C429.6 10.5 512 93.2 512 194.8zM0 501.5h90v-491H0v491z"/></svg>',
        },
        link: 'https://patreon.com/paperbenni',
      },
    ],
  },
})
