#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
HOST="kadambari.xyz"
KEY="0154a7eb6175c58d29646ebbb1fa8a64"
KEY_LOCATION="https://${HOST}/${KEY}.txt"
SITEMAP="${ROOT_DIR}/public/sitemap.xml"

if [[ ! -f "${SITEMAP}" ]]; then
  echo "ERROR: ${SITEMAP} not found. Run python3 scripts/sync_site.py first." >&2
  exit 1
fi

PAYLOAD="$(python3 - "${HOST}" "${KEY}" "${KEY_LOCATION}" "${SITEMAP}" <<'PY'
import json, sys, xml.etree.ElementTree as ET
host, key, key_location, sitemap_path = sys.argv[1:5]
root = ET.parse(sitemap_path).getroot()
ns = {"sm": "http://www.sitemaps.org/schemas/sitemap/0.9"}
urls = [el.text.strip() for el in root.findall(".//sm:loc", ns) if el.text and el.text.strip()]
if not urls:
    raise SystemExit("ERROR: no <loc> URLs found in sitemap.xml")
print(json.dumps({
    "host": host,
    "key": key,
    "keyLocation": key_location,
    "urlList": urls,
}, indent=2))
PY
)"

echo "Submitting URLs from ${SITEMAP} to IndexNow..."
echo "${PAYLOAD}"
HTTP_CODE="$(curl -sS -o /tmp/indexnow_resp.txt -w "%{http_code}" \
  -X POST "https://api.indexnow.org/indexnow" \
  -H "Content-Type: application/json; charset=utf-8" \
  -d "${PAYLOAD}")"
echo "IndexNow HTTP status: ${HTTP_CODE}"
if [[ -s /tmp/indexnow_resp.txt ]]; then
  cat /tmp/indexnow_resp.txt
  echo
fi
rm -f /tmp/indexnow_resp.txt
[[ "${HTTP_CODE}" == "200" || "${HTTP_CODE}" == "202" ]]
