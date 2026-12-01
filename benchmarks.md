---
title: Benchmarks
description: How the instantOS and Omarchy RAM benchmarks were run, with exact commands and data so anyone can reproduce them.
---

# RAM benchmarks: instantOS vs Omarchy

The chart on the [home page](/) compares the memory needed by instantOS and
Omarchy 4.5. This page documents exactly how those numbers were produced so
they can be checked and reproduced. Both systems were booted from unmodified,
checksum-verified release images; nothing was slimmed down, no services were
disabled to lower the numbers, and the same measurement code was used for both.

::: warning Mind the slop
This write-up is an entirely AI-generated summary of the benchmarks we ran, so
mind the slop: the measurements, commands, hashes and raw JSON are real data
produced by our test runs, but the prose explaining them was written by an AI
and may contain mistakes. Verify any claim against the
[raw data](#reference-harness-and-raw-data) before relying on it.
:::

## Results

| Measurement | instantOS 2026.11.17 | Omarchy 4.5.0 |
|---|---:|---:|
| Minimum RAM, desktop running without swap | **576 MB** (live ISO) | **2048 MB** |
| Idle RAM, installed desktop, welcome app closed | **487 MB** | **1532 MB** |
| Idle RAM, live ISO with welcome app open | 652 MB | — (installer ISO) |
| Swap used at the minimum | 0 | 0 |
| Installed desktop at 512 MB | runs, 36 MB swap | — (not tested) |
| Installed desktop at 1.5 GB | — | 347 MB swap |
| Installed desktop at 1 GB | — | 380 MB swap |

- **Minimum RAM** is the smallest guest RAM at which the desktop is running
  and `free` reports zero swap after settling.
- **Idle RAM** is `MemTotal - MemAvailable` from `/proc/meminfo`, after the
  desktop has settled. `free -m`'s `used` column agrees with it.
- The instantOS minimum is from its live ISO (what you download and boot). Its
  idle figure is from an installed system with the welcome app closed; the
  live ISO idles at 652 MB with the welcome terminal open.
- The Omarchy figure is from an installed system, because Omarchy's ISO is an
  installer rather than a live desktop. Its minimum is the smallest RAM where
  the installed desktop runs with zero swap.

## Test environment

- Host: 32 vCPU, 62 GiB RAM, no `/dev/kvm`.
- QEMU 8.2.2, TCG emulation only, `-display none`, no GPU acceleration.
- Both idle measurements used 4 vCPU, 4 GiB guest RAM and QEMU's `virtio` VGA.
- instantOS used its shipped live ISO for the minimum and a stock `ins arch`
  install for the idle figure; Omarchy used a clean install from its shipped
  ISO.

QEMU's VGA choice matters for instantOS. instantWM's standalone DRM/KMS
backend requires a render-capable GPU: a DRM render node plus GBM/EGL. QEMU's
`cirrus` and `std` VGA adapters expose only a KMS card node (`/dev/dri/card0`)
and no render node (`/dev/dri/renderD*`), so instantWM exits at startup and
greetd eventually hits its restart limit (`greeter exited without creating a
session`). Hyprland/wlroots can fall back to its pixman software renderer, so
it runs on those adapters. With
`-vga virtio`, Mesa provides a render node and GBM/EGL (using llvmpipe when
there is no host GPU), instantWM starts, and the measured system genuinely
includes the live compositor.

This is an instantWM backend requirement, not a RAM effect: the 576 MB
minimum and the idle samples used `virtio`, with `instantwm` alive and
`greetd` active. The `cirrus` runs were only used to establish that the
initramfs cannot unpack below 576 MB; they are not the published idle
figures.

## Artifacts

Both images were downloaded from their official release pages and verified
before booting.

**instantOS** — `instantos-2026.11.17-x86_64.iso`

```text
c812c9801cf17c9ab9acbad1e6c556b96a8b1392feaa470e6d463f043803c9a5
```

**Omarchy** — `omarchy-4.5.0-x86.iso`

```text
5d6288bc57f96f6231719830457582c846a2291985201c36a9a7d1216978b00f
```

Download links are on the [download page](/download) and
[omarchy.org](https://omarchy.org/). Verify both hashes before measuring.

## Measuring instantOS

Boot the live ISO's own kernel and initramfs directly, with a serial console
and SSH port forwarding. The ISO stays attached as a CD-ROM; do not enable
`copytoram` (archiso leaves it off for optical media, which is what a normal
boot does).

```sh
# 1. Get the boot files and the ISO's volume UUID.
sudo mount -o loop,ro instantos-2026.11.17-x86_64.iso /mnt/iso
cp /mnt/iso/instos/boot/x86_64/vmlinuz-linux .
cp /mnt/iso/instos/boot/x86_64/initramfs-linux.img .
ISO_UUID=$(sudo blkid -p -s UUID -o value instantos-2026.11.17-x86_64.iso)
sudo umount /mnt/iso

# 2. Boot it. Start with 1024 MB, then lower it in 32 MB steps.
qemu-system-x86_64 -m 1024 -smp 4 -display none -vga virtio \
  -kernel vmlinuz-linux -initrd initramfs-linux.img \
  -append "archisobasedir=instos archisosearchuuid=$ISO_UUID console=ttyS0,115200" \
  -drive file=instantos-2026.11.17-x86_64.iso,media=cdrom,readonly=on,if=ide \
  -netdev user,id=n1,hostfwd=tcp::2222-:22 \
  -device virtio-net-pci,netdev=n1
```

Wait until SSH answers (about four minutes under TCG), then sample:

```sh
sshpass -p instantos ssh -o StrictHostKeyChecking=no -p 2222 instantos@127.0.0.1 '
  pgrep -a -x instantwm
  systemctl is-active greetd
  grep -E "MemTotal|MemAvailable" /proc/meminfo
  free -m
'
```

The desktop counts as running when `instantwm` is present and `greetd` is
active. Leave the VM alone for two minutes before sampling. Lower `-m` until
the desktop no longer comes up: 576 MB works, 568 MB fails during initramfs
unpacking (`Initramfs unpacking failed: write error`).

## Measuring installed instantOS

The idle figure in the chart is from an **installed** system, not the live ISO.
It was installed with the ISO's own installer (`ins arch exec`) using a
hand-written `questions.toml`: automatic partitioning, btrfs, no encryption,
username `instantos`. GDM was set to autologin into the `instantwm-wayland`
session, and the welcome app was closed before sampling.

That desktop runs `instantwm --backend drm` on the same QEMU `virtio` GPU.
At 4 GiB it uses **487 MB with zero swap** after settling. At 512 MB it still
boots and starts instantWM, but `free` reports **36 MB of swap**, so 576 MB
(the live ISO's no-swap boot floor) remains the stated minimum.

## Measuring Omarchy

Omarchy's ISO installs itself when a second drive labelled `cidata` contains
`user_configuration.json` and `user_credentials.json`. The full unattended
installer helpers used here are in the
<a href="/benchmarks/prepare_omarchy.py">reference harness</a>, but the shape is:

1. Create a 40 GiB target disk and a small FAT image labelled `cidata`
   containing the archinstall configuration and credentials.
2. Boot `omarchy-4.5.0-x86.iso` with both attached, install unattended.
3. Boot the installed kernel/initramfs directly (or the installed Limine
   entry) with `console=ttyS0,115200`.
4. Log in and sample the same `/proc/meminfo` fields after the desktop settles.

For this test the installed system was left **unencrypted**
(`"encryption_type": "no_encryption"`). Omarchy encrypts by default; LUKS does
not change idle RAM, but its Argon2id key derivation takes many minutes per
boot under TCG. SDDM was set to autologin into the `hyprland-uwsm` session so
the sample is a logged-in Hyprland + Quickshell desktop rather than the
greeter. The greeter alone used about 788 MB.

Sample after at least five minutes of idle:

```sh
grep -E 'MemTotal|MemAvailable' /proc/meminfo
free -m
pgrep -a -x Hyprland
pgrep -a -x quickshell
```

2 GiB was the smallest RAM where Omarchy reached the desktop with **zero
swap**. At 1.5 GiB and 1 GiB it still reaches the desktop, but swaps
347 MB and 380 MB respectively, so those are not counted as the minimum.

## Reference harness and raw data

The scripts and raw JSON results are published alongside this page:

- [Machine-readable summary](/benchmarks/summary.json)
- <a href="/benchmarks/boot_vm.py">instantOS boot/probe harness</a>
- <a href="/benchmarks/boot_vm_ssh.py">instantOS SSH probe harness</a>
- <a href="/benchmarks/prepare_omarchy.py">Omarchy unattended install helper</a>
- <a href="/benchmarks/install_omarchy_manual.py">Omarchy install runner</a>
- <a href="/benchmarks/measure_omarchy_serial.py">Omarchy idle measurement</a>
- <a href="/benchmarks/install_instantos.py">instantOS unattended install</a>
- [instantOS minimum, 576 MB (JSON)](/benchmarks/instantos-min-576.json)
- [instantOS 568 MB, initramfs failure (JSON)](/benchmarks/instantos-568-fail.json)
- [instantOS live ISO idle, 4 GiB / 4 vCPU (JSON)](/benchmarks/instantos-live-idle-4g.json)
- [instantOS installed idle, 4 GiB, welcome closed (JSON)](/benchmarks/instantos-installed-idle-4g.json)
- [instantOS installed idle, 4 GiB, welcome open (JSON)](/benchmarks/instantos-installed-idle-4g-welcome.json)
- [instantOS installed, 512 MB with swap (JSON)](/benchmarks/instantos-installed-512.json)
- <a href="/benchmarks/measure_installed_serial.py">instantOS installed-session measurement harness</a>
- [Omarchy minimum, 2 GiB (JSON)](/benchmarks/omarchy-min-2g.json)
- [Omarchy idle, 4 GiB (JSON)](/benchmarks/omarchy-idle-4g.json)
- [Omarchy 1.5 GiB, with swap (JSON)](/benchmarks/omarchy-1536.json)
- [Omarchy 1 GiB, with swap (JSON)](/benchmarks/omarchy-1024.json)

The JSON files are the measurement program's own output. They include the
exact QEMU command line and the raw `/proc/meminfo` sample.

## Controls and deviations

- Both images were verified by the SHA256 hashes above before booting.
- No packages were removed, no services were masked or disabled, and no kernel,
  sysctl, zram, or swap tuning was applied beyond what each installer ships.
- instantOS used the stock live ISO for the minimum, and a stock `ins arch`
  install for the idle figure. The only device-level change is QEMU's
  `virtio` VGA, required because instantWM's DRM backend needs a render node
  and GBM/EGL, which QEMU's `cirrus`/`std` adapters do not provide. Hyprland
  has a software fallback and runs on those adapters; instantWM does not.
  Booting the ISO's own kernel with `console=ttyS0` does not change the
  userspace that is measured.
- The installed instantOS sample has GDM autologin into `instantwm-wayland`
  and the welcome app closed. The 512 MB run is reported with its swap use;
  it is not counted as a no-swap minimum.
- Omarchy used a stock 4.5.0 install with two measurement-only deviations:
  - Disk encryption was disabled (`no_encryption`). The default install is
    LUKS; encryption does not change idle RAM, but Argon2id key derivation
    takes many minutes per boot under TCG.
  - SDDM was set to autologin into the `hyprland-uwsm` session so the sample
    is a logged-in desktop. The greeter-only figure is reported separately.
- instantOS was sampled over a non-interactive SSH command; Omarchy was sampled
  over a serial login shell, which adds a small shell memory cost.
- Nothing was discarded: the 568 MB initramfs failure and the Omarchy
  1 GiB/1.5 GiB swap runs are included below and in the raw JSON.

## Notes and limitations

- These are VM measurements. QEMU has no GPU acceleration here; Hyprland and
  Quickshell render in software, which likely inflates Omarchy's figure on
  real hardware. instantWM is lightweight either way, so the real-hardware gap
  may be smaller than the VM numbers suggest.
- The instantOS minimum is from the live ISO, which also runs the welcome and
  installer applets. The idle figure is from an installed system with the
  welcome app closed; with the welcome terminal open the live image used
  652 MB at 4 GiB.
- Omarchy was measured with a serial login shell open for sampling; that adds
  a small amount of memory. The same is not true for instantOS, which was
  sampled over a non-interactive SSH command.
- No values were cherry-picked: the tables include the lower-RAM runs where
  the systems swap, and the instantOS initramfs failure at 568 MB.

_Last measured: November 2026._
