/* The site's security policy lives in two places: the <meta> policy Astro
   writes into every page, and the few headers Codeberg Pages lets us send. */

import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import config from "../../astro.config.mjs";

const csp = config.security?.csp;
if (typeof csp !== "object") throw new Error("astro.config.mjs has no CSP");
const directives: readonly string[] = csp.directives ?? [];

const headersFile = "public/_headers";
const headers = existsSync(headersFile)
  ? readFileSync(headersFile, "utf8")
      .split("\n")
      .filter((line) => /^\s+[^\s#]/.test(line))
      .map((line) => line.trim())
  : [];

describe("the meta policy", () => {
  it("blocks inline style attributes", () => {
    expect(csp.styleDirective?.resources).toContainEqual({
      resource: "'none'",
      kind: "attribute",
    });
  });

  it("lets the page make no requests of its own", () => {
    expect(directives).toContain("connect-src 'none'");
  });

  it.each(["frame-ancestors", "worker-src"])("has no %s", (name) => {
    expect(directives.filter((d) => d.startsWith(name))).toEqual([]);
  });
});

describe("public/_headers", () => {
  // https://docs.codeberg.org/codeberg-pages/advanced-usage/
  const allowed = [
    "X-Clacks-Overhead",
    "Access-Control-Allow-Origin",
    "Access-Control-Expose-Headers",
    "Content-Type",
    "Referrer-Policy",
    "Content-Security-Policy",
    "X-Frame-Options",
    "Permissions-Policy",
  ];

  it("sends only headers Codeberg Pages allows, or the whole rule is dropped", () => {
    const names = headers.map((line) => line.split(":")[0]);
    expect(names.length).toBeGreaterThan(0);
    expect(names.filter((name) => !allowed.includes(name!))).toEqual([]);
  });

  it("forbids embedding the site in a frame", () => {
    expect(headers).toContain("X-Frame-Options: DENY");
    const policy = headers.find((h) =>
      h.startsWith("Content-Security-Policy:"),
    );
    expect(policy).toMatch(/[:;] frame-ancestors 'none'(;|$)/);
  });
});
