# 婚宴座位查詢網站

給賓客掃 QR code 後查詢自己坐哪一桌用的網頁，資料來源是「婚禮座位安排.html」工具匯出的 JSON。

## 檔案說明

- `template.html` — 網頁的原始模板（含排版、搜尋邏輯），平常不需要動
- `build.js` — 讀取座位安排匯出的 JSON，產生最終的 `index.html`
- `index.html` — **實際會被 GitHub Pages 發布的檔案**，由 build.js 自動產生，不要手動改
- `table-labels.json`（選用）— 如果現場桌號跟座位工具裡的桌次編號不一樣，在這裡對應轉換，例如：
  ```json
  { "1": "主桌", "2": "A2" }
  ```

## 座位有異動時，怎麼更新網站

1. 打開 `婚禮座位安排.html`，確認座位都排好，點「匯出安排」存一份新的 JSON 到 Downloads
2. 在這個資料夾開終端機，執行：
   ```
   node build.js
   ```
   （會自動抓 Downloads 裡最新的「婚禮座位安排_*.json」，也可以指定檔案路徑當參數）
3. 檢查產生的 `index.html`，用瀏覽器打開確認資料正確
4. 推送到 GitHub（讓網站更新）：
   ```
   git add index.html
   git commit -m "更新座位資料"
   git push
   ```
5. 等 1-2 分鐘，GitHub Pages 會自動重新部署，QR code 網址不會變，不用重新印

## 網站網址

https://yuli-design.github.io/wedding-seat-lookup/
