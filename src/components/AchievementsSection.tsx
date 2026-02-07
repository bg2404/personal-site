import { useEffect, useRef, useState } from "react";
import { motion, useInView } from "framer-motion";
import { achievements } from "@/data/resume";
import { Trophy, Award, Medal, Star, GraduationCap, Target, BookOpen, Shield } from "lucide-react";

const achievementIcons = [Trophy, Award, Target, Star, GraduationCap, Medal, Shield, BookOpen];

const gradientPairs = [
  "from-primary/15 to-accent/10",
  "from-accent/15 to-primary/10",
  "from-blue-500/15 to-primary/10",
  "from-amber-500/15 to-accent/10",
  "from-emerald-500/15 to-primary/10",
  "from-violet-500/15 to-accent/10",
  "from-primary/15 to-blue-500/10",
  "from-accent/15 to-emerald-500/10",
];

const AnimatedMetric = ({ text, startValue = 1000 }: { text: string; startValue?: number }) => {
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true });
  const [display, setDisplay] = useState(text);

  useEffect(() => {
    if (!isInView) return;

    const match = text.match(/(\d+)/);
    if (!match) {
      setDisplay(text);
      return;
    }

    const target = parseInt(match[1], 10);
    const prefix = text.substring(0, match.index);
    const suffix = text.substring((match.index || 0) + match[1].length);
    const duration = 1500;
    const startTime = Date.now();


    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.floor(startValue - eased * (startValue - target));
      setDisplay(`${prefix}${current}${suffix}`);
      if (progress < 1) requestAnimationFrame(animate);
    };

    requestAnimationFrame(animate);
  }, [isInView, text, startValue]);

  return <span ref={ref}>{display}</span>;
};

const AchievementsSection = () => {
  return (
    <section id="achievements" className="py-24 sm:py-32 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute bottom-0 left-1/4 w-96 h-96 bg-accent/5 rounded-full blur-3xl" />
      <div className="absolute top-1/4 right-0 w-72 h-72 bg-primary/5 rounded-full blur-3xl" />

      <div className="container mx-auto px-6 max-w-5xl relative">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.7, ease: "easeOut" }}
        >
          <p className="text-sm font-semibold tracking-widest uppercase text-gradient inline-block mb-3">
            Recognition
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-foreground mb-4">
            Achievements
          </h2>
          <p className="text-base sm:text-lg text-muted-foreground mb-14 max-w-2xl">
            Competitive programming accolades, academic honors, and professional certifications earned over the years.
          </p>
        </motion.div>

        <motion.div
          className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-60px" }}
          variants={{
            visible: { transition: { staggerChildren: 0.06 } },
          }}
        >
          {achievements.map((achievement, index) => {
            const Icon = achievementIcons[index % achievementIcons.length];
            const gradient = gradientPairs[index % gradientPairs.length];
            return (
              <motion.div
                key={achievement.title}
                className="group relative p-5 rounded-xl border border-border bg-card hover:border-primary/30 transition-all duration-300 overflow-hidden"
                variants={{
                  hidden: { opacity: 0, y: 30, scale: 0.92 },
                  visible: {
                    opacity: 1,
                    y: 0,
                    scale: 1,
                    transition: { duration: 0.5, type: "spring" },
                  },
                }}
                whileHover={{ y: -6, scale: 1.02 }}
              >
                {/* Hover gradient */}
                <div className={`absolute inset-0 bg-gradient-to-br ${gradient} opacity-0 group-hover:opacity-100 transition-opacity duration-300`} />

                {/* Decorative corner accent */}
                <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-bl from-primary/[0.06] to-transparent rounded-bl-[50px]" />

                <div className="relative">
                  <div className="inline-flex p-2.5 rounded-xl bg-gradient-to-br from-primary/15 to-accent/10 text-primary mb-4 group-hover:scale-110 transition-transform duration-300">
                    <Icon size={20} />
                  </div>
                  <p className="text-2xl font-bold text-foreground mb-1 leading-tight">
                    <AnimatedMetric text={achievement.metric} startValue={achievement.startValue} />
                  </p>
                  <p className="text-sm font-semibold text-foreground mb-1">
                    {achievement.title}
                  </p>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {achievement.description}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
};

export default AchievementsSection;
