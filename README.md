# 軽食検索（ホットペッパー版）

ホットペッパーグルメAPIで軽食のお店を検索する、ブラウザだけで動くWebアプリです。インストールは不要です。

## 使い方

1. GitHub Pagesで公開されたURL（または `index.html` をブラウザで開く）を開きます。
2. 「APIキーの設定」にホットペッパーのAPIキーを入力します。キーはこの端末のブラウザにだけ保存されます。
3. エリア名を入れて検索するか、エリアを空欄にして現在地周辺を検索します。

## 注意

- ホットペッパーAPIはCORSを返さないため、JSONP（`callback` 指定）で呼び出しています。
- 予算コードは未検証です。公式ドキュメントで確認してください。

## 中継Worker（JSONPが使えない場合）

ホットペッパーAPIがブラウザから直接呼べない場合に備え、`worker/worker.js`（Cloudflare Worker）で中継しています。

1. Cloudflare で Workers を新規作成し、`worker/worker.js` の内容を貼り付けてデプロイします。
2. Worker の Settings → Variables and Secrets で `HOTPEPPER_API_KEY`（Secret）を設定します。
3. 払い出されたURL（`https://xxxx.workers.dev`）を `index.html` の `API_BASE` に設定して push します。
4. `worker.js` の `ALLOWED_ORIGINS` に、公開するページのオリジン（`https://tanakat-design.github.io`）が入っていることを確認してください。
