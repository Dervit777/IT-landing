#!/usr/bin/env python3
"""
Локальный сервер лендинга IT-поставщиков + приём заявок и journey.
Запуск: python server.py
"""
from __future__ import annotations

import json
import os
import smtplib
import ssl
import sys
import urllib.parse
import urllib.request
from datetime import datetime, timezone
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parent
LEADS_DIR = ROOT / "leads"
LEADS_FILE = LEADS_DIR / "leads.jsonl"
JOURNEY_FILE = LEADS_DIR / "journey.jsonl"
CONFIG_FILE = ROOT / "server_config.json"
PORT = int(os.environ.get("PORT", "8080"))
HOST = os.environ.get("HOST", "127.0.0.1")


def load_server_config() -> dict[str, Any]:
    if not CONFIG_FILE.exists():
        return {}
    try:
        with CONFIG_FILE.open(encoding="utf-8") as f:
            data = json.load(f)
        return data if isinstance(data, dict) else {}
    except (json.JSONDecodeError, OSError) as exc:
        print(f"[warn] {CONFIG_FILE.name}: {exc}", file=sys.stderr)
        return {}


def save_lead(payload: dict[str, Any]) -> None:
    LEADS_DIR.mkdir(parents=True, exist_ok=True)
    record = {"received_at": datetime.now(timezone.utc).isoformat(), **payload}
    with LEADS_FILE.open("a", encoding="utf-8") as f:
        f.write(json.dumps(record, ensure_ascii=False) + "\n")
    print(f"[lead] {payload.get('company', '—')}")


def save_journey(payload: dict[str, Any]) -> None:
    LEADS_DIR.mkdir(parents=True, exist_ok=True)
    record = {"received_at": datetime.now(timezone.utc).isoformat(), **payload}
    with JOURNEY_FILE.open("a", encoding="utf-8") as f:
        f.write(json.dumps(record, ensure_ascii=False) + "\n")
    event = payload.get("event") or payload.get("type", "record")
    print(f"[journey] {event}")


def format_lead_text(payload: dict[str, Any]) -> str:
    lines = [
        "Заявка: подбор IT-поставщиков",
        "",
        f"Компания: {payload.get('company', '—')}",
        f"Контакт: {payload.get('name', '—')}",
        f"Email: {payload.get('email', '—')}",
        f"Телефон: {payload.get('phone', '—')}",
        "",
        f"Категории: {payload.get('categories_labels') or payload.get('categories', '—')}",
        f"Боль: {payload.get('pain_primary_label') or payload.get('pain_primary', '—')}",
        f"Срок: {payload.get('timeline_label') or payload.get('timeline', '—')}",
        f"Размер: {payload.get('company_size_label') or payload.get('company_size', '—')}",
        f"Частота поиска: {payload.get('search_frequency_label') or payload.get('search_frequency', '—')}",
        f"Делегирование: {payload.get('delegate_label') or payload.get('delegate', '—')}",
        f"Оплата: {payload.get('payment_model_label') or payload.get('payment_model', '—')}",
        f"Роль: {payload.get('role_label') or payload.get('role', '—')}",
        f"Следующий шаг: {payload.get('commitment_label') or payload.get('commitment', '—')}",
        f"Комментарий: {payload.get('comment') or '—'}",
        "",
        f"Сессия: {payload.get('session_id', '—')}",
        f"Вариант: {payload.get('landing_variant', '—')}",
        f"UTM: {payload.get('utm_source', '')}/{payload.get('utm_medium', '')}/{payload.get('utm_campaign', '')}",
    ]
    if payload.get("category_other_text"):
        lines.insert(8, f"Другое: {payload['category_other_text']}")
    return "\n".join(lines)


def _resolve_smtp(cfg: dict[str, Any]) -> dict[str, Any] | None:
    to_addr = (cfg.get("notify_email") or "").strip()
    if not to_addr:
        return None
    host = (cfg.get("smtp_host") or "").strip()
    user = (cfg.get("smtp_user") or "").strip()
    password = (cfg.get("smtp_password") or "").strip()
    port = int(cfg.get("smtp_port", 587))
    use_tls = bool(cfg.get("smtp_tls", True))
    if not host and to_addr.endswith("@gmail.com"):
        host, port, use_tls = "smtp.gmail.com", 587, True
    if not user and to_addr.endswith("@gmail.com"):
        user = to_addr
    if not host or not user or not password:
        return None
    return {
        "host": host,
        "port": port,
        "use_tls": use_tls,
        "user": user,
        "password": password,
        "to_addr": to_addr,
    }


