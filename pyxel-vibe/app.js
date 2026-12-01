(() => {
'use strict';
const $ = s => document.querySelector(s);
const $$ = s => Array.from(document.querySelectorAll(s));
const KEY = 'sj-pyxel-vibe-v1';
const titles = ['準備する', 'ひな形をつくる', '仕上げる', 'まとめる'];

/* ドットの絵。1 字が 1 マス。'.' は透明 */
const PAL = {K:'#14172b',W:'#ffffff',w:'#eeeeee',R:'#d4186c',P:'#ff9798',Y:'#e9c35b',O:'#d38441',G:'#70c6a9',T:'#19959c',B:'#395c98',b:'#7696de',S:'#a9c1ff',N:'#2b335f',U:'#7e2072',A:'#a3a3a3',F:'#edc7b0'};
const SPRITES = {
 pad:['..KKKKKKKKKK..','.KwwwwwwwwwwK.','KwwKwwwwwwRwwK','KwKKKwwwwRwRwK','KwwKwwwwwwRwwK','KwwwwwKKwwwwwK','KwwwwK..KwwwwK','.KKKK....KKKK.'],
 car:['......KKKK......','.....KPPPPK.....','..KKKRRwwRRKKK..','.KRRRRRRRRRRRRK.','KRRRRRRRRRRRRRRK','KRYRRRRRRRRRRYRK','.KKKKKKKKKKKKKK.','..KNNK....KNNK..','..KNNK....KNNK..','...KK......KK...'],
 flag:['KKKKKKKKKK','KwwKKwwKKK','KwwKKwwKKK','KKKwwKKwwK','KKKwwKKwwK','KKKKKKKKKK','K.........','K.........','K.........','K.........','K.........','KK........'],
 star:['....K....','...KYK...','...KYK...','KKKKYKKKK','KYYYYYYYK','.KYYYYYK.','..KYYYK..','.KYYKYYK.','.KKK.KKK.'],
 heart:['.KK.KK.','KRPKRRK','KRRRRRK','.KRRRK.','..KRK..','...K...'],
 heart0:['.KK.KK.','KwwKwwK','KwwwwwK','.KwwwK.','..KwK..','...K...'],
 bubble:['.KKKKKKKK.','KwwwwwwwwK','KwRwwRwwRK','KwwwwwwwwK','.KKKKKKKK.','..KwK.....','..KK......'],
 clip:['...KKK...','.KKYYYKK.','KOOKKKOOK','KOwwwwwOK','KOwKKKwOK','KOwwwwwOK','KOwKKwwOK','KOwwwwwOK','KOwKKKwOK','KOwwwwwOK','KKKKKKKKK'],
 hammer:['KKKKKK....','KAAAAAKK..','KAAAAAAK..','KKKKOKKK..','...KOK....','...KOK....','...KOK....','...KOK....','...KOK....','...KKK....'],
 key:['.KKK......','KYYYKKKKKK','KYKYYYYYYK','KYYYKKYKYK','.KKK..K.K.'],
 warn:['.....K.....','....KYK....','....KYK....','...KYKYK...','...KYKYK...','..KYYKYYK..','..KYYYYYK..','.KYYYKYYYK.','KYYYYYYYYYK','KKKKKKKKKKK'],
 disk:['KKKKKKKKK.','KBBwwwwBBK','KBBwwKwBBK','KBBwwwwBBK','KBBBBBBBBK','KBwwwwwwBK','KBwKKKKwBK','KBwwwwwwBK','KBwKKKwwBK','KKKKKKKKKK'],
 scroll:['.KKKKKKKK.','KwwwwwwwwK','KwKKKKKwwK','KwwwwwwwwK','KwKKKKwwwK','KwwwwwwwwK','KwKKKKKwwK','KwwwwwwwwK','.KKKKKKKK.']
};
function spriteSvg(name, scale) {
  const rows = SPRITES[name]; if (!rows) return '';
  const w = Math.max(...rows.map(r => r.length)), h = rows.length;
  let rects = '';
  rows.forEach((row, y) => { for (let x = 0; x < row.length; x++) { const c = PAL[row[x]]; if (c) rects += `<rect x="${x}" y="${y}" width="1" height="1" fill="${c}"/>`; } });
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w * scale}" height="${h * scale}" shape-rendering="crispEdges" aria-hidden="true" focusable="false">${rects}</svg>`;
}
function paintSprites(root = document) { root.querySelectorAll('[data-sprite]').forEach(el => { el.innerHTML = spriteSvg(el.dataset.sprite, Number(el.dataset.scale) || 2); }); }

/* 指示文の決まり。最初の 1 回で「このチャットの進め方」まで決めておき、2 回目からは頼みたいことだけを送れば済むようにする（本人 12/1） */
const FLOW = [
  'このあと、このチャットで少しずつ修正を頼むので、毎回、頼んだところだけを直して、コードの全文を出して',
  '長くて1回で出し切れないときは、先に「長いので2つに分けて出します」と書いてから、関数の切れ目で分けて出して。2つ目は、1つ目のすぐ後ろに続けて貼れば動くようにして',
  'ステージ数・難しさ（速さや敵の数）・制限時間など、あとで調整したい数字は、コードの先頭にまとめて、日本語のコメントをつけて（例：STAGE_COUNT = 3  # ステージの数）'
];
const NOTES = [
  'お手本のゲームは雰囲気だけを参考にして、キャラクターや名前はオリジナルにして',
  '画面の文字は英語にして（日本語は表示されないため）',
  'いまの Pyxel の書き方にして（Enter キーは pyxel.KEY_RETURN。KEY_ENTER は無い）'
];
const block = (title, list) => '「' + title + '」\n' + list.map(r => '-' + r).join('\n');
const CM = 'Pyxel Code Maker（https://kitao.dev/pyxel/code-maker/）';

const PRESETS = {
  race: {genre:'レースゲーム', ref:'マリオカートっぽいデザイン。ポップでかわいい感じ', chara:'ネコのドライバー。ライバルはウサギとカメ', rule:'お菓子の国のコースを3周したらゴール。コースの星を取ると少しのあいだ速くなる'},
  action: {genre:'横スクロールのアクションゲーム', ref:'スーパーマリオっぽいデザイン。雪がちらちら降る冬の森', chara:'ペンギンの男の子。敵は雪だるま', rule:'ジャンプで敵をよけて、ゴールの旗まで行く。コインを集める'},
  shoot: {genre:'シューティングゲーム', ref:'インベーダーゲームっぽい。星がきらきらする夜空', chara:'宇宙を飛ぶ小さなロケット。敵はカラフルなUFO', rule:'敵の弾に3回当たったら終わり。最後にボスを倒すとクリア'},
  catch: {genre:'落ちてくる物をキャッチするゲーム', ref:'どうぶつの森っぽい、やさしい雰囲気。果物の木がある草原', chara:'かごを持ったクマ', rule:'果物を取ると点が入る。ハチに当たると点が減る。60秒で終わり'}
};
/* 変えられる所のヒント（本人 12/1「変更する部分をもっと増やしてそれをヒントにさせたい」）。どの例も 1 回に 1 つの頼み */
const HINTS = [
  ['ステージ', [['ステージ数','ステージの数を5つにして。'], ['コース・地形','ステージごとに、道や地面の形を変えて。'], ['背景','背景に雲と山を描いて、少しずつ流れるようにして。'], ['ゴール','ゴールしたときに、花火が上がるようにして。']]],
  ['難しさ', [['敵の速さ','ステージが進むごとに、敵の速さを少しずつ上げて。'], ['敵の数','敵の数を、いまの2倍にして。'], ['制限時間','制限時間を60秒にして、画面の右上に残り時間を出して。'], ['体力・残機','体力を3にして、ハートで画面に出して。']]],
  ['見た目', [['色','背景の色をパステルのピンクにして。'], ['キャラの形','主人公に丸い耳をつけて。'], ['エフェクト','敵に当たったとき、画面が少しゆれるようにして。'], ['動き','主人公が動くとき、足が動いて見えるようにして。']]],
  ['遊び', [['アイテム','星のアイテムを出して、取ると5秒間スピードが上がるようにして。'], ['ボス','最後のステージに、大きなボスを出して。'], ['新しい操作','Zを押すと、3秒だけ速くなるようにして。'], ['スコア','コインを取ると10点入るようにして、点数を画面に出して。'], ['ハイスコア','いちばん良かった点数を、タイトル画面に出して。']]],
  ['音', [['効果音','アイテムを取ったときに、明るくて短い「ピロン」という音を鳴らして。'], ['BGM','遊んでいる間、明るいBGMが流れるようにして。']]],
  ['画面', [['タイトル画面','タイトル画面に、ゲーム名を大きく出して。'], ['遊び方の画面','タイトルのあとに、操作のしかたを英語で出す画面を入れて。'], ['ゲームオーバー','ゲームオーバーの画面に、もう一度遊ぶ方法を出して。'], ['クリア画面','クリアしたら、かかった時間と点数を出して。']]]
];
const HINT_TEXTS = HINTS.flatMap(([, list]) => list.map(([, t]) => t));
const FIELDS = ['genre','ref','chara','rule'];
const MEMO = ['name','howto','goal','point'];

let state = {f:{genre:'',ref:'',chara:'',rule:''}, mode:'change', change:'', error:'', bug:{do:'',got:'',want:''}, memo:{name:'',howto:'',goal:'',point:''}};
let storageOk = true;
try {
  const old = JSON.parse(localStorage.getItem(KEY));
  if (old && old.version === 1) {
    for (const k of FIELDS) if (old.f && typeof old.f[k] === 'string') state.f[k] = old.f[k];
    for (const k of ['change','error']) if (typeof old[k] === 'string') state[k] = old[k];
    if (['change','error','bug'].includes(old.mode)) state.mode = old.mode;
    if (old.bug) for (const k of ['do','got','want']) if (typeof old.bug[k] === 'string') state.bug[k] = old.bug[k];
    if (old.memo) for (const k of MEMO) if (typeof old.memo[k] === 'string') state.memo[k] = old.memo[k];
  }
} catch (e) { storageOk = false; }
function persist() { try { localStorage.setItem(KEY, JSON.stringify({...state, version:1})); } catch (e) { if (storageOk) { storageOk = false; toast('このブラウザでは入力を残せません。ページを閉じると消えます。'); } } }

let step = 0, toastTimer;
function toast(message) { clearTimeout(toastTimer); const t = $('#toast'); t.textContent = message; t.classList.add('visible'); toastTimer = setTimeout(() => t.classList.remove('visible'), 4200); }
const clean = v => String(v || '').replace(/\r/g, '').trim();
const oneLine = v => clean(v).replace(/\s*\n+\s*/g, '。').replace(/。。+/g, '。');

function showStep(n, focus = true) {
  n = Math.max(0, Math.min(titles.length - 1, n)); step = n;
  clearTimeout(toastTimer); $('#toast').classList.remove('visible');
  $$('[data-panel]').forEach(el => el.hidden = Number(el.dataset.panel) !== n);
  $$('[data-step]').forEach(el => { const on = Number(el.dataset.step) === n; el.classList.toggle('active', on); if (on) el.setAttribute('aria-current', 'step'); else el.removeAttribute('aria-current'); });
  $('#previous').disabled = n === 0;
  $('#next').disabled = n === titles.length - 1;
  $('#next').hidden = n === titles.length - 1;
  $('#next').textContent = n === titles.length - 1 ? '' : titles[n + 1] + ' →';
  $('#footer-step').textContent = (n + 1) + ' / ' + titles.length;
  window.scrollTo(0, 0);
  try { history.replaceState(null, '', '#step-' + (n + 1)); } catch (e) {}
  if (focus) $('#title-' + n).focus({preventScroll:true});
}

/* ひな形の指示文（本人の頼み方の形: 1 行目〜3 行目は本人の逐語） */
function firstPrompt() {
  const f = state.f;
  const lines = [['ジャンル', f.genre || '（ここにジャンルが入ります）'], ['デザインのお手本', f.ref], ['主人公・キャラ', f.chara], ['ルール・入れたいこと', f.rule]]
    .filter(([, v]) => clean(v)).map(([k, v]) => '-' + k + '：' + oneLine(v));
  return 'Pyxel Code Maker で動くゲームのコードを作成して。\nhttps://kitao.dev/pyxel/code-maker/\nなお、Python で書き、全文を出力すること。\n\n「ゲームの内容」\n' + lines.join('\n') +
    '\n\n' + block('このチャットの進め方', FLOW) + '\n\n' + block('Code Maker で動かすための注意', NOTES);
}
function renderFirst() {
  $('#first-prompt').value = firstPrompt();
  const ready = !!clean(state.f.genre);
  const tag = $('#prompt-state'); tag.textContent = ready ? 'コピーできます' : 'ジャンルを書くと完成'; tag.classList.toggle('ready', ready);
}

/* 続きの指示文。進め方は 1 回目で決めてあるので、同じチャットに頼みたいことだけを送る */
function nextPrompt() {
  let ask;
  if (state.mode === 'error') {
    ask = 'Code Maker で動かしたら、次のエラーが出て止まった。直して。\n\n' + (clean(state.error) || '（ここに黒い枠のエラーの文が入ります）');
  } else if (state.mode === 'bug') {
    const b = state.bug;
    ask = '思った動きにならないところがある。直して。\n\n' + (oneLine(b.do) || '（何をしたら）') + '、' + (oneLine(b.got) || '（どうなった）') + '。本当は、' + (oneLine(b.want) || '（どうなってほしい）') + '。';
  } else {
    ask = '次のように修正して。\n\n' + (clean(state.change) || '（ここに、変えたいことが入ります）');
  }
  return ask + '\n\n修正したコードの全文を出して。';
}
function nextReady() {
  if (state.mode === 'error') return !!clean(state.error);
  if (state.mode === 'bug') return !!(clean(state.bug.do) || clean(state.bug.got)) && !!clean(state.bug.want);
  return !!clean(state.change);
}
function renderNext() { $('#next-prompt').value = nextPrompt(); }
function setMode(m, focus) {
  state.mode = m; persist();
  $$('[data-mode]').forEach(b => { const on = b.dataset.mode === m; b.setAttribute('aria-selected', String(on)); b.tabIndex = on ? 0 : -1; });
  $$('[data-mode-panel]').forEach(p => p.hidden = p.dataset.modePanel !== m);
  renderNext();
  if (focus) { const t = {change:'#f-change', error:'#f-error', bug:'#f-bug-do'}[m]; $(t).focus(); }
}

/* ヒントの札を並べる */
function renderHints() {
  const box = $('#change-chips'); box.textContent = '';
  HINTS.forEach(([group, list]) => {
    const row = document.createElement('div'); row.className = 'hint-row';
    const label = document.createElement('span'); label.className = 'hint-label'; label.textContent = group;
    const chips = document.createElement('div'); chips.className = 'chips';
    list.forEach(([name, text]) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'chip'; b.textContent = name; b.dataset.hint = text;
      b.addEventListener('click', () => {
        if (clean(state.change) && !HINT_TEXTS.includes(state.change) && !confirm('書いてある内容を、この例に置き換えますか？')) return;
        state.change = text; $('#f-change').value = text; persist(); renderNext(); $('#f-change').focus();
      });
      chips.appendChild(b);
    });
    row.append(label, chips); box.appendChild(row);
  });
}

