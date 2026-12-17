const ok = GWUI.shell("inquiry");
const G = GW, me = GWUI.me, qs = GWUI.qs;
const list = (G.inquiries || []).map((q) => ({ ...q, replies: (q.replies || []).slice() }));
let cur = qs.get("id") && list.some((q) => q.id === qs.get("id")) ? qs.get("id") : (list[0] && list[0].id);
let filter = qs.get("st") || "전체";
let reply = qs.get("reply") === "1";

const ST = ["전체", "접수", "확인중", "답변완료", "보류"];
const stCls = (s) => ({ "접수": "st-on", "확인중": "lead", "답변완료": "st-out", "보류": "st-leave" }[s] || "");

function filtered() {
  return list.filter((q) => filter === "전체" || q.st === filter);
}

function listView() {
  const L = filtered();
  return `<section class="panel m-list"><div class="panel-head"><h2>문의 목록 <small>${L.length}건</small></h2>
    <div class="seg-tabs">${ST.map((s) => `<button type="button" data-st="${s}" class="${filter === s ? "on" : ""}">${s}</button>`).join("")}</div></div>
    <ul class="list">${L.map((q) => `<li class="clickable ${q.id === cur ? "on" : ""}" data-id="${q.id}">
      <span class="badge ${stCls(q.st)}">${q.st}</span>
      <span class="t">${GWUI.esc(q.id)} · ${GWUI.esc(q.type)}<span class="path">${GWUI.esc(q.co || "(개인)")} · ${GWUI.esc(q.nm)}</span></span>
      <span class="m mono">${q.at.slice(5, 16)}</span></li>`).join("") || '<li class="muted">문의가 없습니다</li>'}</ul></section>`;
}

function detailView() {
  const q = list.find((x) => x.id === cur);
  if (!q) return `<section class="panel m-read"><div class="panel-body muted" style="text-align:center;padding:48px 0">문의를 선택하세요</div></section>`;
  const owner = q.owner ? G.user(q.owner) : null;
  return `<section class="panel m-read"><div class="panel-head"><h2>${GWUI.esc(q.id)}</h2>
    <div class="actions"><button type="button" class="btn sm" data-st-set="확인중">확인중</button><button type="button" class="btn sm" data-st-set="보류">보류</button><button type="button" class="btn sm primary" data-reply>대표메일 답장</button></div></div>
    <div class="panel-body">
      <div class="mail-meta">
        <div><span class="k">상태</span><span class="badge ${stCls(q.st)}">${q.st}</span> <span class="muted">· 홈페이지 문의 폼 → 문의함 · 대표메일 design@miws.co.kr</span></div>
        <div><span class="k">접수</span><span class="mono">${q.at}</span> · ${GWUI.esc(q.type)}</div>
        <div><span class="k">회사·담당</span><b>${GWUI.esc(q.co || "(개인)")}</b> · ${GWUI.esc(q.nm)}</div>
        <div><span class="k">연락처</span><span class="mono">${GWUI.esc(q.phone)}</span> · <span class="mono">${GWUI.esc(q.email)}</span> <span class="muted">(시안 마스킹)</span></div>
        <div><span class="k">예산·일정</span>${GWUI.esc(q.budget || "—")} · ${GWUI.esc(q.hope || "—")}</div>
        <div><span class="k">담당자</span>${owner ? GWUI.esc(owner.nm + " " + owner.pos) : '<span class="muted">미지정</span>'} <button type="button" class="btn sm" data-assign>나에게 지정</button></div>
      </div>
      <h3 class="sec-h">문의 내용</h3>
      <p style="font-size:13px;line-height:1.7">${GWUI.esc(q.body)}</p>
      ${q.files && q.files.length ? `<h3 class="sec-h">첨부</h3><ul class="mail-files">${q.files.map((f) => `<li class="file"><span class="ico">📄</span><span class="nm">${GWUI.esc(f)}</span></li>`).join("")}</ul>` : ""}
      <h3 class="sec-h">내부 메모 <small>고객 비공개</small></h3>
      <textarea class="inp" id="inqMemo" rows="2" placeholder="내부 메모">${GWUI.esc(q.memo || "")}</textarea>
      <div style="margin-top:8px"><button type="button" class="btn sm" data-memo>메모 저장</button></div>
      <h3 class="sec-h">대표메일 답장 이력 <small>${(q.replies || []).length}건</small></h3>
      ${(q.replies || []).length ? `<ul class="list">${q.replies.map((r) => {
        const u = G.user(r.by);
        return `<li style="align-items:flex-start"><span class="m mono" style="width:110px">${r.at.slice(5)}</span>
          <span class="t"><b>${GWUI.esc(r.title)}</b><span class="path">from ${GWUI.esc(r.from)} → ${GWUI.esc(r.to)} · ${u ? u.nm : r.by}${r.ok ? " · 발송 성공" : " · 발송 실패"}</span>
          <div style="white-space:pre-wrap;margin-top:6px;font-size:12.5px;line-height:1.55">${GWUI.esc(r.body)}</div></span></li>`;
      }).join("")}</ul>` : '<p class="muted">아직 답장이 없습니다.</p>'}
      ${reply ? replyForm(q) : ""}
      <div class="hint" style="margin-top:14px">답장은 회사 대표메일 명의로 발송됩니다. 수신·발신 모두 동일 대표 주소 ${GWUI.fixed()}</div>
    </div></section>`;
}

