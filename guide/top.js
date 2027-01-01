// The guide's first page. Plug a character into the laptop, or choose from its menu, and it starts up and opens that topic. Without this there is still the menu and the drawer, as ordinary links.
{
    const $ = s => document.querySelector(s), calm = matchMedia("(prefers-reduced-motion: reduce)"), topics = JSON.parse($("#den").textContent), picks = [...document.querySelectorAll(".picks a")], field = $(".glass input"), power = $(".power"), rows = [...document.querySelectorAll(".row")]
    const draw = (kind, mouth) => { const k = cast.kinds[kind]; return `<svg viewBox="${-k.w / 2} ${-k.h / 2} ${k.w} ${k.h}" aria-hidden="true">${k.draw(mouth)}</svg>` }
    let timers = []; const later = (f, ms) => timers.push(setTimeout(f, ms)), stop = () => { timers.forEach(clearTimeout); timers = [] }

    // The laptop starts up, then the page opens
    function boot(to, title, kind, colour) {
        stop(); if (calm.matches) { location.href = to; return }
        power.className = "power " + colour; power.innerHTML = draw(kind, "o") + "<b></b><i></i>"; power.querySelector("b").textContent = title; power.hidden = false; later(() => { location.href = to }, 850)
    }
    addEventListener("pageshow", e => { if (e.persisted) { stop(); power.hidden = true; for (const t of things) { t.style.transform = t.style.opacity = "" } } })   // back again, with the page as it was left
    const plainly = e => e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey
    $(".glass").addEventListener("click", e => { const a = e.target.closest("a"); if (!a || !plainly(e)) return; const t = topics[a.getAttribute("href").replace(/^\.\//, "").split("/")[0]]; if (t) { e.preventDefault(); boot(a.href, ...t) } })

    // Up, down and Enter, as in a real boot menu
    let on = picks.findIndex(a => a.classList.contains("on")); const choose = i => { on = (i + picks.length) % picks.length; picks.forEach((a, n) => a.classList.toggle("on", n === on)) }
    picks.forEach((a, i) => { a.addEventListener("pointerenter", () => choose(i)); a.addEventListener("focus", () => choose(i)) })
    const arrow = e => ({ ArrowDown: 1, ArrowUp: -1 })[e.key]
    $(".picks").addEventListener("keydown", e => { if (arrow(e)) { e.preventDefault(); choose(on + arrow(e)); picks[on].focus() } })
    field.addEventListener("keydown", e => { if (field.value.trim() || !arrow(e) && e.key !== "Enter") return; e.preventDefault(); e.stopPropagation(); arrow(e) ? choose(on + arrow(e)) : picks[on].click() })

    // The ones on the desk: what each is, its size and face, and what it opens
    const things = [["floppy", 1, "o", "troubleshooting", "amber"], ["usb", 1.25, "smile", "getting-started", "violet"], ["bin", 1.1, "flat", "installing-and-updating", "teal", "#removing-nightboot", "Removing Nightboot"], ["sd", 1.2, "o", "raspberry-pi", "coral"], ["cd", 1.1, "", "choosing-a-system", "pink"], ["drive", 1.05, "flat", "installing-and-updating", "blue"]].map(([kind, size, mouth, slug, colour, at = "", name = topics[slug][0]], n) => {
        const a = document.createElement("a"), words = document.createElement("span"); a.className = "thing"; a.href = slug + "/" + at; a.draggable = false; a.style.cssText = `--c:${cast.colours[colour]};--w:${cast.kinds[kind].w * size}px;--d:${-Math.random() * 5}s`; a.innerHTML = draw(kind, mouth); words.textContent = name; a.append(words); rows[n < 3 ? 0 : 1].append(a)
        let from, x = 0, y = 0, dragged = false
        const drop = () => { from = null; a.classList.remove("held") }, home = () => { x = y = 0; a.style.transform = "" }
        function plug() {
            if (calm.matches) return boot(a.href)
            const r = a.getBoundingClientRect(), l = $(".lid").getBoundingClientRect(), side = n < 3 ? l.left : l.right
            a.style.transform = `translate(${side - r.left - r.width / 2 + x}px, ${l.bottom - 60 - r.top - r.height / 2 + y}px) scale(.45)`; stop(); later(() => { a.style.opacity = 0; boot(a.href, name, kind, colour) }, 380)
        }
        a.addEventListener("dragstart", e => e.preventDefault())
        a.addEventListener("pointerdown", e => { if (!plainly(e)) return; from = [e.clientX, e.clientY]; x = y = 0; dragged = false; a.setPointerCapture(e.pointerId) })
        a.addEventListener("pointermove", e => { if (!from) return; x = e.clientX - from[0]; y = e.clientY - from[1]; if (dragged ||= Math.hypot(x, y) > 6) { a.classList.add("held"); a.style.transform = `translate(${x}px, ${y}px)` } })
        a.addEventListener("pointerup", e => { if (!from) return; drop(); if (!dragged) return; const l = $(".lap").getBoundingClientRect(); e.clientX > l.left - 30 && e.clientX < l.right + 30 && e.clientY > l.top && e.clientY < l.bottom + 10 ? plug() : home() })
        a.addEventListener("pointercancel", () => { drop(); home() })
        a.addEventListener("click", e => { if (!plainly(e)) return; e.preventDefault(); if (dragged) { dragged = false; return }; x = y = 0; plug() })
        return a
    })

    // Their names stay off the laptop, off each other and on the page
    function place() {
        const lap = $(".lap").getBoundingClientRect(), wide = document.documentElement.clientWidth
        rows.forEach((row, n) => { const top = row.getBoundingClientRect().top, tallest = Math.min(...[...row.children].map(a => a.getBoundingClientRect().top)), beside = lap.bottom > top + 20
            for (const a of row.children) { const r = a.getBoundingClientRect(), mid = r.left + r.width / 2, half = a.lastChild.offsetWidth / 2 + 8, lo = beside && n ? lap.right - 6 : 0, hi = beside && !n ? lap.left + 6 : wide; a.style.setProperty("--up", r.top - tallest + "px"); a.style.setProperty("--over", Math.max(lo + half - mid, Math.min(0, hi - half - mid)) + "px") } })
    }
    new ResizeObserver(place).observe($(".den")); document.fonts.ready.then(place)

    // Everybody watches the pointer
    const eyes = [...document.querySelectorAll(".den .pupils")]; let at, due
    const look = () => { due = 0; for (const p of eyes) { const r = p.ownerSVGElement.getBoundingClientRect(), a = Math.atan2(at.clientY - r.top - r.height / 2, at.clientX - r.left - r.width / 2); p.setAttribute("transform", `translate(${(Math.cos(a) * 2.6).toFixed(1)} ${(Math.sin(a) * 2.6).toFixed(1)})`) } }
    $(".den").addEventListener("pointermove", e => { at = e; due ||= requestAnimationFrame(look) }, { passive: true })
}
