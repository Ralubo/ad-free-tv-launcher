"""Minimaler, rein lesender SDB-Client (Samsung/Tizen Debug Bridge, ADB-Drahtformat).

Baut eine Verbindung auf, liest das Geraetebanner und fragt Dienste ab.
Es wird nichts installiert, geschrieben oder gestartet.
Die Geraetekennung (DUID) wird nur mit --duid ausgegeben. Diese Ausgabe nie weitergeben.

Aufruf: python sdb_probe.py [--duid] <TV-IP> [Dienst ...]
"""
import socket
import struct
import sys

CNXN, OPEN, OKAY, CLSE, WRTE, AUTH = (
    int.from_bytes(n, "little") for n in (b"CNXN", b"OPEN", b"OKAY", b"CLSE", b"WRTE", b"AUTH")
)
DEFAULT_SERVICES = ["capability:", "shell:0 getduid", "shell:0 vd_applist"]


def send(sock, cmd, a0, a1, data=b""):
    head = struct.pack("<6I", cmd, a0, a1, len(data), sum(data) & 0xFFFFFFFF, cmd ^ 0xFFFFFFFF)
    sock.sendall(head + data)


def recv_exact(sock, n):
    buf = b""
    while len(buf) < n:
        chunk = sock.recv(n - len(buf))
        if not chunk:
            raise ConnectionError("Verbindung vom TV geschlossen")
        buf += chunk
    return buf


def recv(sock):
    cmd, a0, a1, length, _, _ = struct.unpack("<6I", recv_exact(sock, 24))
    return cmd, a0, a1, recv_exact(sock, length)


def query(sock, local_id, service):
    send(sock, OPEN, local_id, 0, service.encode() + b"\0")
    out, opened = b"", False
    while True:
        cmd, remote, local, data = recv(sock)
        if local != local_id:
            continue
        if cmd == OKAY:
            opened = True
        elif cmd == WRTE:
            out += data
            send(sock, OKAY, local_id, remote)
        elif cmd == CLSE:
            if remote:
                send(sock, CLSE, local_id, remote)
            return opened, out


def main():
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    args = [arg for arg in sys.argv[1:] if arg != "--duid"]
    if not args:
        sys.exit(__doc__)
    host = args[0]
    services = args[1:] or DEFAULT_SERVICES
    for version in (0x01000000, 0x02000000):
        print(f"== Handshake, Protokollversion {version:#x}")
        try:
            with socket.create_connection((host, 26101), timeout=8) as sock:
                send(sock, CNXN, version, 256 * 1024, b"host::\0")
                cmd, a0, a1, data = recv(sock)
                name = struct.pack("<I", cmd).decode("latin1")
                print(f"{name} version={a0:#x} maxdata={a1} banner={data!r}")
                if cmd != CNXN:
                    continue
                for i, service in enumerate(services, 1):
                    print(f"-- {service}")
                    try:
                        opened, out = query(sock, i, service)
                        print(f"geoeffnet={opened} bytes={len(out)}")
                        if service == "capability:" and len(out) >= 2:
                            out = out[2:]  # 16-Bit-Laengenfeld vor dem Text
                        if "duid" in service and "--duid" not in sys.argv:
                            out = b"(verborgen, siehe --duid)"
                        print(out.decode("utf-8", "replace"))
                    except socket.timeout:
                        print("Zeitueberschreitung")
                return 0
        except (OSError, ConnectionError) as exc:
            print(f"Fehler: {type(exc).__name__}: {exc}")
    return 1


if __name__ == "__main__":
    sys.exit(main())
