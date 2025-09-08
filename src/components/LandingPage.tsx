import React from 'react';
import Hero from './Hero';
import Features from './Features';
import HowItWorks from './HowItWorks';
import CallToAction from './CallToAction';

interface LandingPageProps {
  onOpenSignupModal?: () => void;
}

const LandingPage = ({ onOpenSignupModal }: LandingPageProps) => {
  // Get the function from context or props - for now we'll handle this in App
  const handleOpenSignupModal = onOpenSignupModal || (() => {});

  return (
    <>
      <Hero onOpenSignupModal={handleOpenSignupModal} />
      <Features />
      <HowItWorks />
      <CallToAction onOpenSignupModal={handleOpenSignupModal} />
    </>
  );
};

export default LandingPage;