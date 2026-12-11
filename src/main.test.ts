import { afterEach, describe, expect, test, vi } from "vitest";
import { GiftomaticDeals } from "./main";

const serviceOrigin = "https://www.giftomatic.io";
const embedUrl = `${serviceOrigin}/embed?dataset=GIFTOMATIC`;

function renderEmbed(
  attributes: Record<string, string>,
  tagName = "giftomatic-deals",
) {
  // The shadow root is closed, so get it from the attachShadow call.
  const attachShadow = vi.spyOn(Element.prototype, "attachShadow");
  const embed = document.createElement(tagName);
  const shadowRoot: ShadowRoot = attachShadow.mock.results[0]!.value;
  attachShadow.mockRestore();

  for (const [name, value] of Object.entries(attributes)) {
    embed.setAttribute(name, value);
  }
  document.body.append(embed);
  const iframe = shadowRoot.querySelector("iframe");
  if (!iframe) {
    throw new Error("The embed did not render an iframe");
  }
  return { embed, iframe };
}

function postHeight(
  height: unknown,
  source: MessageEventSource | null,
  origin = serviceOrigin,
) {
  window.dispatchEvent(
    new MessageEvent("message", {
      data: { type: "giftomatic:embed:height", height },
      origin,
      source,
    }),
  );
}

afterEach(() => {
  document.body.replaceChildren();
  vi.unstubAllGlobals();
});

