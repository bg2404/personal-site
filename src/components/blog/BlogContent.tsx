import { Fragment, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { FIGURES } from "./TicTacToeFigures";
import { QUANTUM_FIGURES } from "./QuantumFigures";

/**
 * Renders a post's content blocks.
 *
 * Block grammar (a block is one string in the post's `content` array):
 *   "## Heading"        section heading
 *   "### Heading"       sub-heading
 *   ":::figure-name"    a registered interactive figure
 *   "> text"            pull-quote / aside
 *   "| a | b |\n..."    table; first row is the header
 *   anything else       paragraph
 *
 * Inline: **bold**, *italic*, `code`, [link](href). Plain paragraphs in the
 * existing posts contain none of these, so they render exactly as before.
 */

// Bold must precede italic in the alternation, or "**x**" matches as italic.
const INLINE = /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/g;
const headingId = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

function inline(text: string): ReactNode[] {
  return text.split(INLINE).filter(Boolean).map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={i} className="font-semibold text-foreground">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith("*") && part.endsWith("*")) {
      return (
        <em key={i} className="italic">
          {part.slice(1, -1)}
        </em>
      );
    }
    if (part.startsWith("`") && part.endsWith("`")) {
      return (
        <code
          key={i}
          className="rounded bg-muted px-1.5 py-0.5 font-mono text-[0.85em] text-foreground [overflow-wrap:anywhere]"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    const link = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(part);
    if (link) {
      const [, text, href] = link;
      const cls = "text-primary underline underline-offset-2 hover:no-underline";
      // vercel.json rewrites this path to a separate deployment, so the router
      // must not take it.
      const playground = /^\/tic-tac-toe(\/|$)/.test(href);
      // Internal paths go through the router so they don't reload the app.
      if (href.startsWith("/") && !href.startsWith("/research/") && !playground) {
        return (
          <Link key={i} to={href} className={cls}>
            {text}
          </Link>
        );
      }
      return (
        <a
          key={i}
          href={href}
          className={cls}
          {...(playground || /^https?:/.test(href) ? { target: "_blank", rel: "noreferrer" } : {})}
        >
          {text}
        </a>
      );
    }
    return <Fragment key={i}>{part}</Fragment>;
  });
}

function Table({ block }: { block: string }) {
  const rows = block
    .trim()
    .split("\n")
    .map((line) =>
      line
        .replace(/^\||\|$/g, "")
        .split("|")
        .map((c) => c.trim())
    )
    // Drop markdown alignment separators like |---|---|
    .filter((cells) => !cells.every((c) => /^:?-{2,}:?$/.test(c)));

  const [header, ...body] = rows;

  return (
    <div className="my-8 -mx-6 overflow-x-auto px-6 sm:mx-0 sm:px-0">
      <table className="w-full min-w-[420px] border-collapse text-sm">
        <thead>
          <tr className="border-b border-border">
            {header.map((cell, i) => (
              <th
                key={i}
                className={`py-2.5 pr-4 font-medium text-foreground ${
                  i === 0 ? "text-left" : "text-right"
                }`}
              >
                {inline(cell)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {body.map((cells, r) => (
            <tr key={r} className="border-b border-border/50 last:border-0">
              {cells.map((cell, i) => (
                <td
                  key={i}
                  className={`py-2.5 pr-4 tabular-nums text-muted-foreground ${
                    i === 0 ? "text-left" : "text-right"
                  }`}
                >
                  {inline(cell)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function BlogContent({ content }: { content: string[] }) {
  return (
    <div className="prose-content space-y-5">
      {content.map((block, index) => {
        if (block.startsWith(":::")) {
          const name = block.slice(3).trim();
          const Figure = FIGURES[name] ?? QUANTUM_FIGURES[name];
          return Figure ? <Figure key={index} /> : null;
        }

        if (block.startsWith("## ")) {
          return (
            <h2
              key={index}
              id={headingId(block.slice(3))}
              className="font-serif text-2xl font-bold text-foreground mt-10 mb-4 scroll-mt-24"
            >
              {block.slice(3)}
            </h2>
          );
        }

        if (block.startsWith("### ")) {
          return (
            <h3
              key={index}
              id={headingId(block.slice(4))}
              className="font-serif text-lg font-bold text-foreground mt-8 mb-3 scroll-mt-24"
            >
              {block.slice(4)}
            </h3>
          );
        }

        if (block.startsWith("> ")) {
          return (
            <blockquote
              key={index}
              className="my-8 border-l-2 border-primary/50 pl-5 text-base italic leading-relaxed text-foreground/85"
            >
              {inline(block.slice(2))}
            </blockquote>
          );
        }

        if (block.startsWith("|")) {
          return <Table key={index} block={block} />;
        }

        return (
          <p key={index} className="text-base leading-relaxed text-muted-foreground">
            {inline(block)}
          </p>
        );
      })}
    </div>
  );
}
