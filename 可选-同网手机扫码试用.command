#!/bin/zsh
cd "$(dirname "$0")" || exit 1
/usr/bin/python3 -B "门店启动.py" phone || { echo "启动或操作未完成，按回车退出。"; read -r answer; exit 1; }
