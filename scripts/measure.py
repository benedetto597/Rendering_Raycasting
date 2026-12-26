"""Times the demo before and after the port, in headless Chromium.

    py scripts/measure.py            (needs: pip install playwright && playwright install chromium)

Variants: the code at BASELINE, the current code on JavaScript and on WebAssembly.
They run interleaved, ROUNDS times, with the same walls.
"""
import functools, http.server, io, pathlib, platform, statistics, subprocess, tarfile, tempfile, threading
from playwright.sync_api import sync_playwright

BASELINE = "87a8baa"  # last commit with the math inside the drawing code
ROUNDS = 5
REPO = pathlib.Path(__file__).resolve().parent.parent
SEEDED_RANDOM = "(() => { let s = 7; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647; })();"

# Milliseconds per frame. The pixel read makes each batch wait for the canvas to be painted.
FRAMES = """async fov => {
    noLoop();
    particle.updateFOV(fov);
    const times = [];
    for (let batch = -2; batch < 10; batch++) {   // the first two only warm up
        const start = performance.now();
        for (let i = 0; i < 30; i++) { particle.rotate(0.05); redraw(); }
        drawingContext.getImageData(0, 0, 1, 1);
        if (batch >= 0) times.push((performance.now() - start) / 30);
        await new Promise(resolve => setTimeout(resolve, 0));
    }
    return times;
}"""

# Microseconds per castRays() call, without any drawing.
MATH = """async fov => {
    particle.updateFOV(fov);
    const segments = walls.flatMap(w => [w.a.x, w.a.y, w.b.x, w.b.y]);
    const angles = particle.rays.map(r => r.angle);
    const times = [];
    let sink = 0;
    for (let batch = -3; batch < 10; batch++) {
        const start = performance.now();
        for (let i = 0; i < 1000; i++) {
            sink += engine.castRays(segments, angles, particle.pos.x, particle.pos.y, particle.heading, true)[0];
        }
        if (batch >= 0) times.push(performance.now() - start);   // ms per 1000 calls = µs per call
        await new Promise(resolve => setTimeout(resolve, 0));
    }
    window.sink = sink;
    return times;
}"""


def serve(directory):
    class Quiet(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *args):
            pass

    handler = functools.partial(Quiet, directory=str(directory))
    server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    return f"http://127.0.0.1:{server.server_port}/index.html"


def measure(browser, url, engine):
    page = browser.new_page()
    page.add_init_script(SEEDED_RANDOM)
    page.goto(url)
    page.wait_for_selector("#stage canvas")
    if engine:
        page.wait_for_function(f"engine.name === '{engine}'")
    results = {}
    for fov in (45, 360):
        results["frame", fov] = statistics.median(page.evaluate(FRAMES, fov))
        if engine:
            results["math", fov] = statistics.median(page.evaluate(MATH, fov))
    page.close()
    return results


def main():
    with tempfile.TemporaryDirectory() as baseline:
        archive = subprocess.run(["git", "archive", BASELINE], cwd=REPO, check=True, capture_output=True).stdout
        tarfile.open(fileobj=io.BytesIO(archive)).extractall(baseline, filter="data")
        current = serve(REPO)
        variants = {"before": (serve(baseline), None), "js": (current + "?engine=js", "js"), "wasm": (current, "wasm")}
        runs = {name: [] for name in variants}
        with sync_playwright() as p:
            browser = p.chromium.launch()
            print(f"Chromium {browser.version} headless, {platform.system()} {platform.release()}, {ROUNDS} rounds")
            for _ in range(ROUNDS):
                for name, (url, engine) in variants.items():
                    runs[name].append(measure(browser, url, engine))
            browser.close()

    for kind, unit in (("frame", "ms per frame"), ("math", "µs per castRays call")):
        print(f"\n{kind} ({unit}): median of rounds [min–max]")
        for name, results in runs.items():
            cells = []
            for fov in (45, 360):
                values = [r[kind, fov] for r in results if (kind, fov) in r]
                if values:
                    cells.append(f"FOV {fov}: {statistics.median(values):.3f} [{min(values):.3f}–{max(values):.3f}]")
            if cells:
                print(f"  {name:7} " + "   ".join(cells))


if __name__ == "__main__":
    main()
