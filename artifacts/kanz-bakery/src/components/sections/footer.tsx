import { useTranslation } from 'react-i18next';
import { MapPin, Phone, Mail, Clock } from 'lucide-react';

export function Footer() {
  const { t } = useTranslation();
  const currentYear = new Date().getFullYear();

  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) element.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <footer className="bg-gradient-to-b from-background to-muted/50 border-t border-border py-16" data-testid="footer">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid md:grid-cols-4 gap-12 mb-12">
          {/* Brand */}
          <div>
            <h3 className="font-serif text-2xl font-bold text-primary mb-4">Kanz Bakery</h3>
            <p className="text-muted-foreground leading-relaxed">
              {t('footer.tagline')}
            </p>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-serif text-lg font-semibold mb-4">{t('footer.contact')}</h4>
            <div className="space-y-3 text-muted-foreground">
              <div className="flex items-start gap-2">
                <MapPin className="h-5 w-5 mt-0.5 flex-shrink-0" />
                <span>Bole Road, Near Edna Mall<br />Addis Ababa, Ethiopia</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="h-5 w-5 flex-shrink-0" />
                <span>+251 911 234 567</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="h-5 w-5 flex-shrink-0" />
                <span>hello@kanzbakery.com</span>
              </div>
            </div>
          </div>

          {/* Hours */}
          <div>
            <h4 className="font-serif text-lg font-semibold mb-4">Hours</h4>
            <div className="space-y-2 text-muted-foreground">
              <div className="flex items-start gap-2">
                <Clock className="h-5 w-5 mt-0.5 flex-shrink-0" />
                <div>
                  <p>Tuesday – Friday: 6am – 9pm</p>
                  <p>Saturday – Sunday: 7am – 9pm</p>
                  <p className="font-medium">Monday: Closed</p>
                </div>
              </div>
            </div>
          </div>

          {/* Quick links */}
          <div>
            <h4 className="font-serif text-lg font-semibold mb-4">{t('footer.links')}</h4>
            <ul className="space-y-2 text-muted-foreground">
              {(['home', 'about', 'menu', 'order', 'catering', 'find-us'] as const).map((id) => {
                const labelMap: Record<string, string> = {
                  home: t('nav.home'),
                  about: t('nav.ourStory'),
                  menu: t('nav.menu'),
                  order: t('nav.order'),
                  catering: t('nav.catering'),
                  'find-us': t('nav.findUs'),
                };
                return (
                  <li key={id}>
                    <button
                      onClick={() => scrollToSection(id)}
                      className="hover:text-primary transition-colors text-start"
                    >
                      {labelMap[id]}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>

        <div className="border-t border-border pt-8 text-center text-sm text-muted-foreground">
          <p>&copy; {currentYear} Kanz Bakery. {t('footer.rights')}. Made with heart and flour.</p>
        </div>
      </div>
    </footer>
  );
}
