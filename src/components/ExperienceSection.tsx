import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { experiences } from "@/data/resume";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const ExperienceSection = () => {
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);

  return (
    <section id="experience" className="py-24 sm:py-32 bg-secondary/30">
      <div className="container mx-auto px-6 max-w-4xl">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6, ease: "easeOut" }}
        >
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-foreground mb-4">
            Work Experience
          </h2>
          <div className="w-16 h-0.5 bg-primary mb-14" />
        </motion.div>

        <div className="relative">
          {/* Timeline line */}
          <div className="absolute left-4 sm:left-6 top-0 bottom-0 w-px bg-border" />

          <div className="space-y-10">
            {experiences.map((exp, index) => {
              const isExpanded = expandedIndex === index;
              return (
                <motion.div
                  key={exp.company}
                  className="relative pl-12 sm:pl-16"
                  initial={{ opacity: 0, x: -30 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, margin: "-80px" }}
                  transition={{
                    duration: 0.5,
                    delay: index * 0.15,
                    ease: "easeOut",
                  }}
                >
                  {/* Timeline dot */}
                  <div
                    className={cn(
                      "absolute left-2.5 sm:left-4.5 top-2 w-3 h-3 rounded-full border-2 transition-colors duration-300",
                      isExpanded
                        ? "bg-primary border-primary"
                        : "bg-background border-primary/50"
                    )}
                  />

                  <button
                    onClick={() =>
                      setExpandedIndex(isExpanded ? null : index)
                    }
                    className="w-full text-left group"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <h3 className="text-xl font-bold text-foreground group-hover:text-primary transition-colors">
                          {exp.company}
                        </h3>
                        <p className="text-base text-muted-foreground mt-0.5">
                          {exp.role}
                        </p>
                        <p className="text-sm text-muted-foreground/70 mt-1">
                          {exp.period} · {exp.location}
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
                  </button>

                  <AnimatePresence>
                    {isExpanded && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.3 }}
                        className="overflow-hidden"
                      >
                        <ul className="mt-4 space-y-2">
                          {exp.highlights.map((highlight) => (
                            <li
                              key={highlight}
                              className="text-sm text-muted-foreground flex items-start gap-2"
                            >
                              <span className="w-1 h-1 rounded-full bg-primary mt-2 shrink-0" />
                              {highlight}
                            </li>
                          ))}
                        </ul>
                        <div className="flex flex-wrap gap-2 mt-4">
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
                      </motion.div>
                    )}
                  </AnimatePresence>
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
