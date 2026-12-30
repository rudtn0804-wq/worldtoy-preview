// 서류 보내기: 문구 복사, 두 번 누르기 방지
document.addEventListener("click", async (e) => {
  const box = e.target.id === "copy" && document.getElementById("link-text");
  if (!box) return;
  box.select();
  try { await navigator.clipboard.writeText(box.value); } catch { document.execCommand("copy"); }
  e.target.textContent = "복사했습니다";
});
document.addEventListener("submit", (e) => {
  if (!e.target.matches(".send-form")) return;
  if (e.target.dataset.sent) e.preventDefault();
  e.target.dataset.sent = "1";
});

// 견적·주문: 저장하기 전에 합계를 미리 보여 준다. 실제 금액은 서버가 다시 계산(Order.recalc)
document.addEventListener("DOMContentLoaded", () => {
  const live = document.getElementById("live-total");
  const group = document.getElementById("items-group");
  if (!live || !group) return;
  const show = () => {
    let sum = 0, blank = false, any = false;
    for (const row of group.querySelectorAll("tr.form-row:not(.empty-form)")) {
      const get = (name) => row.querySelector(`[name$="-${name}"]`);
      if (get("DELETE")?.checked || !(get("product")?.value || get("name")?.value || get("price")?.value)) continue;
      any = true;
      if (get("price").value === "") blank = true;
      sum += (Number(get("quantity").value) || 0) * (Number(get("price").value) || 0);
    }
    const tax = document.getElementById("id_tax")?.value;
    if (tax === "excluded") sum += Math.floor(sum / 10);
    live.hidden = !any;
    live.textContent = `합계 ${sum.toLocaleString("ko-KR")}원` + (blank ? " + 기준 단가로 채울 품목(저장하면 계산됩니다)" : "");
  };
  document.addEventListener("input", show);
  document.addEventListener("change", show);
  document.addEventListener("formset:removed", show);
  window.django?.jQuery?.(document).on("change", "select", show);
  show();
});
