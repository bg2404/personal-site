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
  gradient,
}: {
  delay: number;
  size: number;
  x: string;
  y: string;
  gradient: string;
}) => (
  <motion.div
    className="absolute rounded-full blur-3xl"
    style={{
      width: size,
      height: size,
      left: x,
      top: y,
      background: gradient,
    }}
    animate={{
      y: [0, -30, 0],
      x: [0, 15, 0],
      scale: [1, 1.1, 1],
      opacity: [0.3, 0.5, 0.3],
    }}
    transition={{
      duration: 8 + delay,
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
      {/* Animated gradient background */}
      <div
        className="absolute inset-0 animate-gradient-shift"
        style={{
          backgroundImage: `linear-gradient(135deg, hsl(var(--primary) / 0.08) 0%, hsl(var(--accent) / 0.06) 25%, transparent 50%, hsl(var(--primary) / 0.05) 75%, hsl(var(--accent) / 0.08) 100%)`,
          backgroundSize: "400% 400%",
        }}
      />

      {/* Grid pattern */}
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.04]"
        style={{
          backgroundImage: `linear-gradient(hsl(var(--foreground)) 1px, transparent 1px), linear-gradient(90deg, hsl(var(--foreground)) 1px, transparent 1px)`,
          backgroundSize: "60px 60px",
        }}
      />

      {/* Noise texture */}
      <div className="absolute inset-0 bg-noise pointer-events-none" />

      {/* Gradient overlays */}
      <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-background/80" />

      {/* Floating orbs */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <FloatingOrb delay={0} size={300} x="5%" y="10%" gradient="radial-gradient(circle, hsl(var(--primary) / 0.15), transparent 70%)" />
        <FloatingOrb delay={2} size={250} x="75%" y="5%" gradient="radial-gradient(circle, hsl(var(--accent) / 0.12), transparent 70%)" />
        <FloatingOrb delay={4} size={200} x="70%" y="60%" gradient="radial-gradient(circle, hsl(var(--primary) / 0.1), transparent 70%)" />
        <FloatingOrb delay={1} size={280} x="0%" y="55%" gradient="radial-gradient(circle, hsl(var(--accent) / 0.1), transparent 70%)" />
        <FloatingOrb delay={3} size={150} x="50%" y="75%" gradient="radial-gradient(circle, hsl(var(--primary) / 0.08), transparent 70%)" />
      </div>

      <div className="container relative z-10 mx-auto px-6 max-w-5xl text-center flex-1 flex flex-col items-center justify-center">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, ease: [0.25, 0.46, 0.45, 0.94] }}
        >
          {/* Status badge with glow */}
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

          {/* Name with gradient */}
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

          {/* Typing animation with bolder cursor */}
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

          {/* CTA buttons with glow */}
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
              className="group p-3.5 rounded-full border border-border bg-card/50 backdrop-blur-sm hover:border-primary/50 hover:text-primary hover:glow-sm transition-all duration-300"
              aria-label="GitHub"
            >
              <Github size={20} className="group-hover:scale-110 transition-transform" />
            </a>
            <a
              href={personalInfo.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="group p-3.5 rounded-full border border-border bg-card/50 backdrop-blur-sm hover:border-primary/50 hover:text-primary hover:glow-sm transition-all duration-300"
              aria-label="LinkedIn"
            >
              <Linkedin size={20} className="group-hover:scale-110 transition-transform" />
            </a>
            <a
              href={`mailto:${personalInfo.email}`}
              className="group p-3.5 rounded-full border border-border bg-card/50 backdrop-blur-sm hover:border-primary/50 hover:text-primary hover:glow-sm transition-all duration-300"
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

      {/* Bottom stats bar with gradient border */}
      <motion.div
        className="relative z-10 w-full border-t border-primary/10 bg-card/60 backdrop-blur-xl"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.2, duration: 0.8 }}
      >
        {/* Gradient line on top */}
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

      {/* Scroll indicator with glow */}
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
