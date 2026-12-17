const ok = GWUI.shell("mail");
const G = GW, me = GWUI.me, qs = GWUI.qs;
const mails = G.mails.map((m) => ({ ...m, read: { ...m.read }, files: (m.files || []).slice() }));
let box = qs.get("box") === "out" ? "out" : "in";
let cur = /^\d{1,6}$/.test(qs.get("id") || "") ? +qs.get("id") : null;
let compose = qs.get("compose") === "1" || !!qs.get("to") || !!qs.get("email");
let toUsers = [];
let toExt = [];
let files = [
  { nm: "키비주얼_시안_B.png", kind: "img", size: "1.8MB" },
  { nm: "견적요청서.pdf", kind: "file", size: "240KB" },
];

(function initTo() {
  const tid = qs.get("to");
  if (tid && G.users.some((u) => u.id === tid)) toUsers = [tid];
  const em = (qs.get("email") || "").trim();
  if (em && /.+@.+\..+/.test(em)) toExt = [{ email: em, nm: qs.get("name") || em.split("@")[0] }];
  if (!toUsers.length && !toExt.length && compose) toUsers = ["E23011"];
})();

const isExt = (from) => String(from).startsWith("ext:");
const fromAddr = (m) => {
  if (isExt(m.from)) return { nm: m.fromNm || m.from.slice(4), email: m.from.slice(4), uid: null };
  const u = G.user(m.from);
  return { nm: u.nm, email: u.email, uid: u.id, pos: u.pos, dept: G.dept(u.dept).nm };
};
const toLabel = (id) => {
  if (String(id).startsWith("ext:")) {
    const email = id.slice(4);
    const nm = (mails.find((m) => m.toNm && m.toNm[id]) || {}).toNm?.[id] || email;
    return { nm, email, ext: true };
  }
  const u = G.user(id);
  return { nm: u.nm, email: u.email, ext: false };
};
const inbox = () => mails.filter((m) => m.to.includes(me.id));
const sent = () => mails.filter((m) => m.from === me.id);
const recipLine = (m) => m.to.map((id) => toLabel(id).nm).join(", ");

function listView() {
  const L = box === "in" ? inbox() : sent();
  return `<section class="panel m-list"><div class="panel-head"><h2>${box === "in" ? "받은 메일" : "보낸 메일"} <small>${L.length}건</small></h2></div>
    <ul class="list mail-list">${L.map((m) => {
      const unread = box === "in" && !m.read[me.id];
      const who = box === "in" ? fromAddr(m) : { nm: recipLine(m) };
      const att = (m.files || []).length ? `<span class="mail-att" title="첨부 ${(m.files || []).length}개">📎</span>` : "";
      return `<li class="clickable ${unread ? "unread" : ""} ${m.id === cur ? "on" : ""}" data-id="${m.id}">
        <span class="mail-from">${unread ? '<span class="dot-new"></span>' : ""}${GWUI.esc(who.nm)}</span>
        <span class="t">${att}${GWUI.esc(m.title)}<span class="path">${GWUI.esc((m.body || "").replace(/\s+/g, " ").slice(0, 48))}${(m.body || "").length > 48 ? "…" : ""}</span></span>
        <span class="m mono">${m.at.slice(5, 16)}</span></li>`;
    }).join("") || '<li class="muted">메일이 없습니다</li>'}</ul></section>`;
}

function filesHtml(list, editable) {
  if (!list.length) return editable ? "" : '<span class="muted">첨부 없음</span>';
  return `<ul class="mail-files">${list.map((f, i) => `<li class="${f.kind}"><span class="ico">${f.kind === "img" ? "🖼" : "📄"}</span><span class="nm">${GWUI.esc(f.nm)}</span><span class="sz muted">${GWUI.esc(f.size || "")}</span>${editable ? `<button type="button" class="btn sm" data-rm-file="${i}" aria-label="첨부 제거">×</button>` : ""}</li>`).join("")}</ul>`;
}

