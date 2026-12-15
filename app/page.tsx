import Nav from "@/components/Nav";
import Cursor from "@/components/ui/Cursor";
import BackToTop from "@/components/ui/BackToTop";
import Hero from "@/components/sections/Hero";
import About from "@/components/sections/About";
import Expertise from "@/components/sections/Expertise";
import Projects from "@/components/sections/Projects";
import Prototypes from "@/components/sections/Prototypes";
import Experience from "@/components/sections/Experience";
import Architecture from "@/components/sections/Architecture";
import Resume from "@/components/sections/Resume";
import Contact from "@/components/sections/Contact";
import Leadership from "@/components/sections/Leadership";
import DecisionLog from "@/components/sections/DecisionLog";
import Testimonials from "@/components/sections/Testimonials";
import Overlays from "@/components/overlays/Overlays";
import ThemeStudio from "@/components/ui/ThemeStudio";
import { siteSettings } from "@/lib/content";

export default function Home() {
  return (
    <>
      <Cursor />
      <Nav />
      <main id="main" tabIndex={-1} className="outline-none">
        <Hero />
        <About />
        <Expertise />
        <Projects />
        <Prototypes />
        <Experience />
        <Leadership />
        <Architecture />
        <DecisionLog />
        <Resume />
        <Testimonials />
        <Contact />
      </main>
      <BackToTop />
      <Overlays />
      {siteSettings.themeStudio ? <ThemeStudio /> : null}
    </>
  );
}
