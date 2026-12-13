import * as React from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CustomCursor } from "../src";
import { ease } from "../src/components/features/useCursor";
import { cleanup, cursor, hover, mount, move, pos, rect, sleep } from "./helpers";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("all types", () => {
  it("switching type doesnt crash", async () => {
    const caught: unknown[] = [];
    class Boundary extends React.Component<{ children: React.ReactNode }, { failed: boolean }> {
      state = { failed: false };
      static getDerivedStateFromError() {
        return { failed: true };
      }
      componentDidCatch(e: unknown) {
        caught.push(e);
      }
      render() {
        return this.state.failed ? null : this.props.children;
      }
    }
    const errors = vi.spyOn(console, "error").mockImplementation(() => {});

    const root = mount(<Boundary><CustomCursor type="one" /></Boundary>);
    await sleep(50);
    for (const type of ["two", "four", "six", "five", "three", "one"] as const) {
      root.render(<Boundary><CustomCursor type={type} /></Boundary>);
      await sleep(50);
    }

    expect(caught).toEqual([]);
    expect(errors).not.toHaveBeenCalled();
  });

  it("no re-renders while the mouse is still", async () => {
    let renders = 0;
    mount(
      <React.Profiler id="cursor" onRender={() => renders++}>
        <CustomCursor type="one" />
      </React.Profiler>
    );
    await sleep(50);
    move(200, 200);
    await sleep(50);
    move(260, 230);
    await sleep(1000); // let the delay settle

    renders = 0;
    const frames = vi.spyOn(window, "requestAnimationFrame");
    await sleep(1000);
    expect(renders).toBe(0);
    // and the loop stopped
    expect(frames).not.toHaveBeenCalled();
  });

  it("no re-renders while the mouse moves", async () => {
    for (const type of ["one", "two", "three", "four", "five", "six"] as const) {
      let renders = 0;
      mount(
        <React.Profiler id="cursor" onRender={() => renders++}>
          <CustomCursor type={type} />
        </React.Profiler>
      );
      await sleep(50);
      move(100, 200);
      await sleep(50); // first move shows it, thats one render

      renders = 0;
      for (let x = 100; x <= 400; x += 10) {
        move(x, 200);
        await sleep(16);
      }
      expect(renders, type).toBe(0);
      expect(pos(cursor()).x, type).toBeGreaterThan(200);
      cleanup();
    }
  });

  it("follows the mouse", async () => {
    mount(<CustomCursor type="one" />);
    await sleep(50);
    move(100, 100);
    await sleep(50);
    move(300, 200);
    await sleep(800);
    expect(pos(cursor())).toEqual({ x: 300, y: 200 });
  });

  it("grows over icons inside links and buttons", async () => {
    document.body.innerHTML = `<button><span id="icon">i</span></button>`;
    const icon = document.getElementById("icon")!;
    mount(<CustomCursor type="one" />);
    await sleep(50);

    document.elementFromPoint = () => icon;
    move(200, 200);
    await sleep(50);
    expect(cursor().style.scale).toBe("1.9");

    document.elementFromPoint = () => document.body;
    move(210, 200);
    await sleep(50);
    expect(cursor().style.scale).toBe("1");
  });

  it("checks hover again when the page scrolls under the mouse", async () => {
    document.body.innerHTML = `<a id="link" href="#">link</a>`;
    mount(<CustomCursor type="one" />);
    await sleep(50);
    move(200, 200);
    await sleep(50);
    expect(cursor().style.scale).toBe("1");

    document.elementFromPoint = () => document.getElementById("link");
    window.dispatchEvent(new Event("scroll"));
    await sleep(50);
    expect(cursor().style.scale).toBe("1.9");
  });

  it("hides when the mouse leaves the window", async () => {
    mount(<CustomCursor type="one" />);
    await sleep(50);
    move(200, 200);
    await sleep(50);
    expect(cursor().style.opacity).toBe("1");

    document.documentElement.dispatchEvent(new MouseEvent("mouseleave"));
    await sleep(50);
    expect(cursor().style.opacity).toBe("0");

    // comes back on the other side, should be there right away instead of sliding over
    move(600, 400);
    await sleep(50);
    expect(cursor().style.opacity).toBe("1");
    expect(pos(cursor())).toEqual({ x: 600, y: 400 });
  });

  it("scaleOnHover is a plain multiplier and size is px", async () => {
    document.body.innerHTML = `<a id="link" href="#">link</a>`;
    mount(<CustomCursor type="one" size={24} scaleOnHover={1.5} />);
    await sleep(50);
    document.elementFromPoint = () => document.getElementById("link");
    move(200, 200);
    await sleep(50);
    expect(cursor().style.width).toBe("24px");
    expect(cursor().style.scale).toBe("1.5");
  });

  it("no cursor after a tap on a touch screen", async () => {
    mount(<CustomCursor type="one" />);
    await sleep(50);
    // a tap fires touchstart and then a fake mousemove
    window.dispatchEvent(new Event("touchstart"));
    move(200, 200);
    await sleep(50);
    expect(cursor().style.opacity).toBe("0");

    // a real mouse later still shows it
    await sleep(1000);
    move(220, 200);
    await sleep(50);
    expect(cursor().style.opacity).toBe("1");
  });

  it("warns once when a value looks like 1.x", async () => {
    const warns = vi.spyOn(console, "warn").mockImplementation(() => {});
    mount(<CustomCursor type="one" size={50} clickEffectDuration={300} scaleOnHover={2} />);
    await sleep(50);
    expect(warns).not.toHaveBeenCalled();
    cleanup();

    mount(<CustomCursor type="one" size={5} />);
    await sleep(50);
    expect(warns).toHaveBeenCalledTimes(1);
    expect(warns.mock.calls[0][0]).toContain("size is in px since 2.0 (got 5, the 1.x 5 is 50 now)");
    cleanup();

    mount(<CustomCursor type="one" size={5} />);
    await sleep(50);
    expect(warns).toHaveBeenCalledTimes(1);
  });

  it("same speed at 60 and 120hz", () => {
    const at60 = 1 - (1 - ease(0.3, 16.67)) ** 2;
    const at120 = 1 - (1 - ease(0.3, 8.335)) ** 4;
    expect(at120).toBeCloseTo(at60, 3);
  });

  it("stays visible while moving with a high delay", async () => {
    mount(<CustomCursor type="one" delay={50} />);
    await sleep(50);
    move(10, 300);
    await sleep(200);

    let hidden = 0;
    for (let x = 10; x < 610; x += 10) {
      move(x, 300);
      await sleep(16);
      if (cursor().style.opacity === "0") hidden++;
    }
    expect(hidden).toBe(0);
  });
});

