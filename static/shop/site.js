// 메인 슬라이드: 5초마다 넘김. 마우스를 올리거나 키보드로 들어오거나 멈춤을 누르면 멈춘다.
// 자바스크립트가 꺼져 있으면 손으로 옆으로 밀어 볼 수 있다(site.css)
const hero = document.querySelector(".hero");
const slides = hero ? [...hero.querySelectorAll(".slide")] : [];
if (slides.length > 1) {
  const dots = [...hero.querySelectorAll("[data-n]")];
  const play = hero.querySelector(".play");
  let now = 0, playing = !matchMedia("(prefers-reduced-motion: reduce)").matches, held = false, left = 5;
  const show = (n) => {
    now = (n + slides.length) % slides.length;
    left = 5;
    slides.forEach((s, i) => { s.classList.toggle("on", i === now); s.inert = i !== now; });
    dots.forEach((d, i) => (i === now ? d.setAttribute("aria-current", "true") : d.removeAttribute("aria-current")));
  };
  const label = () => {
    play.textContent = playing ? "❚❚" : "▶";
    play.setAttribute("aria-label", playing ? "자동으로 넘기기 멈춤" : "자동으로 넘기기 시작");
  };
  hero.classList.add("js");
  hero.querySelector(".ctl").hidden = false;
  hero.addEventListener("click", (e) => {
    const b = e.target.closest(".ctl button");
    if (!b) return;
    if (b === play) { playing = !playing; label(); } else show(b.dataset.go ? now + Number(b.dataset.go) : Number(b.dataset.n));
  });
  hero.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") held = true; });
  hero.addEventListener("pointerleave", () => { held = false; });
  let x = null, y = 0;
  hero.addEventListener("touchstart", (e) => { x = e.touches[0].clientX; y = e.touches[0].clientY; }, { passive: true });
  hero.addEventListener("touchend", (e) => {
    const dx = e.changedTouches[0].clientX - x, dy = e.changedTouches[0].clientY - y;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) show(now + (dx < 0 ? 1 : -1));
  }, { passive: true });
  setInterval(() => {
    if (playing && !held && !document.hidden && !hero.querySelector(":focus-visible") && --left <= 0) show(now + 1);
  }, 1000);
  label();
  show(0);
}
