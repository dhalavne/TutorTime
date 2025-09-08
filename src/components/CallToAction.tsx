import React from 'react';

interface CallToActionProps {
  onOpenSignupModal: () => void;
}

const CallToAction = ({ onOpenSignupModal }: CallToActionProps) => {
  return (
    <section className="bg-[#2C3E50] py-16 lg:py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <h2 className="text-3xl lg:text-4xl font-bold text-white mb-8">
          Ready to simplify your scheduling?
        </h2>
        
        <button 
          onClick={onOpenSignupModal}
          className="bg-[#E74C3C] hover:bg-red-600 text-white font-bold py-4 px-8 rounded-lg text-lg transition-all duration-300 transform hover:scale-105 hover:shadow-xl"
        >
          Start Free Today
        </button>
      </div>
    </section>
  );
};

export default CallToAction;