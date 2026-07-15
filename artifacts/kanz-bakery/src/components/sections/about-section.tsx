import { useEffect, useRef } from 'react';
import { Heart, Award, Users } from 'lucide-react';

export function AboutSection() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.querySelectorAll('.scroll-reveal').forEach((el, index) => {
              setTimeout(() => {
                el.classList.add('revealed');
              }, index * 150);
            });
          }
        });
      },
      { threshold: 0.1 }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => observer.disconnect();
  }, []);

  const values = [
    {
      icon: Heart,
      title: 'Family Tradition',
      description: 'Three generations of recipes passed down with love and care',
    },
    {
      icon: Award,
      title: 'Artisan Quality',
      description: 'Every item handcrafted daily using premium ingredients',
    },
    {
      icon: Users,
      title: 'Community First',
      description: 'Serving our neighbors with warmth and genuine hospitality',
    },
  ];

  return (
    <section
      id="about"
      ref={sectionRef}
      className="py-24 md:py-32 bg-gradient-to-b from-background to-muted/30"
      data-testid="section-about"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="scroll-reveal font-serif text-4xl sm:text-5xl md:text-6xl font-bold text-foreground mb-6">
            Our Story
          </h2>
          <div className="scroll-reveal stagger-1 w-24 h-1 bg-primary mx-auto mb-8" />
        </div>

        <div className="grid md:grid-cols-2 gap-12 md:gap-16 items-center mb-20">
          <div className="scroll-reveal stagger-2 space-y-6">
            <p className="text-lg leading-relaxed text-muted-foreground">
              Kanz Bakery began in 1987 when my grandmother, Fatima, brought her cherished recipes from Damascus to this neighborhood. What started as weekend baking for friends and family grew into a beloved community gathering place.
            </p>
            <p className="text-lg leading-relaxed text-muted-foreground">
              Today, we still wake at 4am to knead dough by hand, layer delicate pastries, and fill the air with the scent of cardamom and honey. Each item carries the weight of tradition and the lightness of joy.
            </p>
            <p className="text-lg leading-relaxed text-muted-foreground">
              Kanz means "treasure" in Arabic. We named our bakery this because every recipe, every customer, every morning in the kitchen is a treasure to us.
            </p>
          </div>

          <div className="scroll-reveal stagger-3 grid grid-cols-2 gap-4">
            <div className="aspect-square rounded-2xl bg-muted overflow-hidden">
              <div className="w-full h-full bg-gradient-to-br from-primary/20 to-accent/20" />
            </div>
            <div className="aspect-square rounded-2xl bg-muted overflow-hidden mt-8">
              <div className="w-full h-full bg-gradient-to-br from-accent/20 to-secondary/20" />
            </div>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {values.map((value, index) => (
            <div
              key={value.title}
              className={`scroll-reveal stagger-${index + 4} text-center p-8 rounded-2xl bg-card border border-card-border hover:shadow-lg transition-shadow`}
              data-testid={`value-card-${index}`}
            >
              <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-primary/10 flex items-center justify-center">
                <value.icon className="w-8 h-8 text-primary" />
              </div>
              <h3 className="font-serif text-2xl font-semibold mb-3">{value.title}</h3>
              <p className="text-muted-foreground leading-relaxed">{value.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
