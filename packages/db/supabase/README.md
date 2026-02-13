Changes on REMOTE DB WORKFLOW

MAKE changes in remote db

if not linked: supabase link --project-ref $SUPABASE_PROJECT_REF // hier dev branch von supabase zB. ngol...

run: supabase db diff --linked -f changes_name

run: supabase migration repair index_number --status applied // to set migrations history on remote db