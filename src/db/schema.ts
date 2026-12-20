import { relations } from 'drizzle-orm';
import {
  boolean,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
} from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  name: text('name').default('Brokerage Admin'),
  role: text('role').notNull().default('admin'),
  createdAt: timestamp('created_at').defaultNow(),
});

export const properties = pgTable('properties', {
  id: serial('id').primaryKey(),
  title: text('title').notNull(),
  listingType: text('listing_type').notNull(), // 'Buy' | 'Rent'
  propertyType: text('property_type').notNull(), // 'Villa' | 'Penthouse' | 'Apartment' | 'Townhouse' | 'Commercial'
  price: integer('price').notNull(),
  area: text('area').notNull(), // General area/sector shown publicly
  privateAddress: text('private_address').notNull(), // Admin-only exact address
  sellerName: text('seller_name').notNull(), // Admin-only seller contact name
  sellerPhone: text('seller_phone').notNull(), // Admin-only seller phone
  sizeSqft: integer('size_sqft').notNull(),
  bedrooms: integer('bedrooms').notNull(),
  bathrooms: integer('bathrooms').notNull(),
  furnishing: text('furnishing').notNull(), // 'Furnished' | 'Semi-Furnished' | 'Unfurnished'
  amenities: jsonb('amenities').$type<string[]>().notNull(),
  description: text('description').notNull(),
  imageUrl: text('image_url').notNull(),
  gallery: jsonb('gallery').$type<string[]>().notNull(),
  status: text('status').notNull().default('Available'), // 'Available' | 'Pending Verification' | 'Under Offer' | 'Sold' | 'Rented'
  isVerified: boolean('is_verified').notNull().default(false),
  isFeatured: boolean('is_featured').notNull().default(false),
  createdAt: timestamp('created_at').defaultNow(),
});

export const leads = pgTable('leads', {
  id: serial('id').primaryKey(),
  leadType: text('lead_type').notNull(), // 'Buyer' | 'Seller'
  fullName: text('full_name').notNull(),
  phone: text('phone').notNull(),
  email: text('email').notNull(),
  sourceChannel: text('source_channel').notNull(), // 'AI Voice Call' | 'WhatsApp' | 'Online Form'
  status: text('status').notNull().default('Pending'), // 'Pending' | 'Accepted' | 'Rejected' | 'Final'
  callStatus: text('call_status').notNull().default('Queued'), // 'Queued' | 'In Progress' | 'Completed' | 'Voicemail' | 'Callback Requested'
  callDurationSec: integer('call_duration_sec').notNull().default(0),
  intent: text('intent').notNull(), // 'Buy' | 'Rent' | 'Sell' | 'Lease Out'
  preferredPropertyType: text('preferred_property_type').notNull(),
  preferredArea: text('preferred_area').notNull(),
  budgetMin: integer('budget_min').notNull().default(0),
  budgetMax: integer('budget_max').notNull().default(0),
  minBedrooms: integer('min_bedrooms').notNull().default(0),
  furnishingPreference: text('furnishing_preference').notNull().default('Any'),
  extractedRequirements: text('extracted_requirements').notNull(),
  aiTranscript: text('ai_transcript').notNull().default(''),
  notes: text('notes').notNull().default(''),
  createdAt: timestamp('created_at').defaultNow(),
});

export const aiMatches = pgTable('ai_matches', {
  id: serial('id').primaryKey(),
  leadId: integer('lead_id')
    .references(() => leads.id, { onDelete: 'cascade' })
    .notNull(),
  propertyId: integer('property_id')
    .references(() => properties.id, { onDelete: 'cascade' })
    .notNull(),
  matchScore: integer('match_score').notNull(),
  matchReason: text('match_reason').notNull(),
  status: text('status').notNull().default('Suggested'), // 'Suggested' | 'Shortlisted' | 'Dismissed'
  createdAt: timestamp('created_at').defaultNow(),
});

