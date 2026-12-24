# 魔境大富豪 v0.1.0

[横画面で起動](https://skmrgame7-a11y.github.io/makyo-daifugo/makyo/)

個室での設定と4人卓の準備までの試作。DIVEⅡCORE 0.2.0 同梱。

ローカル起動は python -m http.server 8000 を実行して http://localhost:8000/makyo/ を開く。単体版は play.html。保存領域は起動方法ごとに異なる。

更新時は makyo/version.js を上げて python build.py を実行。検証は node tests/core.mjs と Python Playwright の tests/browser.py、tests/cold.py を使用。結果の画像用に tests/screens を用意する。
