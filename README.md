# Payday — Money Tracker

A private, offline-capable payday, bill, daily spending, and savings tracker. All records stay in your device's browser storage (`localStorage`), with JSON and CSV export/restore.

## Features

- **Money overview**: Track Money in, Money out, Unpaid bills, Savings, Cash on hand before unpaid bills, and Net left over by month, last 30 days, or all time.
- **Paydays & bills**: Record salaries or side income, reuse recurring bills from your last payday, categorize expenses, and check off bills as Paid/Unpaid.
- **Daily log**: Log everyday spending and extra income grouped by date.
- **Breakdown**: View spending by category, 6-month cashflow bars, and an unpaid bills checklist.
- **Savings goals**: Track targets and add/withdraw progress.
- **Offline PWA**: Installable to your Android phone's home screen with automatic offline caching and updates.

## Install on your phone (PWA — recommended for easy updates)

Android Chrome requires **HTTPS** (or `localhost`) to install a PWA:

1. Deploy the `www/` folder to a free HTTPS static host such as **GitHub Pages**, **Cloudflare Pages**, or **Netlify Drop** (drag and drop the `www` folder).
2. Open the deployed URL in **Chrome on your Android phone**.
3. Tap **Install app** in the top bar (or Chrome menu `⋮` → **Add to Home screen** / **Install app**).
4. Whenever you edit files in `www/` and re-upload/push, your phone picks up the new version automatically on reload (and shows an **Update now** banner when `sw.js` changes).

> Tip: Use **Export / Backup → Download JSON backup** before clearing site data or switching browsers/devices.

## Run locally

```powershell
node server.js
```

Then open `http://127.0.0.1:4173` in a modern browser.

## Build an Android APK (optional)

Building a standalone `.apk` locally requires Node.js, a Java JDK (17 or 21), and Android Studio with the Android SDK installed:

1. `npm.cmd install`
2. `npm.cmd run android:add`
3. `npm.cmd run android:sync`
4. `npm.cmd run android:build` (outputs `android/app/build/outputs/apk/debug/app-debug.apk`)
