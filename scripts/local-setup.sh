#!/usr/bin/env bash
# ============================================================
# راه‌اندازی کامل Supabase به‌صورت لوکال با Docker + Supabase CLI
# ============================================================
# پیش‌نیازها:
#   - Docker Desktop (در حال اجرا)
#   - Node.js 18+
#   - npx در دسترس
# ============================================================
set -e

ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT_DIR"

echo "🐳 بررسی Docker..."
if ! docker info > /dev/null 2>&1; then
  echo "❌ Docker در حال اجرا نیست. لطفاً Docker Desktop را روشن کنید."
  exit 1
fi

echo "📦 نصب وابستگی‌های پروژه..."
if [ ! -d "node_modules" ]; then
  npm install
fi

echo "🚀 اجرای Supabase لوکال (اولین بار ممکن است چند دقیقه طول بکشد)..."
npx supabase start

echo ""
echo "🔧 اعمال migrations + بارگذاری دیتای نمونه (supabase/seed.sql)..."
npx supabase db reset

echo ""
echo "📝 کپی فایل env لوکال..."
if [ ! -f ".env.local" ]; then
  cp .env.local.example .env.local
  echo "✅ .env.local ساخته شد."
else
  echo "ℹ️  .env.local از قبل وجود دارد."
fi

echo ""
echo "============================================================"
echo "✅ آماده است!"
echo "============================================================"
echo "Studio:    http://127.0.0.1:54323"
echo "API:       http://127.0.0.1:54321"
echo "DB:        postgresql://postgres:postgres@127.0.0.1:54322/postgres"
echo "Inbucket:  http://127.0.0.1:54324  (ایمیل‌های تست)"
echo ""
echo "👤 کاربران نمونه:"
echo "   ادمین:   admin@local.dev / admin123"
echo "   کاربر:   user@local.dev  / user123"
echo ""
echo "برای اجرای پروژه با دیتابیس لوکال:"
echo "  npm run dev:local    # یا"
echo "  set -a && source .env.local && set +a && npm run dev"
echo ""
echo "برای توقف:    npm run supabase:stop"
echo "برای ریست DB: npm run supabase:reset"
echo "============================================================"