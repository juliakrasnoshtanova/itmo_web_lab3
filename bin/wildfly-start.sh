#!/usr/bin/env bash
set -euo pipefail

# WildFly home directory
WILDFLY_HOME="${WILDFLY_HOME:-$HOME/wildfly}"

# Portbase - все порты считаются от него
PORTBASE="${PORTBASE:-16350}"
BIND_ADDR="${BIND_ADDR:-127.0.0.1}"

# Порты на основе portbase
HTTP_PORT="$PORTBASE"
HTTPS_PORT=$((PORTBASE + 93))        # 16443
MGMT_HTTP_PORT=$((PORTBASE + 9640))  # 25990
MGMT_HTTPS_PORT=$((PORTBASE + 9643)) # 25993
AJP_PORT=$((PORTBASE - 341))         # 16009

# Проверяем что WildFly установлен
if [[ ! -d "$WILDFLY_HOME" ]]; then
    echo "ERROR: WildFly not found at $WILDFLY_HOME"
    echo "Please set WILDFLY_HOME environment variable or install WildFly to ~/wildfly"
    exit 1
fi

echo "Starting WildFly..."
echo "  WILDFLY_HOME: $WILDFLY_HOME"
echo "  PORTBASE: $PORTBASE"
echo "  BIND_ADDR: $BIND_ADDR"
echo "  HTTP: $HTTP_PORT, HTTPS: $HTTPS_PORT, MGMT: $MGMT_HTTP_PORT"

# Запуск с кастомными портами
nohup "$WILDFLY_HOME/bin/standalone.sh" \
    -b "$BIND_ADDR" \
    -Djboss.http.port="$HTTP_PORT" \
    -Djboss.https.port="$HTTPS_PORT" \
    -Djboss.management.http.port="$MGMT_HTTP_PORT" \
    -Djboss.management.https.port="$MGMT_HTTPS_PORT" \
    -Djboss.ajp.port="$AJP_PORT" \
    > "$HOME/wildfly.log" 2>&1 &

echo $! > "$HOME/wildfly.pid"
echo "WildFly started (PID: $(cat "$HOME/wildfly.pid"))"
echo "Log: $HOME/wildfly.log"
echo "URL: http://127.0.0.1:$HTTP_PORT/"
