/*!
 * nav.v1.js - 앱 이동 메뉴 (mnmn 저장소). core.v1.js가 자동으로 불러와요.
 *
 * 화면 왼쪽 아래의 작은 네모 버튼(▦)을 누르면 앱 목록이 뜨고, 고르면 그 앱으로 이동해요.
 * 앱 화면·글꼴과 서로 영향을 주지 않게 따로 떨어진 영역(shadow DOM) 안에 그려요.
 * 앱 목록은 자동(2026-11-29): GitHub에서 Pages가 켜진 공개 저장소를 받아 와요(1시간에 한 번, 모든 앱이 같은 저장 'jj:navApps'를 같이 씀).
 *   새 저장소를 만들고 Pages만 켜면 메뉴 맨 뒤에 저절로 생겨요(이름은 그 앱 manifest의 short_name, 아이콘은 icon-192.png, 없으면 글자).
 *   아래 APPS는 '순서와 이름표'예요: 여기 있는 앱은 이 순서·이름으로, 없는 앱은 뒤에 붙어요. 메뉴에서 빼려면 HIDE에 넣으세요.
 * 통합앱 aall도 이 목록을 그대로 써요(data-ui="off"로 불러서 버튼은 안 그림).
 */
(function (root) {
  'use strict';
  if (root.__navV1) return; root.__navV1 = true;
  var APPS = [
    ['didi', '다이어리', 1], ['bkbk', '독서', 1], ['mvmv', '영상', 1], ['cdcd', '음악', 1],
    ['wkwk', '소설', 1], ['tdtd', '집필', 1], ['diti', '사전', 1], ['mgwg', '디저트', 1],
    ['dodo', '일기', 1], ['nono', '가계부', 1], ['bdbd', '식단', 1], ['prps', '기획서', 1], ['shsh', '초단편', 1], ['chch', '캐릭터', 1], ['nmnm', '인명사전', 1], ['smsm', '심즈', 1], ['sscc', '심즈CC', 1], ['lvlv', '덕질', 1], ['fsfs', '레트로', 1],
    ['mnmn', '관리', 0], ['ogog', '뷰어', 0]
  ];
  var HIDE = ['aall', 'pmpm', 'analoguesoul', 'plpl', 'jjojjolonglong-sudo.github.io'];   // 메뉴에 안 보일 저장소 (aall=통합앱 자신, pmpm=친구들과 쓰는 독립 앱, analoguesoul=쉬는 중, plpl=기획서(prps)에 합쳐짐 2026-12-05)
  var USER = 'jjojjolonglong-sudo', KEY = 'jj:navApps', TTL = 36e5;   // 1시간 (2026-12-21: 6시간 → 1시간)
  function readC() { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { return null; } }
  /* 고정 목록(APPS) + 자동으로 찾은 앱 합치기. GitHub 목록이 있으면 거기 없는(지운) 앱은 뺌 */
  function merged() {
    var c = readC(), out = [], seen = {}, live = c && c.list ? c.list.reduce(function (m, x) { m[x.k] = x; return m; }, {}) : null;
    APPS.forEach(function (a) { if (HIDE.indexOf(a[0]) >= 0 || (live && !live[a[0]])) return; out.push(a.slice()); seen[a[0]] = 1; });
    if (c && c.list) c.list.forEach(function (x) { if (seen[x.k] || HIDE.indexOf(x.k) >= 0) return; out.push([x.k, x.n || x.k, 1]); seen[x.k] = 1; });
    return out;
  }
  var LIST = merged();
  root.JJ_APPS = LIST.map(function (a) { return a.slice(); });   // aall(통합앱)이 목록을 가져다 써요
  var site0 = 'https://' + USER + '.github.io/';
  async function sync() {
    var c = readC(); if (c && Date.now() - c.at < TTL) return false;
    try { localStorage.setItem(KEY, JSON.stringify({ at: Date.now(), list: c && c.list || null })); } catch (e) {}   // 여러 앱이 동시에 묻지 않게 먼저 표시
    var r = await fetch('https://api.github.com/users/' + USER + '/repos?per_page=100&sort=created'); if (!r.ok) return false;
    var repos = (await r.json()).filter(function (x) { return x.has_pages && !x.archived && !x.fork; }).sort(function (a, b) { return a.created_at < b.created_at ? -1 : 1; });
    var old = (c && c.list || []).reduce(function (m, x) { m[x.k] = x; return m; }, {}), known = APPS.reduce(function (m, a) { m[a[0]] = a[1]; return m; }, {});
    var list = await Promise.all(repos.map(async function (x) {
      var k = x.name; if (known[k]) return { k: k, n: known[k] }; if (old[k] && old[k].n && old[k].n !== k) return old[k];
      var n = k; try { var m = await (await fetch(site0 + k + '/manifest.webmanifest', { cache: 'no-cache' })).json(); n = (m.short_name && m.short_name !== k ? m.short_name : (m.name || '').replace(new RegExp('^' + k + '\\s*'), '')) || k; } catch (e) {}
      return { k: k, n: n };
    }));
    if (!list.length) return false;
    try { localStorage.setItem(KEY, JSON.stringify({ at: Date.now(), list: list })); } catch (e) {}
    LIST = merged(); root.JJ_APPS = LIST.map(function (a) { return a.slice(); }); return true;
  }
  var sc = document.currentScript;
  if (sc && sc.dataset && sc.dataset.ui === 'off') { setTimeout(function () { sync().catch(function () {}); }, 4000); return; }   // 목록만 필요할 때: <script ... data-ui="off">
  var cur = (sc && sc.dataset && sc.dataset.app) || (root.Core && root.Core.app) || '';
  var site = (sc && sc.src ? sc.src : 'https://jjojjolonglong-sudo.github.io/mnmn/nav.v1.js').replace(/[^/]*\/[^/]*$/, '');   // …github.io/

  function build() {
    if (!document.body) return;
    var host = document.createElement('div'); host.id = 'jj-nav';
    host.style.cssText = 'position:fixed;left:0;bottom:0;width:0;height:0;z-index:2147483000';
    var sh = host.attachShadow ? host.attachShadow({ mode: 'open' }) : host;
    function tiles() { return LIST.map(function (a) {
      var on = a[0] === cur ? ' on' : '', tx = '<span class="tx">' + a[0].slice(0, 2) + '</span>';
      var ic = a[2] ? '<img src="' + site + a[0] + '/icon-192.png" alt="" loading="lazy" onerror="this.outerHTML=\'' + tx.replace(/"/g, '&quot;') + '\'">' : tx;
      return '<a class="t' + on + '" href="' + site + a[0] + '/">' + ic + '<b>' + a[1] + '</b></a>';
    }).join(''); }
    sh.innerHTML =
      '<style>' +
      ':host{all:initial}' +
      '*{box-sizing:border-box;font-family:system-ui,-apple-system,"Malgun Gothic","Apple SD Gothic Neo",sans-serif}' +
      '.b{position:fixed;left:calc(8px + env(safe-area-inset-left,0px));bottom:calc(8px + env(safe-area-inset-bottom,0px));width:28px;height:28px;padding:0;margin:0;border:1px solid #111;background:#fff;color:#111;opacity:.45;cursor:pointer;display:grid;place-items:center;border-radius:0;-webkit-tap-highlight-color:transparent}' +
      '.b:hover,.b.on{opacity:1}' +
      '.b i{display:grid;grid-template-columns:repeat(3,4px);gap:2px}.b i u{width:4px;height:4px;background:#111;display:block}' +
      '.p{position:fixed;left:calc(8px + env(safe-area-inset-left,0px));bottom:calc(42px + env(safe-area-inset-bottom,0px));width:min(264px,calc(100vw - 16px));max-height:calc(100vh - 60px);overflow:auto;background:#fff;border:1px solid #111;padding:8px;display:none;grid-template-columns:repeat(4,1fr);gap:6px 4px;box-shadow:2px 2px 0 rgba(0,0,0,.18)}' +
      '.p.on{display:grid}' +
      '.t{display:flex;flex-direction:column;align-items:center;gap:3px;padding:5px 0 4px;text-decoration:none;color:#111;border:1px solid transparent}' +
      '.t:hover{border-color:#bbb}.t.on{border-color:#111}' +
      '.t img,.t .tx{width:40px;height:40px;display:block;border-radius:22%;object-fit:cover}' +
      '.t .tx{border:1px solid #111;display:grid;place-items:center;font:700 13px/1 ui-monospace,Menlo,Consolas,monospace;text-transform:uppercase;background:#f3f3f0}' +
      '.t b{font-size:11px;line-height:1.2;font-weight:500;white-space:nowrap}' +
      '@media print{.b,.p{display:none!important}}' +
      '</style>' +
      '<div class="p" part="panel">' + tiles() + '</div>' +
      '<button class="b" type="button" aria-label="앱 이동" title="앱 이동"><i>' + '<u></u>'.repeat(9) + '</i></button>';
    var b = sh.querySelector('.b'), p = sh.querySelector('.p');
    function set(o) { p.classList.toggle('on', o); b.classList.toggle('on', o); }
    b.addEventListener('click', function (e) { e.stopPropagation(); set(!p.classList.contains('on')); });
    p.addEventListener('click', function (e) { e.stopPropagation(); });
    document.addEventListener('click', function () { set(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') set(false); });
    document.body.appendChild(host);
    /* 앱 화면이 다 뜬 뒤 천천히 목록 확인 → 새 앱이 생겼으면 메뉴를 다시 그림 */
    setTimeout(function () { sync().then(function (ch) { if (ch) p.innerHTML = tiles(); }).catch(function () {}); }, 4000);
  }
  if (document.body) build(); else document.addEventListener('DOMContentLoaded', build);
})(typeof window !== 'undefined' ? window : globalThis);
