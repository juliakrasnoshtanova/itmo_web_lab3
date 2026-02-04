#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."

./gradlew war

echo "Built: build/libs/lab2.war"
