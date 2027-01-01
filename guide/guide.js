// Search and the menu on phones. Everything can be read without them.
const root = document.currentScript.dataset.guide
const plain = s => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[’']/g, "")

// Where a word is in the text itself, as the plain one leaves out apostrophes
function place(text, word) { const n = plain(text).indexOf(word); let i = 0, seen = 0; while (seen < n) seen += plain(text[i++]).length; return n < 0 ? 0 : i }

// A link to something that is folded away opens it
function unfold() {
    let id; try { id = decodeURIComponent(location.hash.slice(1)) } catch { return }   // a mangled link, with a stray % in it
    const e = id && document.getElementById(id)
    const fold = e && e.closest("details"); if (fold) { fold.open = true; e.scrollIntoView() }   // or something inside it, such as one key
}
addEventListener("hashchange", unfold); unfold()

const box = document.querySelector(".search"), field = box.querySelector("input"), hits = box.querySelector(".hits")
let list, asked = 0
box.hidden = false
async function search() {
    const words = plain(field.value).split(/\s+/).filter(Boolean), mine = ++asked
    if (!words.length) { hits.hidden = true; return }
    try { list ??= (await (await fetch(root + "search.json")).json()).map(r => ({ r, title: plain(r[0]), all: plain(r.slice(0, 3).join(" ")) })) } catch { return }
    if (mine !== asked) return
    const found = list.filter(x => words.every(w => x.all.includes(w))).sort((a, b) => score(b) - score(a)).slice(0, 12)
    function score(x) { return words.filter(w => x.title.includes(w)).length * 2 + (x.title.startsWith(words[0]) ? 1 : 0) }
    hits.replaceChildren(...found.map(({ r }) => {
        const a = document.createElement("a"), b = document.createElement("b"), s = document.createElement("span"); a.href = root + r[3]; b.textContent = r[0]; a.append(b)
        if (r[1]) { const t = document.createElement("small"); t.textContent = r[1]; a.append(t) }
        const at = Math.max(0, place(r[2], words[0]) - 40), from = at ? r[2].indexOf(" ", at) + 1 : 0
        let bit = r[2].slice(from, from + 130); if (r[2].length > from + 130) bit = bit.replace(/[\s,.:;]*\s\S*$/, "") + "…"   // whole words only
        s.textContent = (from ? "…" : "") + bit; a.append(s); return a
    }))
    if (!found.length) { const p = document.createElement("p"); p.textContent = "Nothing in the guide mentions that. Try one word, such as password, Windows or slow."; hits.append(p) }
    hits.hidden = false; hits.scrollTop = 0
}
field.addEventListener("input", search); field.addEventListener("focus", search)
box.addEventListener("keydown", e => {
    const l = [...hits.querySelectorAll("a")], i = l.indexOf(document.activeElement)
    if (e.key === "Escape") { hits.hidden = true; field.blur() }
    else if (e.key === "Enter" && e.target === field && l[0] && !hits.hidden) l[0].click()
    else if (e.key === "ArrowDown" && l.length) { e.preventDefault(); l[Math.min(i + 1, l.length - 1)].focus() }
    else if (e.key === "ArrowUp" && i >= 0) { e.preventDefault(); (l[i - 1] ?? field).focus() }
})
hits.addEventListener("click", () => { hits.hidden = true })
document.addEventListener("click", e => { if (!box.contains(e.target)) hits.hidden = true })
addEventListener("keydown", e => { if (e.key === "/" && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) { e.preventDefault(); field.focus() } })

// Steps can be ticked off, and stay ticked until the tab is closed
const calm = matchMedia("(prefers-reduced-motion: reduce)")
document.querySelectorAll("main ol").forEach((list, n) => {
    const key = "steps " + location.pathname + " " + n, items = [...list.children]; let did = []
    try { did = JSON.parse(sessionStorage.getItem(key)) ?? [] } catch {}
    const acts = list.classList.contains("acts") && stage(list)   // the steps that are acted out have a big button, and a drive that fills up
    const ticks = items.map((li, i) => {
        const b = document.createElement("button"); b.type = "button"; b.className = "tick"; b.setAttribute("aria-label", `${acts ? "Done that, step" : "Step"} ${i + 1}${acts ? "" : " done"}`); b.title = "Tick this off"; acts ? li.append(b) : li.prepend(b)
        b.addEventListener("click", () => { const on = !did.includes(i); did = on ? [...did, i] : did.filter(x => x !== i); show(); if (on && did.length === items.length) party(b) }); return b
    })
    function show() {
        items.forEach((li, i) => { li.classList.toggle("did", did.includes(i)); ticks[i].setAttribute("aria-pressed", did.includes(i)) })
        try { sessionStorage.setItem(key, JSON.stringify(did)) } catch {}
        if (acts) { ticks.forEach((b, i) => { b.textContent = did.includes(i) ? "Done!" : "Done that" }); acts(did.length, items.length, () => { did = []; show(); list.scrollIntoView(); ticks[0].focus({ preventScroll: true }) }); return }
        const old = list.nextElementSibling?.classList.contains("done") ? list.nextElementSibling : null, all = did.length === items.length
        if (!all) old?.remove()
        else if (!old) { const p = document.createElement("p"), again = document.createElement("button"); p.className = "done"; p.setAttribute("role", "status"); p.append("All done. Nice work!", again); again.type = "button"; again.textContent = "Start again"; again.addEventListener("click", () => { did = []; show(); ticks[0].focus() }); list.after(p) }
    }
    show()
})
function stage(list) {
    const gauge = list.parentNode.querySelector(".gauge"), next = list.parentNode.nextElementSibling, end = next?.classList.contains("end") ? next : null, title = end?.querySelector("h2"), text = end?.querySelector("p"), before = [title?.textContent, text?.textContent]; gauge.hidden = false; if (end) end.hidden = false
    return (n, all, again) => {
        const full = n === all; gauge.querySelector("i").style.width = n / all * 100 + "%"; gauge.firstChild.textContent = `${gauge.dataset.name}: ${full ? "all done!" : `${n} of ${all}`}`
        if (!end) return   // a page with several lists has no party
        end.classList.toggle("party", full); [title.textContent, text.textContent] = full ? [end.dataset.title, end.dataset.text] : before; for (const x of end.querySelectorAll(".confetti, button")) x.remove()
        if (!full) return
        const b = document.createElement("button"); b.type = "button"; b.textContent = "Start again"; b.addEventListener("click", again); text.after(b)
        if (!calm.matches) for (let i = 0; i < 36; i++) { const c = document.createElement("i"); c.className = "confetti"; c.style.cssText = `--x:${Math.random() * 100}%;--t:${-Math.random() * 2.4}s;--c:${["#a78bfa", "#ff7eb6", "#ffb454", "#6cb6ff", "#ff8a70", "#fff"][i % 6]}`; end.append(c) }
    }
}
// The characters in the pictures, and the guests at the party. /shared/cast.js comes after this, and without it the pictures are only emptier
addEventListener("DOMContentLoaded", () => {
    if (typeof cast === "undefined") return
    const draw = (e, kind, mouth) => { const k = cast.kinds[kind]; e.innerHTML = `<svg viewBox="${-k.w / 2} ${-k.h / 2} ${k.w} ${k.h}">${k.draw(mouth)}</svg>` }
    for (const e of document.querySelectorAll("[data-draw]")) draw(e, ...e.dataset.draw.split(" "))
    const guests = document.querySelector(".guests"); if (guests) [["usb", "violet"], ["floppy", "pink"], ["laptop", "amber"], ["sd", "blue"], ["bin", "coral"]].forEach(([kind, colour], n) => { const e = document.createElement("div"); e.className = "thing"; e.style.cssText = `--c:${cast.colours[colour]};--w:${cast.kinds[kind].w}px;--n:${n}`; draw(e, kind, "smile"); guests.append(e) })
    const all = document.querySelector(".ways details"); if (all) { document.addEventListener("click", e => { if (!all.contains(e.target)) all.open = false }); all.addEventListener("keydown", e => { if (e.key === "Escape") { all.open = false; all.firstElementChild.focus() } }) }
})
function party(from) {
    if (calm.matches) return
    const r = from.getBoundingClientRect()
    for (let i = 0; i < 22; i++) {
        const s = document.createElement("i"), a = Math.random() * 2 * Math.PI, d = 50 + Math.random() * 110; s.className = "spark"; s.style.left = r.left + 12 + "px"; s.style.top = r.top + 12 + "px"; document.body.append(s)
        s.animate([{ transform: "none", opacity: 1 }, { transform: `translate(${Math.cos(a) * d}px, ${Math.sin(a) * d + 40}px) scale(.2)`, opacity: 0 }], { duration: 700 + Math.random() * 500, easing: "cubic-bezier(.1, .7, .4, 1)" }).onfinish = () => s.remove()
    }
}
