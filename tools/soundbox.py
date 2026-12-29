"""Sounds and songs from a sentence, on this computer, with the free models of soundbox (now called Mirli, https://github.com/mirli-ai/soundbox).
Nothing here plays anything aloud, and nothing is left running after an answer. Needs Python 3.10 or newer and ffmpeg; no packages.

    python tools/soundbox.py check                                        what stands on this computer, and whether there is room to work now
    python tools/soundbox.py setup [--songs]                              says what it would fetch and how large; fetches only with --yes
    python tools/soundbox.py setup --link FROM                            takes over an installation another game has (no download, no extra disk)

    python tools/soundbox.py sound "a small dog barks twice, dry close recording" out.ogg [--takes 4] [--seconds 4] [--seed 1] [--loop]
    python tools/soundbox.py list ASKS.txt FOLDER                         many at once, one a line:  name | seconds | takes | what is heard
    python tools/soundbox.py music "calm village song, nylon guitar, flute" 60 out.ogg [--bpm 96] [--key "C major"] [--loop] [--takes 2] [--lyrics words.txt]
    python tools/soundbox.py cover tune.wav "solo cello, close recording" out.ogg [--stay 0.15] [--near 1] [--bpm 96] [--key "C major"]

    python tools/soundbox.py measure FILES... [--against REFERENCE]       since nobody here can hear: length, start, loudness, where it lies, flaws
    python tools/soundbox.py finish IN OUT [--cut 0.5 3.2] [--loop] [--peak -3 | --lufs -18] [--low 40] [--keep-silence] [--stereo] [--pitch 1.0]
    python tools/soundbox.py vary IN OUT.ogg --takes 4                    several takes of one sound: a little higher, lower, brighter, duller

    python tools/soundbox.py start | stop                                 the program itself with its page, for whoever wants to try it by hand

How to ask, and what these models are good and bad at: craft/sound.md and craft/music.md."""
import argparse, array, ctypes, glob, json, math, os, random, shutil, subprocess, sys, tempfile, time

HERE = os.path.dirname(os.path.abspath(__file__))
BESIDE = os.path.dirname(os.path.dirname(HERE))                            # the folder Baldr lies in, where the other games are
HOME = os.environ.get("BALDR_SOUNDBOX") or os.path.join(BESIDE, "soundbox-home")
CLONE = os.path.join(BESIDE, "soundbox")                                   # a clean clone of the program, when there is one
REPO = "https://github.com/mirli-ai/soundbox"
PORT = 17555
EFFECTS = dict(family="midashenglm_gen", file="MiDashengLM-Gen-GGUF/midashenglm-gen-q8_0.gguf", id="audiocpp-midashenglm-gen", gb=3.2, card=3.5, memory=4, promise=10,
               licence="Apache 2.0 (its makers add: nothing unlawful, no military use)", what="effects, places, animals")
SONGS = dict(family="ace_step", file="ACE-Step1.5-GGUF/turbo/ace-step-1.5-turbo-q8_0.gguf", id="audiocpp-ace-step", gb=5.8, card=6, memory=4, promise=13,
             licence="MIT", what="songs, 48 kHz stereo; can also play a tune of ours anew")
RATE = 48000


def say(*a):
    try: print(*a, flush=True)
    except OSError: sys.stdout = open(os.devnull, "w")      # the reader has gone (| head)


# ---------------------------------------------------------------- what stands on this computer

def places():
    """Where an installation may lie, best first: a folder with bin/audiocpp/ and models/audiocpp/ in it."""
    b = glob.escape(BESIDE)
    yield HOME
    for n in (".mirli", ".soundbox"): yield os.path.join(os.path.expanduser("~"), n)
    for p in ("*/studios/*/work/mirli", "*/.claude/worktrees/*/studios/*/work/mirli", "*/Sound Director/work/mirli", "*/*/work/mirli"):
        yield from sorted(glob.glob(os.path.join(b, p)))


def engine(home):
    name = "audiocpp_cli.exe" if os.name == "nt" else "audiocpp_cli"
    found = glob.glob(os.path.join(glob.escape(home), "bin", "audiocpp", "*", name)) + glob.glob(os.path.join(glob.escape(home), "bin", "audiocpp", "*", "*", name))
    return max(found, key=os.path.getmtime) if found else None


def weights(home, model):
    p = os.path.join(home, "models", "audiocpp", *model["file"].split("/"))
    return p if os.path.exists(p) else None


def find(model=None):
    """The first installation that has the engine and, when one is asked for, the model."""
    for h in places():
        if engine(h) and (model is None or weights(h, model)): return h
    return None


def program(home):
    """The program's own code (only `start` and `setup` need it)."""
    for p in (os.path.join(home, "soundbox"), os.path.join(os.path.dirname(home), "soundbox"), CLONE):
        if os.path.exists(os.path.join(p, "server", "src", "cli.ts")): return p
    return None


