import { motion } from "framer-motion";
import { skills } from "@/data/resume";
import { cn } from "@/lib/utils";

const categoryColors: Record<string, string> = {
  Languages: "bg-primary/10 text-primary border-primary/20",
  Libraries: "bg-accent/10 text-accent-foreground border-accent/20",
  Tools: "bg-secondary text-secondary-foreground border-border",
};

const SkillsSection = () => {
  const categories = [...new Set(skills.map((s) => s.category))];

  return (
    <section id="skills" className="py-24 sm:py-32">
      <div className="container mx-auto px-6 max-w-4xl">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6, ease: "easeOut" }}
        >
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-foreground mb-4">
            Skills & Tech Stack
          </h2>
          <div className="w-16 h-0.5 bg-primary mb-14" />
        </motion.div>

        <div className="space-y-10">
          {categories.map((category) => (
            <motion.div
              key={category}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.5 }}
            >
              <h3 className="text-sm font-medium uppercase tracking-widest text-muted-foreground mb-4">
                {category}
              </h3>
              <motion.div
                className="flex flex-wrap gap-3"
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
                        "px-5 py-2.5 rounded-lg border text-sm font-medium cursor-default",
                        "hover:scale-105 transition-transform duration-200",
                        categoryColors[skill.category]
                      )}
                      variants={{
                        hidden: { opacity: 0, scale: 0.8 },
                        visible: {
                          opacity: 1,
                          scale: 1,
                          transition: { duration: 0.3 },
                        },
                      }}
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
