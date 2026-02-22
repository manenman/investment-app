import { useState, useEffect, useRef } from "react";

// ========================
// DATA
// ========================
// advice per option: [A, B, C, D]
const QUESTIONS = [
  // ── A. RISK ──
  { id: 1, category: "RISK", categoryLabel: "破産率管理", text: "1回のトレードで、どのくらいの損失まで許せる？", options: [
    { text: "✅ 資産の0.25%以下（超小さく守る）", score: 100, advice: "そのままでOK。連敗耐性が非常に高い水準です。" },
    { text: "🙆 資産の0.5%くらい", score: 66, advice: "良い水準。連敗時の損失上限も別途ルール化しましょう。" },
    { text: "⚠️ 資産の1%くらい", score: 33, advice: "連敗耐性がやや弱い。0.5%へ落とすと破産率が下がりやすいです。" },
    { text: "❌ 資産の2%以上、または決めていない", score: 0, advice: "破産率が跳ねやすい水準です。まず0.5%以下に固定することが最優先です。" },
  ]},
  { id: 2, category: "RISK", categoryLabel: "破産率管理", text: "損切りのルール、どのくらい守れてる？", options: [
    { text: "✅ ほぼ必ず守れている（95%以上）", score: 100, advice: "最高水準。このまま維持してください。" },
    { text: "🙆 だいたい守れている（80〜95%）", score: 66, advice: "良好。「例外を認める条件」を言語化すると遵守率がさらに上がります。" },
    { text: "⚠️ 半分くらいしか守れていない", score: 33, advice: "損切りの自動化（逆指値注文）が必須です。手動判断を排除しましょう。" },
    { text: "❌ あまり守れていない", score: 0, advice: "最優先で改善が必要です。ルール未完成と同義。まずルール作りから始めてください。" },
  ]},
  { id: 3, category: "RISK", categoryLabel: "破産率管理", text: "負けが続いたとき、次のトレードの量はどうする？", options: [
    { text: "✅ 必ず少なくする", score: 100, advice: "正しい対応。連敗時の縮小がメンタルと資金を守ります。" },
    { text: "🙆 同じ量のままにする", score: 66, advice: "OK。「上げない」こと自体が最重要です。" },
    { text: "⚠️ 取り返そうとして増やしてしまう", score: 33, advice: "破産率が急上昇するパターンです。連敗後は自動的に半分にするルールを設定してください。" },
    { text: "❌ 倍にしたり、ナンピンする", score: 0, advice: "非常に危険です。これを禁止するルールを今すぐ設けてください。" },
  ]},
  { id: 4, category: "RISK", categoryLabel: "破産率管理", text: "レバレッジ（借金して投資する倍率）はどのくらい使ってる？", options: [
    { text: "✅ 使っていない（現物のみ）", score: 100, advice: "安定の最高水準。資産保全の観点で理想的です。" },
    { text: "🙆 1〜2倍くらい", score: 66, advice: "許容範囲。ただし最大ドローダウンの上限は必ず設定しておきましょう。" },
    { text: "⚠️ 2〜4倍くらい", score: 33, advice: "損切り遅れで即死しやすい水準。まず2倍以下への引き下げを検討してください。" },
    { text: "❌ 4倍以上使っている", score: 0, advice: "破産確率が大幅に高まります。まずリスク%の固定（1トレード1%以内）を優先してください。" },
  ]},
  { id: 5, category: "RISK", categoryLabel: "破産率管理", text: "「ここまで損したらトレードをやめる」という上限を決めてる？", options: [
    { text: "✅ 決めている（資産の10〜20%が上限）", score: 100, advice: "プロ水準のリスク管理です。このまま維持してください。" },
    { text: "🙆 一応決めている（資産の20〜30%が上限）", score: 66, advice: "OK。到達率とのバランスを定期的に確認しましょう。" },
    { text: "⚠️ なんとなく決めている（30〜50%）", score: 33, advice: "回復に時間がかかりすぎます。20〜30%へ引き下げることを推奨します。\n\n📖 ドローダウン（DD）とは？\nDDとは「資産の最高値から現在値への下落幅」のこと。例えば100万円が70万円になったら DD=30%。DDの上限を決めておくことで、致命的な損失を防げます。まず「資産が20%減ったらその月はトレード停止」というルールから始めましょう。" },
    { text: "❌ 決めていない", score: 0, advice: "破産率が上がる最大の原因の一つです。数値で上限を設定することが必須です。\n\n📖 ドローダウン（DD）とは？\nDDとは「資産の最高値から現在値への下落幅」のこと。例えば100万円が70万円になったら DD=30%。DDの上限を決めておくことで、致命的な損失を防げます。まず「資産が20%減ったらその月はトレード停止」というルールから始めましょう。" },
  ]},
  { id: 6, category: "RISK", categoryLabel: "破産率管理", text: "「1日にここまで負けたらやめる」という上限を決めてる？", options: [
    { text: "✅ 決めている（資産の0.5%以下）", score: 100, advice: "最高水準。1日の損失をここで止められるのは非常に強い武器です。" },
    { text: "🙆 決めている（資産の1%くらい）", score: 66, advice: "良い水準です。このラインを守り続けてください。" },
    { text: "⚠️ なんとなく決めている（資産の2%くらい）", score: 33, advice: "負けが重なると一気に危険になります。まず1%への引き下げを目標にしましょう。" },
    { text: "❌ 決めていない", score: 0, advice: "事故が起きやすい状態です。必ず1日の損失上限を数値で設定してください。" },
  ]},
  // ── B. EDGE ──
  { id: 7, category: "EDGE", categoryLabel: "到達率エンジン", text: "自分の手法で「何回やって何回勝ったか」記録してる？", options: [
    { text: "✅ 50回以上ちゃんと記録している", score: 100, advice: "強い。統計的に信頼できる勝率を把握できています。" },
    { text: "🙆 少し記録している", score: 66, advice: "記録量を増やすだけで戦略の精度が大きく上がります。" },
    { text: "⚠️ 記録はないが感覚でわかる", score: 33, advice: "まず記録を開始しましょう。最低50回のデータで戦略の評価が変わります。" },
    { text: "❌ 記録していない・わからない", score: 0, advice: "手法が未定義の状態です。到達率（利益）が安定しません。記録からスタートしてください。" },
  ]},
  { id: 8, category: "EDGE", categoryLabel: "到達率エンジン", text: "勝ったときと負けたとき、平均するとどっちが金額が大きい？", options: [
    { text: "✅ 勝ちが負けの1.8倍以上大きい", score: 100, advice: "素晴らしい水準。このRRを維持しながらトレード回数を増やしましょう。" },
    { text: "🙆 勝ちが負けの1.3〜1.8倍くらい大きい", score: 66, advice: "合格水準。利確位置のルール化でさらに上げられます。" },
    { text: "⚠️ 勝ちと負けがほぼ同じくらい", score: 33, advice: "勝率依存の危うい構造になっています。RR改善を優先してください。\n\n📖 RR（リスクリワード）比の出し方\nRR = 平均利益 ÷ 平均損失。例えば平均利益が3,000円、平均損失が2,000円なら RR=1.5。まず直近10〜20回のトレードで「平均いくら勝ったか」「平均いくら負けたか」を記録するところから始めましょう。" },
    { text: "❌ 負けのほうが大きい・わからない", score: 0, advice: "期待値がマイナスになりやすい状態です。まず損小利大の構造に変えることが最優先です。\n\n📖 RR（リスクリワード）比の出し方\nRR = 平均利益 ÷ 平均損失。例えば平均利益が3,000円、平均損失が2,000円なら RR=1.5。まず直近10〜20回のトレードで「平均いくら勝ったか」「平均いくら負けたか」を記録するところから始めましょう。" },
  ]},
  { id: 9, category: "EDGE", categoryLabel: "到達率エンジン", text: "「勝率×平均利益」で長期的に勝てるか計算したことある？", options: [
    { text: "✅ 計算して数字で管理している", score: 100, advice: "プロ水準の管理です。定期的に見直し続けてください。" },
    { text: "🙆 考え方は知っている", score: 66, advice: "理解があるのは強み。計算を習慣化すると戦略の精度が上がります。" },
    { text: "⚠️ あまり意識したことがない", score: 33, advice: "「勝率だけ」でトレードするのは危険です。まずRRを記録する習慣をつけましょう。\n\n📖 期待値（勝率×RR）をざっくり解説\n期待値 = 勝率×平均利益 − 敗率×平均損失。例：勝率50%・平均利益2万・平均損失1万なら 0.5×2 − 0.5×1 = +0.5万円/トレード。これがプラスなら長期的に勝てる戦略です。" },
    { text: "❌ そういう計算を知らない", score: 0, advice: "最優先で学ぶべき概念です。期待値を知らずにトレードするのは致命的なリスクです。\n\n📖 期待値（勝率×RR）をざっくり解説\n期待値 = 勝率×平均利益 − 敗率×平均損失。例：勝率50%・平均利益2万・平均損失1万なら 0.5×2 − 0.5×1 = +0.5万円/トレード。これがプラスなら長期的に勝てる戦略です。" },
  ]},
  { id: 10, category: "EDGE", categoryLabel: "到達率エンジン", text: "過去のチャートで「この手法を使ったらどうなったか」を試したことある？", options: [
    { text: "✅ 複数の期間・条件でしっかり検証した", score: 100, advice: "強い基盤があります。検証を続けて手法の精度を保ってください。" },
    { text: "🙆 簡単に試したことがある", score: 66, advice: "OK。検証期間を広げることで信頼性がさらに高まります。" },
    { text: "⚠️ ほとんどしたことがない", score: 33, advice: "最低でも過去3ヶ月のデータで検証することを強く推奨します。" },
    { text: "❌ 勘やノリでやっている", score: 0, advice: "到達率（利益）が運依存になっています。検証導入が最優先課題です。" },
  ]},
  { id: 11, category: "EDGE", categoryLabel: "到達率エンジン", text: "「いつ買って、いつ売るか」のルールを文章で書いてある？", options: [
    { text: "✅ 買い・損切り・利確まで全部書いてある", score: 100, advice: "完璧な状態です。ルールの定期レビューも忘れずに。\n\n💡 ルールだけでなく習慣・性格改善も大事！参考動画👇\n株で資産1億になるために「やめた４つの習慣」\nhttps://www.youtube.com/watch?v=qgoTDB9f4YI" },
    { text: "🙆 だいたい決まっているが文章にはしていない", score: 66, advice: "文章化するだけで遵守率が劇的に上がります。3行でもいいので書き出しましょう。\n\n💡 習慣・性格改善も大事！参考動画👇\n株で資産1億になるために「やめた４つの習慣」\nhttps://www.youtube.com/watch?v=qgoTDB9f4YI" },
    { text: "⚠️ その場の判断が多い", score: 33, advice: "裁量が多すぎます。まず「エントリー条件3つ」だけを固定するところから始めてください。\n\n💡 習慣改善も並行して取り組もう！参考動画👇\n株で資産1億になるために「やめた４つの習慣」\nhttps://www.youtube.com/watch?v=qgoTDB9f4YI" },
    { text: "❌ ルールがない・考えたことがない", score: 0, advice: "ルール作りが全ての土台です。今すぐ作り始めてください。他の改善はその後です。\n\n💡 ルールと一緒に習慣・性格改善も意識しよう！参考動画👇\n株で資産1億になるために「やめた４つの習慣」\nhttps://www.youtube.com/watch?v=qgoTDB9f4YI" },
  ]},
  { id: 12, category: "EDGE", categoryLabel: "到達率エンジン", text: "毎月のトレード回数は安定している？", options: [
    { text: "✅ だいたい毎月同じくらいの回数でやっている", score: 100, advice: "安定した回数はエッジの証拠です。この状態を維持してください。" },
    { text: "🙆 少しバラつくがだいたい同じ", score: 66, advice: "許容範囲。「条件が揃ったときだけエントリー」を徹底するとより安定します。" },
    { text: "⚠️ 気分や調子で大きく変わる", score: 33, advice: "回数ではなく「条件一致」でエントリーを制御してください。" },
    { text: "❌ ほぼ気まぐれでやっている", score: 0, advice: "手法が未確立の状態です。バックテストと検証に立ち返ってください。" },
  ]},
  // ── C. BEHAV ──
  { id: 13, category: "BEHAV", categoryLabel: "行動・メンタル", text: "負けたあと、次のトレードでどうなりがち？", options: [
    { text: "✅ 少し休む、または条件が揃うまで待つ", score: 100, advice: "最良の行動です。損失後のクールダウンが長期成績を守ります。" },
    { text: "🙆 量を少し減らして続ける", score: 66, advice: "OK。サイズを下げての継続は適切な対応です。" },
    { text: "⚠️ すぐ取り返そうとしてしまう", score: 33, advice: "連敗で破産に近づくパターンです。損失後は必ずクールダウン時間を設けてください。\n\n📺 おすすめ動画：デイトレで絶対に負ける銘柄10選！銘柄選定の方法！\nhttps://www.youtube.com/watch?v=z2KGXjUqX3M" },
    { text: "❌ 感情的になって倍以上の量でトレードする", score: 0, advice: "最も危険な行動パターンです。ルールで物理的に止める仕組みを作ってください。\n\n📺 おすすめ動画：デイトレで絶対に負ける銘柄10選！銘柄選定の方法！\nhttps://www.youtube.com/watch?v=z2KGXjUqX3M" },
  ]},
  { id: 14, category: "BEHAV", categoryLabel: "行動・メンタル", text: "SNSやニュースを見て、予定外の売買をしてしまうことある？", options: [
    { text: "✅ ほぼない", score: 100, advice: "優れた情報耐性です。自分のルールへの信頼が高い証拠です。" },
    { text: "🙆 たまにある", score: 66, advice: "許容範囲。ただし「外部情報でルールを変えた場合は記録する」習慣をつけましょう。" },
    { text: "⚠️ よくある", score: 33, advice: "情報遮断の時間帯を作ることが効果的です。トレード中はSNSを閉じましょう。" },
    { text: "❌ いつも流されてしまう", score: 0, advice: "ルールが弱い状態です。エントリー〜決済の手順を完全に固定化することが必要です。" },
  ]},
  { id: 15, category: "BEHAV", categoryLabel: "行動・メンタル", text: "「予定になかったトレード」をしてしまう頻度は？", options: [
    { text: "✅ ほぼしない（全体の5%未満）", score: 100, advice: "完璧なルール遵守率です。この規律を維持してください。" },
    { text: "🙆 たまにする（全体の15%未満）", score: 66, advice: "許容範囲。計画外が発生した場合は必ず原因を記録しましょう。" },
    { text: "⚠️ けっこうする（全体の3割くらい）", score: 33, advice: "「計画外トレード禁止」をルール化するだけで成績が安定します。" },
    { text: "❌ 半分以上が予定外のトレード", score: 0, advice: "ほぼ裁量事故の状態です。手順の固定化が最優先です。" },
  ]},
  { id: 16, category: "BEHAV", categoryLabel: "行動・メンタル", text: "毎月「今月の成績と原因」を振り返っている？", options: [
    { text: "✅ 毎月必ずやっている", score: 100, advice: "最高。継続的な改善サイクルが回っています。" },
    { text: "🙆 たまにやっている", score: 66, advice: "月1回だけでも大きな改善が起きます。カレンダーに固定しましょう。" },
    { text: "⚠️ ほとんどやっていない", score: 33, advice: "振り返りなしでは成長が止まります。月1回15分だけでも始めてください。" },
    { text: "❌ やったことがない", score: 0, advice: "最優先で導入すべき習慣です。記録→振り返りのサイクルが成長の全てです。" },
  ]},
  { id: 17, category: "BEHAV", categoryLabel: "行動・メンタル", text: "決めたルールを破ってしまう一番の原因は？", options: [
    { text: "✅ ほぼ破らない", score: 100, advice: "規律の高さが成績に直結しています。この状態を維持してください。" },
    { text: "🙆 疲れているときに破りがち", score: 66, advice: "取引時間を絞る、または疲労時の自動停止ルールを設けましょう。" },
    { text: "⚠️ 欲が出たり焦ったりして破る", score: 33, advice: "ロットの固定と1日の回数制限が最も効果的な対策です。" },
    { text: "❌ 何かとルールを破ってしまう", score: 0, advice: "環境設計が必要です。トレード環境の物理的な制約（自動逆指値等）から始めてください。" },
  ]},
  // ── D. CAP ──
  { id: 18, category: "CAP", categoryLabel: "資本・到達速度", text: "毎月、投資資金に追加でお金を入れられている？", options: [
    { text: "✅ 毎月けっこう入れられている（原資の5%以上）", score: 100, advice: "複利効果が最大化されます。この水準を維持してください。" },
    { text: "🙆 少しだけ入れられている（原資の2〜5%）", score: 66, advice: "良い水準。複利効果を高めるためにさらに増やせると到達が速まります。" },
    { text: "⚠️ ほとんど入れられていない（原資の2%未満）", score: 33, advice: "到達率が手法の成績に強く依存します。追加入金を増やせないか見直しを。" },
    { text: "❌ 追加入金は全くできない", score: 0, advice: "到達率は手法依存が強くなります。同時にリスク%を下げて安全性を高めましょう。" },
  ]},
  { id: 19, category: "CAP", categoryLabel: "資本・到達速度", text: "投資以外の収入（給料・副業など）は安定している？", options: [
    { text: "✅ 安定している", score: 100, advice: "精神的・資金的な安定が投資パフォーマンスを高めます。強い土台です。" },
    { text: "🙆 まあまあ安定している", score: 66, advice: "許容範囲。変動月はリスク%をやや下げて対応しましょう。" },
    { text: "⚠️ 月によってかなり変わる", score: 33, advice: "防御力が落ちている状態です。リスク%を通常より低めに設定することを推奨します。" },
    { text: "❌ 収入がほぼない・不安定", score: 0, advice: "生活費と投資資金の分離が最優先です。リスク%を最小限に下げてください。" },
  ]},
  { id: 20, category: "CAP", categoryLabel: "資本・到達速度", text: "投資の勉強・分析・振り返りに使える時間は週にどのくらい？", options: [
    { text: "✅ 週10時間以上", score: 100, advice: "分析・改善・学習に十分な時間があります。この環境を活かしてください。" },
    { text: "🙆 週5〜10時間くらい", score: 66, advice: "十分な水準。優先順位をつけて振り返りと戦略改善に時間を使いましょう。" },
    { text: "⚠️ 週1〜5時間くらい", score: 33, advice: "時間が限られています。低頻度でも機能する手法（スイング等）が現実的です。" },
    { text: "❌ ほとんど時間が取れない", score: 0, advice: "低頻度・中長期寄りの戦略が現実的です。週次チェックだけで回せる手法を選びましょう。" },
  ]},
];

