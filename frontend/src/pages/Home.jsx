import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import HeroSection from './sections/HeroSection'
import StatsSection from './sections/StatsSection'
import ServicesSection from './sections/ServicesSection'
import WorkshopSection from './sections/WorkshopSection'
import PricingSection from './sections/PricingSection'
import TestimonialsSection from './sections/TestimonialsSection'
import CtaSection from './sections/CtaSection'

export default function Home() {
  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      <HeroSection />
      <StatsSection />
      <ServicesSection />
      <WorkshopSection />
      <PricingSection />
      <TestimonialsSection />
      <CtaSection />
      <Footer />
    </div>
  )
}
