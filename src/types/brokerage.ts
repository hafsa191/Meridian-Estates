export type ListingType = 'Buy' | 'Rent';
export type PropertyType = 'Villa' | 'Penthouse' | 'Apartment' | 'Townhouse' | 'Commercial';
export type FurnishingType = 'Furnished' | 'Semi-Furnished' | 'Unfurnished';
export type PropertyStatus = 'Available' | 'Pending Verification' | 'Under Offer' | 'Sold' | 'Rented';

export interface PublicProperty {
  id: number;
  title: string;
  listingType: ListingType;
  propertyType: PropertyType;
  price: number;
  area: string;
  sizeSqft: number;
  bedrooms: number;
  bathrooms: number;
  furnishing: FurnishingType;
  amenities: string[];
  description: string;
  imageUrl: string;
  gallery: string[];
  status: PropertyStatus;
  isVerified: boolean;
  isFeatured: boolean;
}

export interface AdminProperty extends PublicProperty {
  privateAddress: string;
  sellerName: string;
  sellerPhone: string;
  createdAt?: string | Date | null;
}

export type LeadType = 'Buyer' | 'Seller';
export type LeadStatus = 'Pending' | 'Accepted' | 'Rejected' | 'Final';
export type CallStatus = 'Queued' | 'In Progress' | 'Completed' | 'Voicemail' | 'Callback Requested';
export type SourceChannel = 'AI Voice Call' | 'WhatsApp' | 'Online Form';

export interface LeadRecord {
  id: number;
  leadType: LeadType;
  fullName: string;
  phone: string;
  email: string;
  sourceChannel: SourceChannel;
  status: LeadStatus;
  callStatus: CallStatus;
  callDurationSec: number;
  intent: 'Buy' | 'Rent' | 'Sell' | 'Lease Out';
  preferredPropertyType: string;
  preferredArea: string;
  budgetMin: number;
  budgetMax: number;
  minBedrooms: number;
  furnishingPreference: string;
  extractedRequirements: string;
  aiTranscript: string;
  notes: string;
  createdAt?: string | Date | null;
}

export interface AiMatchRecord {
  id: number;
  leadId: number;
  propertyId: number;
  matchScore: number;
  matchReason: string;
  status: 'Suggested' | 'Shortlisted' | 'Dismissed';
  createdAt?: string | Date | null;
}

export interface MeetingRecord {
  id: number;
  title: string;
  meetingType: 'Buyer Viewing' | 'Seller Consultation' | 'Deal Finalization';
  leadId: number | null;
  propertyId: number | null;
  participantName: string;
  scheduledDate: string;
  scheduledTime: string;
  status: 'Confirmed' | 'Pending Confirmation' | 'Rescheduled' | 'Completed' | 'Cancelled';
  notes: string;
}

export interface VoiceAgentConfig {
  id: number;
  agentName: string;
  voiceProvider: string;
  voiceId: string;
  phoneNumber: string;
  systemPrompt: string;
  firstMessage: string;
  qualificationQuestions: string[];
  autoDialEnabled: boolean;
  maxCallDurationSec: number;
  workingHoursStart: string;
  workingHoursEnd: string;
  calendlyOrBookingUrl: string;
  whatsappFollowupEnabled: boolean;
  emailFollowupEnabled: boolean;
}

export interface ReviewRecord {
  id: number;
  clientName: string;
  clientRole: 'Buyer' | 'Seller';
  location: string;
  rating: number;
  comment: string;
  isPublished: boolean;
}

export interface NotificationRecord {
  id: number;
  category: 'AI Call' | 'Match' | 'Meeting' | 'Lead' | 'Property';
  title: string;
  message: string;
  isRead: boolean;
  createdAt?: string | Date | null;
}

export interface ActivityRecord {
  id: number;
  actor: string;
  action: string;
  entityType: string;
  entityLabel: string;
  createdAt?: string | Date | null;
}

export type ThemeId =
  | 'luxury-gold'
  | 'deep-blue'
  | 'emerald'
  | 'burgundy'
  | 'slate'
  | 'modern-teal';

export interface SiteSettings {
  id: number;
  activeTheme: ThemeId;
  companyName: string;
  supportPhone: string;
  whatsappNumber: string;
  supportEmail: string;
  officeLocation: string;
  businessHours: string;
}

export interface PropertyFilterState {
  search: string;
  listingType: 'All' | ListingType;
  propertyType: 'All' | PropertyType;
  area: string;
  minPrice: number;
  maxPrice: number;
  minSize: number;
  bedrooms: number;
  bathrooms: number;
  furnishing: 'All' | FurnishingType;
  amenities: string[];
}

export interface TrustStats {
  propertiesListed: number;
  propertiesSold: number;
  propertiesRented: number;
  clientsServed: number;
  successfulMatches: number;
}
