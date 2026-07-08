# 🛠 راهنمای توسعه — Professional Calculator

این فایل مخصوص توسعه‌دهندگان (و هوش مصنوعی) است که می‌خواهند پروژه را بررسی، تغییر یا گسترش دهند.

## 📋 نمای کلی پروژه

یک ماشین حساب حرفه‌ای تک‌صفحه‌ای (SPA) بدون هیچ فریم‌ورک یا کتابخانه خارجی. همه چیز در ۳ فایل خلاصه شده.

### معماری فایل‌ها

| فایل | نقش | خطوط |
|------|-----|------|
| `index.html` | لایه نمایش — ساختار HTML و دکمه‌ها | ~120 خط |
| `style.css` | لایه استایل — CSS Grid, Flexbox, Animations, Glassmorphism | ~400 خط |
| `script.js` | لایه منطق — State management, calculations, history, memory | ~350 خط |

## 🔑 مفاهیم کلیدی

### State Management
```javascript
// وضعیت اصلی ماشین حساب (خط 6-12 script.js)
let currentInput   = '0';   // مقدار فعلی نمایش داده شده
let expression     = '';    // عبارت در حال ساخت
let lastResult     = null;  // آخرین نتیجه محاسبه
let shouldResetInput = false; // آیا ورودی جدید شروع شود؟
let memoryValue    = 0;     // مقدار حافظه
let calculationHistory = []; // آرایه تاریخچه
let isScientific   = false; // حالت علمی فعال است؟
let openParens     = 0;     // شمارش پرانتزهای باز
```

### چرخه محاسبه
```
کاربر عدد وارد می‌کند
    → addNumber() / addDecimal() / addOperator()
    → currentInput به‌روز می‌شود
    → updateDisplay() صدا زده می‌شود

کارگر فشرده شد (=)
    → calculate()
        1. عبارت کامل ساخته می‌شود (expression + currentInput)
        2. convertToJSExpression() → تبدیل نمادهای نمایشی به JS
        3. evaluateExpression() → اجرای عبارت
        4. roundNumber() → گرد کردن اعشاری
        5. addToHistory() → ذخیره در تاریخچه
        6. نمایش نتیجه
```

## 🧩 نقاط افزوده شدن (Extension Points)

### ۱. اضافه کردن عملیات ریاضی جدید
**محل:** `script.js`

```javascript
// الف) تابع تبدیلی در convertToJSExpression() اضافه کنید:
.replace(/myFunc\(/g, 'Math.myCustomFunction(')

// ب) یک دکمه در index.html اضافه کنید:
<button class="btn scientific" onclick="addFunction('myFunc(')">myFunc</button>

// ج) اگر نیاز به logic خاص دارد، در script.js یک تابع بنویسید:
function myCustomOperation(value) { ... }
```

### ۲. اضافه کردن تم رنگی جدید
**محل:** `style.css`

متغیرهای CSS را در `:root` تعریف کنید یا کلاس `.dark-theme` اضافه کنید:
```css
body.light-mode {
    background: linear-gradient(135deg, #f5f7fa, #c3cfe2);
}
```

### ۳. اضافه کردن واحد تبدیل
**محل:** `index.html` + `script.js` + `style.css`

```html
<!-- یک تب جدید برای واحدها -->
<div class="unit-toggle">
    <button onclick="switchUnit('length')">طول</button>
    <button onclick="switchUnit('weight')">وزن</button>
</div>
```

### ۴. ذخیره تاریخچه در localStorage
**محل:** `script.js`

```javascript
// در initialize():
calculationHistory = JSON.parse(localStorage.getItem('calcHistory') || '[]');

// در addToHistory():
localStorage.setItem('calcHistory', JSON.stringify(calculationHistory));
```

## 🎨 قراردادها

### نام‌گذاری توابع (JavaScript)
- افعال کوچک: `addNumber`, `calculate`, `toggleSign`
- توابع UI با پیشوند: `updateDisplay`, `renderHistory`, `showToast`
- ثابت‌ها با حروف بزرگ: `MAX_HISTORY_SIZE = 50`

### ساختار HTML
- دکمه‌ها بر اساس نقش کلاس‌بندی: `.number`, `.operator`, `.function`, `.equals`, `.scientific`, `.memory`
- ردیف‌ها: `<div class="row">`
- هر ردیف دقیقاً ۴ دکمه (برای حالت پایه)

### CSS
- از متغیرهای CSS استفاده شود (در صورت امکان)
- breakpoint ریسپانسیو: `360px`, `420px`
- انیمیشن‌ها: `@keyframes slideIn`, `@keyframes twinkle`

## 🔍 دیباگ

### ابزارهای دیباگ
1. **Console مرورگر** (F12): خطاهای JS و خروجی‌ها
2. **Network Tab**: بررسی درخواست‌های شبکه (اگر API اضافه شود)
3. **Elements Tab**: inspect کردن DOM و styles

### خطاهای رایج
| خطا | علت احتمالی | راه حل |
|-----|-------------|--------|
| `Error: NaN` | تقسیم بر صفر یا ورودی نامعتبر | در `roundNumber()` چک کنید |
| `undefined` | متغیر state تنظیم نشده | console.log هر state را قبل از استفاده |
| تاریخچه پاک نمی‌شود | clearHistory() کار نمی‌کند | renderHistory() را دوباره صدا بزنید |

## 🚀 CI/CD پیشنهادی

### GitHub Actions (پیشنهادی)
`.github/workflows/deploy.yml`:
```yaml
name: Deploy
on:
  push:
    branches: [main]
jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Deploy to GitHub Pages
        uses: peaceiris/actions-gh-pages@v4
        with:
          github_token: ${{ secrets.GITHUB_TOKEN }}
          publish_dir: ./
```

## 📦 Build & Deploy

### بدون build step (روش فعلی)
فقط فایل‌ها را روی سرور کپی کنید.

### با build step (پیشنهاد برای آینده)
```bash
# Minification ساده
npx --yes terser script.js -o script.min.js -c -m
npx --yes css-minifier style.css -o style.min.css
npx --yes html-minifier index.html -o index.min.html

# Bundle گزینه‌ای
npx --yes parcel build index.html --no-scope-hoist
```

## 🤖 دستورات هوش مصنوعی

اگر هوش مصنوعی این پروژه را تحلیل می‌کند:

1. **اول** `index.html` را بخوانید تا ساختار UI را بفهمید
2. **سپس** `style.css` را بررسی کنید تا طراحی و کلاس‌ها را بشناسید
3. **بعد** `script.js` را بخوانید تا منطق و state را درک کنید
4. **تغییرات** را فقط در محدوده فایل مربوطه انجام دهید
5. **پس از تغییر** حتماً `git diff` بگیرید تا تغییرات واضح باشد

### نمونه prompt برای AI:
> "لطفاً یک عملکرد درصد (%) به ماشین حساب اضافه کن. کاربر عدد اول را وارد می‌کند، علامت % را می‌زند، عدد دوم را وارد می‌کند و نتیجه = (عدد اول × درصد / 100) نشان داده می‌شود."

---
**نسخه مستندات:** ۱.۰  
**آخرین بروزرسانی:** ژوئیه ۲۰۲۶
