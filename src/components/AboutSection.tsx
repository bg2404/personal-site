import { motion } from "framer-motion";
import { Briefcase, GraduationCap, MapPin, Calendar, Code2, Trophy } from "lucide-react";
import { personalInfo } from "@/data/resume";

const highlights = [
  { icon: Briefcase, label: "Currently at", value: "Google", detail: "Software Engineer", gradient: "from-blue-500/20 to-primary/10" },
  { icon: Calendar, label: "Experience", value: "4+ Years", detail: "Across 3 companies", gradient: "from-primary/20 to-accent/10" },
  { icon: GraduationCap, label: "Education", value: "IIT Guwahati", detail: "B.Tech in CSE", gradient: "from-accent/20 to-primary/10" },
  { icon: Code2, label: "Languages", value: "5+", detail: "C++, Python, Go, Java, JS", gradient: "from-emerald-500/20 to-primary/10" },
  { icon: Trophy, label: "ICPC", value: "AIR 50", detail: "Amritapuri Regional", gradient: "from-amber-500/20 to-accent/10" },
  { icon: MapPin, label: "Based in", value: "India", detail: "Bangalore", gradient: "from-primary/20 to-blue-500/10" },
];

const AboutSection = () => {
  return (
    <section id="about" className="py-24 sm:py-32 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-primary/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
      <div className="absolute bottom-0 left-0 w-72 h-72 bg-accent/5 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2" />

      <div className="container mx-auto px-6 max-w-5xl relative">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.7, ease: "easeOut" }}
        >
          <p className="text-sm font-semibold tracking-widest uppercase text-gradient inline-block mb-3">
            About Me
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-foreground mb-6">
            Engineer. Problem Solver.{" "}
            <span className="text-gradient">Builder.</span>
          </h2>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-12 lg:gap-16">
          {/* Left: Text content */}
          <motion.div
            className="lg:col-span-3 space-y-5"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6, delay: 0.1, ease: "easeOut" }}
          >
            <p className="text-base sm:text-lg leading-relaxed text-muted-foreground">
              {personalInfo.about}
            </p>
            <p className="text-base sm:text-lg leading-relaxed text-muted-foreground">
              Beyond work, I'm deeply invested in competitive programming — it's how I sharpen my problem-solving skills and stay connected to the algorithmic community. I've represented my college at ICPC, participated in Google's coding competitions, and continue to challenge myself with complex problems.
            </p>
            <p className="text-base sm:text-lg leading-relaxed text-muted-foreground">
              When I'm not coding, I'm exploring quantitative finance (FRM Level 1 certified) or writing about engineering and career growth on my blog.
            </p>
          </motion.div>

          {/* Right: Stats grid */}
          <motion.div
            className="lg:col-span-2 grid grid-cols-2 gap-3"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-80px" }}
            variants={{
              visible: { transition: { staggerChildren: 0.08 } },
            }}
          >
            {highlights.map((item) => (
              <motion.div
                key={item.label}
                className="group relative p-4 rounded-xl border border-border bg-card hover:border-primary/30 transition-all duration-300 overflow-hidden"
                variants={{
                  hidden: { opacity: 0, y: 15, scale: 0.95 },
                  visible: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.4 } },
                }}
                whileHover={{ y: -3, scale: 1.02 }}
              >
                {/* Gradient background on hover */}
                <div className={`absolute inset-0 bg-gradient-to-br ${item.gradient} opacity-0 group-hover:opacity-100 transition-opacity duration-300`} />

                <div className="relative">
                  <div className="p-2 rounded-lg bg-primary/10 text-primary w-fit mb-2.5 group-hover:bg-primary/20 transition-colors">
                    <item.icon size={18} />
                  </div>
                  <p className="text-lg font-bold text-foreground leading-tight">
                    {item.value}
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {item.detail}
                  </p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default AboutSection;