const CATEGORY_COLORS = {
  "RISK": "#ef4444",
  "EDGE": "#6366f1",
  "BEHAV": "#f97316",
  "CAP": "#10b981",
};

const CATEGORY_META = {
  "RISK": { label: "破産率管理", icon: "🛡️", desc: "リスク管理・損切り・ドローダウン" },
  "EDGE": { label: "到達率エンジン", icon: "⚡", desc: "勝率・RR比・期待値・検証" },
  "BEHAV": { label: "行動・メンタル", icon: "🧠", desc: "事故率・ルール遵守・振り返り" },
  "CAP": { label: "資本・到達速度", icon: "💰", desc: "追加資金・収入安定性・時間" },
};

// ========================
// MONTE CARLO
// ========================
function runMonteCarlo(winRate, rrRatio, tradesPerYear, initialCapital, riskPercent, years, iterations = 1000) {
  const results = [];
  const ruinThreshold = initialCapital * 0.2; // 80%損失で「破綻」

  for (let i = 0; i < iterations; i++) {
    let capital = initialCapital;
    const curve = [capital];
    let ruinYear = null;

    for (let y = 0; y < years; y++) {
      for (let t = 0; t < tradesPerYear; t++) {
        const risk = capital * (riskPercent / 100);
        if (Math.random() < winRate) {
          capital += risk * rrRatio;
        } else {
          capital -= risk;
        }
        if (capital <= ruinThreshold && ruinYear === null) {
          ruinYear = y + 1;
        }
        if (capital <= 0) { capital = 0; break; }
      }
      curve.push(capital);
      if (capital <= 0) break;
    }

    results.push({ finalCapital: capital, curve, ruinYear });
  }

  const sorted = results.map(r => r.finalCapital).sort((a, b) => a - b);
  const ruinCount = results.filter(r => r.ruinYear !== null).length;
  
  // Year-by-year ruin probability
  const ruinByYear = [];
  for (let y = 1; y <= years; y++) {
    const count = results.filter(r => r.ruinYear !== null && r.ruinYear <= y).length;
    ruinByYear.push(count / iterations);
  }

  // Sample 50 curves for display
  const sampleCurves = results.filter((_, i) => i % Math.floor(iterations / 50) === 0).map(r => r.curve);

  return {
    median: sorted[Math.floor(iterations * 0.5)],
    p10: sorted[Math.floor(iterations * 0.1)],
    p90: sorted[Math.floor(iterations * 0.9)],
    ruinProbability: ruinCount / iterations,
    ruinByYear,
    sampleCurves,
    successProbability: results.filter(r => r.finalCapital >= 100000000).length / iterations,
  };
}

