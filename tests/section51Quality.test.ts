import { describe, expect, it } from "vitest";
import fs from "node:fs";
import { EXTRAS, ExtrasLadder, StepUpWatch, extrasFor, gpuClass, resolveQuality, visitGraphics } from "../src/core/quality";

const read = (p: string): string => fs.readFileSync(p, "utf8");

/** Section 51 (owner decision of 18 December 2026): Low first, more only where the computer can take it. */
describe("Section 51.1: the quality choice for each GPU", () => {
  it("Intel, SwiftShader and an unknown GPU stay on Low; NVIDIA may step up", () => {
    expect(gpuClass("ANGLE (Intel, Intel(R) Iris(R) Xe Graphics Direct3D11 vs_5_0 ps_5_0, D3D11)")).toBe("integrated");
    expect(gpuClass("ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero) (0x0000C0DE)), SwiftShader driver)")).toBe("software");
    expect(gpuClass("llvmpipe (LLVM 15.0.7, 256 bits)")).toBe("software");
    expect(gpuClass("ANGLE (NVIDIA, NVIDIA GeForce RTX 3060 Direct3D11 vs_5_0 ps_5_0, D3D11)")).toBe("capable");
    expect(gpuClass("Mali-G78")).toBe("integrated");
    expect(gpuClass("Adreno (TM) 650")).toBe("integrated");
    expect(gpuClass("PowerVR Rogue GE8320")).toBe("integrated");
    expect(gpuClass("WebKit WebGL")).toBe("integrated");
    expect(gpuClass(null)).toBe("integrated");
    expect(gpuClass("")).toBe("integrated");
  });

  /** Frames at a steady interval, from `from` for `seconds`; returns whether the watch fired. */
  const run = (watch: StepUpWatch, intervalMs: number, seconds: number, slowEvery = 0): boolean => {
    let last: number | null = null;
    let fired = false;
    let n = 0;
    for (let t = 0; t <= seconds * 1000; t += intervalMs) {
      n++;
      const now = slowEvery && n % slowEvery === 0 ? t + 120 : t;
      fired = watch.frame(now, last) || fired;
      last = now;
      if (slowEvery && n % slowEvery === 0) t += 120;
    }
    return fired;
  };

  it("only a capable GPU steps up, after 10 s at 55 fps or better with no frame over 100 ms", () => {
    expect(run(new StepUpWatch("capable"), 16, 9)).toBe(false);
    expect(run(new StepUpWatch("capable"), 16, 11)).toBe(true);
    expect(run(new StepUpWatch("capable"), 20, 30)).toBe(false); // 50 fps
    expect(run(new StepUpWatch("capable"), 16, 30, 400)).toBe(false); // a 120 ms frame every 400 frames restarts it
    expect(run(new StepUpWatch("integrated"), 8, 60)).toBe(false);
    expect(run(new StepUpWatch("software"), 8, 60)).toBe(false);
  });

  it("steps up once at most, and never to High by itself", () => {
    const watch = new StepUpWatch("capable");
    expect(run(watch, 16, 11)).toBe(true);
    expect(run(watch, 16, 30)).toBe(false);
    expect(read("src/app/panjimController.ts")).toMatch(/this\.autoQuality = "medium";/);
    expect(read("src/app/panjimController.ts")).not.toMatch(/this\.autoQuality = "high"/);
  });

  it("?lite=1 wins over every choice; Auto is Low until it steps up", () => {
    for (const choice of ["auto", "low", "medium", "high"] as const) expect(resolveQuality({ choice, lite: true, auto: "medium" })).toBe("low");
    expect(resolveQuality({ choice: "auto", lite: false, auto: "low" })).toBe("low");
    expect(resolveQuality({ choice: "high", lite: false, auto: "low" })).toBe("high");
  });

  it("Low ignores saved choices: the old key is never read, and a choice is kept in memory for this visit only", () => {
    const source = read("src/app/panjimController.ts");
    expect(source).not.toMatch(/riptide-rising:quality/);
    expect(source).not.toMatch(/(localStorage|sessionStorage)\.(get|set)Item/);
    expect(source).toMatch(/this\.qualityChoice = visitGraphics\.choice;/);
    expect(visitGraphics.choice).toBe("auto");
    expect(source).toMatch(/private autoQuality: Quality = "low";/);
  });

  it("Low has no extras; the extras load one piece at a time, and a slow piece is dropped on Auto", () => {
    expect(extrasFor("low")).toEqual([]);
    expect(extrasFor("medium")).toEqual(EXTRAS);
    const ladder = new ExtrasLadder();
    ladder.setTarget(extrasFor("medium"), true);
    let last: number | null = null;
    const added: string[] = [];
    let t = 0;
    // Fast frames: a piece every two seconds, never two at once.
    for (; t < 30_000; t += 16) {
      const step = ladder.frame(t, last);
      last = t;
      if (step.add) added.push(step.add);
      expect(step.drop).toBeUndefined();
    }
    expect(added).toEqual([...EXTRAS]);
    // A new ladder: after the first piece, slow frames drop it and nothing more loads.
    const slow = new ExtrasLadder();
    slow.setTarget(extrasFor("medium"), true);
    last = null;
    const events: string[] = [];
    for (t = 0; t < 2100; t += 16) {
      const step = slow.frame(t, last);
      last = t;
      if (step.add) events.push(`+${step.add}`);
    }
    for (let k = 0; k < 40; k++) {
      t += 150;
      const step = slow.frame(t, last);
      last = t;
      if (step.add) events.push(`+${step.add}`);
      if (step.drop) events.push(`-${step.drop}`);
    }
    expect(events).toEqual(["+pixels", "-pixels"]);
    expect(slow.on.size).toBe(0);
  });
});

