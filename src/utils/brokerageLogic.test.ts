import test from 'node:test';
import assert from 'node:assert/strict';
import {
  PUBLIC_LOCKED_LOCATION,
  computeDashboardStats,
  computePropertyMatchScore,
  filterPublicProperties,
  sanitizePropertyForPublic,
  validateLeadSubmission,
} from './brokerageLogic';
import type { AdminProperty, LeadRecord, MeetingRecord, PropertyFilterState } from '../types/brokerage';

const sampleAdminProperty: AdminProperty = {
  id: 1,
  title: 'Limestone Courtyard Villa',
  listingType: 'Buy',
  propertyType: 'Villa',
  price: 2850000,
  area: 'Marina District, Sector 4',
  privateAddress: '482 Oceanfront Private Lane, Unit B',
  sellerName: 'Marcus Vance',
  sellerPhone: '+1 (555) 999-8811',
  sizeSqft: 4600,
  bedrooms: 5,
  bathrooms: 5,
  furnishing: 'Furnished',
  amenities: ['Infinity Pool', 'Private Terrace', 'Smart Home', '24/7 Security'],
  description: 'Architectural limestone residence with courtyard pool.',
  imageUrl: '/src/assets/images/property_villa.jpg',
  gallery: ['/src/assets/images/property_villa.jpg'],
  status: 'Available',
  isVerified: true,
  isFeatured: true,
};

test('sanitizePropertyForPublic removes private seller contact, exact address, and locks location', () => {
  const pub = sanitizePropertyForPublic(sampleAdminProperty) as unknown as Record<string, unknown>;
  assert.equal(pub.title, 'Limestone Courtyard Villa');
  assert.equal(pub.area, PUBLIC_LOCKED_LOCATION);
  assert.notEqual(pub.area, sampleAdminProperty.area);
  assert.equal('privateAddress' in pub, false);
  assert.equal('sellerName' in pub, false);
  assert.equal('sellerPhone' in pub, false);
});

test('filterPublicProperties does not leak masked location via keyword search', () => {
  const pub = sanitizePropertyForPublic(sampleAdminProperty);
  const baseFilter: PropertyFilterState = {
    search: 'Marina District',
    listingType: 'All',
    propertyType: 'All',
    area: '',
    minPrice: 0,
    maxPrice: 0,
    minSize: 0,
    bedrooms: 0,
    bathrooms: 0,
    furnishing: 'All',
    amenities: [],
  };
  assert.equal(filterPublicProperties([pub], baseFilter).length, 0);
});

test('filterPublicProperties filters by listing type, bedrooms, price, and amenities', () => {
  const secondProp = sanitizePropertyForPublic({
    ...sampleAdminProperty,
    id: 2,
    title: 'Skyline Glass Penthouse',
    listingType: 'Rent',
    propertyType: 'Penthouse',
    price: 12500,
    area: 'Midtown Crest',
    bedrooms: 3,
    amenities: ['Concierge', 'Gym'],
  });

  const baseFilter: PropertyFilterState = {
    search: '',
    listingType: 'All',
    propertyType: 'All',
    area: '',
    minPrice: 0,
    maxPrice: 0,
    minSize: 0,
    bedrooms: 0,
    bathrooms: 0,
    furnishing: 'All',
    amenities: [],
  };

  assert.equal(
    filterPublicProperties([sanitizePropertyForPublic(sampleAdminProperty), secondProp], {
      ...baseFilter,
      listingType: 'Rent',
    }).length,
    1
  );

  assert.equal(
    filterPublicProperties([sanitizePropertyForPublic(sampleAdminProperty), secondProp], {
      ...baseFilter,
      bedrooms: 4,
      amenities: ['Infinity Pool'],
    }).length,
    1
  );
});

test('computePropertyMatchScore awards high score for aligned buyer requirements', () => {
  const result = computePropertyMatchScore(
    {
      intent: 'Buy',
      preferredPropertyType: 'Villa',
      preferredArea: 'Marina District',
      budgetMin: 2400000,
      budgetMax: 3100000,
      minBedrooms: 4,
      furnishingPreference: 'Furnished',
    },
    sampleAdminProperty
  );

  assert.ok(result.score >= 90, `Expected score >= 90, got ${result.score}`);
  assert.ok(result.reasons.length >= 3);
});

test('validateLeadSubmission rejects malformed inputs and accepts valid inquiries', () => {
  const invalid = validateLeadSubmission({
    leadType: 'Buyer',
    fullName: 'A',
    phone: '123',
    email: 'not-an-email',
    sourceChannel: 'Online Form',
    intent: 'Buy',
    preferredPropertyType: 'Villa',
    preferredArea: '',
    extractedRequirements: 'short',
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.fullName);
  assert.ok(invalid.errors.phone);
  assert.ok(invalid.errors.email);
  assert.ok(invalid.errors.preferredArea);

  const valid = validateLeadSubmission({
    leadType: 'Buyer',
    fullName: 'Sophia Lin',
    phone: '+1 415 555 0148',
    email: 'sophia.lin@example.com',
    sourceChannel: 'AI Voice Call',
    intent: 'Buy',
    preferredPropertyType: 'Villa',
    preferredArea: 'Marina District',
    budgetMin: 2000000,
    budgetMax: 3200000,
    extractedRequirements: 'Looking for a 4+ bedroom coastal villa with natural light and pool.',
  });
  assert.equal(valid.valid, true);
});

test('computeDashboardStats counts pending queries, verified listings, and calls accurately', () => {
  const leads: LeadRecord[] = [
    {
      id: 1,
      leadType: 'Buyer',
      fullName: 'Test Buyer',
      phone: '+1 555 111 2222',
      email: 'buyer@example.com',
      sourceChannel: 'AI Voice Call',
      status: 'Pending',
      callStatus: 'Completed',
      callDurationSec: 185,
      intent: 'Buy',
      preferredPropertyType: 'Villa',
      preferredArea: 'Marina District',
      budgetMin: 1500000,
      budgetMax: 3000000,
      minBedrooms: 4,
      furnishingPreference: 'Any',
      extractedRequirements: '4BR Villa',
      aiTranscript: '',
      notes: '',
    },
    {
      id: 2,
      leadType: 'Seller',
      fullName: 'Test Seller',
      phone: '+1 555 333 4444',
      email: 'seller@example.com',
      sourceChannel: 'WhatsApp',
      status: 'Pending',
      callStatus: 'Queued',
      callDurationSec: 0,
      intent: 'Sell',
      preferredPropertyType: 'Penthouse',
      preferredArea: 'Midtown Crest',
      budgetMin: 3000000,
      budgetMax: 3500000,
      minBedrooms: 3,
      furnishingPreference: 'Furnished',
      extractedRequirements: 'Selling penthouse',
      aiTranscript: '',
      notes: '',
    },
  ];
  const meetings: MeetingRecord[] = [
    {
      id: 1,
      title: 'Private Viewing',
      meetingType: 'Buyer Viewing',
      leadId: 1,
      propertyId: 1,
      participantName: 'Test Buyer',
      scheduledDate: '2026-12-10',
      scheduledTime: '11:00 AM',
      status: 'Confirmed',
      notes: '',
    },
  ];

  const stats = computeDashboardStats(leads, [sampleAdminProperty], meetings);
  assert.equal(stats.newBuyerQueries, 1);
  assert.equal(stats.newSellerQueries, 1);
  assert.equal(stats.pendingQueries, 2);
  assert.equal(stats.verifiedProperties, 1);
  assert.equal(stats.activeMeetings, 1);
  assert.equal(stats.callsCompleted, 1);
  assert.equal(stats.callsPending, 1);
});