// Required return rate
function calcRequiredReturn(initial, target, years) {
  return Math.pow(target / initial, 1 / years) - 1;
}

// Required trades
function calcRequiredTrades(winRate, rrRatio, targetReturn) {
  // E(R) per trade = winRate*rrRatio*riskPct - (1-winRate)*riskPct
  // Per trade expected return using 2% risk:
  const riskPct = 0.02;
  const expectedPerTrade = winRate * rrRatio * riskPct - (1 - winRate) * riskPct;
  if (expectedPerTrade <= 0) return null;
  // Approximate: (1 + expectedPerTrade)^n = (1 + targetReturn)
  return Math.ceil(Math.log(1 + targetReturn) / Math.log(1 + expectedPerTrade));
}

// ========================
// MINI CHART
// ========================
function MiniLineChart({ curves, target, initialCapital, years }) {
  const width = 600, height = 280;
  const pad = { top: 20, right: 20, bottom: 40, left: 70 };
  const W = width - pad.left - pad.right;
  const H = height - pad.top - pad.bottom;

  const allValues = curves.flat();
  const maxVal = Math.max(target * 1.2, ...allValues);
  const minVal = 0;

  const xScale = (i) => (i / years) * W;
  const yScale = (v) => H - ((v - minVal) / (maxVal - minVal)) * H;

  const pathD = (curve) => {
    return curve.map((v, i) => `${i === 0 ? "M" : "L"} ${xScale(i)} ${yScale(v)}`).join(" ");
  };

  const targetY = yScale(target);

  const formatY = (v) => {
    if (v >= 100000000) return (v / 100000000).toFixed(1) + "億";
    if (v >= 10000) return Math.floor(v / 10000) + "万";
    return v;
  };

  return (
    <svg width="100%" viewBox={`0 0 ${width} ${height}`} style={{ display: "block" }}>
      <g transform={`translate(${pad.left},${pad.top})`}>
        {/* Grid */}
        {[0, 0.25, 0.5, 0.75, 1].map(t => {
          const v = minVal + t * (maxVal - minVal);
          const y = yScale(v);
          return (
            <g key={t}>
              <line x1={0} x2={W} y1={y} y2={y} stroke="rgba(255,255,255,0.07)" />
              <text x={-8} y={y + 4} textAnchor="end" fill="rgba(255,255,255,0.4)" fontSize="11">{formatY(v)}</text>
            </g>
          );
        })}
        {/* X axis labels */}
        {Array.from({ length: years + 1 }, (_, i) => (
          <text key={i} x={xScale(i)} y={H + 20} textAnchor="middle" fill="rgba(255,255,255,0.4)" fontSize="11">{i}年</text>
        ))}
        {/* Sample curves */}
        {curves.map((curve, i) => (
          <path key={i} d={pathD(curve)} fill="none" stroke="rgba(99,102,241,0.3)" strokeWidth="1" />
        ))}
        {/* Target line */}
        <line x1={0} x2={W} y1={targetY} y2={targetY} stroke="#f59e0b" strokeDasharray="6,3" strokeWidth="1.5" />
        <text x={W + 5} y={targetY + 4} fill="#f59e0b" fontSize="11">1億</text>
      </g>
    </svg>
  );
}

// ========================
// PROGRESS BAR
// ========================
function ProgressBar({ value, max, color = "#6366f1" }) {
  return (
    <div style={{ background: "rgba(255,255,255,0.08)", borderRadius: 999, height: 8, overflow: "hidden" }}>
      <div style={{ width: `${(value / max) * 100}%`, background: color, height: "100%", borderRadius: 999, transition: "width 0.5s ease" }} />
    </div>
  );
}

