// The things to try in the guide. Every page says the same in words, so nothing is lost without them.
{
    const data = JSON.parse(document.getElementById("play")?.textContent ?? "{}"), quiet = matchMedia("(prefers-reduced-motion: reduce)")
    const el = (tag, cls, ...kids) => { const e = document.createElement(tag); if (cls) e.className = cls; e.append(...kids); return e }
    const drawn = html => { const t = document.createElement("template"); t.innerHTML = html; return t.content }   // only for what make.py wrote
    const button = (cls, text, f, sign) => { const b = el("button", cls); b.type = "button"; if (sign) b.append(drawn(sign)); b.append(text); b.addEventListener("click", f); return b }
    const wait = ms => new Promise(r => setTimeout(r, quiet.matches ? 0 : ms)), only = (l, b) => { for (const x of l.children) x.setAttribute("aria-pressed", x === b) }
    const start = (e, title, text) => { e.append(el(e.closest(".half, .front") ? "h2" : "h3", "", title), el("p", "", text)) }
    const plain = s => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")

    // For those who go looking
    const ships = [["TARDIS", "It's bigger on the inside, so allow time to find the keyboard", "", "", "Esc"], ["Death Star", "It's at the end of the trench, and only two metres wide", "", "", "Del"], ["Millennium Falcon", "If nothing happens, hit the panel and try again", "", "", "F12"], ["USS Enterprise", "Make it so", "", "", "Enter"],
        ["HAL 9000", "I'm afraid I can't let you do that, Dave", "", "", "F9"], ["Nostromo", "Don't let the cat out while it starts", "", "", "F8"], ["DeLorean", "Wait until you reach 88 miles per hour", "", "", "F8+8"], ["Heart of Gold", "Press it, and probably something else happens", "", "", "F4+2"]]
    const replies = [[/pod bay doors/, "I'm sorry, Dave. I'm afraid I can't do that.", "no"], [/^(make it so|engage)$/, "✓ Warp 9, Captain", "ok"], [/^hello there$/, "General Kenobi!"], [/^(nightboot )?add skynet/, "✗ Skynet would rather add you", "no"], [/^(nightboot )?add (jarvis|friday)/, "✗ That one only runs in a very expensive suit", "no"], [/^(nightboot )?remove hal/, "Just what do you think you're doing, Dave?", "no"],
        [/^(42|what is the (answer|meaning).*)$/, "Yes, but what was the question?"], [/use the force/, "✓ The drive is ejecting itself. Impressive.", "ok"], [/^beam me up/, "✗ No transporter found. Try a USB port", "no"], [/^(there is no spoon|follow the white rabbit)$/, "Wake up, Neo. Your download has finished."], [/^exterminate$/, "✗ That's what nightboot setup is for, and it asks first", "no"], [/^(live long and prosper|🖖)$/, "🖖"], [/^so say we all$/, "So say we all."]]

    const things = {
        // Which system: a kind, then what matters, then the guide's own answer
        choose(e) {
            start(e, "Help me pick", "Two quick questions."); const kinds = el("div", "chips"), needs = el("div", "chips"), out = el("div"); out.setAttribute("role", "status"); e.append(kinds, needs, out)
            for (const k of data.choose) { const b = button("chip", k.title, () => { only(kinds, b); out.replaceChildren(); needs.replaceChildren(...k.rows.map((r, i) => { const n = button("chip pop", r.need, () => { only(needs, n); const a = el("div", "answer pop"); if (r.signs.length) { const s = el("div", "signs"); for (const x of r.signs) s.append(el("span", "", drawn(x))); a.append(s) }; const p = el("p"); p.append(drawn(r.text)); a.append(p); out.replaceChildren(a) }); n.style.animationDelay = i * 45 + "ms"; return n })) }, k.icon); kinds.append(b) }
        },
        // Which key: type or choose a make and see it being pressed
        keys(e) {
            const left = el("div"), cap = el("div", "cap"), box = el("input"), makes = el("div", "makes"); e.classList.add("finder"); cap.setAttribute("role", "status"); box.type = "search"; box.placeholder = "Dell, ASUS, Steam Deck…"; box.setAttribute("aria-label", "The make of your computer"); box.autocomplete = "off"
            left.append(el(e.closest(".front") ? "h2" : "h3", "", "Which key opens the boot menu?"), el("p", "", "Type the make of your computer."), box, makes); left.firstChild.style.cssText = "font: 650 23px/1.2 Saira, sans-serif; margin: 0"; left.children[1].style.color = "var(--mid)"; e.append(left, cap)
            const show = r => { const row = el("div", "caps-row pop"); r[4].split(",").forEach((step, n) => { if (n) row.append("then"); step.split("+").forEach((k, i) => { if (i) row.append("+"); row.append(el("span", "bigkey" + (k.length > 4 ? " long" : ""), k)) }) }); const p = el("p", "", el("b", "", r[0]), document.createElement("br"), r[1] + "."); if (r[3]) p.append(document.createElement("br"), `BIOS settings: ${r[3]}`); cap.replaceChildren(row, p) }
            const find = q => { const w = plain(q).trim(), l = [...data.keys, ...(w.length > 2 ? ships : [])].filter(r => plain(r[0]).includes(w)); return [...l.filter(r => plain(r[0]).startsWith(w)), ...l] }
            const list = () => { const l = [...new Set(box.value.trim() ? find(box.value) : data.usual.map(n => data.keys.find(r => r[0] === n)))].slice(0, 6); makes.replaceChildren(...l.map(r => { const b = button("chip", r[0], () => { show(r); only(makes, b) }); if (box.value.trim() && r[2]) b.append(el("small", "", r[2])); return b })); if (box.value.trim()) l[0] ? show(l[0]) : cap.replaceChildren(el("p", "", "That make isn't listed. Try F12, F11, F10, F9, F8, F7 and Esc.")) }
            box.addEventListener("input", list); list(); show(data.keys.find(r => r[0] === data.usual[0]))
        },
        // What fits: sizes are the real ones, give or take
        drive(e) {
            start(e, "What fits on your drive?", "Pick a size, then fill it up."); const sizes = el("div", "chips"), stick = el("div", "stick"), room = el("p", "room"), l = el("div", "chips"); room.setAttribute("role", "status"); e.append(sizes, stick, room, l); let gb = 32, on = []
            const used = () => on.reduce((n, s) => n + s.gb, 0), usable = () => gb * .98   // the boot menu and the way drives are counted take a little
            const show = () => { stick.replaceChildren(...on.map(s => { const x = el("span", "", drawn(s.sign)); x.style.flex = `0 0 calc(${s.gb / usable() * 100}% - 4px)`; x.title = s.name; return x })); const left = usable() - used(); room.replaceChildren(el("span", "", on.length ? `${on.length} ${on.length === 1 ? "system" : "systems"}, about ${Math.round(used())} GB${Math.round(used()) === 42 ? ". Don't panic" : ""}` : "Nothing on it yet"), el("span", "", `About ${Math.max(0, Math.floor(left))} GB left`)); [...l.children].forEach((b, i) => b.setAttribute("aria-pressed", on.includes(data.fits[i]))) }
            const full = s => { stick.classList.remove("full"); void stick.offsetWidth; stick.classList.add("full"); room.replaceChildren(`${s} doesn't fit. Take something off, or pick a bigger drive.`) }
            for (const n of [16, 32, 64, 128]) { const b = button("chip", n + " GB", () => { const was = gb; gb = n; if (used() > usable()) { gb = was; full("All of that") } else { stick.classList.remove("full"); only(sizes, b); show() } }); b.setAttribute("aria-pressed", n === gb); sizes.append(b) }
            for (const s of data.fits) { const b = button("chip", s.name, () => { if (on.includes(s)) on = on.filter(x => x !== s); else if (used() + s.gb > usable()) return full(s.name); else on.push(s); stick.classList.remove("full"); show() }, s.sign); b.append(el("small", "", s.gb < 1 ? "under 1 GB" : `${Math.round(s.gb)} GB`)); l.append(b) }
            show()
        },
        // Secure Boot, screen by screen. A wrong turn says so and nothing breaks
        secure(e) {
            start(e, "Practise it first", "These blue screens look worse than they are. Click through them here, and the real ones won't surprise you."); const mok = el("div", "mok"), coach = el("p", "coach"); coach.setAttribute("role", "status"); e.append(mok, coach)
            const say = (n, t) => coach.replaceChildren(el("b", "", n), t)
            const screens = [
                ["Verification failed: (0x1A) Security Violation", "1", "The PC doesn't know the boot menu yet. Choose OK.", ["OK"], 0],
                ["Press any key to perform MOK management", "1", "You get ten seconds for this on a real PC. Press a key, or click here.", ["Press any key"], 0],
                ["Perform MOK management", "2", "Choose Enroll key from disk.", ["Continue boot", "Enroll key from disk", "Enroll hash from disk"], 1],
                ["Select Key", "3", "The key is on the part of the drive called VTOYEFI.", ["VTOYEFI", "Another disk"], 0],
                ["Select Key", "3", "This is the key. Its name tells you to choose it.", ["EFI/", "ENROLL_THIS_KEY_IN_MOKMANAGER.cer", "grub/"], 1],
                ["Enroll MOK", "4", "Choose Continue.", ["View key 0", "Continue"], 1],
                ["Enroll the key(s)?", "4", "Choose Yes.", ["No", "Yes"], 1],
                ["Perform MOK management", "4", "All that's left is Reboot.", ["Reboot", "Enroll key from disk"], 0]]
            const show = (i, focus) => {
                if (i === screens.length) { mok.classList.add("off"); mok.replaceChildren(el("p", "pop", "The PC restarts and trusts the drive from now on.")); say("✓", "That's all of it. You only do this once on each computer."); coach.append(button("plain", "Go again", () => show(0, true))); return }
                const [title, n, hint, l, right] = screens[i], box = el("div", "box", el("p", "", title)); mok.classList.remove("off"); say(n, hint)
                l.forEach((t, k) => box.append(button(l.length === 1 ? "mid" : "", t, () => k === right ? show(i + 1, true) : say("!", `Not that one. ${hint}`)))); mok.replaceChildren(box); if (focus) box.querySelector("button").focus({ preventScroll: true })
            }; show(0)
            mok.addEventListener("keydown", x => { const l = [...mok.querySelectorAll("button")], i = l.indexOf(document.activeElement), d = { ArrowDown: 1, ArrowUp: -1 }[x.key]; if (d && l.length) { x.preventDefault(); l[(i + d + l.length) % l.length].focus() } })
        },
        // A make-believe Terminal
        terminal(e) {
            start(e, "Have a go", "Type a command or choose one. It's only pretend, so you can't break anything."); const out = el("div", "out"), form = el("form"), box = el("input"), l = el("div", "chips"), bar = el("div", "bar", el("i"), el("i"), el("i")); box.setAttribute("aria-label", "Command"); box.autocomplete = "off"; box.autocapitalize = "off"; box.spellcheck = false; out.setAttribute("role", "log"); form.append("$", box); e.append(el("div", "term", bar, out, form), l)
            const on = new Map([["ubuntu", "Ubuntu"], ["kali", "Kali Linux"]]), print = (t, c) => { out.append(el("span", c ?? "", t + "\n")); out.scrollTop = out.scrollHeight }; let busy = false, past = [], back = 0
            const help = [["add NAME...", "Download systems onto the drive"], ["update", "Bring everything up to date"], ["list", "What is on the drive"], ["remove NAME", "Take a system off the drive"], ["eject", "Make the drive safe to unplug"], ["help", "This list"]]
            async function run(line) {
                if (busy) return; busy = true; print("$ " + line, "dim"); let [first, ...rest] = line.trim().toLowerCase().split(/\s+/); if (first === "nightboot") [first, ...rest] = rest; first = (first ?? "help").replace(/^\//, "") || "help"
                const egg = replies.find(r => r[0].test(line.trim().toLowerCase()))
                if (egg) { await wait(500); print(egg[1], egg[2]) }
                else if (first === "help") for (const [a, b] of help) print("  " + ("nightboot " + a).padEnd(25) + b)
                else if (first === "list") { if (on.size) for (const n of on.values()) print("  " + n); else print("  Nothing yet") }
                else if (first === "add" && rest.length) for (const r of rest) { const id = r.split("@")[0], n = data.names[id]; if (!n) { print(`✗ There is no system called ${r}`, "no"); continue }; if (on.has(id)) { print(`${n} is already on the drive`); continue }; const p = el("span"); out.append(p); for (let i = 0; i <= 20; i++) { p.textContent = `${n}  ${"█".repeat(i)}${"░".repeat(20 - i)}  ${i * 5}%\n`; out.scrollTop = out.scrollHeight; await wait(45) }; on.set(id, n); print(`✓ ${n} is on the drive`, "ok") }
                else if (first === "remove" && on.has(rest[0])) { print(`✓ ${on.get(rest[0])} is off the drive`, "ok"); on.delete(rest[0]) }
                else if (first === "update") { for (const n of on.values()) { await wait(320); print(`✓ ${n} is up to date`, "ok") } }
                else if (first === "eject") { await wait(400); print("✓ Safe to unplug", "ok") }
                else if (first === "sudo") print("Nice try.", "no")
                else print(`✗ Try nightboot help`, "no")
                busy = false
            }
            form.addEventListener("submit", x => { x.preventDefault(); if (busy || !box.value.trim()) return; past.push(box.value); back = past.length; run(box.value); box.value = "" })
            box.addEventListener("keydown", x => { if (x.key === "ArrowUp" && back > 0) { x.preventDefault(); box.value = past[--back] } else if (x.key === "ArrowDown") { back = Math.min(past.length, back + 1); box.value = past[back] ?? "" } })
            for (const c of ["nightboot list", "nightboot add mint tails", "nightboot update", "nightboot eject"]) l.append(button("chip", c, () => run(c))); print("Nightboot in your terminal. Type nightboot help for the commands.", "dim")
        },
        // Who says what when a computer starts from the network
        network(e) {
            start(e, "What happens on the wire", "A computer with no USB drive asks your Mac for help."); const mac = el("div", "face", drawn(data.icons.mac)), pc = el("div", "face dark"), cable = el("div", "cable"), talk = el("div", "talk"), wire = el("div", "wire", el("div", "box", mac, "Your Mac"), el("div", "box", pc, "The other computer"), cable), foot = el("div", "chips"); talk.setAttribute("role", "status"); e.append(wire, talk, foot); let turn = 0
            const flow = way => { cable.className = "cable" + (way === "back" ? " back" : ""); cable.replaceChildren(...(way ? [el("i"), el("i"), el("i")] : [])) }, line = (who, t) => talk.append(el("p", who + " pop", t))
            const first = () => { pc.className = "face dark"; pc.replaceChildren(el("p", "", "No drive found")); talk.replaceChildren(); flow(); foot.replaceChildren(button("big-button", "Switch the computer on", go)) }
            async function go() {
                const mine = ++turn, on = () => mine === turn; foot.replaceChildren(); pc.replaceChildren(el("p", "", "Starting…")); flow("back"); line("pc", "Hello? Is anyone there? I haven't got a drive."); await wait(1500); if (!on()) return
                flow("out"); line("mac", "I'm here. Have a menu, and pick what you'd like."); await wait(1500); if (!on()) return
                flow(); pc.className = "face"; pc.replaceChildren(drawn(data.icons.menu)); foot.replaceChildren(...data.serves.map(s => button("chip pop", s.name, async () => {
                    foot.replaceChildren(); flow("back"); line("pc", `${s.name}, please.`); await wait(1000); if (!on()) return; flow("out"); line("mac", "Coming right up."); await wait(1700); if (!on()) return
                    flow(); const x = drawn(s.sign); pc.replaceChildren(x); pc.firstElementChild.classList.add("pop"); line("pc", "It's running, and I never needed a USB drive."); foot.replaceChildren(button("plain", "Play it again", first))
                }, s.sign)))
            }; first()
        },
        themes(e) { start(e, "Try them on", "Pick a theme and this site changes with it, pictures too."); e.append(el("div", "looks big")) },
        // Folds sorted by where it goes wrong
        trouble(e) {
            start(e, "Where does it go wrong?", "Pick the closest one and the list below gets shorter."); const l = el("div", "chips"), folds = [...document.querySelectorAll(".folds details")]; e.append(l)
            for (const k of [{ name: "Show everything" }, ...data.trouble]) { const b = button("chip", k.name, () => { only(l, b); for (const d of folds) { d.hidden = k.ids ? !k.ids.includes(d.id) : false; if (!d.hidden) { d.classList.remove("pop"); void d.offsetWidth; d.classList.add("pop") } } }, k.icon); b.setAttribute("aria-pressed", !k.ids); l.append(b) }
            const back = () => { if (location.hash && folds.some(d => "#" + d.id === location.hash && d.hidden)) l.firstChild.click() }; addEventListener("hashchange", back)
        }
    }
    for (const e of document.querySelectorAll(".play[data-play]")) things[e.dataset.play]?.(e)

    // Pictures open large
    for (const i of document.querySelectorAll("#main .shot")) i.addEventListener("click", () => { const d = el("dialog", "zoom"), big = el("img"); big.src = i.currentSrc || i.src; big.alt = i.alt; d.append(big); document.body.append(d); d.addEventListener("click", () => d.close()); d.addEventListener("close", () => d.remove()); d.showModal() })

    // The drawer remembers where somebody has been
    const read = () => { try { return JSON.parse(localStorage.getItem("been")) ?? [] } catch { return [] } }, here = document.body.dataset.topic; let been = read()
    if (here && !been.includes(here)) { been.push(here); try { localStorage.setItem("been", JSON.stringify(been)) } catch {} }
    for (const a of document.querySelectorAll(".plugs a")) if (been.includes(a.dataset.id)) { a.classList.add("been"); a.title = "You've read this one" }
}
