import React from 'react';

interface HeroProps {
  onOpenSignupModal: () => void;
}

const Hero = ({ onOpenSignupModal }: HeroProps) => {
  return (
    <section className="bg-white py-16 lg:py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-[#2C3E50] mb-8 leading-tight">
          Let Students Book You<br />
          <span className="text-[#34495E]">Without the Back-and-Forth</span>
        </h1>
        
        <button 
          onClick={onOpenSignupModal}
          className="bg-[#E74C3C] hover:bg-red-600 text-white font-bold py-4 px-8 rounded-lg text-lg transition-all duration-300 transform hover:scale-105 hover:shadow-lg"
        >
          Start Free - No Credit Card!
        </button>
      </div>
    </section>
  );
};

export default Hero;