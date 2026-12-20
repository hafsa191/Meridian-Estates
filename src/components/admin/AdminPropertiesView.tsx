import React, { useState } from 'react';
import { Plus, ShieldCheck, Edit3, Trash2, Upload } from 'lucide-react';
import type {
  AdminProperty,
  FurnishingType,
  ListingType,
  PropertyStatus,
  PropertyType,
} from '../../types/brokerage';
import { formatCurrency } from '../../utils/brokerageLogic';
import { StatusBadge } from '../common/StatusBadge';
import { Modal } from '../common/Modal';

const PRESET_IMAGES = [
  '/src/assets/images/property_villa_1796565926733.jpg',
  '/src/assets/images/property_penthouse_1796565926023.jpg',
  '/src/assets/images/property_townhouse_1796565927342.jpg',
  '/src/assets/images/property_commercial_1796565926531.jpg',
  '/src/assets/images/property_waterfront_1796565927877.jpg',
  '/src/assets/images/hero_luxury_estate_1796565925296.jpg',
];

export function AdminPropertiesView({
  properties,
  onCreateProperty,
  onUpdateProperty,
  onDeleteProperty,
}: {
  properties: AdminProperty[];
  onCreateProperty: (data: Omit<AdminProperty, 'id' | 'createdAt'>) => Promise<void>;
  onUpdateProperty: (id: number, updates: Partial<AdminProperty>) => Promise<void>;
  onDeleteProperty: (id: number) => Promise<void>;
}) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<AdminProperty | null>(null);

  const [title, setTitle] = useState('');
  const [listingType, setListingType] = useState<ListingType>('Buy');
  const [propertyType, setPropertyType] = useState<PropertyType>('Villa');
  const [price, setPrice] = useState('2950000');
  const [area, setArea] = useState('');
  const [privateAddress, setPrivateAddress] = useState('');
  const [sellerName, setSellerName] = useState('');
  const [sellerPhone, setSellerPhone] = useState('');
  const [sizeSqft, setSizeSqft] = useState('4200');
  const [bedrooms, setBedrooms] = useState('4');
  const [bathrooms, setBathrooms] = useState('4');
  const [furnishing, setFurnishing] = useState<FurnishingType>('Furnished');
  const [amenitiesText, setAmenitiesText] = useState('Infinity Pool, Smart Home, 24/7 Security');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState(PRESET_IMAGES[0]);
  const [isVerified, setIsVerified] = useState(true);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const openCreate = () => {
    setEditing(null);
    setTitle('');
    setListingType('Buy');
    setPropertyType('Villa');
    setPrice('2950000');
    setArea('');
    setPrivateAddress('');
    setSellerName('');
    setSellerPhone('');
    setSizeSqft('4200');
    setBedrooms('4');
    setBathrooms('4');
    setFurnishing('Furnished');
    setAmenitiesText('Infinity Pool, Smart Home, 24/7 Security');
    setDescription('');
    setImageUrl(PRESET_IMAGES[0]);
    setIsVerified(true);
    setUploadError(null);
    setModalOpen(true);
  };

  const openEdit = (prop: AdminProperty) => {
    setEditing(prop);
    setTitle(prop.title);
    setListingType(prop.listingType);
    setPropertyType(prop.propertyType);
    setPrice(String(prop.price));
    setArea(prop.area);
    setPrivateAddress(prop.privateAddress);
    setSellerName(prop.sellerName);
    setSellerPhone(prop.sellerPhone);
    setSizeSqft(String(prop.sizeSqft));
    setBedrooms(String(prop.bedrooms));
    setBathrooms(String(prop.bathrooms));
    setFurnishing(prop.furnishing);
    setAmenitiesText(prop.amenities.join(', '));
    setDescription(prop.description);
    setImageUrl(prop.imageUrl);
    setIsVerified(prop.isVerified);
    setUploadError(null);
    setModalOpen(true);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setUploadError('Please select a valid image file (JPG, PNG, or WebP).');
      return;
    }
    if (file.size > 1_500_000) {
      setUploadError('Image exceeds 1.5 MB limit for database storage. Please choose a smaller photo.');
      return;
    }
    setUploadError(null);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImageUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload: Omit<AdminProperty, 'id' | 'createdAt'> = {
      title,
      listingType,
      propertyType,
      price: Number(price) || 0,
      area,
      privateAddress,
      sellerName,
      sellerPhone,
      sizeSqft: Number(sizeSqft) || 1200,
      bedrooms: Number(bedrooms) || 0,
      bathrooms: Number(bathrooms) || 1,
      furnishing,
      amenities: amenitiesText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      description,
      imageUrl,
      gallery: [imageUrl],
      status: editing ? editing.status : 'Available',
      isVerified,
      isFeatured: true,
    };

    if (editing) {
      await onUpdateProperty(editing.id, payload);
    } else {
      await onCreateProperty(payload);
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold">Property Portfolio Management</h2>
          <p className="text-xs" style={{ color: 'var(--theme-text-muted)' }}>
            Manage verified listings, confidential seller contacts, exact addresses (Admin-only), and Sold/Rented statuses.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg cursor-pointer"
          style={{
            backgroundColor: 'var(--theme-primary)',
            color: 'var(--theme-primary-contrast)',
          }}
        >
          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Add Property</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {properties.map((prop) => (
          <div
            key={prop.id}
            className="rounded-xl border p-4 flex flex-col sm:flex-row gap-4 theme-transition"
            style={{
              backgroundColor: 'var(--theme-card)',
              borderColor: 'var(--theme-border)',
            }}
          >
            <img
              src={prop.imageUrl}
              alt={prop.title}
              referrerPolicy="no-referrer"
              className="w-full sm:w-40 h-32 object-cover rounded-xl shrink-0"
            />
            <div className="flex-1 min-w-0 space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-xs font-bold truncate">{prop.title}</div>
                  <div className="text-[11px]" style={{ color: 'var(--theme-text-muted)' }}>
                    {prop.listingType} · {prop.propertyType} · Public Area: {prop.area}
                  </div>
                </div>
                <StatusBadge status={prop.status} />
              </div>

              <div className="font-mono-num text-sm font-bold" style={{ color: 'var(--theme-primary)' }}>
                {formatCurrency(prop.price, prop.listingType)}
              </div>

              <div
                className="rounded-lg border p-2 text-[11px] space-y-0.5"
                style={{
                  backgroundColor: 'var(--theme-surface)',
                  borderColor: 'var(--theme-border)',
                }}
              >
                <div>
                  <span style={{ color: 'var(--theme-text-muted)' }}>Private Address: </span>
                  <strong>{prop.privateAddress}</strong>
                </div>
                <div>
                  <span style={{ color: 'var(--theme-text-muted)' }}>Seller: </span>
                  <strong>{prop.sellerName}</strong> · <span className="font-mono-num">{prop.sellerPhone}</span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                <button
                  type="button"
                  onClick={() => openEdit(prop)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium rounded-lg border cursor-pointer"
                  style={{ borderColor: 'var(--theme-border)' }}
                >
                  <Edit3 className="w-3 h-3" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  onClick={() => onUpdateProperty(prop.id, { isVerified: !prop.isVerified })}
                  className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold rounded-lg border cursor-pointer"
                  style={{
                    borderColor: prop.isVerified ? 'var(--theme-primary)' : 'var(--theme-border)',
                    color: prop.isVerified ? 'var(--theme-primary)' : 'var(--theme-text-muted)',
                  }}
                >
                  <ShieldCheck className="w-3 h-3" />
                  <span>{prop.isVerified ? 'Verified' : 'Verify Property'}</span>
                </button>
                {prop.status !== 'Sold' && (
                  <button
                    type="button"
                    onClick={() => onUpdateProperty(prop.id, { status: 'Sold' as PropertyStatus })}
                    className="px-2.5 py-1 text-[11px] font-medium rounded-lg border cursor-pointer"
                    style={{ borderColor: 'var(--theme-border)' }}
                  >
                    Mark Sold
                  </button>
                )}
                {prop.status !== 'Rented' && (
                  <button
                    type="button"
                    onClick={() => onUpdateProperty(prop.id, { status: 'Rented' as PropertyStatus })}
                    className="px-2.5 py-1 text-[11px] font-medium rounded-lg border cursor-pointer"
                    style={{ borderColor: 'var(--theme-border)' }}
                  >
                    Mark Rented
                  </button>
                )}
                {prop.status !== 'Available' && (
                  <button
                    type="button"
                    onClick={() => onUpdateProperty(prop.id, { status: 'Available' as PropertyStatus })}
                    className="px-2.5 py-1 text-[11px] font-medium rounded-lg border cursor-pointer"
                    style={{ borderColor: 'var(--theme-border)' }}
                  >
                    Reopen
                  </button>
                )}
                <button
                  type="button"
                  aria-label={`Delete ${prop.title}`}
                  onClick={() => onDeleteProperty(prop.id)}
                  className="p-1.5 rounded-lg border text-red-600 border-red-200 cursor-pointer ml-auto"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Edit ${editing.title}` : 'Add Verified Property'}
        subtitle="Seller contact and exact address are stored privately in PostgreSQL and never exposed on the public site."
      >
        <form onSubmit={handleSave} className="space-y-3.5 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="sm:col-span-2">
              <label className="block font-medium mb-1">Property Title</label>
              <input
                required
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Harbor Crest Limestone Villa"
                className="w-full px-3 py-2 rounded-lg border outline-none"
                style={{ backgroundColor: 'var(--theme-bg)', borderColor: 'var(--theme-border)' }}
              />
            </div>
            <div>
              <label className="block font-medium mb-1">Transaction</label>
              <select
                value={listingType}
                onChange={(e) => setListingType(e.target.value as ListingType)}
                className="w-full px-3 py-2 rounded-lg border outline-none"
                style={{ backgroundColor: 'var(--theme-bg)', borderColor: 'var(--theme-border)' }}
              >
                <option value="Buy">Buy</option>
                <option value="Rent">Rent</option>
              </select>
            </div>
            <div>
              <label className="block font-medium mb-1">Property Type</label>
              <select
                value={propertyType}
                onChange={(e) => setPropertyType(e.target.value as PropertyType)}
                className="w-full px-3 py-2 rounded-lg border outline-none"
                style={{ backgroundColor: 'var(--theme-bg)', borderColor: 'var(--theme-border)' }}
              >
                <option value="Villa">Villa</option>
                <option value="Penthouse">Penthouse</option>
                <option value="Apartment">Apartment</option>
                <option value="Townhouse">Townhouse</option>
                <option value="Commercial">Commercial</option>
              </select>
            </div>
            <div>
              <label className="block font-medium mb-1">Price ($)</label>
              <input
                required
                type="number"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border outline-none font-mono-num"
                style={{ backgroundColor: 'var(--theme-bg)', borderColor: 'var(--theme-border)' }}
              />
            </div>
            <div>
              <label className="block font-medium mb-1">Public Area / Sector</label>
              <input
                required
                type="text"
                value={area}
                onChange={(e) => setArea(e.target.value)}
                placeholder="e.g. Marina District, Sector 4"
                className="w-full px-3 py-2 rounded-lg border outline-none"
                style={{ backgroundColor: 'var(--theme-bg)', borderColor: 'var(--theme-border)' }}
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block font-medium mb-1">Exact Street Address (Admin Private Only)</label>
              <input
                required
                type="text"
                value={privateAddress}
                onChange={(e) => setPrivateAddress(e.target.value)}
                placeholder="Confidential exact street & unit number"
                className="w-full px-3 py-2 rounded-lg border outline-none"
                style={{ backgroundColor: 'var(--theme-bg)', borderColor: 'var(--theme-border)' }}
              />
            </div>
            <div>
              <label className="block font-medium mb-1">Seller Name (Admin Only)</label>
              <input
                required
                type="text"
                value={sellerName}
                onChange={(e) => setSellerName(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border outline-none"
                style={{ backgroundColor: 'var(--theme-bg)', borderColor: 'var(--theme-border)' }}
              />
            </div>
            <div>
              <label className="block font-medium mb-1">Seller Phone (Admin Only)</label>
              <input
                required
                type="text"
                value={sellerPhone}
                onChange={(e) => setSellerPhone(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border outline-none"
                style={{ backgroundColor: 'var(--theme-bg)', borderColor: 'var(--theme-border)' }}
              />
            </div>
            <div className="grid grid-cols-3 gap-2 sm:col-span-2">
              <div>
                <label className="block font-medium mb-1">Sq Ft</label>
                <input
                  type="number"
                  value={sizeSqft}
                  onChange={(e) => setSizeSqft(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border outline-none font-mono-num"
                  style={{ backgroundColor: 'var(--theme-bg)', borderColor: 'var(--theme-border)' }}
                />
              </div>
              <div>
                <label className="block font-medium mb-1">Beds</label>
                <input
                  type="number"
                  value={bedrooms}
                  onChange={(e) => setBedrooms(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border outline-none font-mono-num"
                  style={{ backgroundColor: 'var(--theme-bg)', borderColor: 'var(--theme-border)' }}
                />
              </div>
              <div>
                <label className="block font-medium mb-1">Baths</label>
                <input
                  type="number"
                  value={bathrooms}
                  onChange={(e) => setBathrooms(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border outline-none font-mono-num"
                  style={{ backgroundColor: 'var(--theme-bg)', borderColor: 'var(--theme-border)' }}
                />
              </div>
            </div>
            <div>
              <label className="block font-medium mb-1">Furnishing</label>
              <select
                value={furnishing}
                onChange={(e) => setFurnishing(e.target.value as FurnishingType)}
                className="w-full px-3 py-2 rounded-lg border outline-none"
                style={{ backgroundColor: 'var(--theme-bg)', borderColor: 'var(--theme-border)' }}
              >
                <option value="Furnished">Furnished</option>
                <option value="Semi-Furnished">Semi-Furnished</option>
                <option value="Unfurnished">Unfurnished</option>
              </select>
            </div>
            <div>
              <label className="block font-medium mb-1">Upload Image or Choose Asset</label>
              <label
                className="flex items-center gap-2 px-3 py-2 rounded-lg border cursor-pointer"
                style={{ backgroundColor: 'var(--theme-surface)', borderColor: 'var(--theme-border)' }}
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Upload Photo</span>
                <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
              </label>
              {uploadError && <p className="text-[11px] text-red-600 mt-1">{uploadError}</p>}
            </div>
            <div className="sm:col-span-2">
              <label className="block font-medium mb-1">Amenities (comma-separated)</label>
              <input
                type="text"
                value={amenitiesText}
                onChange={(e) => setAmenitiesText(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border outline-none"
                style={{ backgroundColor: 'var(--theme-bg)', borderColor: 'var(--theme-border)' }}
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block font-medium mb-1">Description</label>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border outline-none"
                style={{ backgroundColor: 'var(--theme-bg)', borderColor: 'var(--theme-border)' }}
              />
            </div>
          </div>

          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={isVerified}
              onChange={(e) => setIsVerified(e.target.checked)}
            />
            <span>Mark property as verified and publishable to public portal</span>
          </label>

          <div className="pt-2">
            <button
              type="submit"
              className="px-5 py-2.5 font-semibold rounded-lg cursor-pointer"
              style={{
                backgroundColor: 'var(--theme-primary)',
                color: 'var(--theme-primary-contrast)',
              }}
            >
              {editing ? 'Update Property' : 'Save Property'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
