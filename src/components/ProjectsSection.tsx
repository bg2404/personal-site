import { useState, useCallback } from "react";
import { motion } from "framer-motion";
import { Github, ArrowUpRight } from "lucide-react";
import { projects } from "@/data/resume";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const typeColors: Record<string, { badge: string; bar: string; glow: string }> = {
  Research: {
    badge: "bg-violet-500/10 text-violet-600 border-violet-500/20",
    bar: "from-violet-500 to-purple-600",
    glow: "group-hover:shadow-violet-500/10",
  },
  BTP: {
    badge: "bg-amber-500/10 text-amber-600 border-amber-500/20",
    bar: "from-amber-500 to-orange-500",
    glow: "group-hover:shadow-amber-500/10",
  },
  Google: {
    badge: "bg-blue-500/10 text-blue-600 border-blue-500/20",
    bar: "from-blue-500 to-primary",
    glow: "group-hover:shadow-blue-500/10",
  },
};

const ProjectCard = ({ project, index }: { project: typeof projects[0]; index: number }) => {
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [isHovered, setIsHovered] = useState(false);

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ x: y * -8, y: x * 8 });
  }, []);

  const handleMouseLeave = useCallback(() => {
    setTilt({ x: 0, y: 0 });
    setIsHovered(false);
  }, []);

  const colors = typeColors[project.type] || typeColors.Research;

  return (
    <motion.div
      className={cn("group relative", colors.glow)}
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
    >
      <div
        className="h-full rounded-xl border border-border bg-card hover:border-primary/20 transition-all duration-300 hover:shadow-xl overflow-hidden"
        style={{
          transform: `perspective(800px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
          transition: "transform 0.15s ease-out, box-shadow 0.3s ease",
        }}
        onMouseMove={handleMouseMove}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={handleMouseLeave}
      >
        {/* Animated gradient top bar */}
        <div className="relative h-1.5 w-full overflow-hidden">
          <div className={cn(
            "absolute inset-0 bg-gradient-to-r",
            colors.bar,
          )} />
          {isHovered && (
            <motion.div
              className="absolute inset-0 bg-white/30"
              initial={{ x: "-100%" }}
              animate={{ x: "100%" }}
              transition={{ duration: 0.6, ease: "easeInOut" }}
            />
          )}
        </div>

        <div className="p-6 sm:p-7">
          <div className="flex items-start justify-between mb-4">
            <Badge className={cn("text-xs font-semibold border", colors.badge)}>
              {project.type}
            </Badge>
            <div className="flex gap-2">
              {project.github && (
                <a
                  href={project.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 rounded-lg text-muted-foreground hover:text-primary hover:bg-primary/5 transition-all"
                  aria-label={`View ${project.title} on GitHub`}
                >
                  <Github size={16} />
                </a>
              )}
              <div className="p-2 rounded-lg text-muted-foreground group-hover:text-primary group-hover:bg-primary/5 transition-all">
                <ArrowUpRight size={16} className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </div>
            </div>
          </div>

          <h3 className="text-lg font-bold text-foreground mb-2 group-hover:text-gradient transition-colors leading-tight">
            {project.title}
          </h3>

          <p className="text-sm text-muted-foreground leading-relaxed mb-5">
            {project.description}
          </p>

          <div className="flex flex-wrap gap-1.5 mt-auto">
            {project.technologies.map((tech) => (
              <span
                key={tech}
                className="text-xs px-2.5 py-1 rounded-md bg-secondary text-secondary-foreground font-medium hover:bg-primary/10 hover:text-primary transition-colors"
              >
                {tech}
              </span>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
};

const ProjectsSection = () => {
  return (
    <section id="projects" className="py-24 sm:py-32 relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-secondary/30" />
      <div className="absolute top-0 right-1/4 w-96 h-96 bg-accent/5 rounded-full blur-3xl" />

      <div className="container mx-auto px-6 max-w-5xl relative">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.7, ease: "easeOut" }}
        >
          <p className="text-sm font-semibold tracking-widest uppercase text-gradient inline-block mb-3">
            Portfolio
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-foreground mb-4">
            Featured <span className="text-gradient">Projects</span>
          </h2>
          <p className="text-base sm:text-lg text-muted-foreground mb-14 max-w-2xl">
            Research work, thesis projects, and production systems spanning machine learning, distributed systems, and developer tooling.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {projects.map((project, index) => (
            <ProjectCard key={project.title} project={project} index={index} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default ProjectsSection;
