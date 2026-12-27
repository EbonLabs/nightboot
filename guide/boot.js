{
// The boot menu to try, on the front page and in the guide
const still = matchMedia("(prefers-reduced-motion: reduce)")
const folders = JSON.parse(document.getElementById("menu").textContent), screen = document.querySelector(".screen"), list = screen.querySelector(".list"), keys = screen.querySelector(".hints"), boot = screen.querySelector(".boot")
let open = null, at = 1, kept = 1, run = 0
const button = (cls, text, f) => { const b = document.createElement("button"); b.type = "button"; b.className = cls; b.innerHTML = text; b.addEventListener("click", f); return b }
function mark(i, focus) { const l = [...list.children]; at = (i + l.length) % l.length; l.forEach((b, n) => { b.classList.toggle("on", n === at); b.tabIndex = n === at ? 0 : -1 }); if (focus) l[at].focus({ preventScroll: true }), l[at].scrollIntoView({ block: "nearest" }) }
function draw(focus) {
    list.replaceChildren(...(open === null ? folders.map((f, i) => row(f.icon, f.name, () => { kept = i; open = i; at = 0; draw(true) })) : folders[open].systems.map(s => row(s.sign, s.name, () => start(s)))))
    keys.replaceChildren(key("↵", open === null ? "Open" : "Boot", () => list.children[at].click()), ...(open === null ? [] : [key("Esc", "Back", back)]), key("F6", "Light/Dark", () => document.querySelector(".theme").click())); mark(at, focus)
}
function row(sign, name, f) { const b = button("item", sign, f), s = document.createElement("span"); s.textContent = name; b.append(s); b.addEventListener("pointermove", () => { if (!b.classList.contains("on")) mark([...list.children].indexOf(b)) }); return b }
function key(k, what, f) { return button("", `<kbd>${k}</kbd>${what}`, f) }
function back() { if (open !== null) { open = null; at = kept; draw(true) } }
async function start(s) {
    const mine = ++run, wait = ms => new Promise(r => setTimeout(r, still.matches ? 0 : ms)); boot.replaceChildren(); boot.hidden = false
    const say = (t, cls) => { const p = document.createElement("p"); p.textContent = t; if (cls) p.className = cls; boot.append(p); return p }
    const stop = button("button quiet", "Back to the menu", close); boot.append(stop); stop.focus({ preventScroll: true })
    const odd = ["Reversing the polarity", "Charging the flux capacitor", "Checking for sandworms", "Asking HAL nicely", "Raising the shields", "Checking the drive for tribbles", "Making the jump to hyperspace", "Counting four lights", "Packing a towel"]
    for (const [t, ms] of [[`Loading ${s.name}`, 420], ["Finding a processor", 380], ["Counting the memory twice", 460], [odd[run % odd.length], 620]]) {
        const p = say(t + " "); stop.before(p); await wait(ms); if (mine !== run) return
        const ok = document.createElement("span"); ok.className = "ok"; ok.textContent = "OK"; p.append(ok)
    }
    await wait(350); if (mine !== run) return
    stop.before(say(s.says || `${s.name} is raring to go.`, "says"), say("On a real drive it would be starting now. This is only a web page, so your computer is safe."))
    const get = document.createElement("a"); get.className = "button"; get.href = "https://github.com/EbonLabs/ELR-Nightboot/releases/latest/download/Nightboot.dmg"; get.textContent = "Get the real thing"; stop.before(get); boot.scrollTop = 9999
}
function close() { run++; boot.hidden = true; list.children[at].focus({ preventScroll: true }) }
list.addEventListener("keydown", e => {
    if (e.key === "ArrowDown") mark(at + 1, true); else if (e.key === "ArrowUp") mark(at - 1, true); else if (e.key === "Home") mark(0, true); else if (e.key === "End") mark(-1, true)
    else if (e.key === "Escape" || e.key === "ArrowLeft") back(); else if (e.key === "ArrowRight" && open === null) list.children[at].click(); else if (e.key === "F6") document.querySelector(".theme").click(); else return
    e.preventDefault()
})
boot.addEventListener("keydown", e => { if (e.key === "Escape") close() })
draw()
}
