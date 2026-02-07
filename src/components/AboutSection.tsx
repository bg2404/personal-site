import { motion } from "framer-motion";
import { Briefcase, GraduationCap, MapPin } from "lucide-react";
import { personalInfo } from "@/data/resume";

const highlights = [
  {
    icon: Briefcase,
    label: "Currently at",
    value: "Google",
  },
  {
    icon: GraduationCap,
    label: "Education",
    value: "IIT Guwahati",
  },
  {
    icon: MapPin,
    label: "Based in",
    value: "India",
  },
];

const AboutSection = () => {
  return (
    <section id="about" className="py-24 sm:py-32">
      <div className="container mx-auto px-6 max-w-4xl">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6, ease: "easeOut" }}
        >
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-foreground mb-4">
            About Me
          </h2>
          <div className="w-16 h-0.5 bg-primary mb-10" />
        </motion.div>

        <motion.p
          className="text-lg leading-relaxed text-muted-foreground mb-12 max-w-3xl"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6, delay: 0.1, ease: "easeOut" }}
        >
          {personalInfo.about}
        </motion.p>

        <motion.div
          className="grid grid-cols-1 sm:grid-cols-3 gap-6"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
          variants={{
            visible: { transition: { staggerChildren: 0.15 } },
          }}
        >
          {highlights.map((item) => (
            <motion.div
              key={item.label}
              className="flex items-center gap-4 p-6 rounded-lg border border-border bg-card hover:border-primary/30 transition-colors duration-300"
              variants={{
                hidden: { opacity: 0, y: 20 },
                visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
              }}
            >
              <div className="p-2.5 rounded-lg bg-primary/10 text-primary">
                <item.icon size={22} />
              </div>
              <div>
                <p className="text-xs uppercase tracking-wider text-muted-foreground">
                  {item.label}
                </p>
                <p className="text-base font-semibold text-foreground">
                  {item.value}
                </p>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
};

export default AboutSection;