function readView() {
  const m = mails.find((x) => x.id === cur);
  if (!m) return `<section class="panel m-read"><div class="panel-body muted" style="text-align:center;padding:48px 0">메일을 선택하세요</div></section>`;
  const fr = fromAddr(m);
  return `<section class="panel m-read"><div class="panel-head"><h2>${GWUI.esc(m.title)}</h2><button class="btn sm" data-back>목록</button></div>
    <div class="panel-body">
      <div class="mail-meta">
        <div><span class="k">보낸 사람</span><b>${GWUI.esc(fr.nm)}</b> <span class="mono muted">&lt;${GWUI.esc(fr.email)}&gt;</span>${fr.dept ? ` <span class="muted">· ${GWUI.esc(fr.dept)} ${GWUI.esc(fr.pos || "")}</span>` : ""}</div>
        <div><span class="k">받는 사람</span>${m.to.map((id) => { const t = toLabel(id); return `<span class="chip ${t.ext ? "ext" : ""}">${GWUI.esc(t.nm)}${t.ext ? ` &lt;${GWUI.esc(t.email)}&gt;` : ""}</span>`; }).join(" ")}</div>
        <div><span class="k">받은 시각</span><span class="mono">${m.at}</span></div>
      </div>
      <div class="mail-body">${GWUI.esc(m.body).replace(/\n/g, "<br>")}</div>
      <h3 class="sec-h">첨부 파일 <small>${(m.files || []).length}개</small></h3>
      ${filesHtml(m.files || [], false)}
      <div style="display:flex;gap:6px;margin-top:16px;flex-wrap:wrap">
        ${m.from !== me.id ? `<button class="btn sm primary" data-reply>답장</button>` : ""}
        <button class="btn sm" data-del>삭제</button>
      </div>
      <div class="hint" style="margin-top:12px">회사 메일서버 연계 시안 · 실제 송수신은 연동 후 동작합니다. ${GWUI.fixed()}</div>
    </div></section>`;
}

function composeView() {
  const userOpts = G.users.filter((u) => u.st === "재직" && u.id !== me.id && !toUsers.includes(u.id));
  return `<section class="panel m-read"><div class="panel-head"><h2>새 메일 작성</h2><button class="btn sm" data-back>닫기</button></div>
    <div class="panel-body"><div class="form-grid mail-compose" style="grid-template-columns:78px minmax(0,1fr)">
      <label>받는 사람</label>
      <div>
        <div class="to-chips">
          ${toUsers.map((id) => `<span class="chip">${G.user(id).nm} <span data-rm-user="${id}" style="cursor:pointer">×</span></span>`).join("")}
          ${toExt.map((x, i) => `<span class="chip ext">${GWUI.esc(x.nm)} &lt;${GWUI.esc(x.email)}&gt; <span data-rm-ext="${i}" style="cursor:pointer">×</span></span>`).join("")}
          <select class="sel" id="selMailTo" style="border:0;height:24px;flex:1;min-width:120px"><option value="">+ 임직원 추가</option>${userOpts.map((u) => `<option value="${u.id}">${u.nm} ${u.pos} · ${G.dept(u.dept).nm}</option>`).join("")}</select>
        </div>
        <div class="ext-add row" style="margin-top:8px;gap:6px;display:flex;flex-wrap:wrap;align-items:center">
          <input class="inp mono" id="extEmail" placeholder="외부 이메일 직접 입력 (예: client@brand.com)" style="flex:1;min-width:200px">
          <input class="inp" id="extName" placeholder="표시 이름(선택)" style="width:140px">
          <button type="button" class="btn sm" data-add-ext>+ 외부 추가</button>
        </div>
        <div class="hint">임직원 선택 + 외부 주소 직접 입력 · 쪽지함과 별도 메일 발송</div>
      </div>
      <label>제목</label><input class="inp" id="mailSubj" value="한빛 팝업 키비주얼 시안 공유">
      <label class="top">내용</label><textarea class="inp" id="mailBody" rows="8">안녕하세요,

첨부 키비주얼 시안과 견적요청서를 보내 드립니다. 확인 후 회신 부탁드립니다.

${me.nm} 드림
${me.email}</textarea>
      <label class="top">첨부</label>
      <div>
        ${filesHtml(files, true)}
        <div class="attach-acts" style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px">
          <button type="button" class="btn sm" data-add-img>🖼 이미지 첨부</button>
          <button type="button" class="btn sm" data-add-file>📄 파일 첨부</button>
        </div>
        <div class="hint">시안: 선택 UI만 동작 · 실제 업로드는 메일서버 연동 후</div>
      </div>
    </div>
    <div style="text-align:right;margin-top:12px;display:flex;gap:8px;justify-content:flex-end">
      <button class="btn sm" data-back>취소</button>
      <button class="btn primary" data-send>보내기</button>
    </div></div></section>`;
}

