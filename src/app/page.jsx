import ProjectsPage from "@/components/projects/ProjectsPage";
import About, { HomeIntro } from "@/sections/about/About";
import Services from "@/sections/services/Services";
import Contact from "@/sections/contact/Contact";
import Reviews from "@/sections/reviews/Reviews";
import SiteMotion from "@/components/SiteMotion";

export default function HomePage() {
  return (
    <>
      <HomeIntro />
      <ProjectsPage />
      <About />
      <section id="services" className="section-space">
        <Services />
      </section>
      <Reviews />
      <Contact />
      <SiteMotion />
    </>
  );
}
