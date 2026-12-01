#!/usr/bin/env python3
"""Extract the installed kernel, initramfs and Limine cmdline from the Omarchy disk."""
import glob
import os
import subprocess

HERE = os.path.dirname(os.path.abspath(__file__))


def sh(cmd, check=True):
    return subprocess.run(cmd, shell=True, check=check, capture_output=True, text=True).stdout.strip()


def main():
    disk = os.path.join(HERE, "omarchy-disk.qcow2")
    nbd = "/dev/nbd0"
    sh(f"sudo qemu-nbd --connect={nbd} --format=qcow2 {disk}")
    try:
        subprocess.run(f"sudo partprobe {nbd}", shell=True, capture_output=True)
        esp = None
        for part in sorted(glob.glob(nbd + "p*")):
            if sh(f"sudo blkid -p -s TYPE -o value {part}", check=False) == "vfat":
                esp = part
                break
        if not esp:
            raise RuntimeError("no ESP found")
        mnt = "/mnt/omarchy-esp"
        sh(f"sudo mkdir -p {mnt} && sudo mount {esp} {mnt}")
        try:
            kdirs = glob.glob(mnt + "/*/linux-omarchy")
            if not kdirs:
                raise RuntimeError("no linux-omarchy kernel dir on ESP")
            kdir = kdirs[0]
            sh(f"sudo cp {kdir}/vmlinuz {HERE}/boot/omarchy-vmlinuz")
            sh(f"sudo cp {kdir}/initramfs {HERE}/boot/omarchy-initramfs.img")
            sh(f"sudo chmod 644 {HERE}/boot/omarchy-vmlinuz {HERE}/boot/omarchy-initramfs.img")
            cmdline = None
            for conf_path in sorted(glob.glob(mnt + "/limine.conf*")):
                for line in open(conf_path).read().splitlines():
                    if line.strip().startswith("cmdline:"):
                        cmdline = line.split("cmdline:", 1)[1].strip()
                        break
                if cmdline:
                    break
            if not cmdline:
                raise RuntimeError("no cmdline entry in limine.conf")
            with open(os.path.join(HERE, "omarchy-cmdline.txt"), "w") as f:
                f.write(cmdline + "\n")
            print("kernel:", kdir)
            print("cmdline:", cmdline)
        finally:
            sh(f"sudo umount {mnt}")
    finally:
        sh(f"sudo qemu-nbd --disconnect {nbd} 2>/dev/null || true")


if __name__ == "__main__":
    main()
