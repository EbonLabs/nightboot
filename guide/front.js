// The moving sky and the boot menu to try. The page says everything without them.
const calm = matchMedia("(prefers-reduced-motion: reduce)"), space = document.querySelector(".space"), tiles = [...document.querySelectorAll(".tile")], canvas = space.querySelector("canvas"), pen = canvas.getContext("2d")
const phone = matchMedia("(max-width: 720px)")

// Where the hole is in the picture, and how its disc lies, as shares of the width
const HOLE = { x: .7365, y: .272, tilt: -.3, flat: .3 }, COUNT = 9
const bits = tiles.map((e, i) => ({ e, far: .13 + .2 * (i % COUNT) / COUNT, turn: i * 2.4, on: i < COUNT })), rest = bits.filter(b => !b.on)
const stars = Array.from({ length: 130 }, () => ({ x: Math.random(), y: Math.random(), r: .4 + Math.random() * 1.1, p: Math.random() * 6.3, s: .4 + Math.random() * 1.6 })); let comet = null
let wide = 0, last = 0, seen = true, inked = "", ink = ""

function size() { const r = space.getBoundingClientRect(), k = Math.min(devicePixelRatio || 1, 2); wide = r.width; canvas.width = r.width * k; canvas.height = r.height * k; pen.setTransform(k, 0, 0, k, 0, 0) }
function place(b) {
    const X = Math.cos(b.turn) * b.far, Y = Math.sin(b.turn) * b.far * HOLE.flat, front = Math.sin(b.turn), c = Math.cos(HOLE.tilt), s = Math.sin(HOLE.tilt)
    const x = X * c - Y * s, y = X * s + Y * c, near = Math.min(1, (b.far - .075) / .05), born = Math.min(1, (.345 - b.far) / .03)
    const hidden = front < 0 ? Math.max(0, Math.min(1, (Math.hypot(x, y) - .085) / .03)) : 1   // it goes behind the hole
    b.e.style.opacity = Math.max(0, Math.min(near, born) * hidden * (.72 + front * .28)); b.e.style.zIndex = front > 0 ? 2 : 1
    b.e.style.transform = `translate(${(HOLE.x + x) * wide}px, ${(HOLE.y + y) * wide}px) scale(${(.72 + front * .2) * (.35 + .65 * Math.min(1, b.far / .2))}) rotate(${(.13 - Math.min(.13, b.far)) * 400}deg)`
}
function sky(now) {
    const high = wide * 10 / 16, look = document.documentElement.dataset.look + document.documentElement.dataset.theme; pen.clearRect(0, 0, wide, high)
    if (look !== inked) { inked = look; ink = getComputedStyle(document.documentElement).getPropertyValue("--icon") }
    pen.fillStyle = pen.strokeStyle = ink
    for (const s of stars) { pen.globalAlpha = .15 + .45 * (1 + Math.sin(now / 1000 * s.s + s.p)) / 2; pen.beginPath(); pen.arc(s.x * wide, s.y * high, s.r, 0, 7); pen.fill() }
    if (!comet && !calm.matches && Math.random() < .0025) comet = { x: .3 + Math.random() * .5, y: .05 + Math.random() * .2, at: now }
    if (comet) { const t = (now - comet.at) / 900; if (t > 1) comet = null; else { const x = (comet.x - t * .2) * wide, y = (comet.y + t * .07) * wide; pen.globalAlpha = Math.sin(t * 3.14); pen.lineWidth = 1.6; pen.beginPath(); pen.moveTo(x, y); pen.lineTo(x + 60, y - 21); pen.stroke() } }
}
function frame(now) {
    if (!seen || document.hidden || calm.matches) { last = 0; return }
    const dt = last ? Math.min(.05, (now - last) / 1000) : 0; last = now
    for (const b of bits) if (b.on) {
        b.turn += dt * .19 * Math.pow(.2 / b.far, 1.5); b.far -= dt * .0042 * Math.pow(.2 / b.far, 2)   // quicker and closer, until it is gone
        if (b.far < .076) { b.on = false; b.e.style.opacity = 0; rest.push(b); const n = rest.shift(); n.on = true; n.far = .345; n.turn = Math.random() * 6.3 }
        place(b)
    }
    sky(now); requestAnimationFrame(frame)
}
const go = () => { last = 0; if (calm.matches) { for (const b of bits) { if (b.on) place(b); else b.e.style.opacity = 0 }; sky(0) } else requestAnimationFrame(frame) }
size(); for (const b of bits) if (b.on) place(b)
sky(0); go()
new IntersectionObserver(l => { const was = seen; seen = l[0].isIntersecting; if (seen && !was) go() }).observe(space.parentElement)
document.addEventListener("visibilitychange", () => { if (!document.hidden) go() }); calm.addEventListener("change", go); addEventListener("resize", () => { size(); if (calm.matches) go() })
new MutationObserver(() => { if (calm.matches) go() }).observe(document.documentElement, { attributeFilter: ["data-look", "data-theme"] })

// The boot menu
const folders = JSON.parse(document.getElementById("menu").textContent), screen = document.querySelector(".screen"), list = screen.querySelector(".list"), keys = screen.querySelector(".keys"), boot = screen.querySelector(".boot")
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
    const mine = ++run, wait = ms => new Promise(r => setTimeout(r, calm.matches ? 0 : ms)); boot.replaceChildren(); boot.hidden = false
    const say = (t, cls) => { const p = document.createElement("p"); p.textContent = t; if (cls) p.className = cls; boot.append(p); return p }
    const stop = button("button quiet", "Back to the menu", close); boot.append(stop); stop.focus({ preventScroll: true })
    for (const [t, ms] of [[`Loading ${s.name}`, 420], ["Finding a processor", 380], ["Counting the memory twice", 460], ["Dimming the lights", 520]]) {
        const p = say(t + " "); stop.before(p); await wait(ms); if (mine !== run) return
        const ok = document.createElement("span"); ok.className = "ok"; ok.textContent = "OK"; p.append(ok)
    }
    await wait(350); if (mine !== run) return
    stop.before(say(s.says || `${s.name} is raring to go.`, "says"), say("On a real drive it would be starting now. This is only a web page, so your computer is safe."))
    const get = document.createElement("a"); get.className = "button"; get.href = document.querySelector(".hero .button").href; get.textContent = "Get the real thing"; stop.before(get); boot.scrollTop = 9999
}
function close() { run++; boot.hidden = true; list.children[at].focus({ preventScroll: true }) }
list.addEventListener("keydown", e => {
    if (e.key === "ArrowDown") mark(at + 1, true); else if (e.key === "ArrowUp") mark(at - 1, true); else if (e.key === "Home") mark(0, true); else if (e.key === "End") mark(-1, true)
    else if (e.key === "Escape" || e.key === "ArrowLeft") back(); else if (e.key === "ArrowRight" && open === null) list.children[at].click(); else if (e.key === "F6") document.querySelector(".theme").click(); else return
    e.preventDefault()
})
boot.addEventListener("keydown", e => { if (e.key === "Escape") close() })
draw()
