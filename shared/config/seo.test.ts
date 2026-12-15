import { describe, expect, it } from "vitest";
import { pageMetadata, SITE_NAME } from "./seo";

describe("pageMetadata", () => {
  const meta = pageMetadata({ title: "About", description: "Who we are.", path: "/about" });

  it("sets title, description and canonical", () => {
    expect(meta.title).toBe("About");
    expect(meta.description).toBe("Who we are.");
    expect(meta.alternates?.canonical).toBe("/about");
  });

  it("sets a full Open Graph block", () => {
    expect(meta.openGraph).toMatchObject({ title: "About", url: "/about", siteName: SITE_NAME, type: "website" });
  });
});
