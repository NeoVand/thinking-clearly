#!/bin/sh
set -eu
cd "$(dirname "$0")"
clang++ -O3 -std=c++17 -ffast-math -I/opt/homebrew/include -L/opt/homebrew/lib -lpng -o relief relief.cpp
