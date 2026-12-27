document.addEventListener("DOMContentLoaded", () => {
    const search = document.getElementById("wikiSearch");
    const sections = [...document.querySelectorAll(".wiki-section")];
    const links = [...document.querySelectorAll(".wiki-sidebar a")];

    // Search functionality
    if (search) {
        search.addEventListener("input", () => {
            const query = search.value.trim().toLowerCase();

            sections.forEach((section) => {
                const matches = !query || section.textContent.toLowerCase().includes(query);
                section.classList.toggle("wiki-filtered", !matches);
            });

            const found = sections.filter((s) => !s.classList.contains("wiki-filtered")).length;
            const status = document.getElementById("searchStatus");
            status.textContent = !query ? "" : found ? `${found} of ${sections.length} sections match` : "No sections on this page match. Try another word.";
        });
    }

    // Scroll spy for sidebar active links
    const updateActiveLink = () => {
        const visibleSections = sections.filter((section) => !section.classList.contains("wiki-filtered"));
        
        const current = visibleSections.reduce((active, section) => {
            const sectionTop = section.getBoundingClientRect().top;
            if (sectionTop <= 130 && (!active || sectionTop > active.getBoundingClientRect().top)) {
                return section;
            }
            return active;
        }, null);

        links.forEach((link) => {
            let matches = false;
            if (current) {
                const targetId = link.hash.substring(1);
                // Check if the section itself or any element inside it matches the sidebar link hash
                const hasId = current.id === targetId || current.querySelector(`#${CSS.escape(targetId)}`);
                matches = Boolean(hasId);
            }
            link.classList.toggle("active", matches);
        });
    };

    if (sections.length && links.length) {
        window.addEventListener("scroll", updateActiveLink, { passive: true });
        updateActiveLink();
    }

    // "/" focuses search
    document.addEventListener("keydown", (e) => {
        if (e.key === "/" && search && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) {
            e.preventDefault();
            search.focus();
        }
    });

    // "On this page" list
    const headings = [...document.querySelectorAll(".wiki-main h2[id]")];
    const toc = document.getElementById("toc");
    if (toc && headings.length > 1) {
        toc.innerHTML = '<h2>On this page</h2><ul class="toc"></ul>';
        headings.forEach((h) => {
            const a = Object.assign(document.createElement("a"), { href: `#${h.id}`, textContent: h.textContent });
            const li = document.createElement("li");
            li.append(a);
            toc.lastChild.append(li);
        });
    }

    // Copy buttons on code blocks
    document.querySelectorAll(".wiki-main pre").forEach((pre) => {
        const wrap = Object.assign(document.createElement("div"), { className: "code-wrap" });
        const button = Object.assign(document.createElement("button"), { type: "button", className: "btn btn-secondary btn-sm copy-code", textContent: "Copy" });
        pre.tabIndex = 0;
        pre.before(wrap);
        wrap.append(pre, button);
        button.addEventListener("click", async () => {
            try {
                await navigator.clipboard.writeText(pre.textContent);
                button.textContent = "Copied";
            } catch {
                button.textContent = "Copy blocked";
            }
            setTimeout(() => (button.textContent = "Copy"), 1600);
        });
    });

    // Click a screenshot to enlarge it
    const shots = document.querySelectorAll(".wiki-shot");
    if (shots.length) {
        document.body.insertAdjacentHTML("beforeend", '<div class="modal fade" id="shotModal" tabindex="-1" aria-label="Enlarged screenshot" aria-hidden="true"><div class="modal-dialog modal-xl modal-dialog-centered"><div class="modal-content"><div class="modal-header"><p class="modal-title"></p><button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button></div><div class="modal-body text-center"><img class="img-fluid" alt=""></div></div></div></div>');
        const box = document.getElementById("shotModal");
        shots.forEach((shot) => {
            shot.tabIndex = 0;
            shot.setAttribute("role", "button");
            const open = () => {
                box.querySelector("img").src = shot.src;
                box.querySelector("img").alt = shot.alt;
                box.querySelector(".modal-title").textContent = shot.alt;
                bootstrap.Modal.getOrCreateInstance(box).show();
            };
            shot.addEventListener("click", open);
            shot.addEventListener("keydown", (e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), open()));
        });
    }

    // Search headings across every wiki page
    const results = document.getElementById("wikiResults");
    search?.addEventListener("input", () => {
        const q = search.value.trim().toLowerCase();
        const hits = q.length < 2 ? [] : (window.WIKI_INDEX || []).filter((e) => e[0].toLowerCase().includes(q)).slice(0, 8);
        results.replaceChildren(...hits.map(([title, page, url]) => {
            const a = Object.assign(document.createElement("a"), { href: url, textContent: title, className: "list-group-item list-group-item-action" });
            a.append(Object.assign(document.createElement("small"), { textContent: page }));
            return a;
        }));
        results.hidden = !hits.length;
    });
});
