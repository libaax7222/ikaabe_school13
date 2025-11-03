-- Function to permanently delete records older than 30 days
CREATE OR REPLACE FUNCTION cleanup_old_deleted_records()
RETURNS void AS $$
BEGIN
  -- Delete schools older than 30 days
  DELETE FROM public.schools
  WHERE deleted = true
  AND deleted_at < NOW() - INTERVAL '30 days';

  -- Delete profiles older than 30 days
  DELETE FROM public.profiles
  WHERE deleted = true
  AND deleted_at < NOW() - INTERVAL '30 days';

  -- Delete teachers older than 30 days
  DELETE FROM public.teachers
  WHERE deleted = true
  AND deleted_at < NOW() - INTERVAL '30 days';

  -- Delete students older than 30 days
  DELETE FROM public.students
  WHERE deleted = true
  AND deleted_at < NOW() - INTERVAL '30 days';

  -- Delete classes older than 30 days
  DELETE FROM public.classes
  WHERE deleted = true
  AND deleted_at < NOW() - INTERVAL '30 days';

  -- Delete subjects older than 30 days
  DELETE FROM public.subjects
  WHERE deleted = true
  AND deleted_at < NOW() - INTERVAL '30 days';

  -- Delete grades older than 30 days
  DELETE FROM public.grades
  WHERE deleted = true
  AND deleted_at < NOW() - INTERVAL '30 days';

  -- Delete attendance older than 30 days
  DELETE FROM public.attendance
  WHERE deleted = true
  AND deleted_at < NOW() - INTERVAL '30 days';

  -- Delete chats older than 30 days
  DELETE FROM public.chats
  WHERE deleted = true
  AND deleted_at < NOW() - INTERVAL '30 days';

  -- Delete messages older than 30 days
  DELETE FROM public.messages
  WHERE deleted = true
  AND deleted_at < NOW() - INTERVAL '30 days';
END;
$$ LANGUAGE plpgsql;

-- Create a scheduled job to run cleanup daily (requires pg_cron extension)
-- Note: This requires the pg_cron extension to be enabled
-- Uncomment the following lines if pg_cron is available:
-- CREATE EXTENSION IF NOT EXISTS pg_cron;
-- SELECT cron.schedule('cleanup-deleted-records', '0 2 * * *', 'SELECT cleanup_old_deleted_records()');
