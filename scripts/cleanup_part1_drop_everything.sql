-- ============================================
-- PART 1: COMPLETE CLEANUP - Drop Everything
-- ============================================
-- Run this script FIRST to clean up everything
-- If you get errors, run it again until no errors
-- ============================================

-- Drop all RLS policies first
DO $$ 
DECLARE
    r RECORD;
BEGIN
    FOR r IN (SELECT tablename FROM pg_tables WHERE schemaname = 'public') LOOP
        EXECUTE 'DROP POLICY IF EXISTS authenticated_users_read_own_profile ON public.' || quote_ident(r.tablename);
        EXECUTE 'DROP POLICY IF EXISTS authenticated_users_update_own_profile ON public.' || quote_ident(r.tablename);
        EXECUTE 'DROP POLICY IF EXISTS authenticated_users_insert_own_profile ON public.' || quote_ident(r.tablename);
        EXECUTE 'DROP POLICY IF EXISTS super_admins_read_all_profiles ON public.' || quote_ident(r.tablename);
        EXECUTE 'DROP POLICY IF EXISTS super_admins_manage_all_profiles ON public.' || quote_ident(r.tablename);
        EXECUTE 'DROP POLICY IF EXISTS users_view_own_school ON public.' || quote_ident(r.tablename);
        EXECUTE 'DROP POLICY IF EXISTS admins_manage_own_school ON public.' || quote_ident(r.tablename);
        EXECUTE 'DROP POLICY IF EXISTS users_view_school_teachers ON public.' || quote_ident(r.tablename);
        EXECUTE 'DROP POLICY IF EXISTS admins_manage_teachers ON public.' || quote_ident(r.tablename);
        EXECUTE 'DROP POLICY IF EXISTS users_view_school_students ON public.' || quote_ident(r.tablename);
        EXECUTE 'DROP POLICY IF EXISTS admins_manage_students ON public.' || quote_ident(r.tablename);
        EXECUTE 'DROP POLICY IF EXISTS users_view_school_classes ON public.' || quote_ident(r.tablename);
        EXECUTE 'DROP POLICY IF EXISTS admins_manage_classes ON public.' || quote_ident(r.tablename);
        EXECUTE 'DROP POLICY IF EXISTS users_view_school_subjects ON public.' || quote_ident(r.tablename);
        EXECUTE 'DROP POLICY IF EXISTS admins_manage_subjects ON public.' || quote_ident(r.tablename);
        EXECUTE 'DROP POLICY IF EXISTS users_view_school_grades ON public.' || quote_ident(r.tablename);
        EXECUTE 'DROP POLICY IF EXISTS teachers_manage_grades ON public.' || quote_ident(r.tablename);
        EXECUTE 'DROP POLICY IF EXISTS users_view_school_attendance ON public.' || quote_ident(r.tablename);
        EXECUTE 'DROP POLICY IF EXISTS teachers_manage_attendance ON public.' || quote_ident(r.tablename);
        EXECUTE 'DROP POLICY IF EXISTS users_view_participant_chats ON public.' || quote_ident(r.tablename);
        EXECUTE 'DROP POLICY IF EXISTS users_create_school_chats ON public.' || quote_ident(r.tablename);
        EXECUTE 'DROP POLICY IF EXISTS users_view_chat_messages ON public.' || quote_ident(r.tablename);
        EXECUTE 'DROP POLICY IF EXISTS users_send_chat_messages ON public.' || quote_ident(r.tablename);
        EXECUTE 'DROP POLICY IF EXISTS users_view_chat_participants ON public.' || quote_ident(r.tablename);
        EXECUTE 'DROP POLICY IF EXISTS users_view_school_fees ON public.' || quote_ident(r.tablename);
        EXECUTE 'DROP POLICY IF EXISTS admins_manage_fees ON public.' || quote_ident(r.tablename);
        EXECUTE 'DROP POLICY IF EXISTS users_view_school_bank_accounts ON public.' || quote_ident(r.tablename);
        EXECUTE 'DROP POLICY IF EXISTS admins_manage_bank_accounts ON public.' || quote_ident(r.tablename);
        EXECUTE 'DROP POLICY IF EXISTS users_view_school_sms_logs ON public.' || quote_ident(r.tablename);
        EXECUTE 'DROP POLICY IF EXISTS admins_create_sms_logs ON public.' || quote_ident(r.tablename);
        EXECUTE 'DROP POLICY IF EXISTS users_view_school_sms_templates ON public.' || quote_ident(r.tablename);
        EXECUTE 'DROP POLICY IF EXISTS admins_manage_sms_templates ON public.' || quote_ident(r.tablename);
        EXECUTE 'DROP POLICY IF EXISTS users_view_school_ai_logs ON public.' || quote_ident(r.tablename);
        EXECUTE 'DROP POLICY IF EXISTS users_view_school_ai_marks ON public.' || quote_ident(r.tablename);
    END LOOP;
END $$;

-- Drop all tables with CASCADE (this will drop all foreign keys)
DROP TABLE IF EXISTS public.sms_logs CASCADE;
DROP TABLE IF EXISTS public.sms_templates CASCADE;
DROP TABLE IF EXISTS public.bank_accounts CASCADE;
DROP TABLE IF EXISTS public.fees CASCADE;
DROP TABLE IF EXISTS public.chat_participants CASCADE;
DROP TABLE IF EXISTS public.messages CASCADE;
DROP TABLE IF EXISTS public.chats CASCADE;
DROP TABLE IF EXISTS public.attendance CASCADE;
DROP TABLE IF EXISTS public.grades CASCADE;
DROP TABLE IF EXISTS public.ai_marks CASCADE;
DROP TABLE IF EXISTS public.ai_logs CASCADE;
DROP TABLE IF EXISTS public.subjects CASCADE;
DROP TABLE IF EXISTS public.classes CASCADE;
DROP TABLE IF EXISTS public.students CASCADE;
DROP TABLE IF EXISTS public.teachers CASCADE;
DROP TABLE IF EXISTS public.schools CASCADE;
DROP TABLE IF EXISTS public.profiles CASCADE;
DROP TABLE IF EXISTS public."Profile" CASCADE;

-- Drop all functions
DROP FUNCTION IF EXISTS public.update_updated_at_column() CASCADE;
DROP FUNCTION IF EXISTS public.handle_new_user() CASCADE;
DROP FUNCTION IF EXISTS public.cleanup_old_deleted_records() CASCADE;

-- Verify cleanup
SELECT 'Cleanup complete! All tables dropped.' as status;
SELECT COUNT(*) as remaining_tables 
FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_type = 'BASE TABLE';
