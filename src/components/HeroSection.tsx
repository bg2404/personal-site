import { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { Github, Linkedin, Mail, Download, ArrowDown, Code2, Award, Building2, Sparkles } from "lucide-react";
import { useTypingAnimation } from "@/hooks/useTypingAnimation";
import { personalInfo } from "@/data/resume";
import { Button } from "@/components/ui/button";

/**
 * Canvas-based particle system for reliable, visible animation
 */
const ParticleCanvas = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId: number;
    const dpr = window.devicePixelRatio || 1;

    const resize = () => {
      canvas.width = canvas.offsetWidth * dpr;
      canvas.height = canvas.offsetHeight * dpr;
      ctx.scale(dpr, dpr);
    };
    resize();
    window.addEventListener("resize", resize);

    interface Particle {
      x: number;
      y: number;
      size: number;
      speedY: number;
      speedX: number;
      opacity: number;
      hue: number;
    }

    const particles: Particle[] = [];
    const COUNT = 40;

    for (let i = 0; i < COUNT; i++) {
      particles.push({
        x: Math.random() * canvas.offsetWidth,
        y: Math.random() * canvas.offsetHeight,
        size: Math.random() * 3 + 1,
        speedY: -(Math.random() * 0.5 + 0.15),
        speedX: (Math.random() - 0.5) * 0.3,
        opacity: Math.random() * 0.5 + 0.2,
        hue: Math.random() > 0.5 ? 217 : 263, // primary or accent
      });
    }

    const draw = () => {
      ctx.clearRect(0, 0, canvas.offsetWidth, canvas.offsetHeight);

      for (const p of particles) {
        p.y += p.speedY;
        p.x += p.speedX;

        if (p.y < -10) {
          p.y = canvas.offsetHeight + 10;
          p.x = Math.random() * canvas.offsetWidth;
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = `hsla(${p.hue}, 80%, 60%, ${p.opacity})`;
        ctx.fill();
      }

      animId = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none"
      style={{ zIndex: 1 }}
    />
  );
};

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
      {/* === BACKGROUND === */}

      {/* Animated gradient orbs — responsive sizes */}
      <motion.div
        className="absolute w-[280px] h-[280px] sm:w-[500px] sm:h-[500px] rounded-full opacity-20 sm:opacity-30"
        style={{
          top: "-10%",
          left: "-5%",
          background: "radial-gradient(circle, hsl(217 91% 60%), transparent 70%)",
        }}
        animate={{
          x: [0, 80, -20, 60, 0],
          y: [0, 60, -30, 40, 0],
          scale: [1, 1.2, 0.9, 1.15, 1],
        }}
        transition={{ duration: 16, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute w-[240px] h-[240px] sm:w-[450px] sm:h-[450px] rounded-full opacity-15 sm:opacity-25"
        style={{
          top: "-5%",
          right: "-8%",
          background: "radial-gradient(circle, hsl(263 70% 58%), transparent 70%)",
        }}
        animate={{
          x: [0, -60, 30, -50, 0],
          y: [0, 50, -20, 70, 0],
          scale: [1, 1.15, 0.95, 1.1, 1],
        }}
        transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
      />
      {/* Third orb — hidden on mobile to reduce clutter */}
      <motion.div
        className="absolute hidden sm:block w-[400px] h-[400px] rounded-full opacity-20"
        style={{
          bottom: "5%",
          left: "10%",
          background: "radial-gradient(circle, hsl(263 70% 58%), transparent 70%)",
        }}
        animate={{
          x: [0, 50, -40, 30, 0],
          y: [0, -40, 20, -60, 0],
          scale: [1, 1.1, 1.2, 0.95, 1],
        }}
        transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
      />
      {/* Fourth orb — hidden on mobile */}
      <motion.div
        className="absolute hidden sm:block w-[350px] h-[350px] rounded-full opacity-20"
        style={{
          bottom: "10%",
          right: "5%",
          background: "radial-gradient(circle, hsl(217 91% 60%), transparent 70%)",
        }}
        animate={{
          x: [0, -30, 50, -40, 0],
          y: [0, -50, 30, -20, 0],
          scale: [1.1, 0.95, 1.2, 1, 1.1],
        }}
        transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
      />
      {/* Center orb — hidden on mobile */}
      <motion.div
        className="absolute hidden sm:block w-[300px] h-[300px] rounded-full opacity-15"
        style={{
          top: "40%",
          left: "40%",
          background: "radial-gradient(circle, hsl(217 91% 60%), hsl(263 70% 58%), transparent 70%)",
        }}
        animate={{
          x: [0, 40, -60, 20, 0],
          y: [0, -30, 50, -40, 0],
          scale: [0.9, 1.2, 1, 1.15, 0.9],
        }}
        transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* Grid pattern */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          opacity: 0.04,
          backgroundImage: `linear-gradient(hsl(222 20% 10%) 1px, transparent 1px), linear-gradient(90deg, hsl(222 20% 10%) 1px, transparent 1px)`,
          backgroundSize: "60px 60px",
          zIndex: 2,
        }}
      />

      {/* Canvas particles */}
      <ParticleCanvas />

      {/* Animated gradient line */}
      <motion.div
        className="absolute left-0 right-0 pointer-events-none"
        style={{
          top: "33%",
          height: 2,
          background: "linear-gradient(90deg, transparent 0%, hsl(217 91% 60% / 0.3) 20%, hsl(263 70% 58% / 0.25) 50%, hsl(217 91% 60% / 0.3) 80%, transparent 100%)",
          zIndex: 2,
        }}
        animate={{ opacity: [0.3, 0.8, 0.3] }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* Soft top/bottom fade only — NO full vignette that kills effects */}
      <div
        className="absolute inset-x-0 top-0 h-32 pointer-events-none"
        style={{
          background: "linear-gradient(to bottom, hsl(220 20% 97%), transparent)",
          zIndex: 3,
        }}
      />
      <div
        className="absolute inset-x-0 bottom-0 h-24 pointer-events-none"
        style={{
          background: "linear-gradient(to top, hsl(220 20% 97%), transparent)",
          zIndex: 3,
        }}
      />

      {/* === CONTENT === */}
      <div className="container relative mx-auto px-6 max-w-5xl text-center flex-1 flex flex-col items-center justify-center" style={{ zIndex: 10 }}>
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, ease: [0.25, 0.46, 0.45, 0.94] }}
        >
          {/* Status badge */}
          <motion.div
            className="inline-flex items-center gap-2.5 px-5 py-2.5 rounded-full border border-primary/20 bg-card/80 backdrop-blur-md text-sm text-foreground mb-10 glow-sm"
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
        className="relative w-full border-t border-primary/10 bg-card/60 backdrop-blur-xl"
        style={{ zIndex: 10 }}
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
        className="absolute bottom-24 left-1/2 -translate-x-1/2 text-primary/70 hover:text-primary transition-colors"
        style={{ zIndex: 10 }}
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
