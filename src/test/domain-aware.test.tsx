import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it } from "vitest";
import BlogContent from "@/components/blog/BlogContent";
import CanonicalLink from "@/components/CanonicalLink";
import { blogPosts } from "@/data/blog-posts";

const canonical = () => document.querySelector<HTMLLinkElement>('link[rel="canonical"]');

describe("canonical link", () => {
  afterEach(() => canonical()?.remove());

  const renderAt = (path: string) =>
    render(
      <MemoryRouter initialEntries={[path]}>
        <CanonicalLink />
      </MemoryRouter>,
    );

  it("names the current page on the origin that served it", () => {
    renderAt("/blog/some-post");
    expect(canonical()?.href).toBe(`${window.location.origin}/blog/some-post`);
    expect(document.querySelectorAll('link[rel="canonical"]')).toHaveLength(1);
  });

  it("drops a trailing slash but keeps the root", () => {
    renderAt("/blog/");
    expect(canonical()?.href).toBe(`${window.location.origin}/blog`);
    renderAt("/");
    expect(canonical()?.href).toBe(`${window.location.origin}/`);
    expect(document.querySelectorAll('link[rel="canonical"]')).toHaveLength(1);
  });
});

describe("post links", () => {
  const renderPost = (content: string[]) =>
    render(
      <MemoryRouter>
        <BlogContent content={content} />
      </MemoryRouter>,
    );

  it("sends the playground to the server on the current domain, in a new tab", () => {
    renderPost(["Play it [here](/tic-tac-toe)."]);
    const link = screen.getByRole("link", { name: "here" });
    expect(link).toHaveAttribute("href", "/tic-tac-toe");
    expect(link).toHaveAttribute("target", "_blank");
  });

  it("keeps other internal paths in the router, in the same tab", () => {
    renderPost(["See [the blog](/blog) and [tic-tac-toe-ish](/tic-tac-toes)."]);
    expect(screen.getByRole("link", { name: "the blog" })).not.toHaveAttribute("target");
    expect(screen.getByRole("link", { name: "tic-tac-toe-ish" })).not.toHaveAttribute("target");
  });

  it("names no domain of its own in any post", () => {
    const text = blogPosts.flatMap((post) => post.content).join("\n");
    expect(text).not.toMatch(/https?:\/\/(www\.)?(bhaskergoel|furiouslad23)\.com/);
  });
});
