import datetime
import ipaddress
import os
import socket
import subprocess
import sys
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parent
VENV_PYTHON = ROOT_DIR / '.venv' / 'Scripts' / 'python.exe'
CERT_DIR = ROOT_DIR / 'certs'


def _ensure_dependencies():
    try:
        import flask  # noqa: F401
        import pymysql  # noqa: F401
        import dotenv  # noqa: F401
    except ImportError:
        if VENV_PYTHON.exists() and Path(sys.executable).resolve() != VENV_PYTHON.resolve():
            raise SystemExit(subprocess.call([str(VENV_PYTHON), *sys.argv]))
        raise


def detect_lan_ips() -> list[str]:
    ips: set[str] = set()
    try:
        with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as s:
            s.connect(('10.255.255.255', 1))
            primary = s.getsockname()[0]
            if primary and not primary.startswith(('127.', '169.254.')):
                ips.add(primary)
    except OSError:
        pass
    try:
        for info in socket.getaddrinfo(socket.gethostname(), None, socket.AF_INET):
            addr = info[4][0]
            if addr and not addr.startswith(('127.', '169.254.')):
                ips.add(addr)
    except OSError:
        pass
    return sorted(ips)


def ensure_dev_tls_cert(cert_dir: Path = CERT_DIR, extra_ips: list[str] | None = None) -> tuple[Path, Path, list[str]]:
    from cryptography import x509
    from cryptography.hazmat.primitives import hashes, serialization
    from cryptography.hazmat.primitives.asymmetric import rsa
    from cryptography.x509.oid import ExtendedKeyUsageOID, NameOID

    cert_dir.mkdir(parents=True, exist_ok=True)
    cert_path = cert_dir / 'dev-cert.pem'
    key_path = cert_dir / 'dev-key.pem'
    lan_ips = sorted(set(extra_ips if extra_ips is not None else detect_lan_ips()))
    target_ips = ['127.0.0.1', *lan_ips]

    # Reuse existing cert while valid and covering all current LAN IPs so phones keep trust.
    if cert_path.exists() and key_path.exists():
        try:
            existing = x509.load_pem_x509_certificate(cert_path.read_bytes())
            san = existing.extensions.get_extension_for_class(x509.SubjectAlternativeName).value
            san_ips = {str(ip) for ip in san.get_values_for_type(x509.IPAddress)}
            now_utc = datetime.datetime.now(datetime.timezone.utc)
            if existing.not_valid_after_utc > now_utc + datetime.timedelta(days=7) and set(target_ips).issubset(san_ips):
                return cert_path, key_path, lan_ips
        except Exception:
            pass

    key = rsa.generate_private_key(public_exponent=65537, key_size=2048)
    now_utc = datetime.datetime.now(datetime.timezone.utc)
    subject = x509.Name([x509.NameAttribute(NameOID.COMMON_NAME, 'UdyamSetu Local Dev')])
    san_entries = [x509.DNSName('localhost')]
    for ip_str in target_ips:
        san_entries.append(x509.IPAddress(ipaddress.ip_address(ip_str)))

    cert = (
        x509.CertificateBuilder()
        .subject_name(subject)
        .issuer_name(subject)
        .public_key(key.public_key())
        .serial_number(x509.random_serial_number())
        .not_valid_before(now_utc - datetime.timedelta(minutes=5))
        .not_valid_after(now_utc + datetime.timedelta(days=365))
        .add_extension(x509.BasicConstraints(ca=False, path_length=None), critical=True)
        .add_extension(
            x509.KeyUsage(
                digital_signature=True,
                key_encipherment=True,
                content_commitment=False,
                data_encipherment=False,
                key_agreement=False,
                key_cert_sign=False,
                crl_sign=False,
                encipher_only=False,
                decipher_only=False,
            ),
            critical=True,
        )
        .add_extension(x509.ExtendedKeyUsage([ExtendedKeyUsageOID.SERVER_AUTH]), critical=False)
        .add_extension(x509.SubjectAlternativeName(san_entries), critical=False)
        .sign(key, hashes.SHA256())
    )

    key_path.write_bytes(
        key.private_bytes(
            encoding=serialization.Encoding.PEM,
            format=serialization.PrivateFormat.TraditionalOpenSSL,
            encryption_algorithm=serialization.NoEncryption(),
        )
    )
    cert_path.write_bytes(cert.public_bytes(serialization.Encoding.PEM))
    return cert_path, key_path, lan_ips


_ensure_dependencies()

from backend import create_app  # noqa: E402

app = create_app()

if __name__ == '__main__':
    port = int(os.getenv('PORT', '5000') or 5000)
    https_mode = ('--https' in sys.argv) or (os.getenv('HTTPS_MODE', '0').strip().lower() in ('1', 'true', 'yes', 'on'))

    if https_mode:
        # Never enable Werkzeug interactive debugger when exposed on local Wi-Fi.
        host = os.getenv('HOST', '0.0.0.0')
        app.config['SESSION_COOKIE_SECURE'] = True
        cert_path, key_path, lan_ips = ensure_dev_tls_cert()
        print('')
        print('UdyamSetu HTTPS Phone Mode (local Wi-Fi)')
        print(f'  This PC: https://127.0.0.1:{port}')
        if lan_ips:
            for ip in lan_ips:
                print(f'  Phone:   https://{ip}:{port}')
        else:
            print('  Phone:   Connect to Wi-Fi and run ipconfig to find your IPv4 address.')
        print('')
        print('First-time phone setup:')
        print('  1. Your browser will show a warning because this is a local self-signed certificate.')
        print('     Chrome/Android: tap Advanced -> Proceed to <IP> (unsafe).')
        print('     Safari/iOS:     tap Show Details -> visit this website.')
        print(f'  2. If the phone cannot connect, allow TCP port {port} (Private network) in Windows Firewall.')
        print('')
        app.run(host=host, port=port, debug=False, threaded=True, ssl_context=(str(cert_path), str(key_path)))
    else:
        host = os.getenv('HOST', '127.0.0.1')
        debug = os.getenv('FLASK_DEBUG', '0') == '1'
        app.run(host=host, port=port, debug=debug, threaded=True)
