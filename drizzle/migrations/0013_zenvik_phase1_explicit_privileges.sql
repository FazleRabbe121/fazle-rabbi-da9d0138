DO $$ DECLARE t text; BEGIN
  FOREACH t IN ARRAY ARRAY['zenvik_users','zenvik_user_gmail_connections','zenvik_user_gemini_configs','zenvik_user_cvs','zenvik_job_applications','zenvik_saved_jobs','zenvik_job_preferences','zenvik_personal_ai_memory','zenvik_recipes','zenvik_email_history','zenvik_ai_history','zenvik_notifications','zenvik_interview_sessions','zenvik_guest_sessions','zenvik_oauth_states','zenvik_admin_settings','zenvik_audit_logs','zenvik_discovered_jobs','zenvik_health_probes'] LOOP
    EXECUTE format('REVOKE ALL ON TABLE public.%I FROM PUBLIC, anon, authenticated',t);
  END LOOP;
END $$;
GRANT SELECT ON public.zenvik_users TO authenticated;
GRANT INSERT (user_id, display_name, auth_provider, default_email_subject, default_cover_letter, daily_send_limit, min_delay_seconds, headline, phone, nationality, current_country, setup_wizard_completed, setup_completed_at, last_login_at) ON public.zenvik_users TO authenticated;
GRANT UPDATE (display_name, default_email_subject, default_cover_letter, daily_send_limit, min_delay_seconds, headline, phone, nationality, current_country, setup_wizard_completed, setup_completed_at, last_login_at) ON public.zenvik_users TO authenticated;
GRANT SELECT (user_id, gmail_address, scopes, access_token_expires_at, status, last_error, sent_today_count, daily_quota_date, daily_limit, connected_at, updated_at) ON public.zenvik_user_gmail_connections TO authenticated;
GRANT SELECT (user_id, key_masked, selected_model, status, last_verified_at, last_tested_at, last_used_at, last_error, total_requests, total_errors, updated_at) ON public.zenvik_user_gemini_configs TO authenticated;
GRANT SELECT,INSERT,UPDATE,DELETE ON public.zenvik_user_cvs,public.zenvik_job_applications,public.zenvik_saved_jobs,public.zenvik_job_preferences,public.zenvik_personal_ai_memory,public.zenvik_recipes TO authenticated;
GRANT SELECT ON public.zenvik_email_history,public.zenvik_interview_sessions,public.zenvik_discovered_jobs TO authenticated;
GRANT SELECT,DELETE ON public.zenvik_ai_history,public.zenvik_notifications TO authenticated;
GRANT UPDATE (read) ON public.zenvik_notifications TO authenticated;
GRANT SELECT,UPDATE ON public.zenvik_admin_settings TO authenticated;
GRANT SELECT ON public.zenvik_audit_logs TO authenticated;
REVOKE EXECUTE ON FUNCTION public.zenvik_users_set_email(),public.zenvik_discovered_jobs_owner_guard(),public.zenvik_cv_path_guard(),public.zenvik_guest_timer_guard(),public.zenvik_oauth_state_timer_guard() FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.zenvik_users_set_email(),public.zenvik_discovered_jobs_owner_guard(),public.zenvik_cv_path_guard(),public.zenvik_guest_timer_guard(),public.zenvik_oauth_state_timer_guard() TO service_role;