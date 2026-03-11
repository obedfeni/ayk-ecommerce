import { useState, useRef } from 'react';
import { Plus, Trash2, Upload } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card } from '@/components/ui/Card';
import { COLORS, BUSINESS } from '@/lib/constants';
import { useProducts, useCreateProduct, useDeleteProduct } from '@/hooks/useProducts';
import { useUpload } from '@/hooks/useUpload';

export function ProductManager() {
  const [isAdding, setIsAdding] = useState(false);
  const [newProduct, setNewProduct] = useState({ name: '', price: '', stock: '', description: '', variants: '', category: '' });
  const [images, setImages] = useState<File[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { data: products, refetch } = useProducts();
  const createProduct = useCreateProduct();
  const deleteProduct = useDeleteProduct();
  const upload = useUpload();

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) setImages(Array.from(e.target.files).slice(0, BUSINESS.maxImages));
  };

  const submit = async () => {
    const imageUrls: string[] = [];
    for (const img of images) {
      const url = await upload.upload(img, `${newProduct.name}_${Date.now()}`);
      if (url) imageUrls.push(url);
    }
    await createProduct.mutateAsync({
      name: newProduct.name, price: Number(newProduct.price), stock: Number(newProduct.stock),
      description: newProduct.description, category: newProduct.category, images: imageUrls,
      variants: newProduct.variants.split(',').map(v => { const [name, price] = v.split(':'); return { name: name?.trim(), price: Number(price) }; }).filter(v => v.name && !isNaN(v.price)),
    });
    setIsAdding(false); setNewProduct({ name: '', price: '', stock: '', description: '', variants: '', category: '' }); setImages([]); refetch();
  };

  const del = async (id: number) => { if (confirm('Delete this product?')) { await deleteProduct.mutateAsync(id); refetch(); } };

  const update = (key: string) => (e: React.ChangeEvent<HTMLInputElement>) => setNewProduct(p => ({ ...p, [key]: e.target.value }));

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-serif font-bold" style={{ color: COLORS.text }}>Products ({products?.data?.length || 0})</h2>
        <Button onClick={() => setIsAdding(true)}><Plus className="w-4 h-4 mr-2" />Add Product</Button>
      </div>

      {isAdding && (
        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-4">New Product</h3>
          <div className="grid md:grid-cols-2 gap-4 mb-4">
            <Input label="Product Name" value={newProduct.name} onChange={update('name')} placeholder="e.g., Gold Necklace" />
            <Input label="Price (GHS)" type="number" value={newProduct.price} onChange={update('price')} placeholder="150" />
            <Input label="Stock Quantity" type="number" value={newProduct.stock} onChange={update('stock')} placeholder="10" />
            <Input label="Category" value={newProduct.category} onChange={update('category')} placeholder="Necklaces, Rings…" />
            <div className="md:col-span-2">
              <Input label="Description" value={newProduct.description} onChange={update('description')} placeholder="Short product description" />
            </div>
            <div className="md:col-span-2">
              <Input label="Variants (format: Small:50, Large:75)" value={newProduct.variants} onChange={update('variants')} placeholder="Leave blank if no variants" />
            </div>
          </div>
          <div className="mb-4">
            <label className="block text-sm font-semibold mb-2">Images (max {BUSINESS.maxImages})</label>
            <input ref={fileInputRef} type="file" multiple accept="image/*" onChange={handleImageSelect} className="hidden" />
            <Button type="button" variant="secondary" onClick={() => fileInputRef.current?.click()}><Upload className="w-4 h-4 mr-2" />Select Images</Button>
            {images.length > 0 && <p className="text-sm mt-2 text-gray-600">{images.length} image(s) selected: {images.map(f => f.name).join(', ')}</p>}
          </div>
          <div className="flex gap-3">
            <Button variant="secondary" onClick={() => { setIsAdding(false); setImages([]); }}>Cancel</Button>
            <Button onClick={submit} isLoading={createProduct.isPending || upload.isUploading}>Save Product</Button>
          </div>
        </Card>
      )}

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {products?.data?.map((p: any) => (
          <Card key={p.id} className="p-4 flex gap-4 items-start">
            {p.image1 ? <img src={p.image1} alt={p.name} className="w-24 h-24 object-cover rounded-lg flex-shrink-0" /> : <div className="w-24 h-24 rounded-lg bg-gray-100 flex items-center justify-center text-3xl flex-shrink-0">💎</div>}
            <div className="flex-1 min-w-0">
              <h4 className="font-semibold truncate" style={{ color: COLORS.text }}>{p.name}</h4>
              <p className="text-lg font-bold" style={{ color: COLORS.danger }}>{BUSINESS.currency}{p.price}</p>
              <p className="text-sm text-gray-500">Stock: {p.stock} • {p.status}</p>
              {p.category && <p className="text-xs text-gray-400 mt-0.5">{p.category}</p>}
              <Button variant="danger" size="sm" onClick={() => del(p.id)} className="mt-2"><Trash2 className="w-3 h-3 mr-1" />Delete</Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
