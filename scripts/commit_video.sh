#!/bin/bash
# Lưu phiên bản project video vào Git (KHÔNG push). Dùng: commit_video.sh "mô tả ngắn" [thư_mục_project=.]
# - Tạo repo + .gitignore lần đầu (bỏ node_modules, .venv, out/, *.mp4 lớn).
# - Chỉ add mã nguồn + script.json + data.json + public/ (ảnh, âm thanh, font) → có thể quay lại phiên bản cũ của kịch bản.
# - Bản video thành phẩm (.mp4) không commit; nếu muốn lưu, dùng Git LFS hoặc Releases.
set -e
MSG="${1:-cập nhật video}"; cd "${2:-.}"
[ -d .git ] || { git init -q -b main; printf 'node_modules/\n.venv/\nout/\n*.mp4\n*.mov\n.DS_Store\n__pycache__/\n' > .gitignore; echo "Đã khởi tạo repo + .gitignore"; }
git add -A
if git diff --cached --quiet; then echo "Không có thay đổi để commit."; exit 0; fi
git diff --cached --stat | tail -5
git commit -q -m "video: $MSG" && git log --oneline -1
echo "(chưa push; push chỉ khi người dùng yêu cầu: git remote add origin <url> && git push -u origin main)"
