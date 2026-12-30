// 서명란: 손가락, 펜, 마우스로 그린 서명을 PNG 로 함께 보낸다
document.addEventListener("DOMContentLoaded", () => {
  const pad = document.getElementById("pad"), out = document.getElementById("drawn"), form = document.querySelector(".sign-form");
  if (!pad) return;
  const pen = pad.getContext("2d");
  pen.lineWidth = 6; pen.lineCap = pen.lineJoin = "round"; pen.strokeStyle = "#111827";
  let drawing = false;
  const at = (e) => { const r = pad.getBoundingClientRect(); return [(e.clientX - r.left) * pad.width / r.width, (e.clientY - r.top) * pad.height / r.height]; };
  pad.addEventListener("pointerdown", (e) => { drawing = true; pad.setPointerCapture(e.pointerId); pen.beginPath(); pen.moveTo(...at(e)); e.preventDefault(); });
  pad.addEventListener("pointermove", (e) => { if (drawing) { pen.lineTo(...at(e)); pen.stroke(); } });
  const stop = () => { if (drawing) { drawing = false; out.value = pad.toDataURL("image/png"); } };
  pad.addEventListener("pointerup", stop); pad.addEventListener("pointercancel", stop);
  document.getElementById("pad-clear").addEventListener("click", () => { pen.clearRect(0, 0, pad.width, pad.height); out.value = ""; });
  form.addEventListener("submit", (e) => { if (form.dataset.sent) e.preventDefault(); form.dataset.sent = "1"; });
});
