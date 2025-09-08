import React from 'react';
import { Clock, Calendar, DollarSign } from 'lucide-react';
import FeatureCard from './FeatureCard';

const Features = () => {
  const features = [
    {
      icon: <Clock className="h-8 w-8 text-[#2C3E50]" />,
      title: "Auto Timezone Detection",
      description: "Students see times in their timezone automatically. No confusion, no missed meetings."
    },
    {
      icon: <Calendar className="h-8 w-8 text-[#2C3E50]" />,
      title: "Google Calendar Sync",
      description: "Two-way sync keeps your calendar updated and prevents double bookings."
    },
    {
      icon: <DollarSign className="h-8 w-8 text-[#E74C3C]" />,
      title: "Payment at Booking",
      description: "Secure payments through Stripe. Get paid when students book, reduce no-shows."
    }
  ];

  return (
    <section className="bg-[#ECF0F1] py-16 lg:py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <FeatureCard
              key={index}
              icon={feature.icon}
              title={feature.title}
              description={feature.description}
            />
          ))}
        </div>
      </div>
    </section>
  );
};

export default Features;