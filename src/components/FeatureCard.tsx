import React from 'react';

interface FeatureCardProps {
  icon: React.ReactNode;
  title: string;
  description: string;
}

const FeatureCard = ({ icon, title, description }) => {
  return (
    <div className="bg-white p-8 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 border border-[#ECF0F1]">
      <div className="flex justify-center mb-6">
        <div className="bg-[#ECF0F1] p-4 rounded-full">
          {icon}
        </div>
      </div>
      <h3 className="text-xl font-bold text-[#2C3E50] mb-4 text-center">
        {title}
      </h3>
      <p className="text-[#34495E] text-center leading-relaxed">
        {description}
      </p>
    </div>
  );
};

export default FeatureCard;