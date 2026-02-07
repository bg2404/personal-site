import { motion } from "framer-motion";
import { Github, Linkedin, Mail, Download, ArrowDown, Code2, Award, Building2 } from "lucide-react";
import { useTypingAnimation } from "@/hooks/useTypingAnimation";
import { personalInfo } from "@/data/resume";
import { Button } from "@/components/ui/button";

const FloatingShape = ({
  delay,
  size,
  x,
  y,
  filled,
}: {
  delay: number;
  size: number;
  x: string;
  y: string;
  filled?: boolean;
}) => (
  <motion.div
    className={filled ? "absolute rounded-full bg-primary/[0.06]" : "absolute rounded-full border border-primary/15"}
    style={{ width: size, height: size, left: x, top: y }}
    animate={{
      y: [0, -25, 0],
      rotate: [0, 180, 360],
      opacity: filled ? [0.06, 0.12, 0.06] : [0.15, 0.35, 0.15],
    }}
    transition={{
      duration: 8,
      delay,
      repeat: Infinity,
      ease: "easeInOut",
    }}
  />
);

const quickStats = [
  { icon: Building2, label: "3+ Companies", sublabel: "Google, D.E. Shaw, Nutanix" },
  { icon: Code2, label: "4+ Years", sublabel: "Professional Experience" },
  { icon: Award, label: "ICPC AIR 50", sublabel: "Competitive Programming" },
];

const HeroSection = () => {
  const typedText = useTypingAnimation(personalInfo.roles, 80, 40, 2500);

  const scrollToAbout = () => {
    document.querySelector("#about")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden">
      {/* Grid pattern background */}
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.035]"
        style={{
          backgroundImage: `linear-gradient(hsl(var(--foreground)) 1px, transparent 1px), linear-gradient(90deg, hsl(var(--foreground)) 1px, transparent 1px)`,
          backgroundSize: "60px 60px",
        }}
      />

      {/* Gradient overlays */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/[0.06] via-transparent to-primary/[0.04]" />
      <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-background/60" />

      {/* Floating geometric shapes */}
      <div className="absolute inset-0 pointer-events-none">
        <FloatingShape delay={0} size={180} x="5%" y="15%" filled />
        <FloatingShape delay={2} size={120} x="82%" y="10%" />
        <FloatingShape delay={4} size={90} x="75%" y="65%" filled />
        <FloatingShape delay={1} size={140} x="10%" y="60%" />
        <FloatingShape delay={3} size={60} x="55%" y="78%" />
        <FloatingShape delay={5} size={100} x="45%" y="8%" filled />
        <FloatingShape delay={2.5} size={50} x="90%" y="45%" />
      </div>

      <div className="container relative z-10 mx-auto px-6 max-w-5xl text-center flex-1 flex flex-col items-center justify-center">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        >
          <motion.div
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-border bg-card/80 backdrop-blur-sm text-sm text-muted-foreground mb-8"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
          >
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
            Open to opportunities
          </motion.div>

          <h1 className="font-serif text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-bold text-foreground mb-5 tracking-tight leading-[1.05]">
            {personalInfo.name.split(" ")[0]}
            <br />
            <span className="text-primary">{personalInfo.name.split(" ").slice(1).join(" ")}</span>
          </h1>

          <div className="h-9 sm:h-10 flex items-center justify-center mb-8">
            <span className="text-lg sm:text-xl text-muted-foreground font-medium">
              {typedText}
            </span>
            <span className="w-0.5 h-6 bg-primary ml-1 animate-cursor-blink" />
          </div>

          <motion.p
            className="text-base sm:text-lg text-muted-foreground/80 max-w-xl mx-auto mb-10 leading-relaxed"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
          >
            Building scalable systems at Google. Passionate about algorithms, distributed systems, and pushing the boundaries of engineering.
          </motion.p>

          <motion.div
            className="flex items-center justify-center gap-3 mb-8"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
          >
            <a
              href={personalInfo.github}
              target="_blank"
              rel="noopener noreferrer"
              className="p-3 rounded-full border border-border bg-card/50 hover:border-primary hover:text-primary hover:bg-primary/5 transition-all duration-300"
              aria-label="GitHub"
            >
              <Github size={20} />
            </a>
            <a
              href={personalInfo.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="p-3 rounded-full border border-border bg-card/50 hover:border-primary hover:text-primary hover:bg-primary/5 transition-all duration-300"
              aria-label="LinkedIn"
            >
              <Linkedin size={20} />
            </a>
            <a
              href={`mailto:${personalInfo.email}`}
              className="p-3 rounded-full border border-border bg-card/50 hover:border-primary hover:text-primary hover:bg-primary/5 transition-all duration-300"
              aria-label="Email"
            >
              <Mail size={20} />
            </a>

            <div className="w-px h-8 bg-border mx-2" />

            <Button asChild variant="default" size="lg" className="gap-2 rounded-full">
              <a href={personalInfo.resumeUrl} download>
                <Download size={16} />
                Resume
              </a>
            </Button>
          </motion.div>
        </motion.div>
      </div>

      {/* Bottom stats bar */}
      <motion.div
        className="relative z-10 w-full border-t border-border/50 bg-card/40 backdrop-blur-md"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.8, duration: 0.6 }}
      >
        <div className="container mx-auto px-6 max-w-5xl py-5">
          <div className="grid grid-cols-3 gap-4">
            {quickStats.map((stat) => (
              <div key={stat.label} className="flex items-center gap-3 justify-center">
                <div className="p-2 rounded-lg bg-primary/10 text-primary hidden sm:block">
                  <stat.icon size={18} />
                </div>
                <div className="text-center sm:text-left">
                  <p className="text-sm font-semibold text-foreground">{stat.label}</p>
                  <p className="text-xs text-muted-foreground hidden sm:block">{stat.sublabel}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </motion.div>

      {/* Scroll indicator */}
      <motion.button
        onClick={scrollToAbout}
        className="absolute bottom-24 left-1/2 -translate-x-1/2 text-muted-foreground hover:text-foreground transition-colors z-10"
        animate={{ y: [0, 8, 0] }}
        transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
        aria-label="Scroll to about"
      >
        <ArrowDown size={22} />
      </motion.button>
    </section>
  );
};

export default HeroSection;
