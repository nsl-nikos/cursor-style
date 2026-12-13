import * as React from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CustomCursor } from "../src";
import { cleanup, cursor, hover, mount, move, rect, sleep } from "./helpers";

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
    await sleep(1000);
    expect(renders).toBe(0);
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
    await sleep(800);

    const tilt = Number((cursor().style.transform.match(/rotate\(([-\d.e]+)deg\)/) || [, "0"])[1]);
    expect(Math.abs(tilt)).toBeLessThan(0.5);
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
    mount(<CustomCursor type="five" showImages imageSize={30} imageFadeDuration={30} />);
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
    await sleep(450); // imageFadeDuration 30 = 300ms
    expect(img()).toBeNull();

    hover(document.body, link);
    await sleep(200);
    expect(img()).not.toBeNull();

    hover(link, document.body);
    await sleep(450);
    expect(img()).toBeNull();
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

    mount(<CustomCursor type="one" delay={0} magnetEffect magnetStrength={5} magnetRange={10} />);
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

    mount(<CustomCursor type="one" delay={0} magnetEffect magnetStrength={5} magnetRange={10} />);
    await sleep(50);
    move(380, 125);
    await sleep(600);

    mag.dispatchEvent(new MouseEvent("click", { bubbles: true, clientX: 380, clientY: 125 }));
    document.removeEventListener("click", count, true);

    expect(clicks).toBe(1);
    expect(passes).toBe(1);
  });
});
