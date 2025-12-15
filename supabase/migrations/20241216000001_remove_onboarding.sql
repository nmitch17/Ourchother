-- Migration: Remove deprecated onboarding tables
-- This migration removes the old onboarding system which has been replaced by discovery forms

-- Drop tables in dependency order
DROP TABLE IF EXISTS onboarding_links CASCADE;
DROP TABLE IF EXISTS onboarding_submissions CASCADE;
DROP TABLE IF EXISTS onboarding_templates CASCADE;

-- Drop submission_status enum type (no longer used)
DROP TYPE IF EXISTS submission_status CASCADE;

-- Note: 'onboarding_submitted' value in notification_type enum is left in place
-- as it's harmless and removing enum values requires recreating the type
