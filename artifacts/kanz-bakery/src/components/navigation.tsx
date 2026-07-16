import { useState, useEffect } from 'react';
import { Menu, X, Globe, LogIn, LogOut, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@workspace/replit-auth-web';

export function Navigation() {
  const { t, i18n } = useTranslation();
  const { user, isLoading, isAuthenticated, login, logout } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const isRTL = i18n.language === 'ar';

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Sync RTL on html element
  useEffect(() => {
    document.documentElement.dir = isRTL ? 'rtl' : 'ltr';
    document.documentElement.lang = i18n.language;
  }, [isRTL, i18n.language]);

  const scrollToSection = (href: string) => {
    const id = href.replace('#', '');
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
      setIsOpen(false);
    }
  };

  const toggleLanguage = () => {
    i18n.changeLanguage(isRTL ? 'en' : 'ar');
  };

  const navLinks = [
    { href: '#home', label: t('nav.home') },
    { href: '#about', label: t('nav.ourStory') },
    { href: '#menu', label: t('nav.menu') },
    { href: '#order', label: t('nav.order') },
    { href: '#catering', label: t('nav.catering') },
    { href: '#find-us', label: t('nav.findUs') },
  ];

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled ? 'bg-background/95 backdrop-blur-md shadow-md' : 'bg-transparent'
      }`}
      dir={isRTL ? 'rtl' : 'ltr'}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20">
          <button
            onClick={() => scrollToSection('#home')}
            className="font-serif text-xl sm:text-2xl lg:text-3xl font-bold text-primary hover:text-accent transition-colors flex-shrink-0"
          >
            Kanz Bakery
          </button>

          {/* Desktop Navigation */}
          <div className="hidden lg:flex items-center gap-6 xl:gap-8">
            {navLinks.map((link) => (
              <button
                key={link.href}
                onClick={() => scrollToSection(link.href)}
                className="text-foreground/80 hover:text-primary font-medium transition-colors text-sm xl:text-base whitespace-nowrap"
              >
                {link.label}
              </button>
            ))}
          </div>

          {/* Right side: language + auth */}
          <div className="hidden lg:flex items-center gap-3">
            <Button
              variant="ghost"
              size="sm"
              onClick={toggleLanguage}
              className="gap-1.5 text-foreground/70 hover:text-primary"
              title={isRTL ? 'English' : 'العربية'}
            >
              <Globe className="w-4 h-4" />
              <span className="text-sm font-medium">{isRTL ? 'EN' : 'ع'}</span>
            </Button>

            {isLoading ? null : isAuthenticated ? (
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1.5 text-sm text-foreground/70">
                  <User className="w-4 h-4" />
                  <span className="max-w-[100px] truncate">{user?.firstName ?? user?.email ?? 'Account'}</span>
                </div>
                <Button variant="outline" size="sm" onClick={logout} className="gap-1.5 text-sm">
                  <LogOut className="w-3.5 h-3.5" />
                  {t('nav.logout')}
                </Button>
              </div>
            ) : (
              <Button size="sm" onClick={login} className="gap-1.5 text-sm bg-primary hover:bg-primary/90">
                <LogIn className="w-3.5 h-3.5" />
                {t('nav.login')}
              </Button>
            )}
          </div>

          {/* Mobile: lang toggle + hamburger */}
          <div className="lg:hidden flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleLanguage}
              className="text-foreground/70 hover:text-primary w-8 h-8"
            >
              <Globe className="w-4 h-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="w-9 h-9"
              onClick={() => setIsOpen(!isOpen)}
            >
              {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="lg:hidden bg-card border-t border-border shadow-lg">
          <div className="px-4 py-5 space-y-1">
            {navLinks.map((link) => (
              <button
                key={link.href}
                onClick={() => scrollToSection(link.href)}
                className={`block w-full text-base text-foreground/80 hover:text-primary font-medium transition-colors py-3 border-b border-border/50 last:border-0 ${isRTL ? 'text-right' : 'text-left'}`}
              >
                {link.label}
              </button>
            ))}
            {/* Auth in mobile menu */}
            <div className={`pt-3 ${isRTL ? 'text-right' : 'text-left'}`}>
              {isLoading ? null : isAuthenticated ? (
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">
                    {user?.firstName ?? user?.email ?? 'Account'}
                  </p>
                  <Button variant="outline" size="sm" onClick={() => { logout(); setIsOpen(false); }} className="gap-1.5">
                    <LogOut className="w-3.5 h-3.5" />
                    {t('nav.logout')}
                  </Button>
                </div>
              ) : (
                <Button size="sm" onClick={() => { login(); setIsOpen(false); }} className="gap-1.5 bg-primary hover:bg-primary/90">
                  <LogIn className="w-3.5 h-3.5" />
                  {t('nav.login')}
                </Button>
              )}
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}
