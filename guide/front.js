// The systems that go round the black hole, and what happens to anything thrown into it. The stars and the characters are in /shared/banner.js. The page says everything without them.
{
    const calm = matchMedia("(prefers-reduced-motion: reduce)"), $ = s => document.querySelector(s), hero = $(".hero"), space = $(".space"), says = $("#says"), tiles = [...document.querySelectorAll(".tile")]
    // Where the hole is in the picture, and how its disc lies, as shares of the width
    const HOLE = { x: .7365, y: .272, tilt: -.3, flat: .3 }, COUNT = 9, FAR = .3
    const bits = tiles.map((e, i) => ({ e, far: .12 + .17 * (i % COUNT) / COUNT, turn: i * 2.4, on: i < COUNT })), rest = bits.filter(b => !b.on)
    let wide = 0, fall = 0
    function place(b) {
        const X = Math.cos(b.turn) * b.far, Y = Math.sin(b.turn) * b.far * HOLE.flat, front = Math.sin(b.turn), c = Math.cos(HOLE.tilt), s = Math.sin(HOLE.tilt)
        const x = X * c - Y * s, y = X * s + Y * c, near = Math.min(1, (b.far - .075) / .05), born = Math.min(1, (FAR - b.far) / .03)
        const hidden = front < 0 ? Math.max(0, Math.min(1, (Math.hypot(x, y) - .085) / .03)) : 1   // it goes behind the hole
        b.e.style.opacity = Math.max(0, Math.min(near, born) * hidden * (.72 + front * .28)); b.e.style.zIndex = front > 0 ? 2 : 1
        b.e.style.transform = `translate(${(HOLE.x + x) * wide}px, ${(HOLE.y + y) * wide}px) scale(${(.72 + front * .2) * (.35 + .65 * Math.min(1, b.far / .2))}) rotate(${(.13 - Math.min(.13, b.far)) * 400}deg)`
    }
    function tick(t) {
        const pull = fall > 0 ? 14 : 1; fall -= t
        for (const b of bits) if (b.on) {
            b.turn += t * .19 * Math.pow(.2 / b.far, 1.5); b.far -= t * .0042 * pull * Math.pow(.2 / b.far, 2)   // quicker and closer, until it is gone
            if (b.far < .076) { b.on = false; b.e.style.opacity = 0; rest.push(b); const n = rest.shift(); n.on = true; n.far = FAR; n.turn = Math.random() * 6.3 }
            place(b)
        }
    }
    const show = () => { wide = space.offsetWidth; for (const b of bits) b.on ? place(b) : b.e.style.opacity = 0 }; show(); addEventListener("resize", show)
    const hole = () => [space.offsetLeft + HOLE.x * wide, space.offsetTop + HOLE.y * wide]

    // Round and round and in. It comes back, as somebody always has a backup
    const gone = { usb: "More than 120 systems, gone", sd: "There go the cat photos", floppy: "1.44 MB. It didn't even notice", cd: "It likes the old stuff", drive: "Ejected. Very properly", laptop: "Updating. Time left: 51 years", bin: "Who bins the bin?" }
    const back = ["Luckily, there was a backup. Another?", "It's back, and it's a bit longer now", "That little detour cost you 51 years."]; let n = 0
    async function go(s, { glide, wait, rand, feel, free, rush }) {
        const [x, y] = hole(), from = Math.atan2(s.y - y, s.x - x), far = Math.hypot(s.x - x, s.y - y), r = s.r; s.el.classList.add("over"); fall = 1.2
        await glide(s, { x, y, z: .04 }, 1300, (s, k) => { const e = k * k, a = from + e * 7, d = far * (1 - e); s.x = x + Math.cos(a) * d; s.y = y + Math.sin(a) * d * (1 - .45 * Math.sin(k * Math.PI)); s.r = r + e * 620; s.z = Math.max(.04, 1 - e) })
        s.el.style.opacity = 0; says.textContent = gone[s.kind]; rush(); await wait(2600); Object.assign(s, { x, y, z: .04 }); s.el.style.opacity = ""; feel(s, "o"); says.textContent = back[n++ % back.length]
        const way = Math.random() < .5 ? -1 : 1; await glide(s, { x: x + way * 130, y: y - 40, z: 1, r: s.r + way * 200 }, 420); free(s, way * rand(420, 620), -rand(60, 200), way * rand(90, 200))
    }
    const { violet, pink, teal, amber, blue, coral } = cast.colours, tight = () => innerWidth < 1100   // no room beside the words, so they stay below
    banner({ tick, phone: 6, narrow: 1100, inks: ["--strong", "--icon"], label: "Throw it into the black hole", suit: s => { says.textContent = s.kind === "floppy" ? "Go on, nobody will miss it" : "Go on, throw it in" },
        near: [["usb", violet, .065, .3, .95, "smile"], ["floppy", pink, .1, .7, 1, "o"], ["laptop", teal, .88, .68, 1, "smile"], ["sd", blue, .27, .8, 1, "flat"], ["cd", coral, .92, .32, 1], ["bin", amber, .76, .88, 1, "o"], ["usb", amber, .06, .5, .9, "o"], ["drive", blue, .17, .93, .95, "smile"], ["usb", pink, .94, .5, .9, "smile"]],
        far: [["usb", teal, .04, .4, .42, "o"], ["laptop", pink, .95, .2, .5, "smile"], ["floppy", blue, .2, .62, .4, "smile"], ["cd", teal, .8, .6, .42], ["sd", coral, .96, .8, .45, "smile"], ["bin", teal, .05, .86, .42, "o"], ["drive", violet, .08, .14, .42, "o"]],
        centre: () => { const [x, y] = hole(); return [x / hero.clientWidth, y / hero.clientHeight] },
        roof: () => { const b = $(".hero .in"); return tight() ? b.offsetTop + b.offsetHeight - 270 : 0 },
        off: () => { const b = $(".hero .in"), high = b.offsetHeight - 290, [x, y] = hole(); return tight() ? [[x, y, 90, 80, .5, .2]] : [[x, b.offsetTop + high / 2 + 20, b.offsetWidth * .53, high * .66, 1.3, .3], [x, y + 20, 200, 150, .6, .2]] },
        into: { at: hole, near: 170, go } })
    hero.addEventListener("click", e => { const b = hero.getBoundingClientRect(), [x, y] = hole(); if (!e.target.closest("a, button, .looks") && Math.hypot(e.clientX - b.left - x, e.clientY - b.top - y) < 85) { fall = 2.6; says.textContent = back[2] } })   // too near, and every system goes in
    if (calm.matches) show()
}
// The newest Windows version, from the list its own updates use. Without an answer the button leads to all the releases
fetch("windows.feed", { cache: "no-cache" }).then(r => r.ok ? r.text() : Promise.reject()).then(t => { const v = JSON.parse(t.slice(t.indexOf("\n"))).versions[0]; if (v.url.startsWith("https://github.com/EbonLabs/nightboot/")) for (const a of document.querySelectorAll("[data-windows]")) a.href = v.url }).catch(() => {})
