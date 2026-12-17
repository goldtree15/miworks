const ok = GWUI.shell("cms");
const G = GW;
const cms = JSON.parse(JSON.stringify(G.cms || { heroes: [], about: {} }));
let tab = ["hero", "about"].includes(GWUI.qs.get("tab")) ? GWUI.qs.get("tab") : "hero";
let editHero = null;

function heroView() {
  const rows = cms.heroes.slice().sort((a, b) => a.order - b.order);
  return `<section class="panel"><div class="panel-head"><h2>대문이미지 (메인 히어로)</h2>
    <button type="button" class="btn sm primary" data-add-hero>+ 이미지 추가</button></div>
    <div class="tbl-wrap"><table class="grid cardify"><thead><tr><th>순서</th><th>미리보기</th><th>제목</th><th>오버레이 문구</th><th>노출</th><th></th></tr></thead>
    <tbody>${rows.map((h) => `<tr>
      <td data-label="순서" class="mono">${h.order}</td>
      <td data-label="미리보기"><div class="cms-thumb t${h.id}" aria-hidden="true">${GWUI.esc(h.file)}</div></td>
      <td data-label="제목"><b>${GWUI.esc(h.title)}</b><div class="path mono">${GWUI.esc(h.file)}</div></td>
      <td data-label="오버레이">${GWUI.esc(h.overlay || "—")}</td>
      <td data-label="노출">${h.on ? '<span class="badge st-on">노출</span>' : '<span class="badge st-out">숨김</span>'}</td>
      <td data-label=""><button type="button" class="btn sm" data-edit-hero="${h.id}">편집</button></td>
    </tr>`).join("")}</tbody></table></div>
    <div class="panel-body"><p class="hint">여러 장 슬라이드 · 순서 · 노출 여부 · 문구 오버레이 ${GWUI.fixed()} · 저장 즉시 공개 반영(시안)</p></div></section>
    ${editHero ? heroEdit() : ""}`;
}

function heroEdit() {
  const h = cms.heroes.find((x) => x.id === editHero);
  if (!h) return "";
  return `<aside class="drawer"><div class="panel-head"><h2>대문이미지 편집</h2><button type="button" class="close" data-close>×</button></div>
    <div class="panel-body"><div class="form-grid">
      <label>제목</label><input class="inp" id="hTitle" value="${GWUI.esc(h.title)}">
      <label>순서</label><input class="inp mono" id="hOrder" value="${h.order}" style="width:80px">
      <label>노출</label><label style="display:flex;align-items:center;gap:8px"><input type="checkbox" id="hOn" ${h.on ? "checked" : ""} style="accent-color:var(--ink)"> 공개 홈페이지에 노출</label>
      <label class="top">오버레이 문구</label><textarea class="inp" id="hOverlay" rows="3">${GWUI.esc(h.overlay || "")}</textarea>
      <label>파일</label><div><div class="cms-thumb t${h.id}" style="width:100%;height:120px">${GWUI.esc(h.file)}</div>
        <button type="button" class="btn sm" style="margin-top:8px" data-replace>이미지 교체 (시안)</button></div>
    </div></div>
    <div class="panel-foot"><button type="button" class="btn" data-close>취소</button><button type="button" class="btn primary" data-save-hero>저장</button></div></aside>`;
}

