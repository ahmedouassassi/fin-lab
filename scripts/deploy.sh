#!/usr/bin/env bash
set -euo pipefail
cp -a /opt/playground/fin-lab/src/. /var/www/fin.lab.ouassassi.com/
chown -R www-data:www-data /var/www/fin.lab.ouassassi.com
