#!/bin/sh
# Signs in as the owner of Kanta's test-shop and saves the session for the recorder; it names the shop Chi's Kitchen.
# Run on the Kanta server, from video/: sh kanta/kanta-session.sh  (KANTA_DEPLOY defaults to ~/kanta/deploy)
set -e
umask 077
mkdir -p .secrets
cd "${KANTA_DEPLOY:-$HOME/kanta/deploy}" && docker compose exec -T app sh -c "cd sites && ../env/bin/python -W ignore -" > "$OLDPWD/.secrets/kanta-session" <<"PY"
import frappe
from frappe.sessions import Session

frappe.init("kanta.tooling.com.ng")
frappe.connect()
frappe.set_user("Administrator")
shop = frappe.get_doc("Shop", "test-shop")
owner = frappe.get_doc("User", next(m.user for m in shop.members if m.role == "Owner"))
frappe.db.set_value("Shop", "test-shop", "shop_name", "Chi's Kitchen")
frappe.local.request_ip = "127.0.0.1"
session = Session(user=owner.name, resume=False, full_name=owner.full_name, user_type=owner.user_type)
frappe.db.commit()
print(session.sid)
PY
echo "Kanta session saved to .secrets/kanta-session"
