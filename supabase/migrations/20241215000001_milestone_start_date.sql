-- Add start_date column to milestones table for Gantt chart support
ALTER TABLE milestones ADD COLUMN start_date date;

-- Add comment explaining the column usage
COMMENT ON COLUMN milestones.start_date IS 'Start date for work stream, used with due_date to show spans on Gantt chart';
