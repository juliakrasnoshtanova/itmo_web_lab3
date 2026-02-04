#!/usr/bin/env bash
set -euo pipefail

echo "Stopping WildFly..."

# Через PID файл
if [[ -f "$HOME/wildfly.pid" ]]; then
    kill "$(cat "$HOME/wildfly.pid")" 2>/dev/null || true
    rm -f "$HOME/wildfly.pid"
fi

# Или pkill
pkill -u $USER -f 'jboss.home.dir' 2>/dev/null || true
pkill -u $USER -f wildfly 2>/dev/null || true

sleep 1
echo "WildFly stopped"