// ========================
// DIAGNOSIS RESULT
// ========================
// Derive Monte Carlo params from quiz answers
function deriveParamsFromAnswers(answers, categoryScores) {
  // EDGE score → winRate (0.40~0.70) and RR (0.8~2.5)
  const edgePct = (categoryScores["EDGE"]?.score || 0) / (categoryScores["EDGE"]?.max || 600);
  const riskPct_cat = (categoryScores["RISK"]?.score || 0) / (categoryScores["RISK"]?.max || 600);
  const behavPct = (categoryScores["BEHAV"]?.score || 0) / (categoryScores["BEHAV"]?.max || 500);

  // winRate: 40% (bad) → 60% (good)
  const winRate = 0.40 + edgePct * 0.20;
  // RR: 0.8 (bad) → 2.2 (good)
  const rr = 0.8 + edgePct * 1.4;
  // riskPerTrade%: 5% (bad RISK) → 0.5% (good RISK)
  const riskPerTrade = 5.0 - riskPct_cat * 4.5;
  // tradesPerYear: 50 (bad BEHAV/CAP) → 300 (good)
  const capPct = (categoryScores["CAP"]?.score || 0) / (categoryScores["CAP"]?.max || 300);
  const tradesPerYear = Math.round(50 + (behavPct * 0.5 + capPct * 0.5) * 250);

  return { winRate, rr, riskPerTrade, tradesPerYear };
}