describe("cursor four", () => {
  it("tilt goes back to 0 after the mouse stops", async () => {
    mount(<CustomCursor type="four" />);
    await sleep(50);
    for (let x = 100; x <= 400; x += 30) {
      move(x, 300);
      await sleep(16);
    }
    move(400, 340);
    await sleep(50);
    // tilting while it moves
    expect(Math.abs(parseFloat(cursor().style.rotate))).toBeGreaterThan(1);
    await sleep(800);

    expect(Math.abs(parseFloat(cursor().style.rotate))).toBeLessThan(0.5);
  });

  it("doesnt tilt when it first shows up", async () => {
    mount(<CustomCursor type="four" />);
    await sleep(200);
    move(600, 400);
    await sleep(50);
    expect(pos(cursor())).toEqual({ x: 600, y: 400 });
    expect(Math.abs(parseFloat(cursor().style.rotate))).toBeLessThan(0.5);
  });
});

describe("cursor five", () => {
  // jsdom never loads images, so fake the load
  class FakeImage {
    onload: (() => void) | null = null;
    private _src = "";
    set src(v: string) {
      this._src = v;
      setTimeout(() => this.onload?.(), 30);
    }
    get src() {
      return this._src;
    }
  }

  it("shows images on elements added after the cursor", async () => {
    vi.stubGlobal("Image", FakeImage);
    mount(<CustomCursor type="five" showImages imageSize={300} imageFadeDuration={300} />);
    await sleep(100);
    move(200, 200);
    await sleep(50);

    // like a new page or lazy content
    const link = document.createElement("a");
    link.setAttribute("data-cursor-image", "/dog.jpg");
    link.innerHTML = "<span>Project</span>";
    document.body.appendChild(link);
    const child = link.firstElementChild!;
    const img = () => document.querySelector("img");

    hover(document.body, child); // first hover, image not preloaded yet
    await sleep(450);
    expect(img()?.getAttribute("src")).toBe("/dog.jpg");

    hover(child, link); // still inside
    await sleep(150);
    expect(img()).not.toBeNull();

    hover(link, document.body);
    await sleep(450); // fade is 300ms
    expect(img()).toBeNull();

    hover(document.body, link);
    await sleep(200);
    expect(img()).not.toBeNull();

    hover(link, document.body);
    await sleep(450);
    expect(img()).toBeNull();
  });

  it("first image shows at the cursor instead of flying in", async () => {
    vi.stubGlobal("Image", FakeImage);
    mount(<CustomCursor type="five" showImages />);
    await sleep(100);
    move(300, 250);
    await sleep(100);

    const link = document.createElement("a");
    link.setAttribute("data-cursor-image", "/cat.jpg");
    document.body.appendChild(link);
    hover(document.body, link);
    await sleep(150);

    const img = document.querySelector("img")!;
    expect(pos(img)).toEqual({ x: 300, y: 250 });
  });
});

