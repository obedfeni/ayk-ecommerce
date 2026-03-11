import { useState } from 'react';
import { X, ShoppingBag, Phone, User, MapPin } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { COLORS, BUSINESS } from '@/lib/constants';
import { validateGhanaPhone, sanitizeInput } from '@/lib/security';
import { useCreateOrder } from '@/hooks/useOrders';
import type { Product } from '@/types';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  selectedProduct: Product | null;
  onClearSelection: () => void;
}

export function CartDrawer({ isOpen, onClose, selectedProduct, onClearSelection }: CartDrawerProps) {
  const [step, setStep] = useState<'product' | 'form' | 'success'>('product');
  const [formData, setFormData] = useState({ name: '', phone: '', location: '', quantity: 1, variant: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const createOrder = useCreateOrder();
  const product = selectedProduct;
  const variants = product?.variants || [];
  const price = variants.find(v => v.name === formData.variant)?.price || product?.price || 0;
  const total = price * formData.quantity;

  const validate = () => {
    const e: Record<string, string> = {};
    if (!formData.name.trim()) e.name = 'Name required';
    if (!validateGhanaPhone(formData.phone)) e.phone = 'Valid Ghana phone required (e.g., 0541234567)';
    if (!formData.location.trim()) e.location = 'Location required';
    setErrors(e);
    return !Object.keys(e).length;
  };

  const submit = async () => {
    if (!validate() || !product) return;
    const result = await createOrder.mutateAsync({
      customerName: sanitizeInput(formData.name),
      phone: formData.phone.replace(/\s/g, ''),
      location: sanitizeInput(formData.location),
      items: [{ productId: product.id, productName: product.name, variant: formData.variant || 'Standard', quantity: formData.quantity, unitPrice: price, image: product.image1 || '' }],
    });
    if (result.success) setStep('success');
  };

  const close = () => {
    onClose();
    setTimeout(() => { setStep('product'); setFormData({ name: '', phone: '', location: '', quantity: 1, variant: '' }); onClearSelection(); }, 300);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={close} className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50" />
          <motion.div initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'spring', damping: 25, stiffness: 200 }} className="fixed right-0 top-0 h-full w-full max-w-md bg-white shadow-2xl z-50 overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-serif font-bold" style={{ color: COLORS.text }}>{step === 'success' ? 'Order Confirmed!' : 'Complete Order'}</h2>
                <button onClick={close} className="p-2 hover:bg-gray-100 rounded-full"><X className="w-6 h-6" /></button>
              </div>

              {step === 'product' && product && (
                <div className="space-y-4">
                  <img src={product.image1} alt={product.name} className="w-full h-64 object-contain rounded-xl bg-gray-50" />
                  <h3 className="text-xl font-semibold" style={{ color: COLORS.text }}>{product.name}</h3>
                  <p className="text-2xl font-bold" style={{ color: COLORS.danger }}>{BUSINESS.currency}{product.price}</p>
                  {variants.length > 0 && (
                    <div>
                      <label className="block text-sm font-semibold mb-2">Select Option</label>
                      <div className="flex flex-wrap gap-2">
                        {variants.map(v => (
                          <button key={v.name} onClick={() => setFormData(p => ({ ...p, variant: v.name }))} className={`px-4 py-2 rounded-lg border-2 transition-all text-sm font-medium ${formData.variant === v.name ? 'border-ayk-primary bg-ayk-primary/10 text-ayk-primary' : 'border-gray-200 hover:border-ayk-primary/50'}`}>
                            {v.name} — {BUSINESS.currency}{v.price}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                  <Button onClick={() => setStep('form')} className="w-full">Continue to Checkout</Button>
                </div>
              )}

              {step === 'form' && (
                <div className="space-y-4">
                  <div className="bg-gray-50 p-4 rounded-xl mb-4">
                    <p className="font-semibold">{product?.name}</p>
                    <p className="text-sm text-gray-600">{formData.variant || 'Standard'} × {formData.quantity}</p>
                    <p className="text-xl font-bold mt-2" style={{ color: COLORS.danger }}>Total: {BUSINESS.currency}{total}</p>
                  </div>
                  <Input label="Full Name" value={formData.name} onChange={e => setFormData(p => ({ ...p, name: e.target.value }))} error={errors.name} icon={<User className="w-5 h-5" />} placeholder="Your full name" />
                  <Input label="Phone Number" value={formData.phone} onChange={e => setFormData(p => ({ ...p, phone: e.target.value }))} error={errors.phone} placeholder="0541234567" icon={<Phone className="w-5 h-5" />} />
                  <Input label="Location / Delivery Area" value={formData.location} onChange={e => setFormData(p => ({ ...p, location: e.target.value }))} error={errors.location} placeholder="Accra, Kumasi, etc." icon={<MapPin className="w-5 h-5" />} />
                  <div>
                    <label className="block text-sm font-semibold mb-2">Quantity</label>
                    <div className="flex items-center gap-3">
                      <button onClick={() => setFormData(p => ({ ...p, quantity: Math.max(1, p.quantity - 1) }))} className="w-10 h-10 rounded-lg border border-ayk-border hover:bg-gray-50 text-xl font-bold">-</button>
                      <span className="text-xl font-semibold w-12 text-center">{formData.quantity}</span>
                      <button onClick={() => setFormData(p => ({ ...p, quantity: Math.min(50, p.quantity + 1) }))} className="w-10 h-10 rounded-lg border border-ayk-border hover:bg-gray-50 text-xl font-bold">+</button>
                    </div>
                  </div>
                  <Button onClick={submit} isLoading={createOrder.isPending} className="w-full mt-6">Place Order</Button>
                  <Button variant="secondary" onClick={() => setStep('product')} className="w-full">← Back</Button>
                </div>
              )}

              {step === 'success' && (
                <div className="text-center py-12">
                  <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                    <ShoppingBag className="w-10 h-10 text-green-600" />
                  </div>
                  <h3 className="text-2xl font-bold mb-2" style={{ color: COLORS.success }}>Order Confirmed!</h3>
                  <p className="text-gray-600 mb-2">Reference: <span className="font-mono font-bold">{createOrder.data?.data?.reference}</span></p>
                  <p className="text-gray-600">We'll contact you shortly to confirm your order.</p>
                  <Button onClick={close} variant="secondary" className="mt-8">Continue Shopping</Button>
                </div>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
