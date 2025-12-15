-- ============================================
-- ADD TEXT_FIELD TO TASK TYPE ENUM
-- ============================================

-- Add 'text_field' to the client_task_type enum
ALTER TYPE client_task_type ADD VALUE IF NOT EXISTS 'text_field';