async function copy(text, field) {
  let ok = false;
  try { if (navigator.clipboard && window.isSecureContext) { await navigator.clipboard.writeText(text); ok = true; } } catch (e) {}
  if (!ok) { const tmp = document.createElement('textarea'); tmp.value = text; tmp.setAttribute('readonly', ''); tmp.style.position = 'fixed'; tmp.style.left = '-9999px'; document.body.appendChild(tmp); tmp.focus(); tmp.select(); try { ok = document.execCommand('copy'); } catch (e) {} tmp.remove(); }
  if (ok) { toast('コピーしました。貼り付け先に移動してください。'); return true; }
  if (field) { field.focus(); field.select(); }
  toast('自動でコピーできませんでした。選んだ文字を ⌘＋C（WindowsはCtrl＋C）でコピーしてください。');
  return false;
}
function openDialog(d) { if (typeof d.showModal === 'function') d.showModal(); else d.setAttribute('open', ''); }

/* つなぐ */
$$('[data-step]').forEach(el => el.addEventListener('click', () => showStep(+el.dataset.step)));
$$('[data-go]').forEach(el => el.addEventListener('click', () => showStep(+el.dataset.go)));
$('#previous').addEventListener('click', () => showStep(step - 1));
$('#next').addEventListener('click', () => showStep(step + 1));
$('.brand').addEventListener('click', e => { e.preventDefault(); showStep(0); });
window.addEventListener('hashchange', () => { const m = location.hash.match(/^#step-([1-4])$/); if (m) showStep(Number(m[1]) - 1); });

for (const k of FIELDS) {
  const el = $('#f-' + k); el.value = state.f[k];
  el.addEventListener('input', () => { state.f[k] = el.value; persist(); renderFirst(); });
}
$$('[data-preset]').forEach(b => b.addEventListener('click', () => {
  const p = PRESETS[b.dataset.preset];
  const typed = FIELDS.some(k => clean(state.f[k]) && !Object.values(PRESETS).some(q => q[k] === state.f[k]));
  if (typed && !confirm('書いてある内容を、この例に置き換えますか？')) return;
  for (const k of FIELDS) { state.f[k] = p[k]; $('#f-' + k).value = p[k]; }
  persist(); renderFirst(); toast('例を入れました。自分のゲームに合わせて書き換えてください。');
}));
$('#clear-fields').addEventListener('click', () => {
  if (FIELDS.some(k => clean(state.f[k])) && !confirm('欄を全部空にしますか？')) return;
  for (const k of FIELDS) { state.f[k] = ''; $('#f-' + k).value = ''; }
  persist(); renderFirst(); $('#f-genre').focus();
});
$('#copy-first').addEventListener('click', async () => {
  if (!clean(state.f.genre)) { toast('ジャンルを書いてください。'); $('#f-genre').focus(); return; }
  const text = firstPrompt();
  await copy(text, $('#first-prompt'));
});

$$('[data-mode]').forEach(b => {
  b.addEventListener('click', () => setMode(b.dataset.mode, true));
  b.addEventListener('keydown', e => { if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return; const order = ['change','error','bug']; const i = order.indexOf(state.mode); const m = order[(i + (e.key === 'ArrowRight' ? 1 : 2)) % 3]; setMode(m, false); $('[data-mode="' + m + '"]').focus(); e.preventDefault(); });
});
$('#f-change').value = state.change;
$('#f-change').addEventListener('input', () => { state.change = $('#f-change').value; persist(); renderNext(); });
$('#f-error').value = state.error;
$('#f-error').addEventListener('input', () => { state.error = $('#f-error').value; persist(); renderNext(); });
for (const k of ['do','got','want']) { const el = $('#f-bug-' + k); el.value = state.bug[k]; el.addEventListener('input', () => { state.bug[k] = el.value; persist(); renderNext(); }); }
$('#copy-next').addEventListener('click', async () => {
  if (!nextReady()) {
    const msg = {change:'変えたいことを1つ書いてください。', error:'黒い枠のエラーの文を貼ってください。', bug:'「何をしたら・どうなった」と「本当はどうなってほしい」を書いてください。'}[state.mode];
    toast(msg); ({change:() => $('#f-change'), error:() => $('#f-error'), bug:() => (clean(state.bug.do) || clean(state.bug.got)) ? $('#f-bug-want') : $('#f-bug-do')})[state.mode]().focus(); return;
  }
  await copy(nextPrompt(), $('#next-prompt'));
});
for (const k of MEMO) { const el = $('#f-' + k); el.value = state.memo[k]; el.addEventListener('input', () => { state.memo[k] = el.value; persist(); }); }
$('#copy-memo').addEventListener('click', () => {
  const m = state.memo;
  const text = ['ゲームの名前：' + oneLine(m.name), '操作のしかた：' + oneLine(m.howto), 'ゲームの目的：' + oneLine(m.goal), 'こだわった所：' + oneLine(m.point)].join('\n');
  copy(text);
});

$('#help-open').addEventListener('click', () => openDialog($('#help-dialog')));
$$('[data-close]').forEach(el => el.addEventListener('click', () => el.closest('dialog').close()));
$$('dialog').forEach(d => d.addEventListener('click', e => { if (e.target !== d) return; const r = d.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) d.close(); }));
$$('[data-jump-error]').forEach(b => b.addEventListener('click', () => { $('#help-dialog').close(); showStep(2, false); setMode('error', true); }));

paintSprites();
renderHints(); renderFirst(); setMode(state.mode, false);
const m = location.hash.match(/^#step-([1-4])$/); showStep(m ? Number(m[1]) - 1 : 0, false);
if (!storageOk) toast('このブラウザでは入力を残せない場合があります。');
})();