function render() {
  const un = inbox().filter((m) => !m.read[me.id]).length;
  document.getElementById("main").innerHTML = `<div class="crumb">그룹웨어 › 메일함</div>
  <div class="page-head"><div><h1>메일함</h1><div class="desc">받은·보낸 메일 · 임직원·외부 수신 · 이미지·파일 첨부 · 회사 메일서버 연계(시안)</div></div>
    <div class="actions"><a class="btn sm" href="messages.html">쪽지함</a><button class="btn primary" data-compose>✎ 새 메일</button></div></div>
  <div class="mlayout ${cur || compose ? "has-read" : ""}">
    <section class="panel m-box"><div class="box-tabs">
      <button data-box="in" class="${box === "in" ? "on" : ""}">받은 메일<b class="${un ? "" : "z"}">${un}</b></button>
      <button data-box="out" class="${box === "out" ? "on" : ""}">보낸 메일<b class="z">${sent().length}</b></button>
    </div>
    <div class="panel-body" style="padding:10px 14px"><div class="hint" style="margin:0">쪽지함과 메뉴·화면이 분리되어 있습니다. 사내 간단 알림은 쪽지, 첨부·외부 주소는 메일함을 사용하세요.</div></div></section>
    ${listView()}${compose ? composeView() : readView()}</div>`;
}

if (ok) {
  const main = document.getElementById("main");
  main.addEventListener("click", (e) => {
    const c = (s) => e.target.closest(s);
    if (c("[data-box]")) { box = c("[data-box]").dataset.box; cur = null; compose = false; return render(); }
    if (c("li[data-id]")) {
      cur = +c("li[data-id]").dataset.id; compose = false;
      const m = mails.find((x) => x.id === cur);
      if (m && m.to.includes(me.id)) m.read[me.id] = true;
      return render();
    }
    if (c("[data-back]")) { cur = null; compose = false; return render(); }
    if (c("[data-compose]")) { compose = true; cur = null; return render(); }
    if (c("[data-rm-user]")) { toUsers = toUsers.filter((x) => x !== c("[data-rm-user]").dataset.rmUser); return render(); }
    if (c("[data-rm-ext]")) { toExt = toExt.filter((_, i) => i !== +c("[data-rm-ext]").dataset.rmExt); return render(); }
    if (c("[data-rm-file]")) { files = files.filter((_, i) => i !== +c("[data-rm-file]").dataset.rmFile); return render(); }
    if (c("[data-add-ext]")) {
      const email = (document.getElementById("extEmail")?.value || "").trim();
      const nm = (document.getElementById("extName")?.value || "").trim() || email.split("@")[0];
      if (!/.+@.+\..+/.test(email)) return GWUI.toast("외부 이메일 형식을 확인해 주세요");
      if (toExt.some((x) => x.email === email)) return GWUI.toast("이미 추가된 주소입니다");
      toExt.push({ email, nm });
      return render();
    }
    if (c("[data-add-img]")) {
      files.push({ nm: "첨부_이미지_" + (files.filter((f) => f.kind === "img").length + 1) + ".jpg", kind: "img", size: "720KB" });
      render();
      return GWUI.toast("이미지를 첨부했습니다 (시안)");
    }
    if (c("[data-add-file]")) {
      files.push({ nm: "첨부_파일_" + (files.filter((f) => f.kind === "file").length + 1) + ".pdf", kind: "file", size: "1.2MB" });
      render();
      return GWUI.toast("파일을 첨부했습니다 (시안)");
    }
    if (c("[data-reply]")) {
      const m = mails.find((x) => x.id === cur);
      if (!m) return;
      toUsers = []; toExt = [];
      if (isExt(m.from)) toExt = [{ email: m.from.slice(4), nm: m.fromNm || m.from.slice(4) }];
      else toUsers = [m.from];
      compose = true; cur = null;
      return render();
    }
    if (c("[data-send]")) {
      const n = toUsers.length + toExt.length;
      if (!n) return GWUI.toast("받는 사람을 추가해 주세요");
      compose = false; render();
      return GWUI.toast(`${n}명에게 메일을 보냈습니다 · 첨부 ${files.length}개 (시안)`);
    }
    if (c("[data-del]")) return GWUI.toast("메일함에서 삭제했습니다 (시안)");
  });
  main.addEventListener("change", (e) => {
    if (e.target.id === "selMailTo" && e.target.value) {
      toUsers.push(e.target.value);
      render();
    }
  });
  render();
}
