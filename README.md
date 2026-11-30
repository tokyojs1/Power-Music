#  POWER MUSIC

> بوت موسيقى Discord متكامل، يعمل على يوتيوب حصريًا مع لوحة تحكم تفاعلية داخل الروم الصوتي.  
> مبني باستخدام حزمة [power-lavalink](https://www.npmjs.com/package/power-lavalink).

<div align="center">

![Version](https://img.shields.io/badge/version-1.1.1-blue?style=flat-square)
![Node](https://img.shields.io/badge/node-%3E%3D22.0.0-green?style=flat-square)
![Discord.js](https://img.shields.io/badge/discord.js-14.27.0-5865f2?style=flat-square)
![License](https://img.shields.io/badge/license-Public-brightgreen?style=flat-square)

</div>

---

## ✨ المميزات

- 🎬 **يوتيوب فقط** — بحث وتشغيل مباشر من YouTube و YouTube Music
- 🎛️ **لوحة تحكم تفاعلية** — تظهر مباشرة في شات الروم الصوتي، دون الحاجة لأوامر إضافية
- ▶️ **تحكم كامل** — تشغيل، إيقاف مؤقت، استئناف، تخطي، إيقاف، تعديل الصوت
- 📋 **قائمة انتظار** — دعم قوائم التشغيل الطويلة مع تصفح متعدد الصفحات
- 🔀 **تشغيل تلقائي** — اقتراحات ميكس يوتيوب عند انتهاء القائمة
- 🏠 **متعدد السيرفرات** — إعدادات مستقلة لكل سيرفر (صوت، بادئة، تشغيل تلقائي)
- ⚡ **أداء عالٍ** — مبني على Lavalink مع دعم سيرفرات متعددة
- 🔒 **آمن** — نظام صلاحيات، cooldown، وحماية من التكرار

---

## 📋 المتطلبات

| المتطلب | الإصدار |
|---------|---------|
| [Node.js](https://nodejs.org) | `>= 22.0.0` |
| [Lavalink](https://github.com/lavalink-devs/Lavalink) | v4+ |
| Discord Bot Token | — |

---

## 🚀 التثبيت والإعداد

### 1. استنساخ المشروع

```bash
git clone https://github.com/tokyojs1/Power-Music
cd Power-Music
npm install
```

### 2. إعداد ملف `.env`

انسخ ملف المثال وعدّله:

```bash
cp .env.example .env
```

ثم افتح `.env` وأدخل القيم المطلوبة:

```env
# ─── Discord ───────────────────────────────────
DISCORD_TOKEN=         # توكن البوت من Discord Developer Portal
CLIENT_ID=             # معرّف تطبيق البوت (Application ID)
PREFIX=!               # البادئة الافتراضية للأوامر

# ─── Lavalink (السيرفر الرئيسي) ────────────────
LAVALINK_HOST=         # عنوان خادم Lavalink (IP أو hostname)
LAVALINK_PORT=443      # منفذ خادم Lavalink
LAVALINK_PASSWORD=     # كلمة مرور خادم Lavalink
LAVALINK_SECURE=true   # true إذا كان الخادم يستخدم TLS/HTTPS

# ─── سيرفرات إضافية (اختياري) ──────────────────────
LAVALINK_NODES=[]      # JSON array بسيرفرات Lavalink إضافية

# ─── إعدادات المشغّل ────────────────────────────
DEFAULT_VOLUME=80       # الصوت الافتراضي (0–MAX_VOLUME)
MAX_VOLUME=100          # أقصى صوت مسموح به (1–100)
MAX_QUEUE_SIZE=500      # أقصى عدد مقاطع في القائمة (1–5000)
MAX_PLAYLIST_SIZE=100   # أقصى عدد مقاطع من قائمة تشغيل واحدة

# ─── نشاط البوت ─────────────────────────────────
INACTIVITY_TIMEOUT=120000   # وقت الخمول قبل المغادرة (بالمللي ثانية)

# ─── أخرى ───────────────────────────────────────
LOG_LEVEL=info              # مستوى السجل: fatal/error/warn/info/debug/trace/silent
YOUTUBE_SEARCH_SOURCE=ytmsearch  # ytsearch أو ytmsearch
STORAGE_PATH=./data/guilds  # مسار حفظ إعدادات السيرفرات
```

### 3. إعداد سيرفرات Lavalink إضافية (اختياري)

```env
LAVALINK_NODES=[
  {"id":"node2","host":"node2.example.com","port":443,"password":"yourpass","secure":true}
]
```

> [!NOTE]
> معرّفات السيرفرات يجب أن تكون فريدة وتتبع النمط `[a-z0-9_-]{1,40}`. السيرفر الرئيسي تأخذ المعرّف `main` تلقائيًا.

### 4. تشغيل البوت

```bash
npm start
```

---

## 🎮 الأوامر

### 🎵 أوامر الموسيقى

| الأمر | الوصف | مثال |
|-------|-------|-------|
| `!play <query>` | تشغيل مقطع أو قائمة تشغيل من يوتيوب (اسم أو رابط) | `!play lofi hip hop` |
| `!join` | الدخول إلى الروم الصوتي وفتح لوحة التحكم | `!join` |
| `!panel` | فتح لوحة التحكم في شات الروم الصوتي | `!panel` |
| `!pause` | إيقاف مؤقت للمقطع الحالي | `!pause` |
| `!resume` | استئناف التشغيل | `!resume` |
| `!skip` | تخطي المقطع الحالي | `!skip` |
| `!stop` | إيقاف التشغيل ومسح القائمة | `!stop` |
| `!volume <0-100>` | تعديل مستوى الصوت | `!volume 75` |

### 📋 أوامر القائمة

| الأمر | الوصف | مثال |
|-------|-------|-------|
| `!queue [page]` | عرض قائمة الانتظار (10 مقاطع لكل صفحة) | `!queue 2` |

### ℹ️ معلومات

| الأمر | الوصف | مثال |
|-------|-------|-------|
| `!help [command]` | عرض طريقة الاستخدام أو تفاصيل أمر معين | `!help play` |
| `!ping` | عرض سرعة استجابة البوت | `!ping` |

> [!TIP]
> لا تحتاج لرتبة خاصة؛ أي عضو في نفس الروم الصوتي يستطيع التحكم في المشغّل.

---

## 🎛️ لوحة التحكم التفاعلية

عند تشغيل `!join` أو `!panel`، تظهر لوحة تحكم ذكية في شات الروم الصوتي.

### أزرار اللوحة

| الزر | الوظيفة |
|------|---------|
| ➕ **إضافة مقطع** | يفتح نموذجًا لإدخال اسم أو رابط يوتيوب |
| ⏸️ **إيقاف مؤقت / استئناف** | يبدّل بين الحالتين حسب حالة المشغّل |
| ⏭️ **تخطي** | تخطي المقطع الحالي |
| ⏹️ **إيقاف** | إيقاف التشغيل ومسح القائمة |
| 📋 **القائمة** | عرض المقاطع القادمة مع تصفح الصفحات |
| 🔊 **الصوت** | ضبط مستوى الصوت عبر نموذج |

---

## 🗂️ هيكل المشروع

```
Power-Music/
├── src/
│   ├── index.js                   # نقطة البداية
│   ├── config/
│   │   ├── config.js              # تحميل الإعدادات
│   │   └── validation.js          # التحقق من صحة .env
│   ├── core/
│   │   ├── client.js              # إنشاء عميل Discord
│   │   ├── commandhandler.js      # معالج الأوامر النصية
│   │   ├── eventhandler.js        # تحميل الأحداث
│   │   ├── lavalink.js            # اتصال Lavalink
│   │   ├── panelhandler.js        # معالج تفاعلات اللوحة
│   │   ├── playerhandler.js       # قفل العمليات المتزامنة
│   │   └── shutdown.js            # إيقاف تشغيل آمن
│   ├── commands/
│   │   ├── music/
│   │   │   └── playback.js        # play, join, panel, pause, resume, skip, stop, volume
│   │   ├── queue/
│   │   │   └── queue.js           # queue
│   │   └── information/
│   │       └── information.js     # help, ping
│   ├── components/
│   │   ├── playerpanel.js         # بناء لوحة المشغّل (Components V2)
│   │   ├── playerbuttons.js       # أزرار لوحة التحكم
│   │   ├── playerembeds.js        # مساعدات العرض
│   │   └── panelmodals.js         # نماذج الإدخال (play, volume)
│   ├── events/
│   │   ├── discord/
│   │   │   └── gateway.js         # أحداث Discord (ready, interactionCreate, voiceStateUpdate...)
│   │   └── lavalink/
│   │       └── playback.js        # أحداث Lavalink (trackStart, trackEnd, queueEmpty...)
│   ├── managers/
│   │   ├── musicmanager.js        # قلب النظام: تشغيل، لوحة، تشغيل تلقائي
│   │   └── settingsmanager.js     # إعدادات السيرفر (صوت، بادئة، autoplay)
│   ├── storage/
│   │   └── guildsettings.js       # حفظ وقراءة إعدادات السيرفرات (JSON)
│   └── utils/
│       ├── cooldown.js            # نظام تبريد الأوامر
│       ├── duration.js            # تنسيق المدة الزمنية
│       ├── errors.js              # أنواع الأخطاء وتسجيلها
│       ├── language.js            # مساعدات اللغة
│       ├── logger.js              # نظام السجل (Pino)
│       ├── permissions.js         # التحقق من صلاحيات الأعضاء والبوت
│       └── validators.js          # التحقق من صحة المدخلات
├── scripts/
│   └── check.js                   # فحص كود المصدر (copyright, lowercase, syntax)
├── .env.example                   # مثال ملف الإعدادات
└── package.json
```

---

## ⚙️ خيارات الإعدادات المتقدمة

### مستويات السجل

| المستوى | الوصف |
|---------|-------|
| `fatal` | أخطاء تؤدي إلى إغلاق البوت |
| `error` | أخطاء غير مميتة |
| `warn` | تحذيرات |
| `info` | معلومات عامة (الافتراضي) |
| `debug` | تفاصيل للتطوير |
| `trace` | أدق تفصيل ممكن |
| `silent` | إيقاف السجل تمامًا |

### مصادر البحث

| القيمة | الوصف |
|--------|-------|
| `ytmsearch` | يوتيوب موسيقى (الافتراضي، أفضل نتائج) |
| `ytsearch` | يوتيوب العادي |

---

## 🛠️ أدوات التطوير

### فحص الكود

```bash
npm run check
```

يتحقق من:
- صحة بناء جميع ملفات `.js`
- وجود تعليق حقوق النشر في كل ملف
- أن جميع الأسماء المعرَّفة بالأحرف الصغيرة (lowercase)
- أن جميع الاستيرادات صحيحة

### تشغيل الاختبارات

```bash
npm test
```

---

## 🔐 الأمان

- جميع تفاعلات اللوحة تُتحقق من صحة الرمز (token) ومعرّف الجلسة
- نظام cooldown يمنع الإرسال المتكرر
- قفل العمليات المتزامنة (playerhandler) لمنع تعارض الأوامر
- التحقق الكامل من جميع قيم `.env` عند الإقلاع

---

## 📦 الاعتماديات

| الحزمة | الإصدار | الوصف |
|--------|---------|-------|
| [discord.js](https://discord.js.org) | 14.27.0 | مكتبة Discord API |
| [power-lavalink](https://www.npmjs.com/package/power-lavalink) | 0.1.1 | عميل Lavalink مخصص — الحزمة الأساسية التي بُني عليها المشروع |
| [dotenv](https://npmjs.com/package/dotenv) | 18.0.8 | تحميل ملف `.env` |
| [pino](https://getpino.io) | 10.4.0 | نظام تسجيل سريع |

---

## ❓ الأسئلة الشائعة

**البوت لا يتصل بـ Lavalink؟**  
تأكد أن `LAVALINK_HOST` و`LAVALINK_PORT` و`LAVALINK_PASSWORD` صحيحة، وأن خادم Lavalink يعمل ويدعم إضافة يوتيوب.

**البوت لا يرسل اللوحة في الروم الصوتي؟**  
يحتاج البوت صلاحية **View Channel** و**Send Messages** و**Embed Links** في شات الروم الصوتي.

**خطأ `Missing DISCORD_TOKEN` أو `Missing CLIENT_ID`؟**  
تأكد أنك أنشأت ملف `.env` وأدخلت القيم المطلوبة كاملة.

**أريد تغيير البادئة لسيرفر معين؟**  
حاليًا البادئة الافتراضية تُضبط من `.env` وتُحفظ لكل سيرفر عند التعديل عبر إعدادات السيرفر.

---

## 📄 الترخيص

هذا المشروع مفتوح للعموم.  
**Copyright (c) 2026 Power Development — All Rights Reserved**
