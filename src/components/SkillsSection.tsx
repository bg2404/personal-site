import { motion } from "framer-motion";
import { skills } from "@/data/resume";
import { cn } from "@/lib/utils";

const categoryConfig: Record<string, { color: string; description: string }> = {
  Languages: {
    color: "bg-primary/10 text-primary border-primary/20 hover:bg-primary/15",
    description: "Programming languages I use daily",
  },
  Libraries: {
    color: "bg-orange-500/10 text-orange-700 border-orange-500/20 hover:bg-orange-500/15",
    description: "Frameworks and libraries I work with",
  },
  Tools: {
    color: "bg-emerald-500/10 text-emerald-700 border-emerald-500/20 hover:bg-emerald-500/15",
    description: "Development tools and workflows",
  },
};

const SkillsSection = () => {
  const categories = [...new Set(skills.map((s) => s.category))];

  return (
    <section id="skills" className="py-20 sm:py-24">
      <div className="container mx-auto px-6 max-w-5xl">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6, ease: "easeOut" }}
        >
          <p className="text-sm font-medium tracking-widest uppercase text-primary mb-3">
            Expertise
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-foreground mb-4">
            Skills & Tech Stack
          </h2>
          <p className="text-base text-muted-foreground mb-12 max-w-2xl">
            Technologies and tools I've used across production systems, research projects, and competitive programming.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {categories.map((category, catIdx) => (
            <motion.div
              key={category}
              className="p-6 rounded-xl border border-border bg-card"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.5, delay: catIdx * 0.1 }}
            >
              <h3 className="text-lg font-bold text-foreground mb-1">
                {category}
              </h3>
              <p className="text-xs text-muted-foreground mb-5">
                {categoryConfig[category]?.description}
              </p>
              <motion.div
                className="flex flex-wrap gap-2"
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={{
                  visible: { transition: { staggerChildren: 0.06 } },
                }}
              >
                {skills
                  .filter((s) => s.category === category)
                  .map((skill) => (
                    <motion.div
                      key={skill.name}
                      className={cn(
                        "px-4 py-2 rounded-lg border text-sm font-medium cursor-default transition-all duration-200",
                        categoryConfig[skill.category]?.color
                      )}
                      variants={{
                        hidden: { opacity: 0, scale: 0.8 },
                        visible: {
                          opacity: 1,
                          scale: 1,
                          transition: { duration: 0.3 },
                        },
                      }}
                      whileHover={{ scale: 1.05 }}
                    >
                      {skill.name}
                    </motion.div>
                  ))}
              </motion.div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default SkillsSection;
