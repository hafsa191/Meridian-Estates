import type {
  AdminProperty,
  LeadRecord,
  MeetingRecord,
  PropertyFilterState,
  PublicProperty,
} from '../types/brokerage';

export const PUBLIC_LOCKED_LOCATION = 'Locked · Admin Only';

/**
 * Strips all sensitive seller/private location details before sending properties to the public website.
 * Location is locked and accessible only to authenticated admins.
 */
export function sanitizePropertyForPublic(property: AdminProperty | PublicProperty): PublicProperty {
  return {
    id: property.id,
    title: property.title,
    listingType: property.listingType,
    propertyType: property.propertyType,
    price: property.price,
    area: PUBLIC_LOCKED_LOCATION,
    sizeSqft: property.sizeSqft,
    bedrooms: property.bedrooms,
    bathrooms: property.bathrooms,
    furnishing: property.furnishing,
    amenities: [...property.amenities],
    description: property.description,
    imageUrl: property.imageUrl,
    gallery: [...property.gallery],
    status: property.status,
    isVerified: property.isVerified,
    isFeatured: property.isFeatured,
  };
}

export function filterPublicProperties(
  properties: PublicProperty[],
  filters: PropertyFilterState
): PublicProperty[] {
  const searchLower = filters.search.trim().toLowerCase();
  const areaLower = filters.area.trim().toLowerCase();

  return properties.filter((prop) => {
    if (filters.listingType !== 'All' && prop.listingType !== filters.listingType) {
      return false;
    }
    if (filters.propertyType !== 'All' && prop.propertyType !== filters.propertyType) {
      return false;
    }
    if (areaLower && areaLower !== 'all' && !prop.area.toLowerCase().includes(areaLower)) {
      return false;
    }
    if (filters.minPrice > 0 && prop.price < filters.minPrice) {
      return false;
    }
    if (filters.maxPrice > 0 && prop.price > filters.maxPrice) {
      return false;
    }
    if (filters.minSize > 0 && prop.sizeSqft < filters.minSize) {
      return false;
    }
    if (filters.bedrooms > 0 && prop.bedrooms < filters.bedrooms) {
      return false;
    }
    if (filters.bathrooms > 0 && prop.bathrooms < filters.bathrooms) {
      return false;
    }
    if (filters.furnishing !== 'All' && prop.furnishing !== filters.furnishing) {
      return false;
    }
    if (filters.amenities.length > 0) {
      const propAmenitiesLower = prop.amenities.map((a) => a.toLowerCase());
      const hasAll = filters.amenities.every((req) =>
        propAmenitiesLower.includes(req.toLowerCase())
      );
      if (!hasAll) return false;
    }
    if (searchLower) {
      const searchableArea = prop.area === PUBLIC_LOCKED_LOCATION ? '' : prop.area;
      const haystack = `${prop.title} ${searchableArea} ${prop.propertyType} ${prop.description} ${prop.amenities.join(' ')}`.toLowerCase();
      if (!haystack.includes(searchLower)) return false;
    }
    return true;
  });
}

export function computePropertyMatchScore(
  lead: Pick<
    LeadRecord,
    'intent' | 'preferredPropertyType' | 'preferredArea' | 'budgetMin' | 'budgetMax' | 'minBedrooms' | 'furnishingPreference'
  >,
  property: Pick<
    PublicProperty,
    'listingType' | 'propertyType' | 'area' | 'price' | 'bedrooms' | 'furnishing' | 'status' | 'isVerified'
  >
): { score: number; reasons: string[] } {
  const reasons: string[] = [];
  let score = 0;

  const expectedListingType = lead.intent === 'Rent' ? 'Rent' : 'Buy';
  if (property.listingType === expectedListingType) {
    score += 22;
    reasons.push(`Matches ${expectedListingType.toLowerCase()} intent`);
  } else {
    return { score: 15, reasons: ['Listing type mismatch'] };
  }

  if (
    lead.preferredPropertyType === 'Any' ||
    lead.preferredPropertyType.toLowerCase() === property.propertyType.toLowerCase()
  ) {
    score += 24;
    reasons.push(`Exact ${property.propertyType} match`);
  } else {
    score += 6;
  }

  const prefArea = lead.preferredArea.trim().toLowerCase();
  const propArea = property.area.trim().toLowerCase();
  if (!prefArea || prefArea === 'any' || propArea.includes(prefArea) || prefArea.includes(propArea.split(',')[0])) {
    score += 20;
    reasons.push(`Preferred area (${property.area})`);
  } else {
    score += 7;
  }

  if (lead.budgetMax > 0) {
    if (property.price >= lead.budgetMin && property.price <= lead.budgetMax) {
      score += 20;
      reasons.push('Within target budget range');
    } else if (property.price <= lead.budgetMax * 1.12) {
      score += 12;
      reasons.push('Near upper budget threshold');
    } else {
      score += 2;
    }
  } else {
    score += 15;
  }

  if (property.bedrooms >= lead.minBedrooms) {
    score += 8;
    if (lead.minBedrooms > 0) {
      reasons.push(`${property.bedrooms} bedrooms meets requirement`);
    }
  }

  if (
    lead.furnishingPreference === 'Any' ||
    lead.furnishingPreference.toLowerCase() === property.furnishing.toLowerCase()
  ) {
    score += 6;
    if (lead.furnishingPreference !== 'Any') {
      reasons.push(`${property.furnishing} interior`);
    }
  }

  if (property.status !== 'Available' && property.status !== 'Under Offer') {
    score = Math.min(score, 35);
  }

  return {
    score: Math.max(0, Math.min(100, Math.round(score))),
    reasons,
  };
}

