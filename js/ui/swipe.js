// Nach links wischen, gedrückt halten, Rechtsklick oder Löschen-Knopf → onDelete.
export function swipeable(row, onDelete) {
  const front = row.querySelector(".swipe-front");
  let start = null, timer = null, busy = false;
  const reset = () => {
    clearTimeout(timer);
    start = null;
    row.classList.remove("swiping");
    front.style.transform = "";
  };
  const run = async () => {
    reset();
    if (busy) return;
    busy = true;
    await onDelete();
    busy = false;
  };
  front.onpointerdown = (e) => {
    if (e.target.closest("button")) return;
    start = { x: e.clientX, y: e.clientY };
    timer = setTimeout(run, 600);
  };
  front.onpointermove = (e) => {
    if (!start) return;
    const dx = e.clientX - start.x;
    if (Math.abs(dx) > 8 || Math.abs(e.clientY - start.y) > 8) clearTimeout(timer);
    if (dx < -8) {
      row.classList.add("swiping");
      front.style.transform = `translateX(${Math.max(dx, -100)}px)`;
    }
    if (dx < -80) run();
  };
  front.onpointerup = front.onpointercancel = front.onpointerleave = reset;
  front.oncontextmenu = (e) => { e.preventDefault(); run(); };
  row.querySelector("[data-delete]")?.addEventListener("click", run);
}
