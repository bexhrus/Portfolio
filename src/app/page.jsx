import ProjectsPage from "@/components/projects/ProjectsPage";
import About, { HomeIntro } from "@/sections/about/About";
import Skills from "@/sections/skills/Skills";
import Services from "@/sections/services/Services";
import Contact from "@/sections/contact/Contact";
import Reviews from "@/sections/reviews/Reviews";

export default function HomePage() {
  return (
    <>
      <HomeIntro />
      <ProjectsPage />
      <About />
      <Skills />
      <section id="services" className="section-space">
        <Services />
      </section>
      <Reviews />
      <Contact />
    </>
  );
}
