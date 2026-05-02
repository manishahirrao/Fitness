import { Truck, RotateCcw, ShieldCheck, Lock } from 'lucide-react';

export function FeatureHighlights() {
  const features = [
    {
      icon: Truck,
      title: 'Free Delivery',
      description: 'On orders above ₹499',
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
    },
    {
      icon: RotateCcw,
      title: 'Easy Returns',
      description: '7-day return policy',
      color: 'text-green-600',
      bgColor: 'bg-green-50',
    },
    {
      icon: ShieldCheck,
      title: 'Genuine Products',
      description: '100% authentic items',
      color: 'text-purple-600',
      bgColor: 'bg-purple-50',
    },
    {
      icon: Lock,
      title: 'Secure Payments',
      description: '100% secure checkout',
      color: 'text-orange-600',
      bgColor: 'bg-orange-50',
    },
  ];

  return (
    <section className="py-8 bg-gray-50 rounded-lg">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
        {features.map((feature, index) => {
          const Icon = feature.icon;
          return (
            <div
              key={index}
              className="flex flex-col items-center text-center p-4"
            >
              <div
                className={`w-12 h-12 md:w-16 md:h-16 ${feature.bgColor} rounded-full flex items-center justify-center mb-3`}
              >
                <Icon className={`h-6 w-6 md:h-8 md:w-8 ${feature.color}`} />
              </div>
              <h3 className="text-sm md:text-base font-semibold text-gray-900 mb-1">
                {feature.title}
              </h3>
              <p className="text-xs md:text-sm text-gray-600">
                {feature.description}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