export function computeDashboardStats(
  leads: LeadRecord[],
  properties: AdminProperty[],
  meetings: MeetingRecord[]
) {
  return {
    newBuyerQueries: leads.filter((l) => l.leadType === 'Buyer' && l.status === 'Pending').length,
    newSellerQueries: leads.filter((l) => l.leadType === 'Seller' && l.status === 'Pending').length,
    pendingQueries: leads.filter((l) => l.status === 'Pending').length,
    verifiedProperties: properties.filter((p) => p.isVerified).length,
    activeMeetings: meetings.filter(
      (m) => m.status === 'Confirmed' || m.status === 'Pending Confirmation' || m.status === 'Rescheduled'
    ).length,
    soldProperties: properties.filter((p) => p.status === 'Sold').length,
    rentedProperties: properties.filter((p) => p.status === 'Rented').length,
    callsCompleted: leads.filter((l) => l.callStatus === 'Completed').length,
    callsPending: leads.filter(
      (l) => l.callStatus === 'Queued' || l.callStatus === 'Callback Requested' || l.callStatus === 'In Progress'
    ).length,
  };
}

export interface LeadSubmissionInput {
  leadType: 'Buyer' | 'Seller';
  fullName: string;
  phone: string;
  email: string;
  sourceChannel: 'AI Voice Call' | 'WhatsApp' | 'Online Form';
  intent: 'Buy' | 'Rent' | 'Sell' | 'Lease Out';
  preferredPropertyType: string;
  preferredArea: string;
  budgetMin?: number;
  budgetMax?: number;
  minBedrooms?: number;
  furnishingPreference?: string;
  extractedRequirements: string;
}

export function validateLeadSubmission(input: LeadSubmissionInput): {
  valid: boolean;
  errors: Record<string, string>;
} {
  const errors: Record<string, string> = {};

  if (!input.fullName || input.fullName.trim().length < 2) {
    errors.fullName = 'Please enter your full name (at least 2 characters).';
  }

  const digitsOnly = (input.phone || '').replace(/\D/g, '');
  if (digitsOnly.length < 7) {
    errors.phone = 'Please provide a valid contact phone number.';
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!input.email || !emailRegex.test(input.email.trim())) {
    errors.email = 'Please provide a valid email address.';
  }

  if (!input.preferredArea || input.preferredArea.trim().length < 2) {
    errors.preferredArea = 'Please specify your target area or sector.';
  }

  if (!input.extractedRequirements || input.extractedRequirements.trim().length < 10) {
    errors.extractedRequirements = 'Please share a brief summary of your requirement (at least 10 characters).';
  }

  if (
    typeof input.budgetMin === 'number' &&
    typeof input.budgetMax === 'number' &&
    input.budgetMax > 0 &&
    input.budgetMin > input.budgetMax
  ) {
    errors.budgetMax = 'Maximum budget must be greater than or equal to minimum budget.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function formatCurrency(amount: number, listingType?: 'Buy' | 'Rent'): string {
  const formatted = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(amount);
  return listingType === 'Rent' ? `${formatted}/mo` : formatted;
}
