// Search, the key finder and the menu on phones. Everything can be read without them.
const root = document.currentScript.dataset.guide
const plain = s => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[’']/g, "")

// A link to something that is folded away opens it
function unfold() {
    const e = location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1)))
    if (e && e.tagName === "DETAILS") { e.open = true; e.scrollIntoView() }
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
        const at = Math.max(0, plain(r[2]).indexOf(words[0]) - 40), from = at ? r[2].indexOf(" ", at) + 1 : 0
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

const menu = document.querySelector(".side button")
if (menu) { const small = matchMedia("(max-width: 860px)"), fit = () => { menu.hidden = !small.matches }; fit(); small.addEventListener("change", fit)
    menu.addEventListener("click", () => menu.setAttribute("aria-expanded", menu.getAttribute("aria-expanded") !== "true")) }

for (const k of document.querySelectorAll(".keys")) {
    const label = k.querySelector(".find"); if (!label) continue
    const input = label.querySelector("input"), none = k.querySelector(".none"); label.hidden = false
    input.addEventListener("input", () => {
        const q = plain(input.value).trim(); let any = false
        for (const s of k.querySelectorAll("section")) { let some = false; for (const l of s.querySelectorAll("li")) { l.hidden = !plain(l.dataset.make).includes(q); some ||= !l.hidden }; s.hidden = !some; any ||= some }
        none.hidden = any
    })
}
