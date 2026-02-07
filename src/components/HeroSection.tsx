import { motion } from "framer-motion";
import { Github, Linkedin, Mail, Download, ArrowDown, Code2, Award, Building2, Sparkles } from "lucide-react";
import { useTypingAnimation } from "@/hooks/useTypingAnimation";
import { personalInfo } from "@/data/resume";
import { Button } from "@/components/ui/button";

const FloatingOrb = ({
  delay,
  size,
  x,
  y,
  color,
  duration = 10,
}: {
  delay: number;
  size: number;
  x: string;
  y: string;
  color: string;
  duration?: number;
}) => (
  <motion.div
    className="absolute rounded-full"
    style={{
      width: size,
      height: size,
      left: x,
      top: y,
      background: color,
      filter: `blur(${Math.min(size * 0.35, 80)}px)`,
    }}
    animate={{
      y: [0, -35, 15, -25, 0],
      x: [0, 20, -15, 25, 0],
      scale: [1, 1.2, 0.9, 1.15, 1],
    }}
    transition={{
      duration,
      delay,
      repeat: Infinity,
      ease: "easeInOut",
    }}
  />
);

const Particle = ({ delay, x, size }: { delay: number; x: string; size: number }) => (
  <motion.div
    className="absolute rounded-full"
    style={{
      width: size,
      height: size,
      left: x,
      bottom: "0%",
      background: "hsl(var(--primary))",
    }}
    animate={{
      y: [0, -700],
      opacity: [0, 0.7, 0.5, 0],
    }}
    transition={{
      duration: 7 + Math.random() * 5,
      delay,
      repeat: Infinity,
      ease: "easeOut",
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
    <section className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden bg-background">
      {/* === BACKGROUND LAYERS === */}

      {/* Layer 1: Large colored blobs — these are the most visible */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <FloatingOrb delay={0} size={400} x="-5%" y="0%" duration={13} color="hsl(var(--primary) / 0.18)" />
        <FloatingOrb delay={2} size={350} x="65%" y="-10%" duration={15} color="hsl(var(--accent) / 0.15)" />
        <FloatingOrb delay={4} size={280} x="60%" y="50%" duration={11} color="hsl(var(--primary) / 0.12)" />
        <FloatingOrb delay={1} size={320} x="-10%" y="45%" duration={14} color="hsl(var(--accent) / 0.13)" />
        <FloatingOrb delay={3} size={200} x="35%" y="65%" duration={10} color="hsl(var(--primary) / 0.1)" />
        <FloatingOrb delay={5} size={300} x="20%" y="-15%" duration={16} color="hsl(var(--accent) / 0.1)" />
        <FloatingOrb delay={6} size={180} x="80%" y="35%" duration={9} color="hsl(var(--primary) / 0.14)" />
      </div>

      {/* Layer 2: Mesh gradient overlay that pulses */}
      <motion.div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: "radial-gradient(ellipse 80% 60% at 30% 40%, hsl(var(--primary) / 0.08), transparent 70%), radial-gradient(ellipse 60% 80% at 75% 25%, hsl(var(--accent) / 0.06), transparent 70%)",
        }}
        animate={{ opacity: [0.6, 1, 0.6] }}
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* Layer 3: Grid pattern */}
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.04]"
        style={{
          backgroundImage: `linear-gradient(hsl(var(--foreground)) 1px, transparent 1px), linear-gradient(90deg, hsl(var(--foreground)) 1px, transparent 1px)`,
          backgroundSize: "60px 60px",
        }}
      />

      {/* Layer 4: Dot overlay */}
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.05]"
        style={{
          backgroundImage: `radial-gradient(circle 1.5px, hsl(var(--primary) / 0.5) 1px, transparent 1px)`,
          backgroundSize: "32px 32px",
        }}
      />

      {/* Layer 5: Noise */}
      <div className="absolute inset-0 bg-noise pointer-events-none" />

      {/* Layer 6: Rising particles */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <Particle delay={0} x="12%" size={3} />
        <Particle delay={1.2} x="28%" size={2} />
        <Particle delay={2.5} x="48%" size={4} />
        <Particle delay={0.6} x="62%" size={3} />
        <Particle delay={1.8} x="78%" size={2} />
        <Particle delay={3.5} x="38%" size={3} />
        <Particle delay={4.2} x="72%" size={2} />
        <Particle delay={5} x="22%" size={3} />
        <Particle delay={2} x="55%" size={2} />
        <Particle delay={6} x="88%" size={3} />
      </div>

      {/* Layer 7: Animated horizontal line */}
      <motion.div
        className="absolute left-0 right-0 h-[2px] pointer-events-none"
        style={{
          top: "35%",
          background: "linear-gradient(90deg, transparent 0%, hsl(var(--primary) / 0.2) 20%, hsl(var(--accent) / 0.15) 50%, hsl(var(--primary) / 0.2) 80%, transparent 100%)",
        }}
        animate={{ opacity: [0.2, 0.6, 0.2] }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* Layer 8: Edge vignette */}
      <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-background/70 pointer-events-none" />
      <div className="absolute inset-0 bg-gradient-to-r from-background/40 via-transparent to-background/40 pointer-events-none" />

      {/* === CONTENT === */}
      <div className="container relative z-10 mx-auto px-6 max-w-5xl text-center flex-1 flex flex-col items-center justify-center">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, ease: [0.25, 0.46, 0.45, 0.94] }}
        >
          {/* Status badge */}
          <motion.div
            className="inline-flex items-center gap-2.5 px-5 py-2.5 rounded-full border border-primary/20 bg-primary/5 backdrop-blur-md text-sm text-foreground mb-10 glow-sm"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3, type: "spring", stiffness: 200 }}
          >
            <motion.span
              className="w-2.5 h-2.5 rounded-full bg-green-500"
              animate={{ scale: [1, 1.3, 1], opacity: [1, 0.7, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
            />
            <span className="font-medium">Open to opportunities</span>
            <Sparkles size={14} className="text-primary" />
          </motion.div>

          {/* Name */}
          <h1 className="font-serif text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-bold mb-5 tracking-tight leading-[1.05]">
            <motion.span
              className="inline-block text-foreground"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4, duration: 0.8 }}
            >
              {personalInfo.name.split(" ")[0]}
            </motion.span>
            <br />
            <motion.span
              className="inline-block text-gradient"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.6, duration: 0.8 }}
            >
              {personalInfo.name.split(" ").slice(1).join(" ")}
            </motion.span>
          </h1>

          {/* Typing animation */}
          <div className="h-10 sm:h-12 flex items-center justify-center mb-8">
            <span className="text-lg sm:text-xl md:text-2xl text-muted-foreground font-medium font-mono">
              {typedText}
            </span>
            <motion.span
              className="w-0.5 h-7 bg-primary ml-1 rounded-full"
              animate={{ opacity: [1, 0, 1] }}
              transition={{ duration: 1, repeat: Infinity }}
            />
          </div>

          <motion.p
            className="text-base sm:text-lg text-muted-foreground/80 max-w-xl mx-auto mb-12 leading-relaxed"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
          >
            Building scalable systems at Google. Passionate about algorithms,
            distributed systems, and pushing the boundaries of engineering.
          </motion.p>

          {/* CTAs */}
          <motion.div
            className="flex items-center justify-center gap-4 mb-8"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1 }}
          >
            <a
              href={personalInfo.github}
              target="_blank"
              rel="noopener noreferrer"
              className="group p-3.5 rounded-full border border-border bg-card/50 backdrop-blur-sm hover:border-primary/50 hover:text-primary transition-all duration-300"
              aria-label="GitHub"
            >
              <Github size={20} className="group-hover:scale-110 transition-transform" />
            </a>
            <a
              href={personalInfo.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="group p-3.5 rounded-full border border-border bg-card/50 backdrop-blur-sm hover:border-primary/50 hover:text-primary transition-all duration-300"
              aria-label="LinkedIn"
            >
              <Linkedin size={20} className="group-hover:scale-110 transition-transform" />
            </a>
            <a
              href={`mailto:${personalInfo.email}`}
              className="group p-3.5 rounded-full border border-border bg-card/50 backdrop-blur-sm hover:border-primary/50 hover:text-primary transition-all duration-300"
              aria-label="Email"
            >
              <Mail size={20} className="group-hover:scale-110 transition-transform" />
            </a>

            <div className="w-px h-10 bg-border mx-1" />

            <Button asChild size="lg" className="gap-2.5 rounded-full px-7 glow-sm hover:glow-md transition-shadow duration-500 bg-gradient-to-r from-primary to-accent hover:from-primary/90 hover:to-accent/90 text-primary-foreground border-0">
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
        className="relative z-10 w-full border-t border-primary/10 bg-card/60 backdrop-blur-xl"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.2, duration: 0.8 }}
      >
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent" />

        <div className="container mx-auto px-6 max-w-5xl py-6">
          <div className="grid grid-cols-3 gap-4">
            {quickStats.map((stat, i) => (
              <motion.div
                key={stat.label}
                className="flex items-center gap-3 justify-center group"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1.4 + i * 0.1 }}
              >
                <div className="p-2.5 rounded-xl bg-gradient-to-br from-primary/15 to-accent/10 text-primary hidden sm:flex items-center justify-center group-hover:glow-sm transition-shadow duration-300">
                  <stat.icon size={18} />
                </div>
                <div className="text-center sm:text-left">
                  <p className="text-sm font-bold text-foreground">{stat.label}</p>
                  <p className="text-xs text-muted-foreground hidden sm:block">{stat.sublabel}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.div>

      {/* Scroll indicator */}
      <motion.button
        onClick={scrollToAbout}
        className="absolute bottom-24 left-1/2 -translate-x-1/2 text-primary/70 hover:text-primary transition-colors z-10"
        animate={{ y: [0, 10, 0] }}
        transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
        aria-label="Scroll to about"
      >
        <ArrowDown size={24} />
      </motion.button>
    </section>
  );
};

export default HeroSection;
