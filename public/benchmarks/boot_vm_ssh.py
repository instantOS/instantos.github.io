#!/usr/bin/env python3
"""Boot the instantOS live ISO and probe it over SSH (no serial login shell)."""
import argparse
import json
import os
import re
import subprocess
import sys
import time

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from boot_vm import iso_boot_assets  # noqa: E402

HERE = os.path.dirname(os.path.abspath(__file__))


def main():
    p = argparse.ArgumentParser()
    p.add_argument("--iso", required=True)
    p.add_argument("--ram", type=int, required=True)
    p.add_argument("--tag", required=True)
    p.add_argument("--timeout", type=int, default=600)
    p.add_argument("--settle", type=int, default=120)
    p.add_argument("--probe-timeout", type=int, default=300)
    p.add_argument("--port", type=int, default=2222)
    p.add_argument("--vga", default="cirrus")
    p.add_argument("--smp", type=int, default=2)
    p.add_argument("--probe", default="echo __OK__")
    args = p.parse_args()

    kpath, ipath, uuid = iso_boot_assets(args.iso, args.tag)
    serial = os.path.join(HERE, f"{args.tag}.serial")
    append = (f"console=ttyS0,115200 systemd.show_status=1 "
              f"archisobasedir=instos archisosearchuuid={uuid}")
    qemu = [
        "qemu-system-x86_64", "-name", args.tag, "-m", str(args.ram), "-smp", str(args.smp),
        "-display", "none", "-serial", f"file:{serial}", "-monitor", "none",
        "-no-reboot", "-machine", "pc", "-vga", args.vga,
        "-kernel", kpath, "-initrd", ipath, "-append", append,
        "-drive", f"file={args.iso},media=cdrom,readonly=on,if=ide",
        "-netdev", f"user,id=n1,hostfwd=tcp::{args.port}-:22",
        "-device", "virtio-net-pci,netdev=n1",
    ]
    result = {"tag": args.tag, "ram_mib": args.ram, "qemu": " ".join(qemu), "start": time.time()}
    proc = subprocess.Popen(qemu, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    try:
        ssh_base = ["sshpass", "-p", "instantos", "ssh",
                    "-o", "StrictHostKeyChecking=no", "-o", "UserKnownHostsFile=/dev/null",
                    "-o", "ConnectTimeout=5", "-o", "PreferredAuthentications=password",
                    "-p", str(args.port), "instantos@127.0.0.1"]
        deadline = time.time() + args.timeout
        ready = False
        while time.time() < deadline:
            if subprocess.run(ssh_base + ["true"], capture_output=True).returncode == 0:
                ready = True
                break
            time.sleep(10)
        result["ssh_ready"] = ready
        result["ssh_ready_s"] = round(time.time() - result["start"], 1)
        if ready:
            time.sleep(args.settle)
            r = subprocess.run(ssh_base + [args.probe], capture_output=True, text=True,
                               timeout=args.probe_timeout)
            result["probe_rc"] = r.returncode
            result["probe_output"] = re.sub(r"\x1b\[[0-9;?]*[a-zA-Z]", "", r.stdout)[-20000:]
            result["probe_stderr"] = r.stderr[-2000:]
        else:
            result["error"] = "ssh never ready"
    finally:
        proc.kill()
        proc.wait()
        result["duration_s"] = round(time.time() - result["start"], 1)

    with open(os.path.join(HERE, f"{args.tag}.json"), "w") as f:
        json.dump(result, f, indent=2)
    print(json.dumps({k: v for k, v in result.items() if "output" not in k}, indent=2))
    if result.get("probe_output"):
        print("=== PROBE OUTPUT ===")
        print(result["probe_output"])


if __name__ == "__main__":
    main()
