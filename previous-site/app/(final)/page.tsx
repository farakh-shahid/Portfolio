import Nav from "@final/components/Nav";
import Cursor from "@final/components/ui/Cursor";
import BackToTop from "@final/components/ui/BackToTop";
import Hero from "@final/components/sections/Hero";
import About from "@final/components/sections/About";
import Expertise from "@final/components/sections/Expertise";
import Projects from "@final/components/sections/Projects";
import Experience from "@final/components/sections/Experience";
import Architecture from "@final/components/sections/Architecture";
import Resume from "@final/components/sections/Resume";
import Contact from "@final/components/sections/Contact";
import Leadership from "@final/components/sections/Leadership";
import DecisionLog from "@final/components/sections/DecisionLog";
import Testimonials from "@final/components/sections/Testimonials";
import Overlays from "@final/components/overlays/Overlays";
import ThemeStudio from "@final/components/ui/ThemeStudio";
import { siteSettings } from "@final/lib/content";

export default function Home() {
  return (
    <>
      <Cursor />
      <Nav />
      <main>
        <Hero />
        <About />
        <Expertise />
        <Projects />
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
