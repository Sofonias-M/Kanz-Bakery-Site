import { useState, useEffect, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useTranslation } from 'react-i18next';
import { useListMenuItems, useCreateOrder, OrderInputType } from '@workspace/api-client-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Plus, Minus, X } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Card } from '@/components/ui/card';

const orderSchema = z.object({
  customerName: z.string().min(1, 'Name is required'),
  customerEmail: z.string().email('Valid email is required'),
  customerPhone: z.string().min(10, 'Valid phone number is required'),
  type: z.enum(['regular', 'bulk']),
  deliveryDate: z.string().min(1, 'Delivery date is required'),
  deliveryAddress: z.string().min(5, 'Delivery address is required'),
  specialRequests: z.string().optional(),
});

type OrderFormData = z.infer<typeof orderSchema>;

interface CartItem {
  menuItemId: number;
  name: string;
  price: number;
  quantity: number;
  specialInstructions?: string;
}

export function OrderSection() {
  const { t } = useTranslation();
  const sectionRef = useRef<HTMLElement>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [orderConfirmed, setOrderConfirmed] = useState(false);
  const [confirmedOrderId, setConfirmedOrderId] = useState<number | null>(null);

  const { toast } = useToast();
  const { data: menuItems, isLoading: itemsLoading } = useListMenuItems();
  const createOrder = useCreateOrder();

  const form = useForm<OrderFormData>({
    resolver: zodResolver(orderSchema),
    defaultValues: {
      customerName: '',
      customerEmail: '',
      customerPhone: '',
      type: 'regular',
      deliveryDate: '',
      deliveryAddress: '',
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

  const addToCart = (itemId: number) => {
    const item = menuItems?.find((i) => i.id === itemId);
    if (!item) return;

    const existing = cart.find((c) => c.menuItemId === itemId);
    if (existing) {
      setCart(cart.map((c) =>
        c.menuItemId === itemId ? { ...c, quantity: c.quantity + 1 } : c
      ));
    } else {
      setCart([...cart, { menuItemId: item.id, name: item.name, price: item.price, quantity: 1 }]);
    }
  };

  const updateQuantity = (itemId: number, delta: number) => {
    setCart(cart.map((item) =>
      item.menuItemId === itemId
        ? { ...item, quantity: Math.max(1, item.quantity + delta) }
        : item
    ).filter((item) => item.quantity > 0));
  };

  const removeFromCart = (itemId: number) => {
    setCart(cart.filter((item) => item.menuItemId !== itemId));
  };

  const totalAmount = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const onSubmit = (data: OrderFormData) => {
    if (cart.length === 0) {
      toast({
        title: 'Cart is empty',
        description: 'Please add items to your order.',
        variant: 'destructive',
      });
      return;
    }

    createOrder.mutate(
      {
        data: {
          ...data,
          type: data.type as OrderInputType,
          items: cart.map((item) => ({
            menuItemId: item.menuItemId,
            quantity: item.quantity,
            specialInstructions: item.specialInstructions,
          })),
        },
      },
      {
        onSuccess: (order) => {
          setOrderConfirmed(true);
          setConfirmedOrderId(order.id);
          setCart([]);
          form.reset();
          toast({
            title: t('order.success'),
            description: `Your order #${order.id} has been received.`,
          });
        },
        onError: () => {
          toast({
            title: 'Error',
            description: 'Failed to place order. Please try again.',
            variant: 'destructive',
          });
        },
      }
    );
  };

  if (orderConfirmed) {
    return (
      <section
        id="order"
        className="py-24 md:py-32 bg-gradient-to-b from-muted/30 to-background"
        data-testid="section-order-confirmed"
      >
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <Card className="p-12 text-center">
            <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-primary/10 flex items-center justify-center">
              <svg className="w-10 h-10 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h2 className="font-serif text-4xl font-bold mb-4" data-testid="text-order-confirmed">
              {t('order.success')}
            </h2>
            <p className="text-xl text-muted-foreground mb-6">
              Thank you for your order. We'll start preparing it right away.
            </p>
            <p className="text-lg mb-8">
              Order Number: <span className="font-bold text-primary" data-testid="text-order-number">#{confirmedOrderId}</span>
            </p>
            <Button onClick={() => setOrderConfirmed(false)} size="lg" data-testid="button-place-another">
              {t('order.submit')}
            </Button>
          </Card>
        </div>
      </section>
    );
  }

  return (
    <section
      id="order"
      ref={sectionRef}
      className="py-24 md:py-32 bg-gradient-to-b from-muted/30 to-background"
      data-testid="section-order"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="scroll-reveal font-serif text-4xl sm:text-5xl md:text-6xl font-bold text-foreground mb-6">
            {t('order.title')}
          </h2>
          <div className="scroll-reveal stagger-1 w-24 h-1 bg-primary mx-auto mb-8" />
          <p className="scroll-reveal stagger-2 text-xl text-muted-foreground max-w-2xl mx-auto">
            {t('order.subtitle')}
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-12">
          <div className="scroll-reveal stagger-3 space-y-6">
            <h3 className="font-serif text-2xl font-semibold">{t('order.items')}</h3>
            {itemsLoading ? (
              <div className="flex justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin text-primary" />
              </div>
            ) : (
              <div className="space-y-3 max-h-96 overflow-y-auto pr-2">
                {menuItems?.filter((item) => item.isAvailable).map((item) => (
                  <div key={item.id} className="flex items-center justify-between p-4 bg-card border border-card-border rounded-lg" data-testid={`order-item-${item.id}`}>
                    <div>
                      <p className="font-medium">{item.name}</p>
                      <p className="text-sm text-muted-foreground">ETB {item.price.toFixed(2)}</p>
                    </div>
                    <Button size="sm" onClick={() => addToCart(item.id)} data-testid={`button-add-${item.id}`}>
                      <Plus className="h-4 w-4 me-1" /> Add
                    </Button>
                  </div>
                ))}
              </div>
            )}

            <div className="mt-8">
              <h3 className="font-serif text-2xl font-semibold mb-4">Your Cart</h3>
              {cart.length === 0 ? (
                <p className="text-muted-foreground" data-testid="text-cart-empty">Your cart is empty</p>
              ) : (
                <div className="space-y-3">
                  {cart.map((item) => (
                    <div key={item.menuItemId} className="flex items-center justify-between p-4 bg-card border border-card-border rounded-lg" data-testid={`cart-item-${item.menuItemId}`}>
                      <div className="flex-1">
                        <p className="font-medium">{item.name}</p>
                        <p className="text-sm text-muted-foreground">
                          ETB {item.price.toFixed(2)} × {item.quantity} = ETB {(item.price * item.quantity).toFixed(2)}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button size="sm" variant="outline" onClick={() => updateQuantity(item.menuItemId, -1)} data-testid={`button-decrease-${item.menuItemId}`}>
                          <Minus className="h-4 w-4" />
                        </Button>
                        <span className="w-8 text-center" data-testid={`text-quantity-${item.menuItemId}`}>{item.quantity}</span>
                        <Button size="sm" variant="outline" onClick={() => updateQuantity(item.menuItemId, 1)} data-testid={`button-increase-${item.menuItemId}`}>
                          <Plus className="h-4 w-4" />
                        </Button>
                        <Button size="sm" variant="ghost" onClick={() => removeFromCart(item.menuItemId)} data-testid={`button-remove-${item.menuItemId}`}>
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                  <div className="flex justify-between items-center pt-4 border-t border-border">
                    <span className="font-serif text-2xl font-semibold">Total:</span>
                    <span className="font-bold text-primary text-2xl" data-testid="text-cart-total">ETB {totalAmount.toFixed(2)}</span>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="scroll-reveal stagger-4">
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <h3 className="font-serif text-2xl font-semibold">{t('order.title')}</h3>

              <div>
                <Label htmlFor="customerName">{t('order.name')}</Label>
                <Input id="customerName" {...form.register('customerName')} data-testid="input-customer-name" />
                {form.formState.errors.customerName && (
                  <p className="text-sm text-destructive mt-1">{form.formState.errors.customerName.message}</p>
                )}
              </div>

              <div>
                <Label htmlFor="customerEmail">{t('order.email')}</Label>
                <Input id="customerEmail" type="email" {...form.register('customerEmail')} data-testid="input-customer-email" />
                {form.formState.errors.customerEmail && (
                  <p className="text-sm text-destructive mt-1">{form.formState.errors.customerEmail.message}</p>
                )}
              </div>

              <div>
                <Label htmlFor="customerPhone">{t('order.phone')}</Label>
                <Input id="customerPhone" type="tel" {...form.register('customerPhone')} data-testid="input-customer-phone" />
                {form.formState.errors.customerPhone && (
                  <p className="text-sm text-destructive mt-1">{form.formState.errors.customerPhone.message}</p>
                )}
              </div>

              <div>
                <Label htmlFor="type">{t('order.type')}</Label>
                <Select onValueChange={(value) => form.setValue('type', value as 'regular' | 'bulk')} defaultValue="regular">
                  <SelectTrigger id="type" data-testid="select-order-type">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="regular">{t('order.regular')}</SelectItem>
                    <SelectItem value="bulk">{t('order.bulk')}</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="deliveryDate">{t('order.deliveryDate')}</Label>
                <Input id="deliveryDate" type="date" {...form.register('deliveryDate')} data-testid="input-delivery-date" />
                {form.formState.errors.deliveryDate && (
                  <p className="text-sm text-destructive mt-1">{form.formState.errors.deliveryDate.message}</p>
                )}
              </div>

              <div>
                <Label htmlFor="deliveryAddress">{t('order.deliveryAddress')}</Label>
                <Textarea id="deliveryAddress" {...form.register('deliveryAddress')} rows={3} data-testid="input-delivery-address" />
                {form.formState.errors.deliveryAddress && (
                  <p className="text-sm text-destructive mt-1">{form.formState.errors.deliveryAddress.message}</p>
                )}
              </div>

              <div>
                <Label htmlFor="specialRequests">Special Requests (Optional)</Label>
                <Textarea id="specialRequests" {...form.register('specialRequests')} rows={3} data-testid="input-special-requests" />
              </div>

              <Button type="submit" size="lg" className="w-full" disabled={createOrder.isPending || cart.length === 0} data-testid="button-submit-order">
                {createOrder.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {t('order.submit')} (ETB {totalAmount.toFixed(2)})
              </Button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