function aboutView() {
  const a = cms.about;
  return `<section class="panel"><div class="panel-head"><h2>기업소개</h2><button type="button" class="btn sm primary" data-save-about>저장</button></div>
    <div class="panel-body"><div class="form-grid" style="grid-template-columns:100px minmax(0,1fr)">
      <label>슬로건</label><input class="inp" id="aSlogan" value="${GWUI.esc(a.slogan || "")}">
      <label class="top">소개 본문</label><textarea class="inp" id="aBody" rows="5">${GWUI.esc(a.body || "")}</textarea>
      <label class="top">회사 개요</label><textarea class="inp" id="aOverview" rows="2">${GWUI.esc(a.overview || "")}</textarea>
      <label class="top">연혁</label><div><ul class="list" id="histList">${(a.history || []).map((h, i) => `<li>
        <input class="inp mono" data-hy="${i}" value="${GWUI.esc(h.y)}" style="width:72px">
        <input class="inp grow" data-ht="${i}" value="${GWUI.esc(h.t)}" style="flex:1">
      </li>`).join("")}</ul>
        <button type="button" class="btn sm" data-add-hist style="margin-top:8px">+ 연혁 추가</button>
        <div class="hint">기업소개 · 슬로건 · 연혁 · 회사 개요 ${GWUI.fixed()}</div></div>
    </div>
    <div class="notice info" style="margin-top:14px"><div>편집 권한은 내부 사용자(관리팀) 역할로 부여합니다. 공개 홈페이지 미리보기: <a href="../b/ko/about.html" target="_blank" rel="noopener">시안 B 기업소개</a></div></div>
    </div></section>`;
}

function render() {
  document.getElementById("main").innerHTML = `<div class="crumb">그룹웨어 › 홈페이지 CMS</div>
  <div class="page-head"><div><h1>홈페이지 CMS</h1><div class="desc">대문이미지·기업소개 등록·수정 — 공개 홈페이지에 반영 (관리팀)</div></div></div>
  <div class="tabs">${[["hero", "대문이미지"], ["about", "기업소개"]].map(([k, t]) => `<button type="button" data-tab="${k}" class="${tab === k ? "on" : ""}">${t}</button>`).join("")}</div>
  ${tab === "hero" ? heroView() : aboutView()}`;
}

if (ok) {
  const main = document.getElementById("main");
  main.addEventListener("click", (e) => {
    const c = (s) => e.target.closest(s);
    if (c("[data-tab]")) { tab = c("[data-tab]").dataset.tab; editHero = null; return render(); }
    if (c("[data-close]")) { editHero = null; return render(); }
    if (c("[data-edit-hero]")) { editHero = +c("[data-edit-hero]").dataset.editHero; return render(); }
    if (c("[data-add-hero]")) {
      const id = Math.max(0, ...cms.heroes.map((h) => h.id)) + 1;
      cms.heroes.push({ id, title: "새 히어로 " + id, order: cms.heroes.length + 1, on: false, overlay: "", file: "hero-new_SAMPLE.jpg" });
      editHero = id;
      render();
      return GWUI.toast("대문이미지를 추가했습니다 (시안)");
    }
    if (c("[data-replace]")) return GWUI.toast("이미지 교체 UI만 시연합니다");
    if (c("[data-save-hero]")) {
      const h = cms.heroes.find((x) => x.id === editHero);
      if (h) {
        h.title = (document.getElementById("hTitle") || {}).value || h.title;
        h.order = +((document.getElementById("hOrder") || {}).value || h.order) || h.order;
        h.on = !!(document.getElementById("hOn") || {}).checked;
        h.overlay = (document.getElementById("hOverlay") || {}).value || "";
      }
      editHero = null;
      render();
      return GWUI.toast("대문이미지를 저장했습니다 (시안)");
    }
    if (c("[data-add-hist]")) {
      cms.about.history = cms.about.history || [];
      cms.about.history.push({ y: "2027", t: "새 연혁 (SAMPLE)" });
      return render();
    }
    if (c("[data-save-about]")) {
      cms.about.slogan = (document.getElementById("aSlogan") || {}).value || "";
      cms.about.body = (document.getElementById("aBody") || {}).value || "";
      cms.about.overview = (document.getElementById("aOverview") || {}).value || "";
      (cms.about.history || []).forEach((h, i) => {
        const y = document.querySelector(`[data-hy="${i}"]`);
        const t = document.querySelector(`[data-ht="${i}"]`);
        if (y) h.y = y.value;
        if (t) h.t = t.value;
      });
      return GWUI.toast("기업소개를 저장했습니다 (시안)");
    }
  });
  render();
}
