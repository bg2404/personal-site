import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, Building2 } from "lucide-react";
import { experiences } from "@/data/resume";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const ExperienceSection = () => {
  const [expandedIndex, setExpandedIndex] = useState<number | null>(0);

  return (
    <section id="experience" className="py-20 sm:py-24 bg-secondary/30">
      <div className="container mx-auto px-6 max-w-5xl">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6, ease: "easeOut" }}
        >
          <p className="text-sm font-medium tracking-widest uppercase text-primary mb-3">
            Career
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-foreground mb-4">
            Work Experience
          </h2>
          <p className="text-base text-muted-foreground mb-12 max-w-2xl">
            From startups to big tech — building scalable systems, trading platforms, and developer tools across diverse domains.
          </p>
        </motion.div>

        <div className="relative">
          {/* Timeline line */}
          <div className="absolute left-6 top-0 bottom-0 w-px bg-gradient-to-b from-primary/50 via-border to-border" />

          <div className="space-y-6">
            {experiences.map((exp, index) => {
              const isExpanded = expandedIndex === index;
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
                  {/* Timeline icon */}
                  <div
                    className={cn(
                      "absolute left-3 top-5 w-6 h-6 rounded-full flex items-center justify-center border-2 transition-all duration-300",
                      isExpanded
                        ? "bg-primary border-primary text-primary-foreground"
                        : "bg-background border-border text-muted-foreground"
                    )}
                  >
                    <Building2 size={12} />
                  </div>

                  <button
                    onClick={() =>
                      setExpandedIndex(isExpanded ? null : index)
                    }
                    className={cn(
                      "w-full text-left group rounded-xl border p-6 transition-all duration-300",
                      isExpanded
                        ? "bg-card border-primary/20 shadow-sm"
                        : "bg-card/50 border-border hover:border-primary/20 hover:bg-card"
                    )}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 flex-wrap">
                          <h3 className="text-xl font-bold text-foreground group-hover:text-primary transition-colors">
                            {exp.company}
                          </h3>
                          <span className="text-xs px-2.5 py-0.5 rounded-full bg-primary/10 text-primary font-medium">
                            {exp.period}
                          </span>
                        </div>
                        <p className="text-base text-muted-foreground mt-1">
                          {exp.role} · {exp.location}
                        </p>
                      </div>
                      <ChevronDown
                        size={20}
                        className={cn(
                          "text-muted-foreground transition-transform duration-300 mt-1.5 shrink-0",
                          isExpanded && "rotate-180"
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
                          <div className="mt-4 pt-4 border-t border-border">
                            <ul className="space-y-3">
                              {exp.highlights.map((highlight) => (
                                <li
                                  key={highlight}
                                  className="text-sm text-muted-foreground flex items-start gap-3"
                                >
                                  <span className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 shrink-0" />
                                  {highlight}
                                </li>
                              ))}
                            </ul>
                            <div className="flex flex-wrap gap-2 mt-5">
                              {exp.technologies.map((tech) => (
                                <Badge
                                  key={tech}
                                  variant="secondary"
                                  className="text-xs font-normal"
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