function replyForm(q) {
  return `<div class="notice info" style="margin-top:16px"><div>
    <h3 class="sec-h" style="margin-top:0">대표메일 답장 작성</h3>
    <div class="form-grid" style="grid-template-columns:78px minmax(0,1fr)">
      <label>보낸 사람</label><div><input class="inp mono" value="design@miws.co.kr" readonly> <span class="muted">대표메일</span></div>
      <label>받는 사람</label><input class="inp mono" value="${GWUI.esc(q.email)}" readonly>
      <label>제목</label><input class="inp" id="replyTitle" value="Re: ${GWUI.esc(q.type)} 문의 (${GWUI.esc(q.id)})">
      <label class="top">본문</label><textarea class="inp" id="replyBody" rows="6">안녕하세요, ${GWUI.esc(q.nm)} 님.

(주)엠아이웍스입니다. 문의 주셔서 감사합니다.

접수 번호 ${GWUI.esc(q.id)} 기준으로 확인 후 안내드리겠습니다.

감사합니다.
(주)엠아이웍스 · design@miws.co.kr</textarea>
    </div>
    <div style="display:flex;gap:8px;justify-content:flex-end;margin-top:10px">
      <button type="button" class="btn sm" data-cancel-reply>취소</button>
      <button type="button" class="btn primary" data-send-reply>답장 발송 (시안)</button>
    </div>
  </div></div>`;
}

function render() {
  document.getElementById("main").innerHTML = `<div class="crumb">그룹웨어 › 문의함</div>
  <div class="page-head"><div><h1>문의함</h1><div class="desc">홈페이지 문의 열람 · 상태 관리 · 대표메일(design@miws.co.kr) 답장·이력</div></div>
    <div class="actions"><a class="btn sm" href="../b/ko/contact.html" target="_blank" rel="noopener">홈 문의 폼 보기</a></div></div>
  <div class="mlayout has-read">${listView()}${detailView()}</div>`;
}

if (ok) {
  const main = document.getElementById("main");
  main.addEventListener("click", (e) => {
    const c = (s) => e.target.closest(s);
    if (c("[data-st]")) { filter = c("[data-st]").dataset.st; return render(); }
    if (c("li[data-id]")) { cur = c("li[data-id]").dataset.id; reply = false; return render(); }
    if (c("[data-reply]")) { reply = true; return render(); }
    if (c("[data-cancel-reply]")) { reply = false; return render(); }
    if (c("[data-st-set]")) {
      const q = list.find((x) => x.id === cur);
      if (q) { q.st = c("[data-st-set]").dataset.stSet; GWUI.toast("상태를 «" + q.st + "»로 변경했습니다 (시안)"); }
      return render();
    }
    if (c("[data-assign]")) {
      const q = list.find((x) => x.id === cur);
      if (q) { q.owner = me.id; if (q.st === "접수") q.st = "확인중"; GWUI.toast("담당자로 지정했습니다 (시안)"); }
      return render();
    }
    if (c("[data-memo]")) {
      const q = list.find((x) => x.id === cur);
      if (q) q.memo = (document.getElementById("inqMemo") || {}).value || "";
      return GWUI.toast("내부 메모를 저장했습니다 (시안)");
    }
    if (c("[data-send-reply]")) {
      const q = list.find((x) => x.id === cur);
      if (!q) return;
      q.replies.push({
        at: "2026-12-11 10:30", by: me.id, from: "design@miws.co.kr", to: q.email,
        title: (document.getElementById("replyTitle") || {}).value || ("Re: " + q.id),
        body: (document.getElementById("replyBody") || {}).value || "", ok: true,
      });
      q.st = "답변완료";
      reply = false;
      render();
      return GWUI.toast("대표메일로 답장을 발송했습니다 (시안)");
    }
  });
  render();
}
