import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import Lab from "@/components/blog/TicTacToeLab";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

/**
 * Standalone playground over the exact solution of Infinite Tic-Tac-Toe.
 * The companion piece to the post, given its own page so it can be linked
 * and used on its own.
 */
const TicTacToeLabPage = () => (
  <div className="min-h-screen bg-background">
    <Navbar />
    <main className="pt-28 pb-24">
      <div className="container mx-auto max-w-4xl px-6">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <Link
            to="/blog/solving-infinite-tic-tac-toe"
            className="mb-8 inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft size={16} />
            Back to the write-up
          </Link>

          <h1 className="mb-4 font-serif text-4xl font-bold leading-tight text-foreground sm:text-5xl">
            Infinite Tic-Tac-Toe, solved
          </h1>
          <p className="mb-4 text-lg text-muted-foreground">
            A playground over the complete solution. Play a position out and see
            its exact value — a forced win for either side, or an infinite game.
          </p>
          <p className="mb-10 text-sm leading-relaxed text-muted-foreground">
            Each player keeps at most three marks; placing a fourth removes their
            oldest, before the win is checked. The board never fills, so a game
            either ends in a line or runs forever. Positions are built by playing
            moves rather than placing marks freely, because only positions
            reachable from an empty board have a defined value.
          </p>

          <div className="rounded-xl border border-border bg-card p-5 sm:p-6">
            <Lab />
          </div>

          <p className="mt-6 text-xs leading-relaxed text-muted-foreground">
            The retrograde solve runs in your browser — all 116,074 reachable
            positions, computed on load rather than shipped as a table. The
            reasoning behind it is in{" "}
            <Link
              to="/blog/solving-infinite-tic-tac-toe"
              className="text-primary underline underline-offset-2 hover:no-underline"
            >
              the write-up
            </Link>
            , and the original solver is{" "}
            <a
              href="https://github.com/bg2404/infinite-tic-tac-toe/tree/main/study"
              target="_blank"
              rel="noreferrer"
              className="text-primary underline underline-offset-2 hover:no-underline"
            >
              on GitHub
            </a>
            . To play the game itself, it is{" "}
            <a
              href="https://bhaskergoel.com/tic-tac-toe"
              target="_blank"
              rel="noreferrer"
              className="text-primary underline underline-offset-2 hover:no-underline"
            >
              here
            </a>
            .
          </p>
        </motion.div>
      </div>
    </main>
    <Footer />
  </div>
);

export default TicTacToeLabPage;
