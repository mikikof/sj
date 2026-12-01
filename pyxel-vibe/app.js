(() => {
'use strict';
const $ = s => document.querySelector(s);
const $$ = s => Array.from(document.querySelectorAll(s));
const KEY = 'sj-pyxel-vibe-v1';
const titles = ['準備する', 'ひな形をつくる', '仕上げる', '保存する'];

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

/* 指示文の決まり（ひな形・続き・いまのコードつきで共通。続きでも全文を入れる: 頼み直しが続くと決まりを忘れやすいため） */
const RULES = [
  'お手本のゲームは雰囲気だけを参考にし、キャラクター・名前・絵はオリジナルにする',
  'main.py 1 つにまとめる。import は pyxel・random・math だけにする',
  'pyxel.init(幅, 高さ, title="ゲーム名", fps=30) で始め、幅と高さは 256 以下にする。pyxel.init より前に pyxel の命令（pyxel.sounds など）を使わない',
  'update と draw に分け、pyxel.run(update, draw) で動かす',
  '操作は矢印キーと Z・X にする。タイトルから始めるのと、もう一度遊ぶのは Enter にし、pyxel.KEY_RETURN で調べる（pyxel.KEY_ENTER は無いので使わない）',
  'タイトル → 遊ぶ → クリアかゲームオーバー → Enter でもう一度、の流れにする',
  '画面の文字は英語にする（日本語はそのままでは表示されないため）',
  '絵は pyxel.rect・pyxel.circ・pyxel.tri などの図形で描き、画像やフォントのファイルは読み込まない',
  '効果音を pyxel.sounds で 2 つ以上作り、出来事が起きたときに 1 回だけ pyxel.play で鳴らす（押している間や当たっている間に毎回鳴らさない）。BGM は入れない',
  'ステージ数・速さ・敵の数・制限時間など、あとで調整したい数字は、コードの先頭に大文字の名前でまとめ、短い日本語のコメントをつける（例：STAGE_COUNT = 3  # ステージの数）',
  'ファイルの読み書き・input()・time.sleep は使わない',
  '古い書き方（init の caption=、pyxel.MOUSE_LEFT_BUTTON、btnp の period=）は使わない',
  '全体で 400 行くらいまでにし、途中を「…」や「省略」で抜かない'
];
const CM = 'Pyxel Code Maker（https://kitao.dev/pyxel/code-maker/）';

const PRESETS = {
  race: {genre:'レースゲーム', ref:'マリオカートっぽいデザイン', chara:'ネコのドライバー。ライバルはウサギとカメ', stage:'ポップでかわいい感じ。お菓子の国のコース', rule:'3周したらゴール。コースの星を取ると少しのあいだ速くなる'},
  action: {genre:'横スクロールのアクションゲーム', ref:'スーパーマリオっぽいデザイン', chara:'ペンギンの男の子。敵は雪だるま', stage:'冬の森。雪がちらちら降る', rule:'ジャンプで敵をよけて、ゴールの旗まで行く。コインを集める'},
  shoot: {genre:'シューティングゲーム', ref:'インベーダーゲームっぽい', chara:'宇宙を飛ぶ小さなロケット。敵はカラフルなUFO', stage:'星がきらきらする夜空', rule:'敵の弾に3回当たったら終わり。最後にボスを倒すとクリア'},
  catch: {genre:'落ちてくる物をキャッチするゲーム', ref:'どうぶつの森っぽい、やさしい雰囲気', chara:'かごを持ったクマ', stage:'果物の木がある草原', rule:'果物を取ると点が入る。ハチに当たると点が減る。60秒で終わり'}
};
const CHANGES = {
  stage:'ステージの数を5つにして。',
  level:'ステージが進むごとに、敵の速さを少しずつ上げて。',
  look:'背景の色をパステルのピンクにして。',
  chara:'主人公に丸い耳をつけて。',
  sound:'アイテムを取ったときに、明るくて短い「ピロン」という音を鳴らして。',
  control:'Zを押すと、3秒だけ速くなるようにして。',
  title:'タイトル画面に、ゲーム名を大きく出して。',
  item:'星のアイテムを出して、取ると5秒間スピードが上がるようにして。'
};
const FIELDS = ['genre','ref','chara','stage','rule'];
const MEMO = ['name','howto','goal','point'];
const MODE_LABEL = {change:'変えたい', error:'エラー', bug:'動き', first:'ひな形'};

let state = {f:{genre:'',ref:'',chara:'',stage:'',rule:''}, mode:'change', change:'', error:'', bug:{do:'',got:'',want:''}, current:'', self:'', memo:{name:'',howto:'',goal:'',point:''}, log:[]};
let storageOk = true;
try {
  const old = JSON.parse(localStorage.getItem(KEY));
  if (old && old.version === 1) {
    for (const k of FIELDS) if (old.f && typeof old.f[k] === 'string') state.f[k] = old.f[k];
    for (const k of ['change','error','current','self']) if (typeof old[k] === 'string') state[k] = old[k];
    if (['change','error','bug'].includes(old.mode)) state.mode = old.mode;
    if (old.bug) for (const k of ['do','got','want']) if (typeof old.bug[k] === 'string') state.bug[k] = old.bug[k];
    if (old.memo) for (const k of MEMO) if (typeof old.memo[k] === 'string') state.memo[k] = old.memo[k];
    if (Array.isArray(old.log)) state.log = old.log.filter(x => x && typeof x.text === 'string' && typeof x.kind === 'string').slice(-60);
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

/* ひな形の指示文 */
function firstPrompt() {
  const f = state.f;
  const lines = [['ジャンル', f.genre || '（ここにジャンルが入ります）'], ['デザインのお手本', f.ref], ['主人公・キャラ', f.chara], ['ステージ・見た目', f.stage], ['ルール・入れたいこと', f.rule]]
    .filter(([, v]) => clean(v)).map(([k, v]) => '-' + k + '：' + oneLine(v));
  return 'Pyxel Code Maker で動くゲームのコードを作成して。\nhttps://kitao.dev/pyxel/code-maker/\nなお、Python で書き、全文を出力すること。\n\n「ゲームの内容」\n' + lines.join('\n') +
    '\n\n「守ること」\n' + RULES.map(r => '-' + r).join('\n') +
    '\n\n「返し方」\n-main.py の全文を、1 つのコードブロックで出す\n-コードのあとに、遊び方と、先頭にまとめた調整できる数字の一覧を短く書く';
}
function renderFirst() {
  $('#first-prompt').value = firstPrompt();
  const ready = !!clean(state.f.genre);
  const tag = $('#prompt-state'); tag.textContent = ready ? 'コピーできます' : 'ジャンルを書くと完成'; tag.classList.toggle('ready', ready);
}

/* 続きの指示文 */
function nextPrompt() {
  const fresh = !!clean(state.current);
  const tail = [];
  const rules = RULES.map(r => '-' + r);
  let head, body, keep, after;
  if (state.mode === 'error') {
    head = fresh ? CM + 'で動くゲームを作っている。下の「いまのコード」を Code Maker で動かしたら、次のエラーが出て止まった。原因を見つけて直して。' : 'Code Maker で動かしたら、次のエラーが出て止まった。原因を見つけて直して。';
    body = '「エラー」\n' + (clean(state.error) || '（ここに黒い枠のエラーの文が入ります）');
    keep = '-エラーを直すのに要るところ以外は変えない';
    after = '-コードのあとに、何が原因だったかを 1 行で書く';
  } else if (state.mode === 'bug') {
    const b = state.bug;
    head = fresh ? CM + 'で動くゲームを作っている。下の「いまのコード」のゲームで、思った動きにならないところがある。直して。' : 'さっきのゲームで、思った動きにならないところがある。直して。';
    body = '「起きたこと」\n-' + (oneLine(b.do) || '（何をしたら）') + '、' + (oneLine(b.got) || '（どうなった）') + '\n\n「本当はこうなってほしい」\n-' + (oneLine(b.want) || '（どうなってほしい）');
    keep = '-直すのに要るところ以外は変えない';
    after = '-コードのあとに、何を直したかを 1〜2 行で書く';
  } else {
    head = fresh ? CM + 'で動くゲームを作っている。下の「いまのコード」を、次のように変えて。' : 'さっきのゲームを、次のように変えて。';
    body = '「変えたいこと」\n' + (clean(state.change) || '（ここに、変えたいことが入ります）');
    keep = '-頼んだところ以外は、なるべく変えない';
    after = '-コードのあとに、変えたところを 1〜2 行で書く';
  }
  tail.push(head, '', body, '', '「守ること」', keep, ...rules, '-main.py の全文を、1 つのコードブロックで出す。途中を「…」や「省略」で抜かない', after);
  if (fresh) tail.push('', '「いまのコード」', '```python', state.current.replace(/\s+$/, ''), '```');
  return tail.join('\n');
}
function nextReady() {
  if (state.mode === 'error') return !!clean(state.error);
  if (state.mode === 'bug') return !!(clean(state.bug.do) || clean(state.bug.got)) && !!clean(state.bug.want);
  return !!clean(state.change);
}
function renderNext() {
  $('#next-prompt').value = nextPrompt();
  const fresh = !!clean(state.current);
  const tag = $('#next-state'); tag.textContent = fresh ? 'いまのコードつき' : '同じ会話で続ける'; tag.classList.toggle('ready', fresh);
  const cs = $('#current-state'); const lines = fresh ? state.current.split('\n').length : 0;
  cs.textContent = fresh ? '貼りました（' + lines + ' 行）。指示文の最後に入っています。' : '未入力（Geminiが最後に出したコードを土台にする指示文です）'; cs.classList.toggle('done', fresh);
}
function setMode(m, focus) {
  state.mode = m; persist();
  $$('[data-mode]').forEach(b => { const on = b.dataset.mode === m; b.setAttribute('aria-selected', String(on)); b.tabIndex = on ? 0 : -1; });
  $$('[data-mode-panel]').forEach(p => p.hidden = p.dataset.modePanel !== m);
  renderNext();
  if (focus) { const t = {change:'#f-change', error:'#f-error', bug:'#f-bug-do'}[m]; $(t).focus(); }
}

/* 記録と回数 */
function countAsks() { return state.log.filter(x => x.kind !== 'first').length; }
function renderLog() {
  const ol = $('#log-list'); ol.textContent = '';
  let n = 0;
  state.log.forEach(r => {
    const li = document.createElement('li');
    const no = document.createElement('span'); no.className = 'log-no';
    if (r.kind === 'first') no.textContent = 'ひな形'; else { n += 1; no.textContent = n + '回目'; }
    const kind = document.createElement('span'); kind.className = 'log-kind'; kind.textContent = (MODE_LABEL[r.kind] || '') + '・' + (r.at || '');
    const text = document.createElement('span'); text.className = 'log-text'; text.textContent = r.text;
    li.append(no, kind, text); ol.appendChild(li);
  });
  $('#log-empty').hidden = state.log.length > 0;
  ol.scrollTop = ol.scrollHeight;
  const c = countAsks();
  $('#count-num').textContent = String(c);
  const hearts = $('#hearts'); hearts.textContent = '';
  for (let i = 0; i < 5; i++) { const s = document.createElement('span'); s.className = 'sprite'; s.innerHTML = spriteSvg(i < c ? 'heart' : 'heart0', 3); hearts.appendChild(s); }
  if (c > 5) { const more = document.createElement('span'); more.className = 'counter-goal'; more.textContent = '+' + (c - 5); hearts.appendChild(more); }
  $('#count-goal').textContent = c >= 3 ? '目標の3回に届きました' : '目標は3回以上（あと' + (3 - c) + '回）';
}
function addLog(kind, summary, full) {
  const last = state.log[state.log.length - 1];
  if (last && last.full === full) return false;
  const d = new Date();
  state.log.push({kind, text: summary.slice(0, 120), full: full.slice(0, 4000), at: (d.getMonth() + 1) + '/' + d.getDate() + ' ' + d.getHours() + ':' + String(d.getMinutes()).padStart(2, '0')});
  if (state.log.length > 60) state.log = state.log.slice(-60);
  persist(); renderLog(); return true;
}
function summary() {
  if (state.mode === 'error') { const lines = clean(state.error).split('\n').filter(Boolean); return lines[lines.length - 1] || 'エラー'; }
  if (state.mode === 'bug') return [oneLine(state.bug.do), oneLine(state.bug.got)].filter(Boolean).join('、') + ' → ' + oneLine(state.bug.want);
  return oneLine(state.change);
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
  if (FIELDS.some(k => clean(state.f[k])) && !confirm('5つの欄を空にしますか？')) return;
  for (const k of FIELDS) { state.f[k] = ''; $('#f-' + k).value = ''; }
  persist(); renderFirst(); $('#f-genre').focus();
});
$('#copy-first').addEventListener('click', async () => {
  if (!clean(state.f.genre)) { toast('ジャンルを書いてください。'); $('#f-genre').focus(); return; }
  const text = firstPrompt();
  if (await copy(text, $('#first-prompt'))) addLog('first', [state.f.genre, state.f.ref].map(oneLine).filter(Boolean).join('・'), text);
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
$('#f-current').value = state.current;
$('#f-current').addEventListener('input', () => { state.current = $('#f-current').value; persist(); renderNext(); });
$$('[data-change]').forEach(b => b.addEventListener('click', () => {
  const v = CHANGES[b.dataset.change];
  if (clean(state.change) && !Object.values(CHANGES).includes(state.change) && !confirm('書いてある内容を、この例に置き換えますか？')) return;
  state.change = v; $('#f-change').value = v; persist(); renderNext(); $('#f-change').focus();
}));
$('#copy-next').addEventListener('click', async () => {
  if (!nextReady()) {
    const msg = {change:'変えたいことを1つ書いてください。', error:'黒い枠のエラーの文を貼ってください。', bug:'「何をしたら・どうなった」と「本当はどうなってほしい」を書いてください。'}[state.mode];
    toast(msg); ({change:() => $('#f-change'), error:() => $('#f-error'), bug:() => (clean(state.bug.do) || clean(state.bug.got)) ? $('#f-bug-want') : $('#f-bug-do')})[state.mode]().focus(); return;
  }
  const text = nextPrompt();
  const withCode = !!clean(state.current);
  if (await copy(text, $('#next-prompt'))) {
    const added = addLog(state.mode, summary(), text);
    if (withCode) {
      /* 貼ったコードは 1 回で使い終わる。残すと、次の頼みにも古いコードが入り、Gemini がそれを土台に全文を返す */
      state.current = ''; $('#f-current').value = ''; $('#fresh-box').open = false; persist(); renderNext();
      toast('コピーしました。貼ったコードは欄から消しました。次からは、この会話で続けて頼めます。');
    } else if (!added) toast('コピーしました。同じ指示文は、記録には1回だけ残します。');
  }
});
$('#f-self').value = state.self;
$('#f-self').addEventListener('input', () => { state.self = $('#f-self').value; persist(); });
$('#copy-log').addEventListener('click', () => {
  if (!state.log.length) { toast('まだ記録がありません。'); return; }
  let n = 0;
  const text = state.log.map(r => (r.kind === 'first' ? 'ひな形' : (++n) + '回目') + '（' + (MODE_LABEL[r.kind] || '') + '）' + r.text).join('\n') + (clean(state.self) ? '\n自分で変えた所：' + oneLine(state.self) : '');
  copy(text);
});
$('#clear-log').addEventListener('click', () => { if (!state.log.length) return; if (!confirm('頼んだことの記録を全部消しますか？')) return; state.log = []; persist(); renderLog(); });

for (const k of MEMO) { const el = $('#f-' + k); el.value = state.memo[k]; el.addEventListener('input', () => { state.memo[k] = el.value; persist(); }); }
$('#copy-memo').addEventListener('click', () => {
  const m = state.memo;
  const text = ['ゲームの名前：' + oneLine(m.name), '操作のしかた：' + oneLine(m.howto), 'ゲームの目的：' + oneLine(m.goal), 'こだわった所：' + oneLine(m.point), '自分で変えた所：' + oneLine(state.self), '頼んだ回数：' + countAsks() + '回'].join('\n');
  copy(text);
});

$('#help-open').addEventListener('click', () => openDialog($('#help-dialog')));
$$('[data-close]').forEach(el => el.addEventListener('click', () => el.closest('dialog').close()));
$$('dialog').forEach(d => d.addEventListener('click', e => { if (e.target !== d) return; const r = d.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) d.close(); }));
$$('[data-jump-error]').forEach(b => b.addEventListener('click', () => { $('#help-dialog').close(); showStep(2, false); setMode('error', true); }));

paintSprites();
renderFirst(); setMode(state.mode, false); renderLog();
if (clean(state.current)) $('#fresh-box').open = true;
const m = location.hash.match(/^#step-([1-4])$/); showStep(m ? Number(m[1]) - 1 : 0, false);
if (!storageOk) toast('このブラウザでは入力を残せない場合があります。');
})();
