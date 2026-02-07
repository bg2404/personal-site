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
  duration = 10,
}: {
  delay: number;
  size: number;
  x: string;
  y: string;
  gradient: string;
  duration?: number;
}) => (
  <motion.div
    className="absolute rounded-full"
    style={{
      width: size,
      height: size,
      left: x,
      top: y,
      background: gradient,
      filter: `blur(${Math.max(size * 0.4, 40)}px)`,
    }}
    animate={{
      y: [0, -40, 10, -20, 0],
      x: [0, 20, -10, 25, 0],
      scale: [1, 1.15, 0.95, 1.1, 1],
      opacity: [0.4, 0.6, 0.35, 0.55, 0.4],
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
    className="absolute rounded-full bg-primary/30"
    style={{ width: size, height: size, left: x, bottom: "-5%" }}
    animate={{
      y: [0, -800],
      x: [0, Math.random() > 0.5 ? 30 : -30],
      opacity: [0, 0.6, 0.4, 0],
      scale: [0.5, 1, 0.8, 0.3],
    }}
    transition={{
      duration: 8 + Math.random() * 6,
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
      {/* === LAYERED BACKGROUND === */}

      {/* Base animated gradient mesh */}
      <motion.div
        className="absolute inset-0"
        animate={{
          background: [
            "radial-gradient(ellipse 80% 60% at 20% 40%, hsl(var(--primary) / 0.12) 0%, transparent 70%), radial-gradient(ellipse 60% 80% at 80% 20%, hsl(var(--accent) / 0.1) 0%, transparent 70%), radial-gradient(ellipse 70% 50% at 50% 80%, hsl(var(--primary) / 0.08) 0%, transparent 70%)",
            "radial-gradient(ellipse 80% 60% at 60% 30%, hsl(var(--accent) / 0.12) 0%, transparent 70%), radial-gradient(ellipse 60% 80% at 20% 70%, hsl(var(--primary) / 0.1) 0%, transparent 70%), radial-gradient(ellipse 70% 50% at 80% 60%, hsl(var(--accent) / 0.08) 0%, transparent 70%)",
            "radial-gradient(ellipse 80% 60% at 40% 60%, hsl(var(--primary) / 0.12) 0%, transparent 70%), radial-gradient(ellipse 60% 80% at 70% 40%, hsl(var(--accent) / 0.1) 0%, transparent 70%), radial-gradient(ellipse 70% 50% at 30% 20%, hsl(var(--primary) / 0.08) 0%, transparent 70%)",
          ],
        }}
        transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* Spotlight effect following center */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: "radial-gradient(circle 500px at 50% 45%, hsl(var(--primary) / 0.06), transparent 70%)",
        }}
      />

      {/* Grid pattern */}
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.035]"
        style={{
          backgroundImage: `linear-gradient(hsl(var(--foreground)) 1px, transparent 1px), linear-gradient(90deg, hsl(var(--foreground)) 1px, transparent 1px)`,
          backgroundSize: "60px 60px",
        }}
      />

      {/* Dot grid overlay */}
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.04]"
        style={{
          backgroundImage: `radial-gradient(circle 1px, hsl(var(--primary)) 1px, transparent 1px)`,
          backgroundSize: "30px 30px",
        }}
      />

      {/* Noise texture */}
      <div className="absolute inset-0 bg-noise pointer-events-none" />

      {/* Edge vignette */}
      <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-background/80" />
      <div className="absolute inset-0 bg-gradient-to-r from-background/30 via-transparent to-background/30" />

      {/* Floating gradient orbs */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <FloatingOrb delay={0} size={350} x="-5%" y="5%" duration={12} gradient="radial-gradient(circle, hsl(var(--primary) / 0.25), hsl(var(--primary) / 0.05) 50%, transparent 70%)" />
        <FloatingOrb delay={2} size={300} x="70%" y="-5%" duration={14} gradient="radial-gradient(circle, hsl(var(--accent) / 0.2), hsl(var(--accent) / 0.05) 50%, transparent 70%)" />
        <FloatingOrb delay={4} size={220} x="65%" y="55%" duration={11} gradient="radial-gradient(circle, hsl(var(--primary) / 0.18), transparent 60%)" />
        <FloatingOrb delay={1} size={280} x="-8%" y="50%" duration={13} gradient="radial-gradient(circle, hsl(var(--accent) / 0.15), transparent 60%)" />
        <FloatingOrb delay={3} size={180} x="40%" y="70%" duration={10} gradient="radial-gradient(circle, hsl(var(--primary) / 0.12), transparent 60%)" />
        <FloatingOrb delay={5} size={250} x="25%" y="-10%" duration={15} gradient="radial-gradient(circle, hsl(var(--accent) / 0.12), hsl(var(--primary) / 0.05) 50%, transparent 70%)" />
        <FloatingOrb delay={6} size={160} x="85%" y="40%" duration={9} gradient="radial-gradient(circle, hsl(var(--primary) / 0.15), transparent 60%)" />
      </div>

      {/* Rising particles */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <Particle delay={0} x="15%" size={3} />
        <Particle delay={1.5} x="30%" size={2} />
        <Particle delay={3} x="50%" size={4} />
        <Particle delay={0.8} x="65%" size={2} />
        <Particle delay={2.2} x="80%" size={3} />
        <Particle delay={4} x="40%" size={2} />
        <Particle delay={5.5} x="70%" size={3} />
        <Particle delay={1} x="25%" size={2} />
        <Particle delay={3.5} x="55%" size={3} />
        <Particle delay={6} x="85%" size={2} />
      </div>

      {/* Horizontal gradient streak */}
      <motion.div
        className="absolute top-1/3 left-0 right-0 h-px pointer-events-none"
        style={{
          background: "linear-gradient(90deg, transparent 0%, hsl(var(--primary) / 0.15) 20%, hsl(var(--accent) / 0.1) 50%, hsl(var(--primary) / 0.15) 80%, transparent 100%)",
        }}
        animate={{ opacity: [0.3, 0.7, 0.3] }}
        transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
      />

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
