import React from 'react'
import HeroSection from '../../components/HeroSection/HeroSection'
import StatsBar from '../../components/Statsbar/Statsbar'
import HowItWorks from '../../components/HowItWorks/HowItWorks'
import FeaturedListings from '../../components/FeaturedListings/FeaturedListings'
import WhySkillBridge from '../../components/WhySkillBridge/WhySkillBridge'
import CTABanner from '../../components/CTABanner/CTABanner'

const Home = () => {
  return (
    <main className="min-h-screen bg-white dark:bg-gray-950">
      <HeroSection></HeroSection>
      <StatsBar></StatsBar>
      <HowItWorks></HowItWorks>
      <FeaturedListings></FeaturedListings>
      <WhySkillBridge></WhySkillBridge>
      <CTABanner></CTABanner>
    </main>
  )
}

export default Home