function DiagnosisResult({ answers, initialCapital }) {
  const [showAdvice, setShowAdvice] = useState(false);
  const [mcResult, setMcResult] = useState(null);
  const [mcRunning, setMcRunning] = useState(false);

  // Scores are 0/33/66/100 scale per question
  const totalScore = answers.reduce((s, a) => s + a.score, 0);
  const maxScore = QUESTIONS.length * 100;
  const pct = totalScore / maxScore;

  // Category aggregation
  const categoryScores = {};
  QUESTIONS.forEach((q, i) => {
    if (!categoryScores[q.category]) categoryScores[q.category] = { score: 0, max: 0 };
    categoryScores[q.category].score += answers[i].score;
    categoryScores[q.category].max += 100;
  });

  // Auto-run Monte Carlo on mount
  useEffect(() => {
    setMcRunning(true);
    const params = deriveParamsFromAnswers(answers, categoryScores);
    setTimeout(() => {
      const r = runMonteCarlo(
        params.winRate, params.rr, params.tradesPerYear,
        initialCapital, params.riskPerTrade, 5, 1000
      );
      setMcResult({ ...r, params });
      setMcRunning(false);
    }, 80);
  }, []);

  let grade, label, color, advice;
  if (pct >= 0.85) {
    grade = "S"; label = "プロトレーダー級"; color = "#f59e0b";
    advice = "リスク管理・エッジ・行動規律の全てが高水準です。5年での1億円達成は現実的な目標。戦略のスケールアップと記録の精度向上に集中してください。";
  } else if (pct >= 0.70) {
    grade = "A"; label = "上級者"; color = "#10b981";
    advice = "強固な基盤があります。低スコアのカテゴリを1つ集中的に改善するだけで達成確率が大きく上がります。";
  } else if (pct >= 0.55) {
    grade = "B"; label = "中級者"; color = "#3b82f6";
    advice = "基礎はできています。RISK・EDGEのどちらかにボトルネックがある可能性が高いです。下のアドバイスを参照してください。";
  } else if (pct >= 0.40) {
    grade = "C"; label = "初中級者"; color = "#f97316";
    advice = "5年での1億円はかなり挑戦的な状況です。まず破産リスクを下げ、手法の検証を優先してください。";
  } else {
    grade = "D"; label = "学習段階"; color = "#ef4444";
    advice = "今すぐ大きな資金を動かすのは危険です。デモ環境でルール作りと検証から始めることを強く推奨します。";
  }

  const requiredReturn = calcRequiredReturn(initialCapital, 100000000, 5);

  // Per-question advice (only non-perfect answers)
  const improvementItems = QUESTIONS.map((q, i) => ({
    q, answer: answers[i], qNum: i + 1,
  })).filter(({ answer }) => answer.score < 100)
    .sort((a, b) => a.answer.score - b.answer.score);

  // Gauge arc SVG helper
  const GaugeArc = ({ value, max = 1, clr, size = 100, label, sublabel, warn }) => {
    const r = 36, cx = 50, cy = 50;
    const startAngle = -210, endAngle = 30;
    const totalAngle = endAngle - startAngle;
    const angle = startAngle + (value / max) * totalAngle;
    const toRad = (d) => (d * Math.PI) / 180;
    const arcPath = (from, to) => {
      const x1 = cx + r * Math.cos(toRad(from));
      const y1 = cy + r * Math.sin(toRad(from));
      const x2 = cx + r * Math.cos(toRad(to));
      const y2 = cy + r * Math.sin(toRad(to));
      const large = to - from > 180 ? 1 : 0;
      return `M ${x1} ${y1} A ${r} ${r} 0 ${large} 1 ${x2} ${y2}`;
    };
    return (
      <div style={{ textAlign: "center" }}>
        <svg width={size} height={size} viewBox="0 0 100 100">
          <path d={arcPath(startAngle, endAngle)} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="8" strokeLinecap="round" />
          <path d={arcPath(startAngle, angle)} fill="none" stroke={warn ? clr : clr} strokeWidth="8" strokeLinecap="round" />
          <text x="50" y="52" textAnchor="middle" fill="#fff" fontSize="16" fontWeight="900">{typeof value === "number" ? `${(value * 100).toFixed(1)}%` : "..."}</text>
        </svg>
        <div style={{ fontSize: 12, fontWeight: 700, color: clr, marginTop: -4 }}>{label}</div>
        <div style={{ fontSize: 10, color: "rgba(255,255,255,0.35)", marginTop: 2 }}>{sublabel}</div>
      </div>
    );
  };

  return (
    <div>
      {/* Grade */}
      <div style={{ textAlign: "center", marginBottom: 20 }}>
        <div style={{ fontSize: 88, fontWeight: 900, color, lineHeight: 1, fontFamily: "'Bebas Neue', sans-serif", textShadow: `0 0 60px ${color}66` }}>
          {grade}
        </div>
        <div style={{ fontSize: 19, color: "rgba(255,255,255,0.7)", marginTop: 4 }}>{label}</div>
        <div style={{ fontSize: 32, fontWeight: 700, marginTop: 6 }}>{totalScore.toLocaleString()} <span style={{ fontSize: 16, color: "rgba(255,255,255,0.4)" }}>/ {maxScore.toLocaleString()}点</span></div>
      </div>

      {/* ── PROBABILITY GAUGES ── */}
      <div style={{ background: "rgba(0,0,0,0.35)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 16, padding: "20px 16px", marginBottom: 16 }}>
        <div style={{ fontSize: 11, color: "rgba(255,255,255,0.35)", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.12em", textAlign: "center", marginBottom: 16 }}>
          🎲 モンテカルロ シミュレーション（1,000回）
        </div>
        {mcRunning ? (
          <div style={{ textAlign: "center", padding: "24px 0", color: "rgba(255,255,255,0.4)", fontSize: 13 }}>シミュレーション中...</div>
        ) : mcResult ? (
          <>
            {/* Main two gauges */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 16 }}>
              <div style={{ background: "rgba(16,185,129,0.1)", border: "1px solid rgba(16,185,129,0.25)", borderRadius: 12, padding: "16px 8px", textAlign: "center" }}>
                <div style={{ fontSize: 11, color: "rgba(255,255,255,0.4)", marginBottom: 8 }}>5年で1億達成確率</div>
                <div style={{ fontSize: 52, fontWeight: 900, fontFamily: "'Bebas Neue', sans-serif", color: "#10b981", lineHeight: 1 }}>
                  {(mcResult.successProbability * 100).toFixed(1)}<span style={{ fontSize: 22 }}>%</span>
                </div>
                <div style={{ marginTop: 8 }}>
                  <ProgressBar value={mcResult.successProbability * 100} max={100} color="#10b981" />
                </div>
                <div style={{ fontSize: 11, color: "rgba(255,255,255,0.35)", marginTop: 6 }}>
                  {mcResult.successProbability >= 0.5 ? "✅ 達成が見込める水準" : mcResult.successProbability >= 0.2 ? "⚠️ 改善が必要" : "❌ 現状では厳しい"}
                </div>
              </div>
              <div style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.25)", borderRadius: 12, padding: "16px 8px", textAlign: "center" }}>
                <div style={{ fontSize: 11, color: "rgba(255,255,255,0.4)", marginBottom: 8 }}>5年以内 破綻確率</div>
                <div style={{ fontSize: 52, fontWeight: 900, fontFamily: "'Bebas Neue', sans-serif", color: "#ef4444", lineHeight: 1 }}>
                  {(mcResult.ruinProbability * 100).toFixed(1)}<span style={{ fontSize: 22 }}>%</span>
                </div>
                <div style={{ marginTop: 8 }}>
                  <ProgressBar value={mcResult.ruinProbability * 100} max={100} color="#ef4444" />
                </div>
                <div style={{ fontSize: 11, color: "rgba(255,255,255,0.35)", marginTop: 6 }}>
                  {mcResult.ruinProbability < 0.1 ? "✅ 低リスク水準" : mcResult.ruinProbability < 0.3 ? "⚠️ 要注意" : "❌ 高リスク — 要見直し"}
                </div>
              </div>
            </div>

            {/* Sub stats */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8, marginBottom: 14 }}>
              {[
                { label: "中央値（5年後）", value: `${(mcResult.median / 10000).toFixed(0)}万`, color: "#f59e0b" },
                { label: "上位10%", value: `${(mcResult.p90 / 10000).toFixed(0)}万`, color: "#a5b4fc" },
                { label: "下位10%", value: `${(mcResult.p10 / 10000).toFixed(0)}万`, color: "#f87171" },
              ].map(({ label, value, color: c }) => (
                <div key={label} style={{ background: "rgba(255,255,255,0.04)", borderRadius: 10, padding: "10px 8px", textAlign: "center" }}>
                  <div style={{ fontSize: 10, color: "rgba(255,255,255,0.35)", marginBottom: 4 }}>{label}</div>
                  <div style={{ fontSize: 18, fontWeight: 800, color: c }}>{value}</div>
                </div>
              ))}
            </div>

            {/* Year-by-year ruin */}
            <div style={{ background: "rgba(255,255,255,0.03)", borderRadius: 10, padding: "12px 14px" }}>
              <div style={{ fontSize: 11, color: "#ef4444", fontWeight: 700, marginBottom: 10 }}>年次別 破綻累積確率</div>
              {mcResult.ruinByYear.map((prob, i) => (
                <div key={i} style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
                  <span style={{ fontSize: 11, color: "rgba(255,255,255,0.35)", width: 26, flexShrink: 0 }}>{i + 1}年</span>
                  <div style={{ flex: 1, background: "rgba(255,255,255,0.06)", borderRadius: 999, height: 6, overflow: "hidden" }}>
                    <div style={{ width: `${prob * 100}%`, background: `rgba(239,68,68,${0.4 + prob * 0.6})`, height: "100%", borderRadius: 999, transition: "width 0.8s ease" }} />
                  </div>
                  <span style={{ fontSize: 11, color: "#f87171", width: 36, textAlign: "right", flexShrink: 0 }}>{(prob * 100).toFixed(1)}%</span>
                </div>
              ))}
            </div>

            {/* Assumed params note */}
            <div style={{ marginTop: 12, fontSize: 11, color: "rgba(255,255,255,0.25)", lineHeight: 1.6, textAlign: "center" }}>
              推定パラメータ：勝率 {(mcResult.params.winRate * 100).toFixed(0)}% / RR {mcResult.params.rr.toFixed(1)} / リスク {mcResult.params.riskPerTrade.toFixed(1)}% / 年{mcResult.params.tradesPerYear}回<br />
              ※ 診断スコアから自動推計。正確な数値は「モンテカルロ」タブで入力可能
            </div>
          </>
        ) : null}
      </div>

      {/* Required return */}
      <div style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 12, padding: "14px 20px", marginBottom: 14, textAlign: "center" }}>
        <div style={{ fontSize: 12, color: "rgba(255,255,255,0.5)", marginBottom: 4 }}>原資 {(initialCapital / 10000).toLocaleString()}万円 → 1億円に必要な年利</div>
        <div style={{ fontSize: 38, fontWeight: 800, color: "#f59e0b" }}>{(requiredReturn * 100).toFixed(1)}<span style={{ fontSize: 18 }}>%</span></div>
      </div>

      {/* Overall advice */}
      <div style={{ background: `${color}18`, border: `1px solid ${color}44`, borderRadius: 12, padding: "14px 18px", marginBottom: 18 }}>
        <div style={{ fontSize: 13, color, fontWeight: 700, marginBottom: 6 }}>総合診断</div>
        <div style={{ fontSize: 14, color: "rgba(255,255,255,0.85)", lineHeight: 1.7 }}>{advice}</div>
      </div>

      {/* 4-category cards */}
      <div style={{ marginBottom: 8, fontSize: 12, color: "rgba(255,255,255,0.4)", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.1em" }}>4軸スコア</div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 20 }}>
        {["RISK","EDGE","BEHAV","CAP"].map(cat => {
          const meta = CATEGORY_META[cat];
          const cs = categoryScores[cat] || { score: 0, max: 100 };
          const catPct = cs.score / cs.max;
          const clr = CATEGORY_COLORS[cat];
          return (
            <div key={cat} style={{ background: `${clr}12`, border: `1px solid ${clr}33`, borderRadius: 12, padding: "14px 16px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 8 }}>
                <span style={{ fontSize: 18 }}>{meta.icon}</span>
                <div>
                  <div style={{ fontSize: 11, fontWeight: 800, color: clr, letterSpacing: "0.05em" }}>{cat}</div>
                  <div style={{ fontSize: 10, color: "rgba(255,255,255,0.4)" }}>{meta.label}</div>
                </div>
              </div>
              <div style={{ fontSize: 28, fontWeight: 900, color: clr, lineHeight: 1, marginBottom: 6 }}>
                {(catPct * 100).toFixed(0)}<span style={{ fontSize: 14 }}>%</span>
              </div>
              <ProgressBar value={cs.score} max={cs.max} color={clr} />
            </div>
          );
        })}
      </div>

      {/* Per-question improvement advice */}
      <button onClick={() => setShowAdvice(v => !v)} style={{
        width: "100%", padding: "12px", borderRadius: 10,
        background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.15)",
        color: "rgba(255,255,255,0.7)", fontSize: 14, cursor: "pointer", marginBottom: 12,
        display: "flex", justifyContent: "space-between", alignItems: "center",
      }}>
        <span>📋 質問別 改善アドバイス（{improvementItems.length}件）</span>
        <span>{showAdvice ? "▲" : "▼"}</span>
      </button>

      {showAdvice && (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {improvementItems.map(({ q, answer, qNum }) => {
            const clr = CATEGORY_COLORS[q.category];
            const urgency = answer.score === 0 ? "最優先" : answer.score === 33 ? "要改善" : "改善余地";
            const urgencyColor = answer.score === 0 ? "#ef4444" : answer.score === 33 ? "#f97316" : "#f59e0b";
            return (
              <div key={qNum} style={{ background: "rgba(255,255,255,0.04)", border: `1px solid rgba(255,255,255,0.08)`, borderLeft: `3px solid ${urgencyColor}`, borderRadius: "0 10px 10px 0", padding: "12px 14px" }}>
                <div style={{ display: "flex", gap: 8, alignItems: "flex-start", marginBottom: 6 }}>
                  <span style={{ background: urgencyColor, color: "#fff", fontSize: 10, fontWeight: 800, padding: "2px 7px", borderRadius: 999, flexShrink: 0, marginTop: 1 }}>{urgency}</span>
                  <span style={{ fontSize: 11, color: clr, fontWeight: 700 }}>{q.categoryLabel}</span>
                </div>
                <div style={{ fontSize: 13, color: "rgba(255,255,255,0.7)", marginBottom: 6 }}>Q{qNum}. {q.text}</div>
                <div style={{ fontSize: 12, color: "rgba(255,255,255,0.45)", marginBottom: 4 }}>あなたの回答：<span style={{ color: "rgba(255,255,255,0.7)" }}>「{answer.text}」</span></div>
                <div style={{ fontSize: 13, color: "rgba(255,255,255,0.85)", lineHeight: 1.6, background: "rgba(255,255,255,0.04)", borderRadius: 8, padding: "8px 12px" }}>
                  {answer.advice.split("\n").map((line, li) => {
                    const urlMatch = line.match(/(https?:\/\/[^\s]+)/);
                    if (urlMatch) {
                      const parts = line.split(urlMatch[0]);
                      return (
                        <div key={li} style={{ marginTop: li > 0 ? 6 : 0 }}>
                          {parts[0]}
                          <a href={urlMatch[0]} target="_blank" rel="noopener noreferrer"
                            style={{ color: "#a5b4fc", textDecoration: "underline", wordBreak: "break-all" }}>
                            {urlMatch[0]}
                          </a>
                          {parts[1]}
                        </div>
                      );
                    }
                    return <div key={li} style={{ marginTop: li > 0 ? 4 : 0 }}>{li === 0 ? `💡 ${line}` : line}</div>;
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* X Share Button */}
      {mcResult && (
        <div style={{ marginTop: 20 }}>
          <button
            onClick={() => {
              const grade_text = ["D","C","B","A","S"][[0.40,0.55,0.70,0.85].findIndex(t => pct < t) === -1 ? 4 : [0.40,0.55,0.70,0.85].findIndex(t => pct < t)];
              const successPct = (mcResult.successProbability * 100).toFixed(1);
              const ruinPct = (mcResult.ruinProbability * 100).toFixed(1);
              const text = `【5年で1億円 投資家診断】

診断ランク：${grade} ${label}
スコア：${totalScore.toLocaleString()} / ${maxScore.toLocaleString()}点

📈 1億達成確率：${successPct}%
💀 破綻確率：${ruinPct}%

あなたも診断してみよう👇
https://investment-app.vercel.app

#1億円チャレンジ #投資診断 #マンエンマン`;
              window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`, '_blank');
            }}
            style={{
              width: "100%", padding: "16px",
              background: "linear-gradient(135deg, #000 0%, #1a1a2e 100%)",
              border: "1px solid rgba(255,255,255,0.2)",
              borderRadius: 12, color: "#fff",
              fontSize: 15, fontWeight: 700, cursor: "pointer",
              display: "flex", alignItems: "center", justifyContent: "center", gap: 10,
              boxShadow: "0 4px 20px rgba(0,0,0,0.4)",
            }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="white">
              <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.744l7.73-8.835L1.254 2.25H8.08l4.259 5.63L18.244 2.25zm-1.161 17.52h1.833L7.084 4.126H5.117L17.083 19.77z"/>
            </svg>
            Xで結果をシェアする
          </button>
        </div>
      )}
    </div>
  );
}

// ========================
// RISK CALCULATOR
// ========================
function RiskCalculator({ initialCapital }) {
  const [winRate, setWinRate] = useState(55);
  const [rrRatio, setRrRatio] = useState(1.8);
  const [targetReturn, setTargetReturn] = useState(50);
  const [riskPct, setRiskPct] = useState(2);

  const expectedValue = (winRate / 100) * rrRatio * (riskPct / 100) - (1 - winRate / 100) * (riskPct / 100);
  const requiredTrades = expectedValue > 0
    ? Math.ceil(Math.log(1 + targetReturn / 100) / Math.log(1 + expectedValue))
    : null;

  const kellyPct = ((winRate / 100) * (rrRatio + 1) - 1) / rrRatio;

  const Slider = ({ label, value, min, max, step, onChange, suffix = "" }) => (
    <div style={{ marginBottom: 20 }}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
        <span style={{ fontSize: 13, color: "rgba(255,255,255,0.6)" }}>{label}</span>
        <span style={{ fontSize: 16, fontWeight: 700, color: "#f59e0b" }}>{value}{suffix}</span>
      </div>
      <input type="range" min={min} max={max} step={step} value={value}
        onChange={e => onChange(Number(e.target.value))}
        style={{ width: "100%", accentColor: "#6366f1", cursor: "pointer" }}
      />
      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 2 }}>
        <span style={{ fontSize: 11, color: "rgba(255,255,255,0.2)" }}>{min}{suffix}</span>
        <span style={{ fontSize: 11, color: "rgba(255,255,255,0.2)" }}>{max}{suffix}</span>
      </div>
    </div>
  );

  return (
    <div>
      <div style={{ marginBottom: 24, fontSize: 13, color: "rgba(255,255,255,0.5)", lineHeight: 1.6 }}>
        戦略パラメータを入力すると、目標年利達成に必要なトレード回数を逆算します。
      </div>

      <Slider label="勝率" value={winRate} min={40} max={80} step={1} onChange={setWinRate} suffix="%" />
      <Slider label="RR比（リスクリワード）" value={rrRatio} min={0.5} max={5} step={0.1} onChange={setRrRatio} />
      <Slider label="目標年利" value={targetReturn} min={10} max={200} step={5} onChange={setTargetReturn} suffix="%" />
      <Slider label="1トレードリスク%" value={riskPct} min={0.5} max={5} step={0.5} onChange={setRiskPct} suffix="%" />

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginTop: 8 }}>
        <div style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 12, padding: 16, textAlign: "center" }}>
          <div style={{ fontSize: 11, color: "rgba(255,255,255,0.4)", marginBottom: 8 }}>1トレード期待値</div>
          <div style={{ fontSize: 28, fontWeight: 800, color: expectedValue > 0 ? "#10b981" : "#ef4444" }}>
            {(expectedValue * 100).toFixed(2)}<span style={{ fontSize: 14 }}>%</span>
          </div>
        </div>
        <div style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 12, padding: 16, textAlign: "center" }}>
          <div style={{ fontSize: 11, color: "rgba(255,255,255,0.4)", marginBottom: 8 }}>ケリー基準推奨リスク</div>
          <div style={{ fontSize: 28, fontWeight: 800, color: "#3b82f6" }}>
            {(Math.max(0, kellyPct) * 100).toFixed(1)}<span style={{ fontSize: 14 }}>%</span>
          </div>
        </div>
      </div>

      {requiredTrades !== null ? (
        <div style={{ marginTop: 16, background: "rgba(99,102,241,0.15)", border: "1px solid rgba(99,102,241,0.4)", borderRadius: 12, padding: 20, textAlign: "center" }}>
          <div style={{ fontSize: 13, color: "rgba(255,255,255,0.5)", marginBottom: 4 }}>年利{targetReturn}%達成に必要なトレード回数</div>
          <div style={{ fontSize: 56, fontWeight: 900, color: "#a5b4fc", fontFamily: "'Bebas Neue', sans-serif" }}>{requiredTrades.toLocaleString()}</div>
          <div style={{ fontSize: 13, color: "rgba(255,255,255,0.4)" }}>≈ 月{Math.ceil(requiredTrades / 12)}回 / 週{Math.ceil(requiredTrades / 52)}回</div>
        </div>
      ) : (
        <div style={{ marginTop: 16, background: "rgba(239,68,68,0.15)", border: "1px solid rgba(239,68,68,0.4)", borderRadius: 12, padding: 20, textAlign: "center" }}>
          <div style={{ color: "#ef4444", fontWeight: 700 }}>⚠️ この戦略では利益を出せません</div>
          <div style={{ fontSize: 13, color: "rgba(255,255,255,0.5)", marginTop: 4 }}>勝率またはRR比を改善してください</div>
        </div>
      )}

      <div style={{ marginTop: 20, background: "rgba(255,255,255,0.03)", borderRadius: 12, padding: 16 }}>
        <div style={{ fontSize: 12, color: "rgba(255,255,255,0.4)", lineHeight: 1.8 }}>
          <strong style={{ color: "rgba(255,255,255,0.6)" }}>計算ロジック：</strong><br />
          期待値/トレード = 勝率×RR×リスク% − 敗率×リスク%<br />
          必要回数 = log(1+目標年利) ÷ log(1+期待値)
        </div>
      </div>
    </div>
  );
}

// ========================
// MONTE CARLO UI
// ========================
function MonteCarloSection({ initialCapital }) {
  const [winRate, setWinRate] = useState(55);
  const [rrRatio, setRrRatio] = useState(1.8);
  const [tradesPerYear, setTradesPerYear] = useState(200);
  const [riskPct, setRiskPct] = useState(2);
  const [result, setResult] = useState(null);
  const [running, setRunning] = useState(false);

  const run = () => {
    setRunning(true);
    setTimeout(() => {
      const r = runMonteCarlo(winRate / 100, rrRatio, tradesPerYear, initialCapital, riskPct, 5, 1000);
      setResult(r);
      setRunning(false);
    }, 100);
  };

  const Slider = ({ label, value, min, max, step, onChange, suffix = "" }) => (
    <div style={{ marginBottom: 16 }}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
        <span style={{ fontSize: 13, color: "rgba(255,255,255,0.6)" }}>{label}</span>
        <span style={{ fontSize: 15, fontWeight: 700, color: "#f59e0b" }}>{value}{suffix}</span>
      </div>
      <input type="range" min={min} max={max} step={step} value={value}
        onChange={e => onChange(Number(e.target.value))}
        style={{ width: "100%", accentColor: "#6366f1" }}
      />
    </div>
  );

  return (
    <div>
      <div style={{ marginBottom: 20, fontSize: 13, color: "rgba(255,255,255,0.5)", lineHeight: 1.6 }}>
        戦略パラメータを基に1,000通りの資産曲線をシミュレーション。確率的なリスクを可視化します。
      </div>

      <Slider label="勝率" value={winRate} min={40} max={80} step={1} onChange={setWinRate} suffix="%" />
      <Slider label="RR比" value={rrRatio} min={0.5} max={5} step={0.1} onChange={setRrRatio} />
      <Slider label="年間トレード回数" value={tradesPerYear} min={20} max={1000} step={10} onChange={setTradesPerYear} suffix="回" />
      <Slider label="1トレードリスク%" value={riskPct} min={0.5} max={5} step={0.5} onChange={setRiskPct} suffix="%" />

      <button onClick={run} disabled={running} style={{
        width: "100%", padding: "14px", borderRadius: 10,
        background: running ? "rgba(99,102,241,0.3)" : "linear-gradient(135deg, #6366f1, #8b5cf6)",
        border: "none", color: "#fff", fontSize: 15, fontWeight: 700, cursor: running ? "not-allowed" : "pointer",
        marginBottom: 24, transition: "all 0.3s",
      }}>
        {running ? "シミュレーション中..." : "🎲 1,000回シミュレーション実行"}
      </button>

      {result && (
        <div>
          {/* Key stats */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 20 }}>
            {[
              { label: "1億円達成確率", value: `${(result.successProbability * 100).toFixed(1)}%`, color: "#10b981" },
              { label: "破綻リスク（5年）", value: `${(result.ruinProbability * 100).toFixed(1)}%`, color: "#ef4444" },
              { label: "中央値（5年後）", value: `${(result.median / 10000).toFixed(0)}万`, color: "#f59e0b" },
              { label: "上位10%（5年後）", value: `${(result.p90 / 10000).toFixed(0)}万`, color: "#6366f1" },
            ].map(({ label, value, color }) => (
              <div key={label} style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 12, padding: "14px 16px", textAlign: "center" }}>
                <div style={{ fontSize: 11, color: "rgba(255,255,255,0.4)", marginBottom: 6 }}>{label}</div>
                <div style={{ fontSize: 24, fontWeight: 800, color }}>{value}</div>
              </div>
            ))}
          </div>

          {/* Chart */}
          <div style={{ background: "rgba(0,0,0,0.3)", borderRadius: 12, padding: 12, marginBottom: 20 }}>
            <MiniLineChart curves={result.sampleCurves} target={100000000} initialCapital={initialCapital} years={5} />
          </div>

          {/* Year by year ruin */}
          <div style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)", borderRadius: 12, padding: 16 }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: "#ef4444", marginBottom: 12 }}>年次別 資金損失リスク（原資80%減）</div>
            {result.ruinByYear.map((prob, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
                <span style={{ fontSize: 12, color: "rgba(255,255,255,0.4)", width: 30 }}>{i + 1}年</span>
                <div style={{ flex: 1, background: "rgba(255,255,255,0.08)", borderRadius: 999, height: 8, overflow: "hidden" }}>
                  <div style={{ width: `${prob * 100}%`, background: `rgba(239,68,68,${0.4 + prob * 0.6})`, height: "100%", borderRadius: 999 }} />
                </div>
                <span style={{ fontSize: 12, color: "#ef4444", width: 40, textAlign: "right" }}>{(prob * 100).toFixed(1)}%</span>
              </div>
            ))}
          </div>

          {/* Verdict */}
          <div style={{ marginTop: 16, padding: 16, borderRadius: 12, background: result.ruinProbability > 0.3 ? "rgba(239,68,68,0.15)" : result.successProbability > 0.5 ? "rgba(16,185,129,0.15)" : "rgba(99,102,241,0.15)", border: `1px solid ${result.ruinProbability > 0.3 ? "rgba(239,68,68,0.4)" : result.successProbability > 0.5 ? "rgba(16,185,129,0.4)" : "rgba(99,102,241,0.4)"}` }}>
            <div style={{ fontSize: 15, fontWeight: 700, lineHeight: 1.6, color: "rgba(255,255,255,0.9)" }}>
              {result.ruinProbability > 0.3
                ? `⚠️ あなたは5年以内に資金が溶ける確率が${(result.ruinProbability * 100).toFixed(0)}%あります。リスク管理の見直しを強く推奨します。`
                : result.successProbability > 0.5
                ? `✅ 現在の戦略では5年での1億円達成確率が${(result.successProbability * 100).toFixed(0)}%と高水準です。継続と規律が鍵です。`
                : `📊 5年での1億円達成確率は${(result.successProbability * 100).toFixed(0)}%。戦略の改善で確率を高めましょう。`}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ========================
// MAIN APP
// ========================
export default function App() {
  const [screen, setScreen] = useState("home"); // home | quiz | result | tools
  const [capital, setCapital] = useState("");
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [activeTab, setActiveTab] = useState("diagnosis");
  const [toolsTab, setToolsTab] = useState("risk");

  // Shuffle options for each question on quiz start
  const [shuffledQuestions, setShuffledQuestions] = useState([]);

  const startQuiz = () => {
    if (!capital || Number(capital) <= 0) return;
    // Shuffle options within each question
    const shuffled = QUESTIONS.map(q => ({
      ...q,
      options: [...q.options].sort(() => Math.random() - 0.5),
    }));
    setShuffledQuestions(shuffled);
    setAnswers([]);
    setCurrentQ(0);
    setScreen("quiz");
  };

  const handleAnswer = (option) => {
    const newAnswers = [...answers, option];
    if (currentQ + 1 >= QUESTIONS.length) {
      setAnswers(newAnswers);
      setScreen("result");
    } else {
      setAnswers(newAnswers);
      setCurrentQ(q => q + 1);
    }
  };

  const capitalNum = Number(capital) * 10000;

  // Fonts
  useEffect(() => {
    const link = document.createElement("link");
    link.href = "https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Noto+Sans+JP:wght@400;500;700;900&display=swap";
    link.rel = "stylesheet";
    document.head.appendChild(link);
  }, []);

  const styles = {
    app: {
      minHeight: "100vh",
      background: "#09090f",
      fontFamily: "'Noto Sans JP', sans-serif",
      color: "#fff",
      position: "relative",
      overflow: "hidden",
    },
    bg: {
      position: "fixed", inset: 0, pointerEvents: "none", zIndex: 0,
      background: "radial-gradient(ellipse at 20% 20%, rgba(99,102,241,0.12) 0%, transparent 50%), radial-gradient(ellipse at 80% 80%, rgba(139,92,246,0.08) 0%, transparent 50%)",
    },
    container: {
      position: "relative", zIndex: 1,
      maxWidth: 540, margin: "0 auto",
      padding: "0 16px 40px",
    },
    card: {
      background: "rgba(255,255,255,0.04)",
      border: "1px solid rgba(255,255,255,0.08)",
      backdropFilter: "blur(20px)",
      borderRadius: 20,
      padding: 24,
    },
  };

  // HOME
  if (screen === "home") {
    return (
      <div style={styles.app}>
        <div style={styles.bg} />
        <div style={styles.container}>
          <div style={{ paddingTop: 60, textAlign: "center", marginBottom: 40 }}>
            <div style={{ fontSize: 13, letterSpacing: "0.2em", color: "rgba(99,102,241,0.8)", fontWeight: 700, marginBottom: 16, textTransform: "uppercase" }}>
              AI Investment Diagnosis
            </div>
            <h1 style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 64, lineHeight: 1, margin: 0, background: "linear-gradient(135deg, #fff 0%, rgba(255,255,255,0.4) 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
              5年で<br />1億円
            </h1>
            <p style={{ fontSize: 15, color: "rgba(255,255,255,0.5)", marginTop: 16, lineHeight: 1.8 }}>
              あなたの投資スキル・メンタル・戦略を診断し<br />資産1億円達成の可能性を多角的に分析します
            </p>
          </div>

          <div style={styles.card}>
            <div style={{ fontSize: 13, color: "rgba(255,255,255,0.5)", marginBottom: 8 }}>現在の投資原資（万円）</div>
            <input
              type="number"
              value={capital}
              onChange={e => setCapital(e.target.value)}
              placeholder="例: 100"
              style={{
                width: "100%", padding: "14px 16px", borderRadius: 10,
                background: "rgba(255,255,255,0.07)", border: "1px solid rgba(255,255,255,0.15)",
                color: "#fff", fontSize: 20, fontWeight: 700, outline: "none",
                boxSizing: "border-box",
              }}
            />
            {capital && (
              <div style={{ fontSize: 12, color: "rgba(255,255,255,0.4)", marginTop: 8 }}>
                = {Number(capital).toLocaleString()}万円 → 1億円まで {((100000000 / (Number(capital) * 10000) - 1) * 100).toFixed(1)}%成長が必要
              </div>
            )}

            <button onClick={startQuiz} style={{
              width: "100%", marginTop: 20, padding: "16px",
              background: "linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)",
              border: "none", borderRadius: 12, color: "#fff",
              fontSize: 16, fontWeight: 700, cursor: "pointer",
              boxShadow: "0 8px 32px rgba(99,102,241,0.4)",
            }}>
              診断スタート（全20問）→
            </button>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10, marginTop: 16 }}>
            {[
              { icon: "🧠", label: "20問診断", desc: "RISK・EDGE・BEHAV・CAP" },
              { icon: "📐", label: "必要回数計算", desc: "目標年利を逆算" },
              { icon: "🎲", label: "モンテカルロ", desc: "1000通りのシミュ" },
            ].map(({ icon, label, desc }) => (
              <div key={label} style={{ ...styles.card, textAlign: "center", padding: 16 }}>
                <div style={{ fontSize: 24, marginBottom: 6 }}>{icon}</div>
                <div style={{ fontSize: 12, fontWeight: 700, color: "rgba(255,255,255,0.8)" }}>{label}</div>
                <div style={{ fontSize: 11, color: "rgba(255,255,255,0.4)", marginTop: 2 }}>{desc}</div>
              </div>
            ))}
          </div>

          {/* Produced by on home */}
          <div style={{ marginTop: 32, textAlign: "center" }}>
            <div style={{ fontSize: 11, color: "rgba(255,255,255,0.2)", marginBottom: 6, letterSpacing: "0.05em" }}>produced by</div>
            <a
              href="https://www.youtube.com/@7500manenman"
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: "inline-flex", alignItems: "center", gap: 8,
                color: "rgba(255,255,255,0.55)", textDecoration: "none",
                fontSize: 13, fontWeight: 700,
              }}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="#ff0000">
                <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
              </svg>
              マンエンマン＠投資系VTuber
            </a>
          </div>
        </div>
      </div>
    );
  }

  // QUIZ
  if (screen === "quiz") {
    const q = (shuffledQuestions.length > 0 ? shuffledQuestions : QUESTIONS)[currentQ];
    const progress = (currentQ / QUESTIONS.length) * 100;

    return (
      <div style={styles.app}>
        <div style={styles.bg} />
        <div style={styles.container}>
          <div style={{ paddingTop: 32 }}>
            {/* Header */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
              <button onClick={() => setScreen("home")} style={{ background: "none", border: "none", color: "rgba(255,255,255,0.4)", cursor: "pointer", fontSize: 14 }}>← 戻る</button>
              <div style={{ fontSize: 13, color: "rgba(255,255,255,0.4)" }}>{currentQ + 1} / {QUESTIONS.length}</div>
            </div>

            {/* Progress */}
            <div style={{ background: "rgba(255,255,255,0.08)", borderRadius: 999, height: 4, marginBottom: 32, overflow: "hidden" }}>
              <div style={{ width: `${progress}%`, background: "linear-gradient(90deg, #6366f1, #8b5cf6)", height: "100%", borderRadius: 999, transition: "width 0.4s ease" }} />
            </div>

            {/* Category badge */}
            <div style={{ display: "inline-block", padding: "4px 12px", borderRadius: 999, background: `${CATEGORY_COLORS[q.category] || "#6366f1"}22`, border: `1px solid ${CATEGORY_COLORS[q.category] || "#6366f1"}44`, fontSize: 12, color: CATEGORY_COLORS[q.category] || "#a5b4fc", marginBottom: 16 }}>
              {q.categoryLabel || q.category}
            </div>

            {/* Question */}
            <h2 style={{ fontSize: 20, fontWeight: 700, lineHeight: 1.6, marginBottom: 28, color: "rgba(255,255,255,0.95)" }}>
              {q.text}
            </h2>

            {/* Options */}
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {q.options.map((opt, i) => (
                <button key={i} onClick={() => handleAnswer(opt)} style={{
                  padding: "16px 20px", borderRadius: 12, textAlign: "left",
                  background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.1)",
                  color: "rgba(255,255,255,0.85)", fontSize: 14, cursor: "pointer",
                  transition: "all 0.2s", lineHeight: 1.5,
                  display: "flex", alignItems: "center", gap: 12,
                }}>
                  <span style={{ width: 28, height: 28, borderRadius: 8, background: "rgba(255,255,255,0.08)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 700, flexShrink: 0, color: "rgba(255,255,255,0.4)" }}>
                    {String.fromCharCode(65 + i)}
                  </span>
                  {opt.text}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // RESULT + TOOLS
  if (screen === "result" || screen === "tools") {
    return (
      <div style={styles.app}>
        <div style={styles.bg} />
        <div style={styles.container}>
          <div style={{ paddingTop: 32 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
              <button onClick={() => setScreen("home")} style={{ background: "none", border: "none", color: "rgba(255,255,255,0.4)", cursor: "pointer", fontSize: 14 }}>← ホーム</button>
              <div style={{ fontSize: 12, color: "rgba(255,255,255,0.3)" }}>原資: {Number(capital).toLocaleString()}万円</div>
            </div>

            {/* Tab bar */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 6, marginBottom: 24, background: "rgba(255,255,255,0.04)", borderRadius: 12, padding: 4 }}>
              {[
                { key: "diagnosis", label: "📊 診断結果", disabled: false },
                { key: "risk", label: "📐 必要回数", disabled: false },
                { key: "monte", label: "🎲 モンテカルロ", disabled: true },
              ].map(({ key, label, disabled }) => (
                <button key={key}
                  onClick={() => { if (!disabled) setActiveTab(key); }}
                  style={{
                    padding: "10px 4px", borderRadius: 8, border: "none",
                    cursor: disabled ? "not-allowed" : "pointer",
                    fontSize: disabled ? 10 : 12, fontWeight: 700,
                    background: activeTab === key ? "rgba(99,102,241,0.8)" : "none",
                    color: disabled ? "rgba(255,255,255,0.25)" : activeTab === key ? "#fff" : "rgba(255,255,255,0.4)",
                    transition: "all 0.2s",
                    position: "relative",
                    lineHeight: 1.3,
                  }}
                >
                  {disabled ? (
                    <span>
                      🔒 モンテカルロ<br/>
                      <span style={{ fontSize: 9, color: "#f59e0b", fontWeight: 800 }}>近日限定公開！</span>
                    </span>
                  ) : label}
                </button>
              ))}
            </div>

            <div style={styles.card}>
              {activeTab === "diagnosis" && <DiagnosisResult answers={answers} initialCapital={capitalNum} />}
              {activeTab === "risk" && <RiskCalculator initialCapital={capitalNum} />}
            </div>

            {activeTab === "diagnosis" && (
              <button onClick={() => { setScreen("quiz"); setCurrentQ(0); setAnswers([]); }}
                style={{ width: "100%", marginTop: 16, padding: "14px", background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 12, color: "rgba(255,255,255,0.6)", fontSize: 14, cursor: "pointer" }}>
                もう一度診断する
              </button>
            )}

            {/* Produced by footer */}
            <div style={{ marginTop: 28, textAlign: "center", paddingBottom: 8 }}>
              <div style={{ fontSize: 11, color: "rgba(255,255,255,0.25)", marginBottom: 6, letterSpacing: "0.05em" }}>produced by</div>
              <a
                href="https://www.youtube.com/@7500manenman"
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: "inline-flex", alignItems: "center", gap: 8,
                  color: "rgba(255,255,255,0.7)", textDecoration: "none",
                  fontSize: 14, fontWeight: 700,
                  padding: "8px 16px", borderRadius: 999,
                  background: "rgba(255,255,255,0.05)",
                  border: "1px solid rgba(255,255,255,0.1)",
                  transition: "all 0.2s",
                }}
                onMouseEnter={e => e.currentTarget.style.color = "#fff"}
                onMouseLeave={e => e.currentTarget.style.color = "rgba(255,255,255,0.7)"}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="#ff0000">
                  <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
                </svg>
                マンエンマン＠投資系VTuber
              </a>
            </div>
          </div>
        </div>
      </div>
    );
  }
}
