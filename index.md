---
layout: home
hero:
  name: instantOS
  text: it works. fast. powerful.
  tagline: An Arch-based distro for power users that just works
  image:
    src: /docs/assets/instantos.png
    alt: instantOS
  actions:
    - theme: brand
      text: Download
      link: /download
      # link: https://github.com/instantOS/instantOS/releases/download/v7-beta/instantos_beta7.iso
    # - theme: alt
    #   text: Other Downloads
    #   link: /download
    - theme: alt
      text: Documentation
      link: /docs/
    - theme: alt
      text: See it in action
      link: '#see-it-in-action'
features:
  - title: Just works
    icon: <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/></svg>
    details: The user does not have to worry about everything from Wi-Fi to volume and brightness, theming and notification-management. A graphical settings menu ensures accessibility for anyone just like with a desktop environment.
  - title: Power-user friendly
    icon: <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path d="M7 2v11h3v9l7-12h-4l4-8z"/></svg>
    details: instantOS has lots of functionality that goes beyond that of a normal desktop environment like tiling and instantASSIST that ensure a high skill ceiling.
  - title: Ultra lightweight
    icon: <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path d="M17 8C8 10 5.9 16.17 3.82 21.34l1.89.66l.95-2.3c.48.17.98.3 1.34.3C19 20 22 3 22 3c-1 2-8 2.25-13 3.25S2 11.5 2 13.5s1.75 3.75 1.75 3.75C7 8 17 8 17 8z"/></svg>
    details: The installed desktop idles at about 490 MB of RAM, and the live ISO boots in 576 MB. That leaves plenty of headroom even on modest hardware.
  - title: Feature rich
    icon: <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"/></svg>
    details: The small footprint is not achieved through measures like slimming down the kernel or compromising on features and visuals.
  - title: Hybrid window manager
    icon: <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path d="M3 13h8V3H3v10zm0 8h8v-6H3v6zm10 0h8V11h-8v10zm0-18v6h8V3h-8z"/></svg>
    details: instantWM can do both tiling and floating windows with none of them being a second class citizen.
  - title: Keyboard and Mouse support
    icon: <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path d="M20 5H4c-1.1 0-1.99.9-1.99 2L2 17c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm-9 3h2v2h-2V8zm0 3h2v2h-2v-2zM8 8h2v2H8V8zm0 3h2v2H8v-2zm-1 2H5v-2h2v2zm0-3H5V8h2v2zm9 7H8v-2h8v2zm0-4h-2v-2h2v2zm0-3h-2V8h2v2zm3 3h-2v-2h2v2zm0-3h-2V8h2v2z"/></svg>
    details: A keyboard centered workflow can make you much more productive but getting rid of the mouse is not the best thing for everyone.
---

<script setup>
import HomeVideos from './.vitepress/theme/components/HomeVideos.vue'
import ResourceComparison from './.vitepress/theme/components/ResourceComparison.vue'
</script>

<HomeVideos />

## Install instantOS or instantCLI

[Choose an installation method](/download): boot the instantOS Live ISO,
boot the Offline ISO, **or** run the command below from a standard, up-to-date
Arch Linux ISO. Both instantOS ISOs already include the installer.

On an existing Linux system, this command installs instantCLI:

```sh
bash <(curl -fsSL instantos.io/install)
```

**instantOS** is an Arch Linux-based distro that works out of the box but is still aimed at power users. Everything is lightning fast, flexible and just works.

In addition to the usual [Arch packages](https://github.com/instantOS/packages), we also package for the [Nix](https://nixos.org/explore.html) universal package manager (and [NixOS](https://nixos.org)) via **[instantNIX](https://github.com/instantOS/instantNIX/)**.

<ResourceComparison />

## Support/Community

Until the user base outgrows this, any questions will be answered immediately by the devs. You can open issues on [GitHub](https://github.com/instantOS), ask for help on the [Discord server](https://dsc.gg/instantos), on the [Subreddit](https://reddit.com/r/instantos) or write an email to [instantos@paperbenni.xyz](mailto:instantos@paperbenni.xyz)

## Get Involved

- [GitHub](https://github.com/instantos) - Contribute to the project
- [Documentation](/documentation)
- [Patreon](https://www.patreon.com/paperbenni) - Support on Patreon
- [Buy Me a Coffee](https://www.buymeacoffee.com/paperbenni) - One-time support
- [Liberapay](https://liberapay.com/paperbenni/) - Recurrent donations

## More Information

- [Partners](/thanks)
- [Links](/links) - A list of repos, todo and guidelines

Follow us on [Mastodon](https://mastodon.cloud/@paperbenni)!

---

instantOS is still in early beta, contributions always welcome
