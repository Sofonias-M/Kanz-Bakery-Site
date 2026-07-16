import { useState, useEffect, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useTranslation } from 'react-i18next';
import { useCreateOrder, OrderInputType } from '@workspace/api-client-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';
import { Card } from '@/components/ui/card';

const cateringSchema = z.object({
  customerName: z.string().min(1, 'Name is required'),
  customerEmail: z.string().email('Valid email is required'),
  customerPhone: z.string().min(10, 'Valid phone number is required'),
  eventDescription: z.string().min(10, 'Please describe your event'),
  guestCount: z.coerce.number().min(1, 'Guest count is required'),
  deliveryDate: z.string().min(1, 'Preferred date is required'),
  specialRequests: z.string().optional(),
});

type CateringFormData = z.infer<typeof cateringSchema>;

export function CateringSection() {
  const { t } = useTranslation();
  const sectionRef = useRef<HTMLElement>(null);
  const [requestConfirmed, setRequestConfirmed] = useState(false);
  const [confirmedOrderId, setConfirmedOrderId] = useState<number | null>(null);

  const { toast } = useToast();
  const createOrder = useCreateOrder();

  const form = useForm<CateringFormData>({
    resolver: zodResolver(cateringSchema),
    defaultValues: {
      customerName: '',
      customerEmail: '',
      customerPhone: '',
      eventDescription: '',
      guestCount: 0,
      deliveryDate: '',
      specialRequests: '',
    },
  });

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.querySelectorAll('.scroll-reveal').forEach((el, index) => {
              setTimeout(() => {
                el.classList.add('revealed');
              }, index * 100);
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

  const onSubmit = (data: CateringFormData) => {
    createOrder.mutate(
      {
        data: {
          ...data,
          type: 'catering' as OrderInputType,
          items: [],
        },
      },
      {
        onSuccess: (order) => {
          setRequestConfirmed(true);
          setConfirmedOrderId(order.id);
          form.reset();
          toast({
            title: t('catering.title'),
            description: "We'll contact you within 24 hours to discuss details.",
          });
        },
        onError: () => {
          toast({
            title: 'Error',
            description: 'Failed to submit request. Please try again.',
            variant: 'destructive',
          });
        },
      }
    );
  };

  if (requestConfirmed) {
    return (
      <section
        id="catering"
        className="py-24 md:py-32 bg-background"
        data-testid="section-catering-confirmed"
      >
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <Card className="p-12 text-center">
            <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-primary/10 flex items-center justify-center">
              <svg className="w-10 h-10 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h2 className="font-serif text-4xl font-bold mb-4" data-testid="text-catering-confirmed">
              {t('catering.title')}
            </h2>
            <p className="text-xl text-muted-foreground mb-6">
              Thank you for considering Kanz Bakery for your event. Our catering team will contact you within 24 hours.
            </p>
            <p className="text-lg mb-8">
              Reference Number: <span className="font-bold text-primary" data-testid="text-catering-number">#{confirmedOrderId}</span>
            </p>
            <Button onClick={() => setRequestConfirmed(false)} size="lg" data-testid="button-submit-another">
              {t('catering.submit')}
            </Button>
          </Card>
        </div>
      </section>
    );
  }

  return (
    <section
      id="catering"
      ref={sectionRef}
      className="py-24 md:py-32 bg-background"
      data-testid="section-catering"
    >
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="scroll-reveal font-serif text-4xl sm:text-5xl md:text-6xl font-bold text-foreground mb-6">
            {t('catering.title')}
          </h2>
          <div className="scroll-reveal stagger-1 w-24 h-1 bg-primary mx-auto mb-8" />
          <p className="scroll-reveal stagger-2 text-xl text-muted-foreground max-w-2xl mx-auto">
            {t('catering.subtitle')}
          </p>
        </div>

        <div className="scroll-reveal stagger-3 grid md:grid-cols-3 gap-6 mb-12">
          <Card className="p-6 text-center">
            <h3 className="font-serif text-xl font-semibold mb-2">Weddings</h3>
            <p className="text-muted-foreground text-sm">Elegant dessert tables and custom cakes</p>
          </Card>
          <Card className="p-6 text-center">
            <h3 className="font-serif text-xl font-semibold mb-2">Corporate Events</h3>
            <p className="text-muted-foreground text-sm">Professional breakfast and lunch spreads</p>
          </Card>
          <Card className="p-6 text-center">
            <h3 className="font-serif text-xl font-semibold mb-2">Celebrations</h3>
            <p className="text-muted-foreground text-sm">Birthdays, holidays, and special occasions</p>
          </Card>
        </div>

        <div className="scroll-reveal stagger-4">
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 bg-card border border-card-border rounded-2xl p-8">
            <h3 className="font-serif text-2xl font-semibold mb-6">Request a Quote</h3>

            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <Label htmlFor="cateringName">{t('order.name')}</Label>
                <Input id="cateringName" {...form.register('customerName')} data-testid="input-catering-name" />
                {form.formState.errors.customerName && (
                  <p className="text-sm text-destructive mt-1">{form.formState.errors.customerName.message}</p>
                )}
              </div>

              <div>
                <Label htmlFor="cateringEmail">{t('order.email')}</Label>
                <Input id="cateringEmail" type="email" {...form.register('customerEmail')} data-testid="input-catering-email" />
                {form.formState.errors.customerEmail && (
                  <p className="text-sm text-destructive mt-1">{form.formState.errors.customerEmail.message}</p>
                )}
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <Label htmlFor="cateringPhone">{t('order.phone')}</Label>
                <Input id="cateringPhone" type="tel" {...form.register('customerPhone')} data-testid="input-catering-phone" />
                {form.formState.errors.customerPhone && (
                  <p className="text-sm text-destructive mt-1">{form.formState.errors.customerPhone.message}</p>
                )}
              </div>

              <div>
                <Label htmlFor="guestCount">{t('catering.guestCount')}</Label>
                <Input id="guestCount" type="number" min="1" {...form.register('guestCount')} data-testid="input-guest-count" />
                {form.formState.errors.guestCount && (
                  <p className="text-sm text-destructive mt-1">{form.formState.errors.guestCount.message}</p>
                )}
              </div>
            </div>

            <div>
              <Label htmlFor="cateringDate">{t('order.deliveryDate')}</Label>
              <Input id="cateringDate" type="date" {...form.register('deliveryDate')} data-testid="input-catering-date" />
              {form.formState.errors.deliveryDate && (
                <p className="text-sm text-destructive mt-1">{form.formState.errors.deliveryDate.message}</p>
              )}
            </div>

            <div>
              <Label htmlFor="eventDescription">{t('catering.eventDesc')}</Label>
              <Textarea
                id="eventDescription"
                placeholder="Describe the type of event, your vision, dietary requirements, and any specific requests..."
                {...form.register('eventDescription')}
                rows={4}
                data-testid="input-event-description"
              />
              {form.formState.errors.eventDescription && (
                <p className="text-sm text-destructive mt-1">{form.formState.errors.eventDescription.message}</p>
              )}
            </div>

            <div>
              <Label htmlFor="cateringSpecialRequests">{t('catering.specialRequests')}</Label>
              <Textarea
                id="cateringSpecialRequests"
                placeholder="Any additional information or special accommodations..."
                {...form.register('specialRequests')}
                rows={3}
                data-testid="input-catering-special-requests"
              />
            </div>

            <Button type="submit" size="lg" className="w-full" disabled={createOrder.isPending} data-testid="button-submit-catering">
              {createOrder.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {t('catering.submit')}
            </Button>
          </form>
        </div>
      </div>
    </section>
  );
}