describe("Section 51.1: one WebGL context, no antialias, Low first", () => {
  it("the renderer is made without antialias at pixel ratio 1, and frees its context on dispose", () => {
    const scene = read("src/render/scene.ts");
    expect(scene).toMatch(/new THREE\.WebGLRenderer\(\{ antialias: false/);
    expect(scene).toMatch(/renderer\.setPixelRatio\(1\);/);
    expect(scene).toMatch(/renderer\.forceContextLoss\(\);/);
  });

  it("the only WebGL context in the game is the board's: the risk ball never makes its own, the main screen is a picture", () => {
    const contexts = (dir: string): string[] =>
      fs
        .readdirSync(dir, { recursive: true })
        .map(String)
        .filter((f) => f.endsWith(".ts"))
        .filter((f) => /getContext\(\s*["']webgl|new THREE\.WebGLRenderer/.test(read(`${dir}/${f}`)))
        .map((f) => `${dir}/${f}`);
    // The ball's class still exists, but nothing asks for it.
    expect(contexts("src").sort()).toEqual(["src/render/scene.ts", "src/ui/riskIntroFx.ts"]);
    expect(read("src/core/riskIntro.ts")).toMatch(/\{ particles: true, shader: false \}/);
    expect(read("src/ui/screens/menuScreen.ts")).toMatch(/art\/menu-header\.jpg/);
    expect(read("src/ui/screens/menuScreen.ts")).not.toMatch(/startGameSession|createScene/);
  });

  it("the way in: Getting Panjim ready and the top 10 fetch on the click, the build in stages", () => {
    const shell = read("src/app/appShell.ts");
    expect(shell).toMatch(/primeTop\(\)/);
    expect(shell).toMatch(/new GettingReady\(this\.gameLayer[^)]*\{ now: true \}\)/);
    const session = read("src/app/gameSession.ts");
    expect((session.match(/if \(await pause\(\)\)/g) ?? []).length).toBeGreaterThanOrEqual(4);
    expect(read("src/render/scene.ts")).toMatch(/warmUpInSlices/);
  });
});
