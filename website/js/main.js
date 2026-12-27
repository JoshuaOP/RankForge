document.addEventListener("DOMContentLoaded", () => {
    const nav = document.querySelector(".site-nav");
    const menu = document.getElementById("navLinks");
    const toTop = document.getElementById("toTop");
    const collapse = () => menu && bootstrap.Collapse.getOrCreateInstance(menu, { toggle: false }).hide();

    document.addEventListener("click", (e) => {
        if (menu?.classList.contains("show") && !nav.contains(e.target)) collapse();
    });
    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && menu?.classList.contains("show")) collapse();
    });

    const onScroll = () => {
        nav.classList.toggle("scrolled", window.scrollY > 10);
        if (toTop) toTop.hidden = window.scrollY < 600;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    toTop?.addEventListener("click", () => window.scrollTo({ top: 0 }));

    // Homepage rank ladder (values match the editor's sample ranks.yml)
    const info = document.getElementById("ladderInfo");
    const steps = document.querySelectorAll(".ladder-step");
    steps.forEach((step) => step.addEventListener("click", () => {
        steps.forEach((s) => s.setAttribute("aria-pressed", String(s === step)));
        info.textContent = step.dataset.info;
    }));
});
