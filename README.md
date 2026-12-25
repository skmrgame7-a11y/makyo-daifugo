# 魔境大富豪 v0.2.0 ｜ 2026-12-25
v0.1.0 からの練習卓。play.html をPCブラウザで開き、ロビー → CPU対戦 → 卓に着く → 対戦開始。カードを押して選択し、もう一度押すと解除。異なる数字を押すと選び直し。出す／パスで確定。
52枚を4人に13枚ずつ配る。初手は♦3を含む。3から2まで同じ数字1〜4枚を出せる。場と同枚数で強い数字を出す。パスは場流しまで継続。最後に出した人が上がった場合は次の残った人が親。3人上がると結果を表示。再戦は新規配布。CPUは手札から最弱の有効な組を選び、親なら同じ数字をまとめて出す。
仮ルール。ジョーカー、階段、革命、特殊能力、順位交換、報酬、戦績加算、対戦途中の再開は対象外。プロフィールは従来の保存方式。横画面専用。
## 更新と確認
[公開版を開く](https://skmrgame7-a11y.github.io/makyo-daifugo/makyo/)　配信時の変更対象は makyo/app.js、style.css、version.js、sw.js と新規 round.js。単体版にはPWAキャッシュなし。python build.py で再生成。配信テストはローカルHTTPで makyo/ を使用。
Node で tests/core.mjs、tests/round.mjs を実行。乱数種1225、500局。別担当が種812で350局を独立検証。Python Playwright と Chromium（環境変数 CHROME）で tests/play.py（種517、待機短縮）、browser.py、cold.py、update.py 旧ZIPパス。結果は tests/results.txt。3画面寸法で対戦完了、再戦・退出を確認。旧ZIP更新で選択維持、ブラウザ終了後の圏外再起動合格。実機・Firefox未確認。次は操作感とルールの検収。対戦ロジック修正再試行0回。
