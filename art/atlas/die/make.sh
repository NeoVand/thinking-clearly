#!/bin/sh
set -eu
cd "$(dirname "$0")"
sh render.sh
sh encode.sh
