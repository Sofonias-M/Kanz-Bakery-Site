import { MapPin, Phone, Mail, Clock } from 'lucide-react';

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-gradient-to-b from-background to-muted/50 border-t border-border py-16" data-testid="footer">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid md:grid-cols-4 gap-12 mb-12">
          <div>
            <h3 className="font-serif text-2xl font-bold text-primary mb-4">Kanz Bakery</h3>
            <p className="text-muted-foreground leading-relaxed">
              Three generations of artisan baking, serving our community with love and tradition.
            </p>
          </div>

          <div>
            <h4 className="font-serif text-lg font-semibold mb-4">Visit Us</h4>
            <div className="space-y-3 text-muted-foreground">
              <div className="flex items-start gap-2">
                <MapPin className="h-5 w-5 mt-0.5 flex-shrink-0" />
                <span>342 Heritage Street<br />Oakland, CA 94612</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="h-5 w-5 flex-shrink-0" />
                <span>(510) 555-KANZ</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="h-5 w-5 flex-shrink-0" />
                <span>hello@kanzbakery.com</span>
              </div>
            </div>
          </div>

          <div>
            <h4 className="font-serif text-lg font-semibold mb-4">Hours</h4>
            <div className="space-y-2 text-muted-foreground">
              <div className="flex items-start gap-2">
                <Clock className="h-5 w-5 mt-0.5 flex-shrink-0" />
                <div>
                  <p>Tuesday – Friday: 6am – 7pm</p>
                  <p>Saturday – Sunday: 7am – 6pm</p>
                  <p className="font-medium">Monday: Closed</p>
                </div>
              </div>
            </div>
          </div>

          <div>
            <h4 className="font-serif text-lg font-semibold mb-4">Fresh Daily</h4>
            <p className="text-muted-foreground leading-relaxed mb-4">
              We start baking at 4am every morning to ensure everything is fresh when you arrive.
            </p>
            <p className="text-sm text-muted-foreground italic">
              "Every loaf, every pastry, made with care."
            </p>
          </div>
        </div>

        <div className="border-t border-border pt-8 text-center text-sm text-muted-foreground">
          <p>&copy; {currentYear} Kanz Bakery. All rights reserved. Made with heart and flour.</p>
        </div>
      </div>
    </footer>
  );
}
