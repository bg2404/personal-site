import { useEffect, useRef, useState } from "react";
import { motion, useInView } from "framer-motion";
import { achievements } from "@/data/resume";
import { Trophy } from "lucide-react";

const AnimatedMetric = ({ text }: { text: string }) => {
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true });
  const [display, setDisplay] = useState(text);

  useEffect(() => {
    if (!isInView) return;

    // Extract number from metric for counting animation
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
      // Ease out cubic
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
    <section id="achievements" className="py-24 sm:py-32 bg-secondary/30">
      <div className="container mx-auto px-6 max-w-4xl">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6, ease: "easeOut" }}
        >
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-foreground mb-4">
            Achievements
          </h2>
          <div className="w-16 h-0.5 bg-primary mb-14" />
        </motion.div>

        <motion.div
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-60px" }}
          variants={{
            visible: { transition: { staggerChildren: 0.08 } },
          }}
        >
          {achievements.map((achievement) => (
            <motion.div
              key={achievement.title}
              className="group p-5 rounded-xl border border-border bg-card hover:border-primary/30 hover:shadow-md transition-all duration-300 text-center"
              variants={{
                hidden: { opacity: 0, y: 25, scale: 0.95 },
                visible: {
                  opacity: 1,
                  y: 0,
                  scale: 1,
                  transition: { duration: 0.4 },
                },
              }}
            >
              <div className="inline-flex p-2 rounded-lg bg-primary/10 text-primary mb-3">
                <Trophy size={18} />
              </div>
              <p className="text-2xl font-bold text-foreground mb-1">
                <AnimatedMetric text={achievement.metric} />
              </p>
              <p className="text-sm font-medium text-foreground mb-1">
                {achievement.title}
              </p>
              <p className="text-xs text-muted-foreground leading-relaxed">
                {achievement.description}
              </p>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
};

export default AchievementsSection;
