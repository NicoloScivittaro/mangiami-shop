import "./style.css";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { initConfigurator } from "./configurator";
import { initialCake, type CakeRequest } from "./model";
import type { CakeViewer } from "./cake";
gsap.registerPlugin(ScrollTrigger);
let timer: ReturnType<typeof setTimeout>;
function notify(s: string) {
  const el = document.querySelector(".toast")!;
  el.textContent = s;
  el.classList.add("visible");
  clearTimeout(timer);
  timer = setTimeout(() => el.classList.remove("visible"), 4500);
}
const reduced = matchMedia("(prefers-reduced-motion: reduce)"),
  story = document.querySelector<HTMLElement>("#story-cake")!,
  preview = document.querySelector<HTMLElement>("#config-cake")!;
let current = { ...initialCake },
  storyViewer: CakeViewer | null = null,
  configViewer: CakeViewer | null = null,
  progress = 0,
  paused = false;
const viewers: CakeViewer[] = [];
const config = initConfigurator((c: CakeRequest) => {
  current = c;
  configViewer?.configure(c);
}, notify);
document
  .querySelectorAll<HTMLButtonElement>("[data-preset]")
  .forEach((b) => (b.onclick = () => config.preset(b.dataset.preset!)));
const observer = new IntersectionObserver(
  async (entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      observer.unobserve(entry.target);
      const { createCake } = await import("./cake");
      if (entry.target === story) {
        storyViewer = createCake(story, true);
        storyViewer.progress(paused || reduced.matches ? 1 : progress);
        viewers.push(storyViewer);
      } else {
        configViewer = createCake(preview);
        configViewer.configure(current);
        viewers.push(configViewer);
      }
    }
  },
  { rootMargin: "450px" },
);
observer.observe(story);
observer.observe(preview);
function render(p: number) {
  progress = p;
  const active = paused || reduced.matches ? 1 : p;
  storyViewer?.progress(active);
  const phase = Math.min(3, Math.floor(active * 4));
  document.querySelectorAll("[data-phase]").forEach((el, i) => {
    el.classList.toggle("active", i === phase);
    el.setAttribute("aria-current", String(i === phase));
  });
  document.querySelector(".stage-counter")!.textContent =
    String(phase + 1).padStart(2, "0") + " / 04";
}
const trigger = ScrollTrigger.create({
  trigger: ".story",
  start: "top top",
  end: "bottom bottom",
  onUpdate: (s) => render(s.progress),
  onRefresh: (s) => render(s.progress),
});
document.querySelectorAll<HTMLButtonElement>("[data-phase]").forEach(
  (b) =>
    (b.onclick = () => {
      const n = Number(b.dataset.phase);
      scrollTo({
        top:
          trigger.start +
          (trigger.end - trigger.start) * (n === 3 ? 0.999 : (n + 0.3) / 4),
        behavior: reduced.matches ? "instant" : "smooth",
      });
    }),
);
document.querySelector<HTMLButtonElement>(".motion-control")!.onclick = (e) => {
  paused = !paused;
  const b = e.currentTarget as HTMLButtonElement;
  b.textContent = paused ? "Riattiva le animazioni" : "Ferma le animazioni";
  b.setAttribute("aria-pressed", String(paused));
  render(progress);
};
reduced.addEventListener("change", () => {
  ScrollTrigger.refresh();
  render(progress);
});

const dialog = document.querySelector<HTMLDialogElement>("#privacy-dialog")!;
document
  .querySelector(".privacy-open")!
  .addEventListener("click", () => dialog.showModal());
dialog
  .querySelector(".dialog-close")!
  .addEventListener("click", () => dialog.close());
if (!reduced.matches) {
  gsap.from(".hero-copy h1", {
    y: 25,
    opacity: 0,
    duration: 1,
    ease: "power3.out",
  });
  gsap.from(".hero-visual img", {
    y: 25,
    opacity: 0,
    duration: 1.3,
    delay: 0.1,
    ease: "power2.out",
  });
  gsap.from(".hand-note", {
    rotation: -8,
    opacity: 0,
    duration: 0.8,
    delay: 0.9,
  });
}
document.fonts.ready.then(() => ScrollTrigger.refresh());
window.addEventListener("load", () => ScrollTrigger.refresh());
window.addEventListener("pagehide", () => viewers.forEach((v) => v.dispose()));

import './refinements.css';