export const meetings = pgTable('meetings', {
  id: serial('id').primaryKey(),
  title: text('title').notNull(),
  meetingType: text('meeting_type').notNull(), // 'Buyer Viewing' | 'Seller Consultation' | 'Deal Finalization'
  leadId: integer('lead_id').references(() => leads.id, { onDelete: 'set null' }),
  propertyId: integer('property_id').references(() => properties.id, { onDelete: 'set null' }),
  participantName: text('participant_name').notNull(),
  scheduledDate: text('scheduled_date').notNull(),
  scheduledTime: text('scheduled_time').notNull(),
  status: text('status').notNull().default('Pending Confirmation'), // 'Confirmed' | 'Pending Confirmation' | 'Rescheduled' | 'Completed' | 'Cancelled'
  notes: text('notes').notNull().default(''),
  createdAt: timestamp('created_at').defaultNow(),
});

export const voiceAgentConfig = pgTable('voice_agent_config', {
  id: serial('id').primaryKey(),
  agentName: text('agent_name').notNull(),
  voiceProvider: text('voice_provider').notNull(),
  voiceId: text('voice_id').notNull(),
  phoneNumber: text('phone_number').notNull(),
  systemPrompt: text('system_prompt').notNull(),
  firstMessage: text('first_message').notNull(),
  qualificationQuestions: jsonb('qualification_questions').$type<string[]>().notNull(),
  autoDialEnabled: boolean('auto_dial_enabled').notNull().default(true),
  maxCallDurationSec: integer('max_call_duration_sec').notNull().default(420),
  workingHoursStart: text('working_hours_start').notNull().default('09:00'),
  workingHoursEnd: text('working_hours_end').notNull().default('20:00'),
  calendlyOrBookingUrl: text('calendly_or_booking_url').notNull(),
  whatsappFollowupEnabled: boolean('whatsapp_followup_enabled').notNull().default(true),
  emailFollowupEnabled: boolean('email_followup_enabled').notNull().default(true),
  updatedAt: timestamp('updated_at').defaultNow(),
});

export const reviews = pgTable('reviews', {
  id: serial('id').primaryKey(),
  clientName: text('client_name').notNull(),
  clientRole: text('client_role').notNull(), // 'Buyer' | 'Seller'
  location: text('location').notNull(),
  rating: integer('rating').notNull(),
  comment: text('comment').notNull(),
  isPublished: boolean('is_published').notNull().default(true),
  createdAt: timestamp('created_at').defaultNow(),
});

export const notifications = pgTable('notifications', {
  id: serial('id').primaryKey(),
  category: text('category').notNull(), // 'AI Call' | 'Match' | 'Meeting' | 'Lead' | 'Property'
  title: text('title').notNull(),
  message: text('message').notNull(),
  isRead: boolean('is_read').notNull().default(false),
  createdAt: timestamp('created_at').defaultNow(),
});

export const activityHistory = pgTable('activity_history', {
  id: serial('id').primaryKey(),
  actor: text('actor').notNull(),
  action: text('action').notNull(),
  entityType: text('entity_type').notNull(),
  entityLabel: text('entity_label').notNull(),
  createdAt: timestamp('created_at').defaultNow(),
});

export const siteSettings = pgTable('site_settings', {
  id: serial('id').primaryKey(),
  activeTheme: text('active_theme').notNull().default('luxury-gold'),
  companyName: text('company_name').notNull().default('Meridian Estates'),
  supportPhone: text('support_phone').notNull().default('+1 (800) 555-0194'),
  whatsappNumber: text('whatsapp_number').notNull().default('+1 (800) 555-0199'),
  supportEmail: text('support_email').notNull().default('concierge@meridianestates.com'),
  officeLocation: text('office_location').notNull().default('450 Lexington Avenue, Suite 2800, Midtown'),
  businessHours: text('business_hours').notNull().default('Mon – Sat: 9:00 AM – 7:00 PM'),
  updatedAt: timestamp('updated_at').defaultNow(),
});

export const leadsRelations = relations(leads, ({ many }) => ({
  matches: many(aiMatches),
  meetings: many(meetings),
}));

export const propertiesRelations = relations(properties, ({ many }) => ({
  matches: many(aiMatches),
  meetings: many(meetings),
}));

export const aiMatchesRelations = relations(aiMatches, ({ one }) => ({
  lead: one(leads, { fields: [aiMatches.leadId], references: [leads.id] }),
  property: one(properties, { fields: [aiMatches.propertyId], references: [properties.id] }),
}));

export const meetingsRelations = relations(meetings, ({ one }) => ({
  lead: one(leads, { fields: [meetings.leadId], references: [leads.id] }),
  property: one(properties, { fields: [meetings.propertyId], references: [properties.id] }),
}));
