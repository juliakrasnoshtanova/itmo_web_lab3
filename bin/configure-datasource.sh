#!/usr/bin/env bash
set -euo pipefail

WILDFLY_HOME="${WILDFLY_HOME:-$HOME/wildfly}"
CLI_FILE="$(cd "$(dirname "$0")" && pwd)/configure-datasource.cli"

if [[ ! -x "$WILDFLY_HOME/bin/jboss-cli.sh" ]]; then
    echo "ERROR: jboss-cli.sh not found at $WILDFLY_HOME/bin/jboss-cli.sh"
    echo "Set WILDFLY_HOME correctly."
    exit 1
fi

"$WILDFLY_HOME/bin/jboss-cli.sh" --connect --file="$CLI_FILE"
echo "Datasource java:jboss/datasources/Lab3DS is configured."
