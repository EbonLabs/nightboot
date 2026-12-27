// Light or dark. It follows the computer until somebody uses the switch, and again once they switch back to what the computer has.
// The colours are one of the app's themes. make.py fills in their names.
// It runs before the page is drawn, so nothing flashes.
{
    const LOOKS = [["nightboot", "Ebon"], ["plum", "Plum"], ["ocean", "Ocean"], ["mint-choc", "Mint Choc"], ["mulled-wine", "Mulled Wine"], ["sunset", "Sunset"], ["lavender", "Lavender"], ["lemon-lime", "Lemon Lime"], ["pine", "Pine"], ["lagoon", "Lagoon"], ["midnight", "Midnight"], ["bubblegum", "Bubblegum"]], site = new URL("..", document.currentScript.src).href
    const root = document.documentElement, system = matchMedia("(prefers-color-scheme: light)"), usual = () => system.matches ? "light" : "dark"
    let chosen = null, look = null
    const read = () => { try { chosen = localStorage.getItem("theme"); look = localStorage.getItem("look") } catch {} }   // some browsers refuse to store anything
    const show = () => {
        const now = chosen === "light" || chosen === "dark" ? chosen : usual(); root.dataset.theme = now
        if (!LOOKS.some(l => l[0] === look)) look = "nightboot"
        root.dataset.look = look
        document.querySelector("meta[name=theme-color]")?.setAttribute("content", getComputedStyle(root).getPropertyValue("--bg").trim() || (now === "light" ? "#f8f7fb" : "#07060c"))
        for (const i of document.querySelectorAll("img[data-pic]")) {   // pictures of the app wear it too
            i.dataset.own ??= i.getAttribute("src"); const to = look === "nightboot" ? i.dataset.own : `${site}images/looks/${look}/${i.dataset.pic}.webp`
            if (i.getAttribute("src") !== to) { i.onerror = () => { i.onerror = null; i.src = i.dataset.own }; i.src = to }
        }
        for (const b of document.querySelectorAll(".look")) b.setAttribute("aria-pressed", b.dataset.id === look)
        for (const b of document.querySelectorAll(".theme")) { b.hidden = false; b.title = now === "light" ? "Switch to dark" : "Switch to light"; b.setAttribute("aria-label", b.title) }
    }
    read(); show(); system.addEventListener("change", show); addEventListener("storage", () => { read(); show() })
    document.addEventListener("DOMContentLoaded", () => {
        for (const l of document.querySelectorAll(".looks")) for (const [id, name] of LOOKS) {   // the big ones on the front page show the theme's picture too
            const b = document.createElement("button"), dot = document.createElement("i"); b.type = "button"; b.className = "look"; b.dataset.id = id
            if (l.classList.contains("big")) dot.innerHTML = `<img class="on-dark" src="${site}guide/art/${id}-small.jpg" alt="" loading="lazy"><img class="on-light" src="${site}guide/art/${id}-light-small.jpg" alt="" loading="lazy">`
            b.append(dot, name); l.append(b)
            b.addEventListener("click", () => { look = id; try { id === "nightboot" ? localStorage.removeItem("look") : localStorage.setItem("look", id) } catch {}; show() })
        }
        for (const p of document.querySelectorAll(".pick")) {
            const b = p.querySelector(".palette"), l = p.querySelector(".looks"), open = on => { l.hidden = !on; b.setAttribute("aria-expanded", on) }; p.hidden = false
            b.addEventListener("click", () => open(l.hidden)); document.addEventListener("click", e => { if (!p.contains(e.target)) open(false) })
            p.addEventListener("keydown", e => { if (e.key === "Escape") { open(false); b.focus() } })
        }
        show()
        for (const b of document.querySelectorAll(".theme")) b.addEventListener("click", () => {
            const next = root.dataset.theme === "light" ? "dark" : "light"; chosen = next === usual() ? null : next
            try { chosen ? localStorage.setItem("theme", chosen) : localStorage.removeItem("theme") } catch {}
            show()
        })
    })
}