def out_of(*cmd):
    try: return subprocess.run(cmd, capture_output=True, text=True, errors="replace", timeout=20).stdout
    except Exception: return ""


def memory():
    """Gigabytes free: of memory, and of what the system can still promise (the models ask for far more than they use)."""
    if os.name == "nt":
        class M(ctypes.Structure): _fields_ = [("n", ctypes.c_ulong), ("load", ctypes.c_ulong)] + [(k, ctypes.c_ulonglong) for k in ("total", "free", "page", "pagefree", "v", "vf", "x")]
        m = M(); m.n = ctypes.sizeof(m); ctypes.windll.kernel32.GlobalMemoryStatusEx(ctypes.byref(m)); return m.free / 2**30, m.pagefree / 2**30
    try: v = {l.split(":")[0]: int(l.split()[1]) / 2**20 for l in open("/proc/meminfo")}; return v["MemAvailable"], v["MemAvailable"] + v["SwapFree"]
    except Exception: return 99, 99


def card():
    """(name, gigabytes free, how busy in percent) of an NVIDIA card, or None."""
    o = out_of("nvidia-smi", "--query-gpu=name,memory.free,utilization.gpu", "--format=csv,noheader,nounits").strip().splitlines()
    try: n, f, u = [q.strip() for q in o[0].split(",")]; return n, float(f) / 1024, int(u)
    except Exception: return None


def others():
    """Models of someone else at work now. One at a time: two at once have filled a computer of 32 GB (Skargard, 2026-12-29)."""
    o = out_of("tasklist", "/FO", "CSV", "/NH") if os.name == "nt" else out_of("ps", "-eo", "comm")
    return sum("audiocpp" in l.lower() for l in o.splitlines())


def room(model, wait=300):
    """Waits for its turn; ends the program with the reason when there is none."""
    t = time.time(); told = False
    while others():
        if time.time() - t > wait: sys.exit("Another model is still at work on this computer after %d s. Try again later; do not stop what you did not start." % wait)
        if not told: say("another model is at work; waiting for my turn"); told = True
        time.sleep(4)
    free, promise = memory()
    if free < model["memory"] or promise < model["promise"] and shutil.disk_usage(HERE).free < 15 * 2**30:
        sys.exit("Too little memory free: %.1f GB, and %.1f more can be promised; this model wants %d and %d. Close something first." % (free, promise, model["memory"], model["promise"]))
    c = card()
    if c and c[1] < model["card"]: say("note: the card has %.1f GB free and this model wants %.1f; it may fail or be slow" % (c[1], model["card"]))
    if c and c[2] > 60: say("note: the card is busy (%d %%): a game may be running, and it will feel this" % c[2])


def check(a):
    seen = False
    for h in dict.fromkeys(places()):
        e = engine(h)
        if not e and not any(weights(h, m) for m in (EFFECTS, SONGS)): continue
        seen = True; say(h + ("   (Baldr's own)" if h == HOME else "   (another's: used as it lies, nothing in it is changed)"))
        say("  engine   %s" % (os.path.basename(os.path.dirname(e)) if e else "missing"))
        for k, m in (("effects", EFFECTS), ("songs", SONGS)): say("  %-8s %s" % (k, "there: " + m["what"] if weights(h, m) else "missing (%.1f GB)" % m["gb"]))
    if not seen: say("No installation found. `python tools/soundbox.py setup` tells what one takes.")
    f, p = memory(); c = card()
    say("memory   %.1f GB free, %.1f more can be promised (effects want %d and %d, songs %d and %d)" % (f, p, EFFECTS["memory"], EFFECTS["promise"], SONGS["memory"], SONGS["promise"]))
    say("card     " + ("%s, %.1f GB free, %d %% busy" % c if c else "no NVIDIA card seen: it works on others through Vulkan, or slowly on the processor"))
    say("disk     %.0f GB free here" % (shutil.disk_usage(HERE).free / 2**30))
    say("others   %s" % ("%d model(s) at work now: wait for them" % others() if others() else "no other model at work"))
    say("ffmpeg   " + (ff() or "missing"))


def tree(a, b, link):
    """The folder a at b as well: as further names of the same files (no disk used, same drive only), or as copies."""
    n = size = 0
    for d, _, names in os.walk(a):
        to = os.path.join(b, os.path.relpath(d, a)); os.makedirs(to, exist_ok=True)
        for f in names:
            p, q = os.path.join(d, f), os.path.join(to, f)
            if os.path.exists(q): continue
            if link: os.link(p, q)
            else: shutil.copy2(p, q)
            n += 1; size += os.path.getsize(q)
    return n, size


