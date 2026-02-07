import { motion } from "framer-motion";
import { Briefcase, GraduationCap, MapPin, Calendar, Code2, Trophy } from "lucide-react";
import { personalInfo } from "@/data/resume";

const highlights = [
  { icon: Briefcase, label: "Currently at", value: "Google", detail: "Software Engineer" },
  { icon: Calendar, label: "Experience", value: "4+ Years", detail: "Across 3 companies" },
  { icon: GraduationCap, label: "Education", value: "IIT Guwahati", detail: "B.Tech in CSE" },
  { icon: Code2, label: "Languages", value: "5+", detail: "C++, Python, Go, Java, JS" },
  { icon: Trophy, label: "ICPC", value: "AIR 50", detail: "Amritapuri Regional" },
  { icon: MapPin, label: "Based in", value: "India", detail: "Bangalore" },
];

const AboutSection = () => {
  return (
    <section id="about" className="py-20 sm:py-24">
      <div className="container mx-auto px-6 max-w-5xl">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6, ease: "easeOut" }}
        >
          <p className="text-sm font-medium tracking-widest uppercase text-primary mb-3">
            About Me
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-foreground mb-6">
            Engineer. Problem Solver. Builder.
          </h2>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-10 lg:gap-14">
          {/* Left: Text content */}
          <motion.div
            className="lg:col-span-3 space-y-5"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6, delay: 0.1, ease: "easeOut" }}
          >
            <p className="text-base leading-relaxed text-muted-foreground">
              {personalInfo.about}
            </p>
            <p className="text-base leading-relaxed text-muted-foreground">
              Beyond work, I'm deeply invested in competitive programming — it's how I sharpen my problem-solving skills and stay connected to the algorithmic community. I've represented my college at ICPC, participated in Google's coding competitions, and continue to challenge myself with complex problems.
            </p>
            <p className="text-base leading-relaxed text-muted-foreground">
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
                className="p-4 rounded-xl border border-border bg-card hover:border-primary/30 hover:shadow-sm transition-all duration-300"
                variants={{
                  hidden: { opacity: 0, y: 15 },
                  visible: { opacity: 1, y: 0, transition: { duration: 0.4 } },
                }}
              >
                <div className="p-2 rounded-lg bg-primary/10 text-primary w-fit mb-2.5">
                  <item.icon size={18} />
                </div>
                <p className="text-lg font-bold text-foreground leading-tight">
                  {item.value}
                </p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {item.detail}
                </p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default AboutSection;
