/* Configuration d'Animora.
   Tant que SUPABASE_URL et SUPABASE_ANON_KEY sont vides, le site fonctionne en "mode local" :
   comptes et animés publiés ne sont visibles que sur ton appareil (pratique pour tester).
   Pour que tout le monde voie tes animés, remplis ces deux valeurs (voir LISEZ-MOI.txt).
   La clé "anon public" peut être publique : la sécurité vient des règles de supabase.sql.
   Ne mets JAMAIS la clé "service_role" ici. */
window.ANIMORA_CONFIG = {
  SUPABASE_URL: 'https://zhervilbqqgyxmbearvl.supabase.co',
  SUPABASE_ANON_KEY: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpoZXJ2aWxicXFneXhtYmVhcnZsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYxNzA1MDgsImV4cCI6MjExMTc0NjUwOH0.hJlQrAtdkxqCSZneo-lSEXNwNijNJCuJ7d-Y6eEDmow',
  ADMIN_EMAIL: 'mpiekonare06@gmail.com'
};