def setup(a):
    if a.link:
        src = os.path.abspath(a.link)
        if not engine(src): sys.exit("No engine in %s: it must hold bin/audiocpp/ and models/audiocpp/." % src)
        same = os.path.splitdrive(src)[0].lower() == os.path.splitdrive(os.path.abspath(HOME))[0].lower()
        say("Takes over %s\n  to %s, %s." % (src, HOME, "as second names of the same files: no disk used, and they stay when the other folder is thrown away" if same else "as copies"))
        if not a.yes: return say("Nothing done yet. Run it again with --yes.")
        for d in ("bin", "models"): say("  %-7s %d files, %.1f GB" % ((d,) + (lambda n, s: (n, s / 2**30))(*tree(os.path.join(src, d), os.path.join(HOME, d), same))))
        return say("Done. `python tools/soundbox.py check` shows it.")
    old = find(); models = [EFFECTS] + ([SONGS] if a.songs else [])
    if old and all(find(m) for m in models) and not a.anew: return say("Nothing to fetch: %s has it all, and is used as it lies.\nTo keep it when that folder goes: python tools/soundbox.py setup --link \"%s\"" % (old, old))
    todo = [m for m in models if not weights(HOME, m)]; code = os.path.exists(os.path.join(HOME, "soundbox", "node_modules")); eng = engine(HOME)
    say("This would put soundbox in %s:" % HOME)
    if not code: say("  the program    about 0.8 GB   from %s (MIT) and its packages from npm" % (CLONE if os.path.isdir(CLONE) else REPO))
    if not eng: say("  the engine     about 1.1 GB   audio.cpp for this computer's card, from its releases on github.com")
    for m in todo: say("  %-14s %.1f GB         from huggingface.co, licence %s" % (m["id"].replace("audiocpp-", ""), m["gb"], m["licence"]))
    need = (0 if code else .8) + (0 if eng else 1.1) + sum(m["gb"] for m in todo); free = shutil.disk_usage(BESIDE).free / 2**30
    say("  in all about %.1f GB; %.0f GB are free. It needs git, Node 22.12 or newer (this computer: %s)." % (need, free, out_of("node", "--version").strip() or "none"))
    if not a.songs: say("  With --songs also the song model, %.1f GB, licence %s." % (SONGS["gb"], SONGS["licence"]))
    if free < need + 10: sys.exit("Too little disk: leave at least 10 GB free beside it.")
    if not a.yes: return say("Nothing fetched yet. Ask the person whose computer this is; after a yes, run it again with --yes.")
    code = os.path.join(HOME, "soundbox"); os.makedirs(HOME, exist_ok=True); npm, npx = ("npm.cmd", "npx.cmd") if os.name == "nt" else ("npm", "npx")
    env = dict(os.environ, **quiet(HOME))
    def do(*c, at=code): say("> " + " ".join(c)); subprocess.run(c, cwd=at, env=env, check=True)
    if not os.path.isdir(code): do("git", "clone", "--depth", "1", ("file:///" + CLONE.replace("\\", "/").lstrip("/")) if os.path.isdir(CLONE) else REPO, code, at=HOME)
    if not os.path.isdir(os.path.join(code, "node_modules")): do(npm, "install")
    if not eng: do(npx, "tsx", "server/src/cli.ts", "model", "install", "audiocpp")
    for m in todo: do(npx, "tsx", "server/src/cli.ts", "pull", m["id"])
    check(a)


# ---------------------------------------------------------------- the program itself, for trying by hand

def quiet(data): return dict(MIRLI_DATA_DIR=data, MIRLI_UPDATE_CHECK="0", MIRLI_CALLS="0", HF_HUB_DISABLE_TELEMETRY="1", MIRLI_DISABLE="custom_endpoints,updates,agent_connect,skills_install")


NOTE = os.path.join(tempfile.gettempdir(), "baldr_soundbox.json")


