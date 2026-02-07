import { useEffect, useRef, useState } from "react";
import { motion, useInView } from "framer-motion";
import { achievements } from "@/data/resume";
import { Trophy, Award, Medal, Star, GraduationCap, Target, BookOpen, Shield } from "lucide-react";

const achievementIcons = [Trophy, Award, Target, Star, GraduationCap, Medal, Shield, BookOpen];

const AnimatedMetric = ({ text }: { text: string }) => {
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
      const current = Math.floor(eased * target);
      setDisplay(`${prefix}${current}${suffix}`);
      if (progress < 1) requestAnimationFrame(animate);
    };

    requestAnimationFrame(animate);
  }, [isInView, text]);

  return <span ref={ref}>{display}</span>;
};

const AchievementsSection = () => {
  return (
    <section id="achievements" className="py-20 sm:py-24">
      <div className="container mx-auto px-6 max-w-5xl">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6, ease: "easeOut" }}
        >
          <p className="text-sm font-medium tracking-widest uppercase text-primary mb-3">
            Recognition
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-foreground mb-4">
            Achievements
          </h2>
          <p className="text-base text-muted-foreground mb-12 max-w-2xl">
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
            return (
              <motion.div
                key={achievement.title}
                className="group relative p-5 rounded-xl border border-border bg-card hover:border-primary/30 hover:shadow-md transition-all duration-300 overflow-hidden"
                variants={{
                  hidden: { opacity: 0, y: 25, scale: 0.95 },
                  visible: {
                    opacity: 1,
                    y: 0,
                    scale: 1,
                    transition: { duration: 0.4 },
                  },
                }}
                whileHover={{ y: -4 }}
              >
                {/* Decorative corner accent */}
                <div className="absolute top-0 right-0 w-16 h-16 bg-primary/[0.04] rounded-bl-[40px]" />

                <div className="relative">
                  <div className="inline-flex p-2.5 rounded-xl bg-primary/10 text-primary mb-4">
                    <Icon size={20} />
                  </div>
                  <p className="text-2xl font-bold text-foreground mb-1 leading-tight">
                    <AnimatedMetric text={achievement.metric} />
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
