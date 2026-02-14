#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."

WILDFLY_HOME="${WILDFLY_HOME:-$HOME/wildfly}"
DEPLOY_DIR="$WILDFLY_HOME/standalone/deployments"

# Проверяем что WildFly установлен
if [[ ! -d "$DEPLOY_DIR" ]]; then
    echo "ERROR: Deployment directory not found: $DEPLOY_DIR"
    echo "Make sure WildFly is installed and WILDFLY_HOME is set correctly"
    exit 1
fi

# Собираем WAR
echo "Building WAR..."
./gradlew war

# Копируем в deployments
echo "Deploying to WildFly..."
cp build/libs/lab3.war "$DEPLOY_DIR/"

# Ждём деплоя
echo "Waiting for deployment..."
sleep 3

# Проверяем статус
if [[ -f "$DEPLOY_DIR/lab3.war.deployed" ]]; then
    echo "SUCCESS: lab3.war deployed"
elif [[ -f "$DEPLOY_DIR/lab3.war.failed" ]]; then
    echo "ERROR: Deployment failed!"
    cat "$DEPLOY_DIR/lab3.war.failed" 2>/dev/null || true
    exit 1
else
    echo "Deployment in progress... check $DEPLOY_DIR for status"
fi

echo ""
echo "Application URL: http://127.0.0.1:\${HTTP_PORT:-16350}/lab3/"