def start(a):
    import urllib.request
    h = find(); code = h and program(h)
    if not code or not os.path.isdir(os.path.join(code, "node_modules")): sys.exit("The program's own code is not installed (sounds and songs do not need it). See: setup")
    if others(): sys.exit("Another model is at work on this computer: not started.")
    data = h
    if h != HOME:       # another's installation: its models and engine are read, everything new lies in a folder of our own
        data = os.path.join(tempfile.gettempdir(), "baldr_soundbox"); os.makedirs(data, exist_ok=True)
        json.dump(dict(audiocpp_mode="external", audiocpp_models_dir=os.path.join(h, "models", "audiocpp"), update_check=False), open(os.path.join(data, "settings.json"), "w"))
    page = os.path.isdir(os.path.join(code, "server", "web")); tsx = os.path.join(code, "node_modules", "tsx", "dist", "cli.mjs")
    p = subprocess.Popen(["node", tsx, "server/src/cli.ts", "--port", str(PORT)] + ([] if page else ["--no-ui"]), cwd=code, env=dict(os.environ, MIRLI_AUDIOCPP_BIN=engine(h), **quiet(data)),
                         stdout=open(os.path.join(tempfile.gettempdir(), "baldr_soundbox.log"), "w"), stderr=subprocess.STDOUT, stdin=subprocess.DEVNULL, creationflags=0x08000200 if os.name == "nt" else 0, start_new_session=os.name != "nt")
    for _ in range(60):
        time.sleep(1)
        if p.poll() is not None: sys.exit("It ended at once; its words are in %s" % os.path.join(tempfile.gettempdir(), "baldr_soundbox.log"))
        try: r = json.load(urllib.request.urlopen("http://127.0.0.1:%d/api/health" % PORT, timeout=2)); break
        except Exception: continue
    else: kill(p.pid); sys.exit("No answer in a minute: stopped again.")
    json.dump(dict(pid=p.pid), open(NOTE, "w"))
    say("Runs: http://127.0.0.1:%d  (%s, %s)" % (PORT, r.get("device"), r.get("gpu_name")) + ("" if page else "\nIts page is not built, so only its API answers. The page: npm run build in %s (only in an installation of your own)." % code))
    say("It holds up to 10 GB of memory while a model is loaded: python tools/soundbox.py stop")


def kill(pid):
    if os.name == "nt": out_of("taskkill", "/PID", str(pid), "/T", "/F")
    else:
        try: os.killpg(pid, 15)
        except Exception: pass


def stop(a):
    if not os.path.exists(NOTE): return say("Nothing of mine is running. (What someone else started is left alone.)")
    pid = json.load(open(NOTE))["pid"]
    ours = str(pid) in (out_of("tasklist", "/FI", "PID eq %d" % pid, "/FI", "IMAGENAME eq node.exe", "/NH") if os.name == "nt" else out_of("ps", "-p", str(pid), "-o", "pid,comm"))
    if ours: kill(pid)
    os.remove(NOTE); say("Stopped." if ours else "It was no longer running.")


# ---------------------------------------------------------------- reading, writing, measuring (no numpy: this must run on any computer)

def ff(name="ffmpeg"):
    x = name + (".exe" if os.name == "nt" else "")
    for p in (os.environ.get("FFMPEG") if name == "ffmpeg" else None, shutil.which(name), os.path.join(BESIDE, "ffmpeg", "bin", x), "C:/ffmpeg/bin/" + x):
        if p and os.path.exists(p): return p
    return None


def need_ff(): return ff() or sys.exit("ffmpeg is missing: https://www.gyan.dev/ffmpeg/builds/ (free). Put it on the PATH, or beside Baldr as ffmpeg/bin/ffmpeg.exe.")


def channels(path):
    o = subprocess.run([need_ff(), "-hide_banner", "-i", path], capture_output=True, text=True, errors="replace").stderr
    l = next((q for q in o.splitlines() if "Audio:" in q), None) or sys.exit("no sound in " + path)
    return 1 if " mono" in l else 2


