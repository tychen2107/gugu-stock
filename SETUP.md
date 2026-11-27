# 股股有錢途 · GitHub Pages 部署

網站由 GitHub Pages 提供公開網址。登入交給 Firebase Authentication，記帳資料存進 Cloud Firestore。公開儲存庫只放網站原始檔和前端 Firebase 設定。備份 JSON 和任何管理員金鑰都應自行保存。

## 1. Firebase

1. 在 Firebase Console 建立專案，新增網頁應用程式。在專案設定中找到網頁的 Firebase SDK 設定。
2. 編輯 `firebase-config.js`，把 `apiKey`、`authDomain`、`projectId`、`appId` 填成 Firebase Console 提供的值。保留 `export const firebaseConfig = { ... }`。
3. 到 **Authentication → Sign-in method** 啟用 **Google**，選好專案支援電子郵件。
4. 到 **Firestore Database** 建立預設資料庫。使用新的專案時，可在 **Rules** 貼上 `firestore.rules` 的完整內容並發佈。若沿用已有其他 App 的專案，把 `match /stockJournalUsers/{uid}` 區塊加進原來的 `match /databases/{database}/documents` 裡，並檢查其他規則沒有對此路徑開放存取。
5. 到 **Authentication → Settings → Authorized domains** 加入 Pages 網域。若網址為 `https://你的帳號.github.io/stock-journal/`，就加入 `你的帳號.github.io`。請使用網域文字。

## 2. GitHub Pages

1. 建立公開 repository。把解壓後的網站檔案直接放在 repository 根目錄，確認 `index.html` 和 `firebase-config.js` 位於同一層。也一併保留 `.nojekyll`。若手機介面看不到這個檔案，可在 repository 根目錄建立空白檔案 `.nojekyll`。
2. 到 **Settings → Pages**，選 **Deploy from a branch**，分支選 `main`，資料夾選 `/(root)`，然後儲存。
3. 網站發佈後，用 Pages 的 HTTPS 網址開啟並按「使用 Google 登入」。首次登入可建立券商帳戶。若有舊版資料，先從舊版的「設定」匯出 JSON，再在新版登入後從「設定」匯入。匯入會取代該 Google 帳戶目前的手帳資料。

## 3. 安裝與驗證

- Android Chrome 由網址列選單選 **安裝應用程式**或**新增至主畫面**。瀏覽器支援時，頁面也會顯示安裝按鈕。
- iPhone Safari 由分享選單選 **加入主畫面**。
- 電腦 Chrome 或 Edge 可由網址列或瀏覽器選單安裝。
- 第一次建議在一般瀏覽器直接開啟 HTTPS 網址，允許 Google 登入視窗。如果桌面圖示中的登入被系統阻擋，可回到同裝置的瀏覽器測試登入。登入狀態是否共用由瀏覽器與系統決定。
- 用 Google 帳戶 A 建立一筆測試交易，再用相同帳戶從第二台裝置查看。另用帳戶 B 登入，應只看到帳戶 B 自己的資料。
- 可用 0050 和 0056 測試帶出名稱。其餘標的由證交所與櫃買中心行情名單提供。網路阻擋行情時將沿用已下載的資料，也可手動填名稱與股價。
- 賣出至 0 股後，在持股卡片按「移到已結束」。已結束股票仍計入已實現損益、股息與累計報酬，重新買入會回到持股總覽。「刪除股票」會在確認後永久刪除該券商的該檔交易、股息及定期定額計畫。

雲端登入、同步和儲存需要網路。此版本以每位使用者一份 Firestore 文件儲存，適合個人帳本，並在文件接近容量上限時提示先匯出備份。
