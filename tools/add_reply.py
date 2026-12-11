#!/usr/bin/env python3
"""Add an encrypted reply for an Ayurveda Library Assistant token.

Usage: python3 tools/add_reply.py AL-XXXXXXXX '{"ok":true,"title":"...","msg":"...","link":"https://...","label":"..."}'
Replies are AES-GCM encrypted with a key derived from the token (PBKDF2-SHA256, 150000 rounds),
so replies.json is public but only the token holder can read their link.
"""
import sys, json, os, base64, hashlib, datetime
from cryptography.hazmat.primitives.ciphers.aead import AESGCM

SALT = b"ayurveda-library-assistant"
PATH = os.path.join(os.path.dirname(__file__), "..", "assistant", "replies.json")

def main():
    tok = sys.argv[1].strip().upper()
    payload = json.loads(sys.argv[2])
    assert tok.startswith("AL-") and len(tok) == 11, "bad token"
    key = hashlib.pbkdf2_hmac("sha256", tok.encode(), SALT, 150000, 32)
    iv = os.urandom(12)
    ct = AESGCM(key).encrypt(iv, json.dumps(payload, ensure_ascii=False).encode(), None)
    h = hashlib.sha256(("alr:" + tok).encode()).hexdigest()
    data = json.load(open(PATH, encoding="utf-8"))
    data = [x for x in data if x["h"] != h]
    data.append({"h": h, "iv": base64.b64encode(iv).decode(), "ct": base64.b64encode(ct).decode(),
                 "d": datetime.date.today().isoformat()})
    json.dump(data, open(PATH, "w", encoding="utf-8"), separators=(",", ":"))
    print("saved", tok)

if __name__ == "__main__":
    main()
