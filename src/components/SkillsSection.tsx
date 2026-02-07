import { motion } from "framer-motion";
import { skills } from "@/data/resume";
import { cn } from "@/lib/utils";
import { Code2, Layers, Wrench } from "lucide-react";

const categoryConfig: Record<string, { color: string; icon: typeof Code2; gradient: string }> = {
  Languages: {
    color: "bg-primary/10 text-primary border-primary/20 hover:bg-primary/20 hover:border-primary/40 hover:glow-sm",
    icon: Code2,
    gradient: "from-primary/10 to-accent/5",
  },
  Libraries: {
    color: "bg-accent/10 text-accent border-accent/20 hover:bg-accent/20 hover:border-accent/40",
    icon: Layers,
    gradient: "from-accent/10 to-primary/5",
  },
  Tools: {
    color: "bg-emerald-500/10 text-emerald-600 border-emerald-500/20 hover:bg-emerald-500/20 hover:border-emerald-500/40",
    icon: Wrench,
    gradient: "from-emerald-500/10 to-primary/5",
  },
};

const SkillsSection = () => {
  const categories = [...new Set(skills.map((s) => s.category))];

  return (
    <section id="skills" className="py-24 sm:py-32 relative overflow-hidden">
      {/* Decorative blurs */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary/3 rounded-full blur-3xl" />

      <div className="container mx-auto px-6 max-w-5xl relative">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.7, ease: "easeOut" }}
        >
          <p className="text-sm font-semibold tracking-widest uppercase text-gradient inline-block mb-3">
            Expertise
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-foreground mb-4">
            Skills & <span className="text-gradient">Tech Stack</span>
          </h2>
          <p className="text-base sm:text-lg text-muted-foreground mb-14 max-w-2xl">
            Technologies and tools I've used across production systems, research projects, and competitive programming.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {categories.map((category, catIdx) => {
            const config = categoryConfig[category];
            const Icon = config?.icon || Code2;
            return (
              <motion.div
                key={category}
                className="group relative p-6 rounded-xl border border-border bg-card overflow-hidden hover:border-primary/20 hover:shadow-lg transition-all duration-300"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.5, delay: catIdx * 0.12 }}
                whileHover={{ y: -4 }}
              >
                {/* Hover gradient background */}
                <div className={`absolute inset-0 bg-gradient-to-br ${config?.gradient || ""} opacity-0 group-hover:opacity-100 transition-opacity duration-500`} />

                <div className="relative">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="p-2.5 rounded-lg bg-gradient-to-br from-primary/15 to-accent/10 text-primary">
                      <Icon size={20} />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-foreground">
                        {category}
                      </h3>
                    </div>
                  </div>

                  <motion.div
                    className="flex flex-wrap gap-2"
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true }}
                    variants={{
                      visible: { transition: { staggerChildren: 0.04 } },
                    }}
                  >
                    {skills
                      .filter((s) => s.category === category)
                      .map((skill) => (
                        <motion.div
                          key={skill.name}
                          className={cn(
                            "px-4 py-2 rounded-lg border text-sm font-medium cursor-default transition-all duration-200",
                            config?.color
                          )}
                          variants={{
                            hidden: { opacity: 0, scale: 0.8, y: 10 },
                            visible: {
                              opacity: 1,
                              scale: 1,
                              y: 0,
                              transition: { duration: 0.3, type: "spring" },
                            },
                          }}
                          whileHover={{ scale: 1.08, y: -2 }}
                        >
                          {skill.name}
                        </motion.div>
                      ))}
                  </motion.div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default SkillsSection;
