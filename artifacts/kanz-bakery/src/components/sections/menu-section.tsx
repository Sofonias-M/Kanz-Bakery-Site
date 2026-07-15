import { useState, useEffect, useRef } from 'react';
import { useListCategories, useListMenuItems, MenuItem } from '@workspace/api-client-react';
import { MenuItemCard } from '@/components/menu-item-card';
import { MenuItemDetail } from '@/components/menu-item-detail';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Loader2 } from 'lucide-react';

export function MenuSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [selectedCategory, setSelectedCategory] = useState<number | undefined>(undefined);
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);

  const { data: categories, isLoading: categoriesLoading } = useListCategories();
  const { data: menuItems, isLoading: itemsLoading } = useListMenuItems(
    selectedCategory ? { categoryId: selectedCategory } : undefined
  );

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

  return (
    <>
      <section
        id="menu"
        ref={sectionRef}
        className="py-24 md:py-32 bg-background"
        data-testid="section-menu"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="scroll-reveal font-serif text-4xl sm:text-5xl md:text-6xl font-bold text-foreground mb-6">
              Our Menu
            </h2>
            <div className="scroll-reveal stagger-1 w-24 h-1 bg-primary mx-auto mb-8" />
            <p className="scroll-reveal stagger-2 text-xl text-muted-foreground max-w-2xl mx-auto">
              From flaky pastries to hearty breads, each item is made fresh daily with time-honored techniques
            </p>
          </div>

          {categoriesLoading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : (
            <>
              <div className="scroll-reveal stagger-3 flex flex-wrap justify-center gap-3 mb-12">
                <Button
                  variant={selectedCategory === undefined ? 'default' : 'outline'}
                  onClick={() => setSelectedCategory(undefined)}
                  data-testid="button-category-all"
                >
                  All Items
                </Button>
                {categories?.map((category) => (
                  <Button
                    key={category.id}
                    variant={selectedCategory === category.id ? 'default' : 'outline'}
                    onClick={() => setSelectedCategory(category.id)}
                    data-testid={`button-category-${category.id}`}
                  >
                    {category.name} ({category.itemCount})
                  </Button>
                ))}
              </div>

              {itemsLoading ? (
                <div className="flex justify-center py-12">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
              ) : menuItems && menuItems.length > 0 ? (
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
                  {menuItems.map((item, index) => (
                    <div key={item.id} className={`scroll-reveal stagger-${Math.min(index % 6 + 4, 6)}`}>
                      <MenuItemCard item={item} onViewDetails={setSelectedItem} />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <p className="text-muted-foreground" data-testid="text-no-items">
                    No items found in this category.
                  </p>
                </div>
              )}
            </>
          )}
        </div>
      </section>

      <Dialog open={!!selectedItem} onOpenChange={() => setSelectedItem(null)}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto" data-testid="dialog-item-detail">
          {selectedItem && <MenuItemDetail item={selectedItem} />}
        </DialogContent>
      </Dialog>
    </>
  );
}
