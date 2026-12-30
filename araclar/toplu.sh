#!/bin/sh
# Birden çok görüntüyü üçer üçer çeker: sh araclar/toplu.sh KLASOR ad1 url1 ad2 url2 ...
K="$1"; shift; mkdir -p "$K"; n=0
while [ $# -gt 1 ]; do timeout 50 node araclar/cek.js "$2" "$K/$1.png" 960 560 & n=$((n+1)); [ $((n%3)) = 0 ] && wait; shift 2; done; wait