describe("giftomatic-deals", () => {
  /**
   * Given: A giftomatic-deals or giftomatic-promotions element with a dataset
   * When: The element is added to the page
   * Then: The iframe loads the embed page for the dataset, with the initial
   *       height
   */
  test.each(["giftomatic-deals", "giftomatic-promotions"])(
    "%s loads the embed page for the dataset",
    (tagName) => {
      const { iframe } = renderEmbed({ dataset: "GIFTOMATIC" }, tagName);

      expect(iframe.src).toBe(embedUrl);
      expect(iframe.style.height).toBe("285px");
    },
  );

  /**
   * Given: A giftomatic-deals element without a dataset
   * When: The element is added to the page
   * Then: The iframe loads the embed page without a dataset
   */
  test("omits the dataset when none is configured", () => {
    const { iframe } = renderEmbed({});

    expect(iframe.src).toBe(`${serviceOrigin}/embed`);
  });

  /**
   * Given: A giftomatic-deals element with an admin attribute
   * When: The element is added to the page
   * Then: The iframe ignores it, as admin is only added by a subclass
   */
  test("ignores the admin attribute", () => {
    const { iframe } = renderEmbed({ dataset: "GIFTOMATIC", admin: "" });

    expect(iframe.src).toBe(embedUrl);
  });

  /**
   * Given: A giftomatic-deals element on the page
   * When: Its dataset attribute changes
   * Then: The iframe loads the embed page for the new dataset, and still
   *       resizes to posted heights
   */
  test("loads the new dataset when the attribute changes", () => {
    const { embed, iframe } = renderEmbed({ dataset: "GIFTOMATIC" });

    embed.setAttribute("dataset", "OTHER");
    postHeight(200, iframe.contentWindow);

    expect(iframe.src).toBe(`${serviceOrigin}/embed?dataset=OTHER`);
    expect(iframe.style.height).toBe("200px");
  });

  /**
   * Given: A giftomatic-deals element on the page
   * When: The iframe posts its content height
   * Then: The iframe gets that height, rounded up to whole pixels
   */
  test.each([
    [200, "200px"],
    [456.2, "457px"],
  ])("resizes the iframe to the posted height %s", (height, expected) => {
    const { iframe } = renderEmbed({ dataset: "GIFTOMATIC" });

    postHeight(height, iframe.contentWindow);

    expect(iframe.style.height).toBe(expected);
  });

  /**
   * Given: A giftomatic-deals element on the page
   * When: A height is posted that isn't from its iframe at the endpoint's origin, or isn't a number
   * Then: The iframe keeps its height
   */
  test.each([
    ["from another origin", 200, "iframe", "https://example.com"],
    ["from another window", 200, "window", serviceOrigin],
    ["that is not a number", "200", "iframe", serviceOrigin],
  ])("ignores a height %s", (_case, height, source, origin) => {
    const { iframe } = renderEmbed({ dataset: "GIFTOMATIC" });
    const initialHeight = iframe.style.height;

    postHeight(
      height,
      source === "iframe" ? iframe.contentWindow : window,
      origin,
    );

    expect(iframe.style.height).toBe(initialHeight);
  });

  /**
   * Given: A giftomatic-deals element that was removed from the page
   * When: The iframe posts its content height
   * Then: The iframe keeps its height, as the element stopped listening
   */
  test("stops listening when removed from the page", () => {
    const { embed, iframe } = renderEmbed({ dataset: "GIFTOMATIC" });
    const initialHeight = iframe.style.height;
    embed.remove();

    postHeight(200, iframe.contentWindow);

    expect(iframe.style.height).toBe(initialHeight);
  });

  /**
   * Given: A giftomatic-deals element with an endpoint attribute
   * When: The element is added to the page
   * Then: The iframe loads the embed page from that endpoint's origin
   */
  test("loads the embed page from the endpoint attribute", () => {
    const { iframe } = renderEmbed({
      dataset: "GIFTOMATIC",
      endpoint: "https://staging.giftomatic.io/some/path",
    });

    expect(iframe.src).toBe(
      "https://staging.giftomatic.io/embed?dataset=GIFTOMATIC",
    );
  });

  /**
   * Given: The GIFTOMATIC_DEALS_ENDPOINT global is set
   * When: A giftomatic-deals element is added to the page
   * Then: The iframe loads the embed page from that endpoint
   */
  test("loads the embed page from the global endpoint", () => {
    vi.stubGlobal("GIFTOMATIC_DEALS_ENDPOINT", "https://global.giftomatic.io");

    const { iframe } = renderEmbed({ dataset: "GIFTOMATIC" });

    expect(iframe.src).toBe(
      "https://global.giftomatic.io/embed?dataset=GIFTOMATIC",
    );
  });

  /**
   * Given: The GIFTOMATIC_DEALS_ENDPOINT global is set
   * When: A giftomatic-deals element with an endpoint attribute is added
   * Then: The attribute takes precedence
   */
  test("prefers the endpoint attribute over the global", () => {
    vi.stubGlobal("GIFTOMATIC_DEALS_ENDPOINT", "https://global.giftomatic.io");

    const { iframe } = renderEmbed({
      dataset: "GIFTOMATIC",
      endpoint: "https://staging.giftomatic.io",
    });

    expect(iframe.src).toBe(
      "https://staging.giftomatic.io/embed?dataset=GIFTOMATIC",
    );
  });

  /**
   * Given: A giftomatic-deals element on the page
   * When: Its endpoint attribute is set to an invalid URL
   * Then: It throws and the iframe keeps loading the previous endpoint
   */
  test("rejects an invalid endpoint attribute", () => {
    const { embed, iframe } = renderEmbed({ dataset: "GIFTOMATIC" });

    expect(() => embed.setAttribute("endpoint", "not a url")).toThrow(
      "Invalid endpoint URL: not a url",
    );
    expect(iframe.src).toBe(embedUrl);
  });

  /**
   * Given: A giftomatic-deals element on the page
   * When: Its endpoint changes and the new endpoint posts a height
   * Then: The iframe gets that height, and heights from the old endpoint are ignored
   */
  test("accepts heights from the new endpoint after it changes", () => {
    const { embed, iframe } = renderEmbed({ dataset: "GIFTOMATIC" });

    embed.setAttribute("endpoint", "https://staging.giftomatic.io");
    postHeight(300, iframe.contentWindow, "https://staging.giftomatic.io");
    postHeight(200, iframe.contentWindow);

    expect(iframe.style.height).toBe("300px");
  });
});

describe("extending GiftomaticDeals", () => {
  customElements.define(
    "giftomatic-deals-admin",
    class GiftomaticDealsAdmin extends GiftomaticDeals {
      static override get observedAttributes() {
        return [...super.observedAttributes, "admin"];
      }

      protected override embedUrl(origin: string) {
        const url = super.embedUrl(origin);
        if (this.hasAttribute("admin")) {
          url.searchParams.set("admin", "true");
        }
        return url;
      }
    },
  );

  /**
   * Given: A subclass that adds the admin query parameter
   * When: Its element is added to the page with the admin attribute
   * Then: The iframe loads the admin embed page
   */
  test("adds query parameters to the embed page", () => {
    const { iframe } = renderEmbed(
      { dataset: "GIFTOMATIC", admin: "" },
      "giftomatic-deals-admin",
    );

    expect(iframe.src).toBe(`${embedUrl}&admin=true`);
  });

  /**
   * Given: A subclass that observes the admin attribute
   * When: The admin attribute is removed
   * Then: The iframe loads the embed page without the admin query parameter
   */
  test("updates when an extra observed attribute changes", () => {
    const { embed, iframe } = renderEmbed(
      { dataset: "GIFTOMATIC", admin: "" },
      "giftomatic-deals-admin",
    );

    embed.removeAttribute("admin");

    expect(iframe.src).toBe(embedUrl);
  });
});