describe("cursor six", () => {
  it("morphs to the button when hovering an icon inside it", async () => {
    const logs = vi.spyOn(console, "log").mockImplementation(() => {});
    document.body.innerHTML = `<button id="btn">Save <span id="icon">i</span></button>`;
    const btn = document.getElementById("btn")!;
    const icon = document.getElementById("icon")!;
    rect(btn, 100, 100, 120, 40);
    rect(icon, 180, 110, 20, 20);

    mount(<CustomCursor type="six" />);
    await sleep(50);

    hover(document.body, btn);
    await sleep(50);
    hover(btn, icon);
    await sleep(50);
    expect(cursor().style.width).toBe("120px");
    expect(cursor().style.height).toBe("40px");

    hover(icon, document.body);
    await sleep(50);
    expect(cursor().style.width).toBe("20px");

    expect(logs).not.toHaveBeenCalled();
  });
});

describe("magnet", () => {
  const setup = () => {
    document.body.innerHTML = `<button id="mag" class="cursor-magnet">Buy</button>`;
    const mag = document.getElementById("mag")!;
    rect(mag, 400, 100, 50, 50);
    document.elementFromPoint = () => mag;
    return mag;
  };

  it("doesnt spam hover events while the mouse moves a bit", async () => {
    const mag = setup();
    let events = 0;
    mag.addEventListener("mouseover", () => events++);
    mag.addEventListener("mouseleave", () => events++);

    mount(<CustomCursor type="one" delay={0} magnetEffect magnetStrength={50} magnetRange={100} />);
    await sleep(50);
    move(380, 125);
    await sleep(600);

    events = 0;
    for (let i = 0; i < 30; i++) {
      move(380 + (i % 3), 125);
      await sleep(16);
    }
    expect(events).toBeLessThanOrEqual(1);
  });

  it("a click reaches the element once", async () => {
    const mag = setup();
    let clicks = 0;
    let passes = 0;
    const count = () => passes++;
    mag.addEventListener("click", () => clicks++);
    document.addEventListener("click", count, true);

    mount(<CustomCursor type="one" delay={0} magnetEffect magnetStrength={50} magnetRange={100} />);
    await sleep(50);
    move(380, 125);
    await sleep(600);

    mag.dispatchEvent(new MouseEvent("click", { bubbles: true, clientX: 380, clientY: 125 }));
    document.removeEventListener("click", count, true);

    expect(clicks).toBe(1);
    expect(passes).toBe(1);
  });
});
