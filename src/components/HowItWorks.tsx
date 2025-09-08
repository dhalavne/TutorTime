import React from 'react';
import { Link, CheckSquare, Mail } from 'lucide-react';

const HowItWorks = () => {
  const steps = [
    {
      icon: <Link className="h-12 w-12 text-[#2C3E50]" />,
      title: "Share your booking link",
      number: "1"
    },
    {
      icon: <CheckSquare className="h-12 w-12 text-[#2C3E50]" />,
      title: "Student picks a time",
      number: "2"
    },
    {
      icon: <Mail className="h-12 w-12 text-[#2C3E50]" />,
      title: "You both get instant confirmation",
      number: "3"
    }
  ];

  return (
    <section className="bg-white py-16 lg:py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="text-3xl lg:text-4xl font-bold text-[#2C3E50] text-center mb-16">
          How It Works
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-12">
          {steps.map((step, index) => (
            <div key={index} className="text-center group">
              <div className="relative mb-6">
                <div className="bg-[#ECF0F1] group-hover:bg-[#34495E] p-6 rounded-full w-24 h-24 mx-auto flex items-center justify-center transition-all duration-300">
                  <div className="group-hover:text-[#ECF0F1] transition-colors duration-300">
                    {step.icon}
                  </div>
                </div>
                <div className="absolute -top-2 -right-2 bg-[#E74C3C] text-white rounded-full w-8 h-8 flex items-center justify-center font-bold text-sm">
                  {step.number}
                </div>
              </div>
              <h3 className="text-xl font-bold text-[#2C3E50] mb-2">
                {step.title}
              </h3>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;