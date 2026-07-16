import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Heart, Award, Users } from 'lucide-react';

export function AboutSection() {
  const { t } = useTranslation();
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
      titleKey: 'about.family',
      descKey: 'about.familyDesc',
    },
    {
      icon: Award,
      titleKey: 'about.artisan',
      descKey: 'about.artisanDesc',
    },
    {
      icon: Users,
      titleKey: 'about.community',
      descKey: 'about.communityDesc',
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
            {t('about.title')}
          </h2>
          <div className="scroll-reveal stagger-1 w-24 h-1 bg-primary mx-auto mb-8" />
        </div>

        <div className="grid md:grid-cols-2 gap-12 md:gap-16 items-center mb-20">
          <div className="scroll-reveal stagger-2 space-y-6">
            <p className="text-lg leading-relaxed text-muted-foreground">
              {t('about.p1')}
            </p>
            <p className="text-lg leading-relaxed text-muted-foreground">
              {t('about.p2')}
            </p>
            <p className="text-lg leading-relaxed text-muted-foreground">
              {t('about.p3')}
            </p>
          </div>

          <div className="scroll-reveal stagger-3 grid grid-cols-2 gap-4">
            <div className="aspect-square rounded-2xl overflow-hidden shadow-lg">
              <img
                src="/attached_assets/generated_images/family-story-1.jpg"
                alt="Kanz Bakery family in the kitchen"
                className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
              />
            </div>
            <div className="aspect-square rounded-2xl overflow-hidden shadow-lg mt-8">
              <img
                src="/attached_assets/generated_images/family-story-2.jpg"
                alt="Hands kneading dough with love"
                className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
              />
            </div>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {values.map((value, index) => (
            <div
              key={value.titleKey}
              className={`scroll-reveal stagger-${index + 4} text-center p-8 rounded-2xl bg-card border border-card-border hover:shadow-lg transition-shadow`}
              data-testid={`value-card-${index}`}
            >
              <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-primary/10 flex items-center justify-center">
                <value.icon className="w-8 h-8 text-primary" />
              </div>
              <h3 className="font-serif text-2xl font-semibold mb-3">{t(value.titleKey)}</h3>
              <p className="text-muted-foreground leading-relaxed">{t(value.descKey)}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
