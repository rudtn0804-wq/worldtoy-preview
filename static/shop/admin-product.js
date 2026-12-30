"use strict";
// 고른 사진을 보내기 전에 축소, 미리보기, 상세페이지 칸 추가, 순서 바꾸기, 중복 저장 방지. JS 가 꺼져도 등록은 된다.
const SEND_WIDTH = 2000; // 서버가 최종 1000px 로 맞추므로 여유 있게

// 카메라 원본(수십 MB)을 그대로 보내지 않도록 JPEG 만 축소. 못 줄이면 원본을 보내고 서버가 처리한다.
async function shrink(file) {
  if (file.type !== "image/jpeg") return file;
  try {
    const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
    const scale = SEND_WIDTH / bitmap.width;
    const height = Math.round(bitmap.height * scale);
    if (scale >= 1 || height > 8000) { bitmap.close(); return file; } // 아이폰 캔버스 한계 약 1,670만 화소
    const canvas = document.createElement("canvas");
    canvas.width = SEND_WIDTH;
    canvas.height = height;
    const context = canvas.getContext("2d");
    context.imageSmoothingQuality = "high";
    context.drawImage(bitmap, 0, 0, SEND_WIDTH, height);
    bitmap.close();
    const blob = await new Promise((done) => canvas.toBlob(done, "image/jpeg", 0.92));
    return blob && blob.size < file.size ? new File([blob], file.name, { type: "image/jpeg" }) : file;
  } catch {
    return file;
  }
}

document.addEventListener("DOMContentLoaded", () => {
  let working = 0;
  const busy = (n) => {
    working += n;
    document.querySelectorAll(".submit-row input[type=submit]").forEach((b) => { b.disabled = working > 0; });
  };
  const bind = (input) => {
    const box = document.createElement("div");
    box.className = "preview";
    box.setAttribute("aria-live", "polite");
    input.after(box);
    input.addEventListener("change", async () => {
      const originals = [...input.files];
      const ready = new DataTransfer();
      input.disabled = true;
      busy(1);
      try {
        for (const [i, file] of originals.entries()) { // 한 장씩: 휴대폰 메모리 보호
          box.textContent = `사진 크기를 맞추는 중 ${i + 1}/${originals.length}`;
          ready.items.add(await shrink(file));
        }
        input.files = ready.files;
      } finally {
        input.disabled = false;
        busy(-1);
      }
      box.querySelectorAll("img").forEach((i) => URL.revokeObjectURL(i.src));
      box.replaceChildren(...[...input.files].map((f) => {
        const img = new Image();
        img.src = URL.createObjectURL(f);
        img.alt = f.name;
        return img;
      }));
    });
  };
  document.querySelectorAll("#product_form input[type=file]").forEach(bind);

  const form = document.getElementById("product_form");
  // 빠진 칸은 보내기 전에 알려 준다. 서버까지 갔다 오면 고른 사진을 다시 골라야 하기 때문
  if (form) form.noValidate = false;
  const NEEDS = { big: ["image"], side: ["image", "text"], pair: ["image", "image2"], points: ["text"], table: ["text"], notice: ["text"] };
  const sync = (li) => {
    const kind = li.querySelector("select").value;
    const removed = li.querySelector("input[name$=-DELETE]").checked;
    li.dataset.kind = kind;
    for (const name of ["image", "image2", "text"]) {
      const field = li.querySelector(`[name$="-${name}"]`);
      field.required = !removed && NEEDS[kind].includes(name) && !field.closest(".f").querySelector(".now");
    }
  };
  const blocks = document.querySelector(".blocks");
  if (blocks) {
    const list = blocks.querySelector("ol");
    const total = blocks.querySelector("input[name$=-TOTAL_FORMS]");
    [...list.children].forEach(sync);
    list.addEventListener("change", (e) => sync(e.target.closest("li")));
    blocks.querySelector(".add").hidden = false;
    blocks.addEventListener("click", (e) => {
      const add = e.target.closest("[data-add]");
      if (add) {
        const holder = document.createElement("template");
        holder.innerHTML = blocks.querySelector("template").innerHTML.replaceAll("__prefix__", total.value);
        const li = holder.content.querySelector("li");
        total.value = Number(total.value) + 1;
        list.append(li);
        li.querySelector("select").value = add.dataset.add;
        li.querySelectorAll("input[type=file]").forEach(bind);
        li.querySelectorAll("[data-move]").forEach((b) => { b.hidden = false; });
        list.querySelectorAll("input[name$=-order]").forEach((o, i) => { o.value = i + 1; });
        sync(li);
        li.scrollIntoView({ block: "center" });
        li.querySelector("[name$=-title]").focus({ preventScroll: true });
      }
    });
  }
  for (const list of document.querySelectorAll(".photos ol, .blocks ol")) {
    list.classList.add("js");
    const number = () => [...list.children].forEach((li, i) => { li.querySelector("input[name$=-order]").value = i + 1; });
    list.querySelectorAll("[data-move]").forEach((b) => { b.hidden = false; });
    list.addEventListener("click", (e) => {
      const button = e.target.closest("[data-move]");
      if (!button) return;
      const li = button.closest("li");
      if (button.dataset.move === "1") li.nextElementSibling?.after(li);
      else li.previousElementSibling?.before(li);
      number();
      button.focus();
    });
  }
  form?.addEventListener("submit", (e) => {
    if (form.dataset.sent) { e.preventDefault(); return; }
    form.dataset.sent = "1";
    const note = document.createElement("p");
    note.className = "sending";
    note.setAttribute("role", "status");
    note.textContent = "사진을 올리고 저장하는 중입니다. 화면을 닫지 마세요.";
    document.body.append(note);
  });
  // 작성 중에는 로그인을 유지. 30분 자동 로그아웃은 손을 놓았을 때만 적용
  let last = Date.now();
  for (const type of ["input", "click"]) {
    form?.addEventListener(type, () => {
      if (Date.now() - last < 5 * 60 * 1000) return;
      last = Date.now();
      fetch("/admin/", { credentials: "same-origin" }).catch(() => {});
    });
  }
  window.addEventListener("pageshow", () => { if (form) delete form.dataset.sent; document.querySelector(".sending")?.remove(); });
});
