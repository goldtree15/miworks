const ok = GWUI.shell("messages");
const G = GW, me = GWUI.me, qs = GWUI.qs;
const msgs = G.msgs.map(m => ({ ...m, read: { ...m.read } }));
let box = qs.get("box") === "out" ? "out" : "in";
let cur = /^\d{1,6}$/.test(qs.get("id") || "") ? +qs.get("id") : null;
let compose = qs.get("compose") === "1" || !!qs.get("to");
let to = G.users.some(u => u.id === qs.get("to")) ? [qs.get("to")] : ["E23011", "C26003"];

const inbox = () => msgs.filter(m => m.to.includes(me.id));
const sent = () => msgs.filter(m => m.from === me.id);
function listView() {
  const L = box === "in" ? inbox() : sent();
  return `<section class="panel m-list"><div class="panel-head"><h2>${box === "in" ? "받은 쪽지" : "보낸 쪽지"} <small>${L.length}건</small></h2></div>
    <ul class="list">${L.map(m => { const unread = box === "in" && !m.read[me.id]; const rc = m.to.filter(id => m.read[id]).length;
      return `<li class="clickable ${unread ? "unread" : ""} ${m.id === cur ? "on" : ""}" data-id="${m.id}">${GWUI.avatar(G.user(box === "in" ? m.from : m.to[0]), 30)}
        <span class="t">${unread ? '<span class="dot-new"></span>' : ""}${m.title}<span class="path">${box === "in" ? G.user(m.from).nm : m.to.map(id => G.user(id).nm).join(", ")}</span></span>
        <span class="m">${m.at}${box === "out" ? `<br>읽음 ${rc}/${m.to.length}` : ""}</span></li>`; }).join("") || '<li class="muted">쪽지가 없습니다</li>'}</ul></section>`;
}
function readView() {
  const m = msgs.find(x => x.id === cur);
  if (!m) return `<section class="panel m-read"><div class="panel-body muted" style="text-align:center;padding:48px 0">쪽지를 선택하세요</div></section>`;
  return `<section class="panel m-read"><div class="panel-head"><h2>${m.title}</h2><button class="btn sm" data-back>목록</button></div>
    <div class="panel-body"><div style="display:flex;gap:10px;align-items:center;margin-bottom:12px">${GWUI.avatar(G.user(m.from), 36)}<div><b>${G.user(m.from).nm}</b> <span class="muted">${G.user(m.from).pos} · ${G.dept(G.user(m.from).dept).nm}</span><div class="muted" style="font-size:11.5px">${m.at} · 받는 사람 ${m.to.map(id => G.user(id).nm).join(", ")}</div></div></div>
      <p style="font-size:13px;line-height:1.7">${m.body}</p>
      ${m.from === me.id ? `<h3 class="sec-h">받는 사람별 읽음</h3><div class="read-list">${m.to.map(id => `<span class="${m.read[id] ? "y" : "n"}">${G.user(id).nm} ${m.read[id] ? "✓ 읽음" : "안 읽음"}</span>`).join("")}</div>` : ""}
      <div style="display:flex;gap:6px;margin-top:16px">${m.from !== me.id ? `<button class="btn sm primary" data-reply="${m.from}">답장</button>` : ""}<button class="btn sm" data-del>삭제</button></div></div></section>`;
}
function composeView() {
  return `<section class="panel m-read"><div class="panel-head"><h2>쪽지 쓰기</h2><button class="btn sm" data-back>닫기</button></div>
    <div class="panel-body"><div class="form-grid" style="grid-template-columns:70px minmax(0,1fr)">
      <label>받는 사람</label><div><div class="to-chips">${to.map(id => `<span class="chip">${G.user(id).nm} <span data-rm="${id}" style="cursor:pointer">×</span></span>`).join("")}<select class="sel" id="selTo" style="border:0;height:24px;flex:1;min-width:120px"><option value="">+ 임직원 추가</option>${G.users.filter(u => u.kind !== "X" && u.st === "재직" && u.id !== me.id && !to.includes(u.id)).map(u => `<option value="${u.id}">${u.nm} ${u.pos} · ${G.dept(u.dept).nm}</option>`).join("")}</select></div><div class="hint">여러 명 동시 발송 (최대 50명) · 첨부 없음</div></div>
      <label>제목</label><input class="inp" value="가이드북 목차안 검토 요청">
      <label class="top">내용</label><textarea class="inp" rows="6">목차안 1차본 공유드립니다. 금요일까지 의견 부탁드립니다.</textarea>
    </div><div style="text-align:right;margin-top:12px"><button class="btn primary" data-send>보내기</button></div></div></section>`;
}
function render() {
  const un = inbox().filter(m => !m.read[me.id]).length;
  document.getElementById("main").innerHTML = `<div class="crumb">그룹웨어 › 쪽지함</div>
  <div class="page-head"><div><h1>쪽지함</h1><div class="desc">사내 쪽지 · 읽음 표시 · 첨부·외부 주소는 <a href="mail.html">메일함</a> 사용</div></div><div class="actions"><a class="btn sm" href="mail.html">메일함</a><button class="btn primary" data-compose>✎ 쪽지 쓰기</button></div></div>
  <div class="mlayout ${cur || compose ? "has-read" : ""}">
    <section class="panel m-box"><div class="box-tabs"><button data-box="in" class="${box === "in" ? "on" : ""}">받은 쪽지<b class="${un ? "" : "z"}">${un}</b></button><button data-box="out" class="${box === "out" ? "on" : ""}">보낸 쪽지<b class="z">${sent().length}</b></button></div></section>
    ${listView()}${compose ? composeView() : readView()}</div>`;
}
if (ok) {
  const main = document.getElementById("main");
  main.addEventListener("click", e => {
    const c = s => e.target.closest(s);
    if (c("[data-box]")) { box = c("[data-box]").dataset.box; cur = null; compose = false; return render(); }
    if (c("[data-rm]")) { to = to.filter(x => x !== c("[data-rm]").dataset.rm); return render(); }
    if (c("li[data-id]")) { cur = +c("li[data-id]").dataset.id; compose = false; const m = msgs.find(x => x.id === cur); if (m.to.includes(me.id)) m.read[me.id] = true; return render(); }
    if (c("[data-back]")) { cur = null; compose = false; return render(); }
    if (c("[data-compose]")) { compose = true; cur = null; return render(); }
    if (c("[data-reply]")) { to = [c("[data-reply]").dataset.reply]; compose = true; return render(); }
    if (c("[data-send]")) { compose = false; render(); return GWUI.toast(`${to.length}명에게 쪽지를 보냈습니다 (시안)`); }
    if (c("[data-del]")) return GWUI.toast("내 쪽지함에서 삭제했습니다 (시안)");
  });
  main.addEventListener("change", e => { if (e.target.id === "selTo" && e.target.value) { to.push(e.target.value); render(); } });
  render();
}