def read(path, ch=None, chain=None):
    """The sound as a list of channels, each an array of floats at 48 kHz."""
    ch = ch or channels(path); c = [need_ff(), "-v", "error", "-i", path] + (["-af", chain] if chain else []) + ["-f", "f32le", "-ac", str(ch), "-ar", str(RATE), "-"]
    p = subprocess.run(c, capture_output=True)
    if p.returncode: sys.exit("ffmpeg could not read %s: %s" % (path, p.stderr.decode(errors="replace")[-300:]))
    x = array.array("f"); x.frombytes(p.stdout[:len(p.stdout) // 4 * 4]); return [x[i::ch] for i in range(ch)]


def write(path, X, quality=5):
    os.makedirs(os.path.dirname(os.path.abspath(path)), exist_ok=True); n = len(X[0]); ch = len(X); y = array.array("f", bytes(4 * n * ch))
    for i, x in enumerate(X): y[i::ch] = x[:n]
    code = {".ogg": ["-c:a", "libvorbis", "-q:a", str(quality)], ".mp3": ["-c:a", "libmp3lame", "-q:a", "3"], ".wav": ["-c:a", "pcm_s16le"]}.get(os.path.splitext(path)[1].lower()) or sys.exit("only .ogg, .mp3 and .wav: " + path)
    p = subprocess.run([need_ff(), "-v", "error", "-y", "-f", "f32le", "-ar", str(RATE), "-ac", str(ch), "-i", "-", "-map_metadata", "-1"] + code + [path], input=y.tobytes(), capture_output=True)
    if p.returncode: sys.exit("ffmpeg could not write %s: %s" % (path, p.stderr.decode(errors="replace")[-300:]))


def db(v): return 20 * math.log10(max(v, 1e-6))


def blocks(x, n, power=False):
    """The highest value in each stretch of n samples, or its power."""
    if power: return [math.sqrt(math.sumprod(x[i:i + n], x[i:i + n]) / n) if hasattr(math, "sumprod") else math.sqrt(sum(v * v for v in x[i:i + n]) / n) for i in range(0, len(x) - n + 1, n)] or [0.0]
    return [max(max(q), -min(q)) for q in (x[i:i + n] for i in range(0, len(x), n))] or [0.0]


def peak(X): return max(max(max(x), -min(x)) if len(x) else 0 for x in X)


def fft(a):
    n = len(a)
    if n == 1: return a
    e, o = fft(a[::2]), fft(a[1::2]); w = [complex(math.cos(-2 * math.pi * k / n), math.sin(-2 * math.pi * k / n)) * o[k] for k in range(n // 2)]
    return [e[k] + w[k] for k in range(n // 2)] + [e[k] - w[k] for k in range(n // 2)]


def spectrum(x, most=24, n=2048):
    """The power at each pitch, over the loud parts."""
    at = list(range(0, max(1, len(x) - n), n)); lev = [sum(abs(v) for v in x[i:i + n:16]) for i in at]; keep = sorted(zip(lev, at), reverse=True)[:most]
    P = [1e-15] * (n // 2)
    for _, i in keep:
        s = list(x[i:i + n]); s += [0.0] * (n - len(s)); F = fft([complex(v * (.5 - .5 * math.cos(2 * math.pi * k / n))) for k, v in enumerate(s)])
        for k in range(n // 2): P[k] += abs(F[k]) ** 2
    return P


def loudness(path):
    """LUFS of the whole, and how the loudness of its stretches of 3 seconds goes (for songs)."""
    o = subprocess.run([need_ff(), "-hide_banner", "-nostats", "-i", path, "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True, errors="replace").stderr
    I = [float(l.split("I:")[1].split("LUFS")[0]) for l in o.splitlines() if "I:" in l and "LUFS" in l]
    S = [float(l.split("S:")[1].split("I:")[0]) for l in o.splitlines() if " S:" in l and "I:" in l]
    return (I[-1] if I else -70.0), S[32::10] or [-70.0]


def facts(path):
    X = read(path); x = X[0] if len(X) == 1 else array.array("f", [(a + b) / 2 for a, b in zip(*X)]); n = RATE // 500; p = peak(X); F = dict(seconds=len(x) / RATE, peak=db(p), wide=len(X) > 1)
    if p < 1e-4: return dict(F, silent=True, flaws=["silent"])
    b = blocks(x, n); top = max(b); i0 = next(i for i, v in enumerate(b) if v > top * .03); first = max(b[i0:i0 + 75])      # how fast it is there: within its first 0.15 s, or up to its height when it swells
    k = b.index(first, i0) if first > .3 * top else b.index(top); i1 = next(i for i in range(i0, k + 1) if b[i] >= b[k] * .7); end = max(i for i, v in enumerate(b) if v > top * .03)
    fine = read(path, 1, "highpass=f=100,treble=g=4:f=1500")[0]; e = blocks(fine, RATE // 20, True)      # as an ear weighs it: little below 100 Hz, more above 1500
    P = spectrum(x); T = sum(P); hz = RATE / 2048; band = lambda a, c: 100 * sum(P[int(a / hz):int(c / hz)]) / T
    cum = 0; hi = 0
    for j, v in enumerate(P):
        cum += v
        if cum < .999 * T: hi = j
    F.update(start=i0 / 500, attack=(i1 - i0 + 1) * 2, ends=end / 500, loud=db(max(e)), bands=[band(20, 125), band(125, 500), band(500, 2000), band(2000, 8000), band(8000, 24000)],
             centre=sum(j * hz * v for j, v in enumerate(P)) / T, reaches=hi * hz)
    quietest = sorted(blocks(x, RATE // 50, True)); F["floor"] = db(quietest[len(quietest) // 20]) - db(top); w = []
    if db(p) > -.2: w.append("clipped")
    if F["start"] > .05: w.append("starts late, at %.2f s" % F["start"])
    if F["floor"] > -28 and F["seconds"] < 8: w.append("noise all through, or it never rests")
    if F["bands"][0] > 60: w.append("a rumble: %.0f %% under 125 Hz" % F["bands"][0])
    if F["seconds"] > 20:
        F["lufs"], S = loudness(path)
        if S and min(S) < F["lufs"] - 12: w.append("thin about %d s" % (2 + S.index(min(S))))
        F["range"] = max(S) - min(S) if S else 0
    F["flaws"] = w; return F


def row(name, f):
    if f.get("silent"): return "%-22s silent" % name
    return "%-22s %6.2f s  begins %.2f  attack %3d ms  peak %5.1f  loud %5.1f  | %s | centre %4d Hz, up to %4.1f kHz%s%s" % (
        name[-22:], f["seconds"], f["start"], f["attack"], f["peak"], f["loud"], " ".join("%2.0f" % v for v in f["bands"]), f["centre"], f["reaches"] / 1000, "  LUFS %.1f, range %.1f" % (f["lufs"], f["range"]) if "lufs" in f else "", "  ! " + "; ".join(f["flaws"]) if f["flaws"] else "")


HEAD = "bands: percent of its strength under 125 Hz, to 500, to 2000, to 8000, above. loud: the loudest twentieth of a second, as an ear weighs it, in dB"


def measure(a):
    files = [f for p in a.files for f in (sorted(glob.glob(p)) or [p])]; say(HEAD); R = facts(a.against) if a.against else None
    if R: say(row("REFERENCE", R))
    for p in files:
        f = facts(p); say(row(os.path.basename(p), f))
        if R and not f.get("silent"):
            say("%-22s against it: %+.2f s long, attack %+d ms, loud %+.1f dB, centre %+d Hz, bands %s" % ("", f["seconds"] - R["seconds"], f["attack"] - R["attack"], f["loud"] - R["loud"], f["centre"] - R["centre"], " ".join("%+.0f" % (u - v) for u, v in zip(f["bands"], R["bands"]))))


# ---------------------------------------------------------------- making a raw answer fit for a game

def fade(X, a, b):
    for x in X:
        n = len(x); i, j = min(n, int(a * RATE)), min(n, int(b * RATE))
        for k in range(i): x[k] *= k / i
        for k in range(j): x[n - 1 - k] *= k / j


def tidy(X, floor=-45):
    """Cuts the silence before and after, with a short rise and a longer fall so that nothing clicks."""
    n = RATE // 200; B = [blocks(x, n) for x in X]; b = [max(v) for v in zip(*B)]; lim = max(b) * 10 ** (floor / 20)
    i = next((k for k, v in enumerate(b) if v > lim), 0); j = max((k for k, v in enumerate(b) if v > lim), default=len(b) - 1)
    a, c = max(0, i * n - int(.003 * RATE)), min(len(X[0]), (j + 1) * n + int(.03 * RATE)); X = [x[a:c] for x in X]; fade(X, .002, .04 if c - a < 2 * RATE else .12); return X


def circle(X, song=False):
    """Made to go round: its end is laid over its beginning, so that the last sample leads into the first.
    A song is cut where it best meets its own start (the pattern of its beats), so its tempo need not be known."""
    n = len(X[0]); f = min(int((2 if song else 1) * RATE), n // 4); L = n - f
    if song and n > 16 * RATE:
        h = RATE // 100; e = [sum(v) for v in zip(*[blocks(x, h, True) for x in X])]; d = [max(0.0, v - u) for u, v in zip(e, e[1:])]; W = 600; m = sum(d) / len(d); d = [v - m for v in d]; best = None
        for k in range(int(len(d) * .55), len(d) - W):
            s = sum(p * q for p, q in zip(d[:W], d[k:k + W])); nn = math.sqrt(sum(q * q for q in d[k:k + W]) * sum(p * p for p in d[:W])) or 1; s = s / nn + .3 * k / len(d)
            if best is None or s > best[0]: best = (s, k)
        L = min(best[1] * h, n - f); say("   goes round at %.2f s, likeness of the two places %.2f (under 0.3: expect a stumble there)" % (L / RATE, best[0] - .3 * best[1] / len(d)))
    out = []
    for x in X:
        y = x[:L]
        for k in range(min(f, n - L)): t = k / f; y[k] = x[k] * math.sqrt(t) + x[L + k] * math.sqrt(1 - t)
        out.append(y)
    return out


def seam(path):
    """Whether a file that goes round clicks where it closes: the step from its last sample to its first against its usual steps, and the change of loudness there. (Asked of the packed file: Vorbis moves the ends.)"""
    x = read(path)[0]; d = sorted(abs(v - u) for u, v in zip(x[-4800:], x[-4799:])); s = abs(x[0] - x[-1]) / max(d[int(len(d) * .99)], 1e-6)
    a, b = (max(max(q), -min(q)) for q in (x[-2400:], x[:2400])); say("   the seam: step %.1f times the largest usual one%s, loudness %+.1f dB over it" % (s, "" if s < 2 else "  ! IT CLICKS", db(b) - db(a)))


def level(X, to=-3.0):
    g = 10 ** (to / 20) / max(peak(X), 1e-6); return [array.array("f", (v * g for v in x)) for x in X]


def master(X, path, lufs, quality=5):
    """A song at a loudness, its peaks never above -1.5 dB."""
    t = os.path.join(tempfile.gettempdir(), "baldr_level_%d.wav" % os.getpid()); write(t, level(X, -1.5)); now, _ = loudness(t); os.remove(t); g = min(0.0, lufs - now)
    if lufs - now > .5: say("   its peaks stop it at %.1f LUFS (%.0f asked): squeeze it, or leave it" % (now, lufs))
    write(path, level(X, -1.5 + g), quality)


def finish(a):
    X = read(a.src, 2 if a.stereo else 1 if not (a.lufs or a.wide) else None, "highpass=f=%d" % a.low + (",asetrate=%d,aresample=%d" % (round(RATE * a.pitch), RATE) if a.pitch != 1 else ""))
    if a.cut: X = [x[int(a.cut[0] * RATE):int(a.cut[1] * RATE)] for x in X]
    if not a.keep_silence: X = tidy(X, a.floor)
    if a.loop: X = circle(X, song=bool(a.lufs))
    if a.lufs: master(X, a.dst, a.lufs)
    else: write(a.dst, level(X, a.peak))
    say(row(os.path.basename(a.dst), facts(a.dst)))
    if a.loop: seam(a.dst)


def vary(a):
    b, e = os.path.splitext(a.dst); r = random.Random(a.seed)
    for i in range(a.takes):
        p = 1 + a.much * ((i + .5) / a.takes * 2 - 1); t = r.uniform(-2.5, 2.5); X = read(a.src, None, "aresample=%d,asetrate=%d,aresample=%d,treble=g=%.1f:f=3000" % (RATE, round(RATE * p), RATE, t))
        q = "%s_%d%s" % (b, i + 1, e); write(q, level(X, a.peak - r.uniform(0, 2))); say("%s  pitch %+.1f %%, above 3 kHz %+.1f dB" % (os.path.basename(q), 100 * (p - 1), t))


# ---------------------------------------------------------------- asking

def ask(model, Q):
    """Every request in one go, so that the model is read in once. The engine is called directly and is gone when it has answered. Gives {id: path of the raw wav}."""
    h = find(model)
    if not h: sys.exit("The model for %s is not on this computer (%.1f GB). See: python tools/soundbox.py setup%s" % (model["what"].split(",")[0], model["gb"], " --songs" if model is SONGS else ""))
    room(model); D = tempfile.mkdtemp(prefix="baldr_sound_"); j = os.path.join(D, "ask.json"); json.dump(dict(requests=Q), open(j, "w", encoding="utf-8")); t = time.time()
    back = os.environ.get("MIRLI_AUDIOCPP_BACKEND") or ("cuda" if card() and glob.glob(os.path.join(glob.escape(os.path.dirname(engine(h))), "*cuda*")) else "best")
    p = subprocess.run([engine(h), "--task", "gen", "--family", model["family"], "--model", weights(h, model), "--backend", back, "--request-sequence", j, "--out-dir", D, "--out-format", "float32"], capture_output=True, text=True, errors="replace", cwd=D)
    got = {q["id"]: os.path.join(D, q["id"] + ".wav") for q in Q if os.path.exists(os.path.join(D, q["id"] + ".wav"))}
    say("%d of %d answered in %.0f s" % (len(got), len(Q), time.time() - t))
    if not got: sys.exit("The engine's last words:\n" + (p.stdout + p.stderr)[-1200:])
    return D, got


def names(out, n): b, e = os.path.splitext(out); return [out] if n == 1 else ["%s_%d%s" % (b, i + 1, e) for i in range(n)]


def effects(L, a):
    """L: (out file, seconds, takes, words)."""
    Q = []; W = []
    for out, s, n, words in L:
        for i, p in enumerate(names(out, n)): Q.append(dict(id="q%03d" % len(Q), text=words, seed=a.seed + i, options=dict(duration_sec=str(s), guidance_scale=str(a.guidance)))); W.append((p, words))
    D, got = ask(EFFECTS, Q); say(HEAD); last = None
    for q, (p, words) in zip(Q, W):
        if words != last: say("\"%s\"" % words); last = words
        if q["id"] not in got: say("  %s: no answer" % p); continue
        X = read(got[q["id"]], 1, "highpass=f=40")
        if peak(X) < 1e-3: say("  %s: silent, thrown away" % os.path.basename(p)); continue
        open_end = not a.loop and max(blocks(X[0][-RATE // 25:], RATE // 25)) > .06 * peak(X)
        X = tidy(X, a.floor); X = circle(X) if a.loop else X; write(p, level(X, a.peak)); f = facts(p); f["flaws"] += ["ends while it still sounds"] if open_end else []
        say("  seed %d  %s" % (q["seed"], row(os.path.basename(p), f)))
        if a.loop: seam(p)
    shutil.rmtree(D, ignore_errors=True)
    say("Nobody has heard these. Throw away what is marked with !, let a person choose among the rest.")


def sound(a): effects([(a.out, a.seconds, a.takes, a.words)], a)


def many(a):
    L = []
    for l in open(a.asks, encoding="utf-8"):
        if l.strip() and not l.startswith("#"):
            n, s, k, w = [q.strip() for q in l.split("|", 3)]; L.append((os.path.join(a.folder, n + ".ogg"), float(s), int(k), w))
    effects(L, a)


def song(a, tune=None):
    P = names(a.out, a.takes); o = {k: v for k, v in (("bpm", a.bpm and str(a.bpm)), ("keyscale", a.key), ("timesignature", a.beats and str(a.beats))) if v}; more = {}
    seconds = getattr(a, "seconds", None)
    if tune:
        src = os.path.join(tempfile.gettempdir(), "baldr_tune_%d.wav" % os.getpid()); X = read(tune, 2); write(src, X); seconds = len(X[0]) / RATE
        o.update(audio_cover_strength=str(a.near), cover_noise_strength=str(a.stay)); more = dict(audio=src.replace("\\", "/"), task_route="cover")
    ly = open(a.lyrics, encoding="utf-8").read() if getattr(a, "lyrics", None) else "[instrumental]"
    Q = [dict(id="s%02d" % i, text=a.words, language="en", lyrics=ly, duration_seconds=round(seconds, 3), seed=a.seed + i, num_inference_steps=8, options=o, **more) for i in range(a.takes)]
    D, got = ask(SONGS, Q); say(HEAD)
    for q, p in zip(Q, P):
        if q["id"] not in got: say("  %s: no answer" % p); continue
        X = read(got[q["id"]], 2, "highpass=f=30")
        if not tune: X = tidy(X, -40)                                      # songs come with silence at both ends; a cover keeps its length, to lie in step with the tune
        if a.loop: X = circle(X, song=True)
        master(X, p, a.lufs); say("  seed %d  %s" % (q["seed"], row(os.path.basename(p), facts(p))))
        if a.loop: seam(p)
    shutil.rmtree(D, ignore_errors=True)
    if tune: os.remove(src)
    say("Nobody has heard these: let a person choose.")


def main():
    if len(sys.argv) < 2 or sys.argv[1] in ("-h", "--help", "help"): return say(__doc__)
    sys.stdout.reconfigure(encoding="utf-8", errors="replace"); P = argparse.ArgumentParser(prog="soundbox.py", usage="python tools/soundbox.py  (without words: how it is used)"); S = P.add_subparsers(dest="do", required=True)
    def cmd(name, f, *args): p = S.add_parser(name); p.set_defaults(f=f); [p.add_argument(*k, **v) for k, v in args]; return p
    A = lambda *k, **v: (k, v); yes = A("--yes", action="store_true"); takes = lambda n: A("--takes", type=int, default=n); seed = A("--seed", type=int, default=1); loop = A("--loop", action="store_true"); pk = A("--peak", type=float, default=-3)
    raw = [seed, loop, pk, A("--guidance", type=float, default=2), A("--floor", type=float, default=-45)]; mus = [seed, loop, A("--bpm", type=int), A("--key"), A("--beats", type=int, default=4), A("--lufs", type=float, default=-18)]
    cmd("check", check); cmd("setup", setup, yes, A("--songs", action="store_true"), A("--link"), A("--anew", action="store_true")); cmd("start", start); cmd("stop", stop)
    cmd("sound", sound, A("words"), A("out"), A("--seconds", type=float, default=4), takes(4), *raw); cmd("list", many, A("asks"), A("folder"), *raw)
    cmd("music", song, A("words"), A("seconds", type=float), A("out"), takes(1), A("--lyrics"), *mus)
    cmd("cover", lambda a: song(a, a.tune), A("tune"), A("words"), A("out"), takes(1), A("--stay", type=float, default=.15), A("--near", type=float, default=1.0), *mus)
    cmd("measure", measure, A("files", nargs="+"), A("--against"))
    cmd("finish", finish, A("src"), A("dst"), A("--cut", type=float, nargs=2), loop, pk, A("--lufs", type=float), A("--low", type=int, default=40), A("--floor", type=float, default=-45), A("--keep-silence", action="store_true"), A("--stereo", action="store_true"), A("--wide", action="store_true"), A("--pitch", type=float, default=1.0))
    cmd("vary", vary, A("src"), A("dst"), takes(4), seed, pk, A("--much", type=float, default=.06))
    a = P.parse_args(); a.f(a)


if __name__ == "__main__": main()
