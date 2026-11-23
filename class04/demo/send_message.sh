#!/usr/bin/env bash
# Mac/Linux/Git Bash: ./send_message.sh <webhook URL> samples/sample_complaint.json
URL="${1:?webhook URL}"; FILE="${2:-samples/sample_complaint.json}"
curl -sS -X POST "$URL" -H "Content-Type: application/json; charset=utf-8" --data-binary "@$FILE"; echo
