// 관리자 예시 화면: 저장·발송 대신 안내를 보여 준다. 문구 만들기 단추만 만들어 둔 예시로 이동
(() => {
  const say = (text) => {
    let box = document.getElementById("demo-toast");
    if (!box) { box = document.createElement("p"); box.id = "demo-toast"; box.setAttribute("role", "status"); document.body.append(box); }
    box.textContent = text; box.hidden = false;
    clearTimeout(say.t); say.t = setTimeout(() => { box.hidden = true; }, 3500);
  };
  document.addEventListener("submit", (e) => {
    e.preventDefault(); e.stopImmediatePropagation();
    const how = e.submitter?.value, path = location.pathname;
    if (how === "link" && !path.endsWith("/link/")) location.href = path + "link/";
    else if (how === "kakao" && path.includes("/inquiry/") && !path.endsWith("/kakao/")) location.href = path + "kakao/";
    else if (e.target.id === "make-order") location.href = document.querySelector('a[href*="/shop/order/"]').href;
    else say("예시 화면이라 실제로 저장하거나 보내지 않습니다.");
  }, true);
  document.addEventListener("click", (e) => {
    if (e.target.closest("a[data-off], a[data-popup]")) { e.preventDefault(); e.stopImmediatePropagation(); say("예시 화면에서는 열리지 않는 단추입니다."); }
  }, true);
})();
