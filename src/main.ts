declare global {
  interface Window {
    GIFTOMATIC_DEALS_ENDPOINT?: string;
  }
  interface ImportMetaEnv {
    readonly GIFTOMATIC_DEALS_ENDPOINT?: string;
  }
}

// The npm package is served as-is from a CDN, so unlike the giftomatic-main
// bundle the URL can't be replaced at serve time. The default is fixed at
// build time, and a page can override it per element or globally.
const DEFAULT_ENDPOINT =
  import.meta.env.GIFTOMATIC_DEALS_ENDPOINT ?? "https://www.giftomatic.io";

// Must match the message type posted by `reportEmbeddedHeight` in the iframe.
const EMBED_HEIGHT_MESSAGE = "giftomatic:embed:height";

// Height used until the iframe reports its actual content height.
const INITIAL_HEIGHT = 285; // px

// ideally we'd use document.adoptedStyleSheets.
// But that is not supported in older safari browsers older than safari 16.4
const STYLES = `
	:host {
		display: block;
		width: 100%;
	}
	iframe {
		border: 0;
		display: block;
		overflow: hidden;
		width: 100%;
	}
`;

/**
 * A web component for embedding the iframe with the promotions snippet.
 *
 * To make embedding easier this web component wraps the iframe and handles
 * the height adjustment automatically based on content changes.
 */
export class GiftomaticDeals extends HTMLElement {
  // Subclasses that read extra attributes in `embedUrl` add them here, e.g.
  // `return [...super.observedAttributes, "admin"]`.
  static get observedAttributes() {
    return ["dataset", "endpoint"];
  }

  declare private iframe: HTMLIFrameElement;
  // remember to compare with `MessageEvent.origin`.
  declare private origin: string | undefined;

  constructor() {
    super();
    const style = document.createElement("style");
    style.textContent = STYLES;
    this.iframe = document.createElement("iframe");
    this.iframe.title = "Giftomatic Promotions";
    this.iframe.loading = "lazy";
    this.iframe.style.height = `${INITIAL_HEIGHT}px`;
    this.attachShadow({ mode: "closed" }).append(style, this.iframe);
    this.handleMessage = this.handleMessage.bind(this);
  }

  connectedCallback() {
    window.addEventListener("message", this.handleMessage);
    this.update();
  }

  disconnectedCallback() {
    window.removeEventListener("message", this.handleMessage);
  }

  attributeChangedCallback(
    _name: string,
    oldValue: string | null,
    newValue: string | null,
  ) {
    if (this.isConnected && oldValue !== newValue) {
      this.update();
    }
  }

  private update() {
    // The global is read on every update, so it may be set after this script.
    const endpoint =
      this.getAttribute("endpoint") ??
      window.GIFTOMATIC_DEALS_ENDPOINT ??
      DEFAULT_ENDPOINT;
    try {
      this.origin = new URL(endpoint).origin;
    } catch {
      throw new Error(`Invalid endpoint URL: ${endpoint}`);
    }

    const url = this.embedUrl(this.origin);

    // setting the same src would reload the iframe
    if (this.iframe.src !== url.href) {
      this.iframe.src = url.href;
    }
  }

  /**
   * The URL of the embedded page. Subclasses override this to add query
   * parameters, starting from `super.embedUrl(origin)`.
   */
  protected embedUrl(origin: string): URL {
    const url = new URL("/embed", origin);
    const dataset = this.getAttribute("dataset");
    if (dataset) {
      url.searchParams.set("dataset", dataset);
    }
    return url;
  }

  private handleMessage(event: MessageEvent) {
    const data: unknown = event.data;
    if (
      event.origin !== this.origin ||
      event.source !== this.iframe.contentWindow ||
      !data ||
      typeof data !== "object" ||
      !("type" in data) ||
      data.type !== EMBED_HEIGHT_MESSAGE ||
      !("height" in data) ||
      typeof data.height !== "number"
    ) {
      return;
    }
    this.iframe.style.height = `${Math.ceil(data.height)}px`;
  }
}

if (!customElements.get("giftomatic-deals")) {
  customElements.define("giftomatic-deals", GiftomaticDeals);
}

if (!customElements.get("giftomatic-promotions")) {
  customElements.define(
    "giftomatic-promotions",
    class GiftomaticPromotions extends GiftomaticDeals {},
  );
}