def send_email(cfg: dict[str, Any], payload: dict[str, Any]) -> None:
    resolved = _resolve_smtp(cfg)
    if not resolved:
        return
    subject = payload.get("_subject") or "Заявка с лендинга"
    reply_to = str(payload.get("email") or "").strip()
    msg = MIMEMultipart()
    msg["From"] = resolved["user"]
    msg["To"] = resolved["to_addr"]
    msg["Subject"] = subject
    if reply_to:
        msg["Reply-To"] = reply_to
    msg.attach(MIMEText(format_lead_text(payload), "plain", "utf-8"))
    if resolved["use_tls"]:
        with smtplib.SMTP(resolved["host"], resolved["port"], timeout=20) as smtp:
            smtp.starttls(context=ssl.create_default_context())
            smtp.login(resolved["user"], resolved["password"])
            smtp.send_message(msg)
    else:
        with smtplib.SMTP_SSL(resolved["host"], resolved["port"], timeout=20) as smtp:
            smtp.login(resolved["user"], resolved["password"])
            smtp.send_message(msg)
    print(f"[mail] → {resolved['to_addr']}")


def send_telegram(cfg: dict[str, Any], payload: dict[str, Any]) -> None:
    token = cfg.get("telegram_bot_token", "").strip()
    chat_id = cfg.get("telegram_chat_id", "").strip()
    if not token or not chat_id:
        return
    text = format_lead_text(payload)
    url = f"https://api.telegram.org/bot{token}/sendMessage"
    body = urllib.parse.urlencode({"chat_id": chat_id, "text": text}).encode("utf-8")
    req = urllib.request.Request(url, data=body, method="POST")
    with urllib.request.urlopen(req, timeout=15) as resp:
        if resp.status != 200:
            raise RuntimeError(f"Telegram HTTP {resp.status}")
    print("[telegram] ok")


def process_lead(payload: dict[str, Any]) -> dict[str, Any]:
    required = ("company", "name", "phone", "email")
    missing = [k for k in required if not str(payload.get(k, "")).strip()]
    if missing:
        return {"ok": False, "error": f"Не заполнены поля: {', '.join(missing)}"}

    hypothesis = (
        "categories",
        "pain_primary",
        "timeline",
        "company_size",
        "search_frequency",
        "delegate",
        "payment_model",
        "role",
        "commitment",
    )
    def _filled(key: str) -> bool:
        val = payload.get(key)
        if isinstance(val, list):
            return len(val) > 0
        return bool(str(val or "").strip())

    missing_h = [k for k in hypothesis if not _filled(k)]
    if missing_h:
        return {"ok": False, "error": f"Не заполнены поля опроса: {', '.join(missing_h)}"}

    save_lead(payload)
    cfg = load_server_config()
    warnings: list[str] = []
    for fn in (send_email, send_telegram):
        try:
            fn(cfg, payload)
        except Exception as exc:  # noqa: BLE001
            warnings.append(str(exc))
            print(f"[warn] {fn.__name__}: {exc}", file=sys.stderr)
    return {"ok": True, "warnings": warnings}


def process_journey(payload: dict[str, Any]) -> dict[str, Any]:
    save_journey(payload)
    return {"ok": True}


class LandingHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args: Any, **kwargs: Any) -> None:
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def log_message(self, fmt: str, *args: Any) -> None:
        if args and str(args[0]).startswith("POST /api/"):
            return
        super().log_message(fmt, *args)

    def end_headers(self) -> None:
        self.send_header("Cache-Control", "no-cache")
        super().end_headers()

    def do_OPTIONS(self) -> None:
        if self.path.split("?")[0] in ("/api/lead", "/api/journey"):
            self.send_response(204)
            self._cors()
            self.end_headers()
            return
        self.send_error(404)

    def _cors(self) -> None:
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")

    def do_POST(self) -> None:
        path = self.path.split("?")[0]
        if path not in ("/api/lead", "/api/journey"):
            self.send_error(404)
            return
        length = int(self.headers.get("Content-Length", 0))
        raw = self.rfile.read(length) if length else b"{}"
        try:
            payload = json.loads(raw.decode("utf-8"))
            if not isinstance(payload, dict):
                raise ValueError("JSON object expected")
        except (json.JSONDecodeError, ValueError) as exc:
            self._json(400, {"ok": False, "error": str(exc)})
            return
        result = process_journey(payload) if path == "/api/journey" else process_lead(payload)
        self._json(200 if result.get("ok") else 400, result)

    def _json(self, status: int, data: dict[str, Any]) -> None:
        body = json.dumps(data, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self._cors()
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)


def main() -> None:
    os.chdir(ROOT)
    httpd = ThreadingHTTPServer((HOST, PORT), LandingHandler)
    print(f"Сервер: http://{HOST}:{PORT}")
    print(f"Заявки: {LEADS_FILE}")
    print(f"Journey: {JOURNEY_FILE}")
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        print("\nОстановлено.")
        httpd.shutdown()


if __name__ == "__main__":
    main()
