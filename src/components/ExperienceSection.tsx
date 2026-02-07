import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, Building2, Zap } from "lucide-react";
import { experiences } from "@/data/resume";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const companyGradients: Record<string, string> = {
  Google: "from-blue-500 to-primary",
  "D. E. Shaw": "from-accent to-primary",
  Nutanix: "from-emerald-500 to-primary",
};

const ExperienceSection = () => {
  const [expandedIndex, setExpandedIndex] = useState<number | null>(0);

  return (
    <section id="experience" className="py-24 sm:py-32 relative overflow-hidden">
      {/* Background accents */}
      <div className="absolute inset-0 bg-secondary/30" />
      <div className="absolute top-1/4 left-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl" />
      <div className="absolute bottom-1/4 right-0 w-80 h-80 bg-accent/5 rounded-full blur-3xl" />

      <div className="container mx-auto px-6 max-w-5xl relative">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.7, ease: "easeOut" }}
        >
          <p className="text-sm font-semibold tracking-widest uppercase text-gradient inline-block mb-3">
            Career
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-foreground mb-4">
            Work Experience
          </h2>
          <p className="text-base sm:text-lg text-muted-foreground mb-14 max-w-2xl">
            From startups to big tech — building scalable systems, trading platforms, and developer tools across diverse domains.
          </p>
        </motion.div>

        <div className="relative">
          {/* Timeline line with gradient */}
          <div className="absolute left-6 top-0 bottom-0 w-px bg-gradient-to-b from-primary via-accent/50 to-border" />

          <div className="space-y-6">
            {experiences.map((exp, index) => {
              const isExpanded = expandedIndex === index;
              const gradient = companyGradients[exp.company] || "from-primary to-accent";
              return (
                <motion.div
                  key={exp.company}
                  className="relative pl-16"
                  initial={{ opacity: 0, x: -30 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, margin: "-80px" }}
                  transition={{
                    duration: 0.5,
                    delay: index * 0.15,
                    ease: "easeOut",
                  }}
                >
                  {/* Timeline icon with gradient */}
                  <motion.div
                    className={cn(
                      "absolute left-3 top-5 w-7 h-7 rounded-full flex items-center justify-center border-2 transition-all duration-300",
                      isExpanded
                        ? "border-primary text-primary-foreground"
                        : "bg-background border-border text-muted-foreground"
                    )}
                    style={isExpanded ? {
                      background: `linear-gradient(135deg, hsl(var(--primary)), hsl(var(--accent)))`,
                    } : undefined}
                    animate={isExpanded ? { scale: [1, 1.15, 1] } : { scale: 1 }}
                    transition={{ duration: 2, repeat: isExpanded ? Infinity : 0 }}
                  >
                    {isExpanded ? <Zap size={12} /> : <Building2 size={12} />}
                  </motion.div>

                  <button
                    onClick={() =>
                      setExpandedIndex(isExpanded ? null : index)
                    }
                    className={cn(
                      "w-full text-left group rounded-xl border p-6 transition-all duration-300",
                      isExpanded
                        ? "bg-card border-primary/25 shadow-lg glow-sm"
                        : "bg-card/50 border-border hover:border-primary/20 hover:bg-card hover:shadow-md"
                    )}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 flex-wrap">
                          <h3 className={cn(
                            "text-xl font-bold transition-colors",
                            isExpanded ? "text-gradient" : "text-foreground group-hover:text-primary"
                          )}>
                            {exp.company}
                          </h3>
                          <span className="text-xs px-3 py-1 rounded-full bg-gradient-to-r from-primary/10 to-accent/10 text-primary font-semibold border border-primary/10">
                            {exp.period}
                          </span>
                        </div>
                        <p className="text-base text-muted-foreground mt-1.5">
                          {exp.role} · {exp.location}
                        </p>
                      </div>
                      <ChevronDown
                        size={20}
                        className={cn(
                          "text-muted-foreground transition-transform duration-300 mt-1.5 shrink-0",
                          isExpanded && "rotate-180 text-primary"
                        )}
                      />
                    </div>

                    <AnimatePresence>
                      {isExpanded && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.3 }}
                          className="overflow-hidden"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div className="mt-5 pt-5 border-t border-border/50">
                            <ul className="space-y-3">
                              {exp.highlights.map((highlight, hi) => (
                                <motion.li
                                  key={highlight}
                                  className="text-sm text-muted-foreground flex items-start gap-3"
                                  initial={{ opacity: 0, x: -10 }}
                                  animate={{ opacity: 1, x: 0 }}
                                  transition={{ delay: hi * 0.05 }}
                                >
                                  <span className="w-2 h-2 rounded-full bg-gradient-to-r from-primary to-accent mt-1.5 shrink-0" />
                                  {highlight}
                                </motion.li>
                              ))}
                            </ul>
                            <div className="flex flex-wrap gap-2 mt-6">
                              {exp.technologies.map((tech) => (
                                <Badge
                                  key={tech}
                                  variant="secondary"
                                  className="text-xs font-medium hover:bg-primary/10 hover:text-primary transition-colors"
                                >
                                  {tech}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </button>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

export default ExperienceSection;
