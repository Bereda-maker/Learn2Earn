# Supabase security references

These official Supabase references inform the Learn2Earn database and private-upload design. Recheck the current guidance before changing policies.

- [Row Level Security](https://supabase.com/docs/guides/database/postgres/row-level-security): enable RLS on exposed tables and use policies to scope authenticated reads/writes. Learn2Earn uses role/relationship helper functions in policies; the publishable key is not an authorization boundary by itself.
- [Storage access control](https://supabase.com/docs/guides/storage/security/access-control): private bucket access is enforced by policies on `storage.objects`; Learn2Earn stores practical evidence in a non-public bucket with owner, linked teacher/parent, and administrator access rules.

The app must continue to use only the publishable key in browser code. Never grant browser access to a service-role key. Do not treat the child-consent checkbox, browser-computed learning scores, application audit entries, or private-upload configuration as independently verified/compliance-grade controls; see the repository README's launch limitations.

The Supabase linter flags four authenticated-callable `SECURITY DEFINER` helpers (`current_app_role`, `current_app_active`, `is_teacher_of`, `is_parent_of`). They are intentionally invoked by RLS policies to avoid policy recursion; their fixed empty search path and query scope restrict results to the caller's own role/activity or a boolean relationship check. Anonymous execution has been revoked, and the signup trigger function `handle_new_auth_user` is no longer directly executable through the API. Review [database linter check 0029](https://supabase.com/docs/guides/database/database-linter?lint=0029_authenticated_security_definer_function_executable) if changing this design.
