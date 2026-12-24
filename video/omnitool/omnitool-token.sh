#!/bin/sh
# Makes a 24-hour Omnitool visitor token, signed with the server's own key, so recordings skip the Cloudflare check.
# Run on the Omnitool server, from video/: sh omnitool/omnitool-token.sh  (OMNITOOL_DIR defaults to ~/omnitool)
set -e
umask 077
mkdir -p .secrets
KEY="${OMNITOOL_DIR:-$HOME/omnitool}/data/signing.key" python3 - > .secrets/omnitool-token <<"PY"
import hashlib, hmac, os, secrets, time

key = open(os.environ["KEY"], "rb").read()
payload = f"v1.{secrets.token_hex(12)}.{int(time.time()) + 24 * 3600}"
print(payload + "." + hmac.new(key, payload.encode(), hashlib.sha256).hexdigest())
PY
echo "Omnitool token saved to .secrets/omnitool-token"
