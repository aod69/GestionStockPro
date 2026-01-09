import { createClient } from 'npm:@supabase/supabase-js@2.39.3';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Client-Info, Apikey',
};

const MAX_ADMINS = 3;
const MAX_GESTIONNAIRES = 10;

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
      { auth: { autoRefreshToken: false, persistSession: false } }
    );

    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      console.error('[CREATE-USER] Authorization header manquant');
      throw new Error('Non authentifié');
    }

    const token = authHeader.replace('Bearer ', '');
    console.log('[CREATE-USER] Vérification du token...');

    const { data: { user: currentUser }, error: authError } = await supabaseAdmin.auth.getUser(token);

    let userId: string;

    if (authError) {
      console.error('[CREATE-USER] Erreur validation token:', authError.message);
      try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        userId = payload.sub;
        
        if (!userId) {
          throw new Error('Token invalide');
        }
        console.log('[CREATE-USER] Utilisateur via JWT décodé:', userId);
      } catch (decodeError) {
        console.error('[CREATE-USER] Erreur décodage token:', decodeError);
        throw new Error('Session invalide ou expirée. Veuillez vous reconnecter.');
      }
    } else {
      if (!currentUser) {
        throw new Error('Session invalide ou expirée');
      }
      userId = currentUser.id;
      console.log('[CREATE-USER] Utilisateur authentifié:', userId);
    }

    const { data: currentProfile } = await supabaseAdmin
      .from('profiles')
      .select('company_id, role')
      .eq('id', userId)
      .single();

    if (!currentProfile || (currentProfile.role !== 'admin' && currentProfile.role !== 'super_admin')) {
      console.error('[CREATE-USER] Utilisateur non admin:', currentProfile?.role);
      throw new Error('Accès refusé: vous devez être administrateur');
    }

    let requestBody;
    try {
      const text = await req.text();
      console.log('[CREATE-USER] Body reçu (raw):', text);
      requestBody = JSON.parse(text);
      console.log('[CREATE-USER] Body parsé:', JSON.stringify(requestBody));
    } catch (e) {
      console.error('[CREATE-USER] Erreur parsing JSON:', e);
      throw new Error('Format de requête invalide');
    }

    let { email, full_name, role, password } = requestBody;

    console.log('[CREATE-USER] Données reçues:', {
      email: email ? `${email.substring(0, 3)}...` : 'MANQUANT',
      full_name: full_name ? `${full_name.substring(0, 3)}...` : 'MANQUANT',
      role: role || 'MANQUANT',
      password: password ? '***' : 'MANQUANT'
    });

    if (!role || typeof role !== 'string' || role.trim() === '') {
      console.warn('[CREATE-USER] Rôle non fourni, utilisation de "gestionnaire" par défaut');
      role = 'gestionnaire';
    }

    role = role.trim().toLowerCase();

    const VALID_ROLES = ['admin', 'gestionnaire', 'super_admin'];
    if (!VALID_ROLES.includes(role)) {
      console.error('[CREATE-USER] Rôle invalide:', role);
      throw new Error(`Rôle invalide: "${role}". Doit être "admin" ou "gestionnaire"`);
    }

    if (!email || typeof email !== 'string' || !email.trim()) {
      throw new Error('Email manquant ou invalide');
    }
    if (!full_name || typeof full_name !== 'string' || !full_name.trim()) {
      throw new Error('Nom complet manquant ou invalide');
    }
    if (!password || typeof password !== 'string' || password.length < 6) {
      throw new Error('Mot de passe manquant ou trop court (minimum 6 caractères)');
    }

    if (role === 'admin') {
      const { count: adminCount } = await supabaseAdmin
        .from('profiles')
        .select('*', { count: 'exact', head: true })
        .eq('company_id', currentProfile.company_id)
        .eq('role', 'admin');

      console.log(`[CREATE-USER] Admins actuels: ${adminCount}/${MAX_ADMINS}`);

      if (adminCount && adminCount >= MAX_ADMINS) {
        throw new Error(`Limite de ${MAX_ADMINS} administrateurs atteinte`);
      }
    }

    if (role === 'gestionnaire') {
      const { count: gestionnaireCount } = await supabaseAdmin
        .from('profiles')
        .select('*', { count: 'exact', head: true })
        .eq('company_id', currentProfile.company_id)
        .eq('role', 'gestionnaire');

      console.log(`[CREATE-USER] Gestionnaires actuels: ${gestionnaireCount}/${MAX_GESTIONNAIRES}`);

      if (gestionnaireCount && gestionnaireCount >= MAX_GESTIONNAIRES) {
        throw new Error(`Limite de ${MAX_GESTIONNAIRES} gestionnaires atteinte`);
      }
    }

    const { data: existingUser } = await supabaseAdmin.auth.admin.listUsers();
    const emailExists = existingUser?.users?.some(u => u.email === email.toLowerCase().trim());
    
    if (emailExists) {
      throw new Error('Cet email est déjà utilisé');
    }

    console.log('[CREATE-USER] Création utilisateur auth avec métadonnées...');
    const { data: newUser, error: createError } = await supabaseAdmin.auth.admin.createUser({
      email: email.toLowerCase().trim(),
      password,
      email_confirm: true,
      user_metadata: {
        full_name: full_name.trim(),
        company_name: '',
      },
    });

    if (createError || !newUser.user) {
      console.error('[CREATE-USER] Erreur création auth:', createError);
      throw new Error(`Impossible de créer l'utilisateur: ${createError?.message || 'Erreur inconnue'}`);
    }

    console.log('[CREATE-USER] Utilisateur créé, attente du trigger...');
    await new Promise(resolve => setTimeout(resolve, 500));

    console.log('[CREATE-USER] Mise à jour du profil créé par le trigger...');
    const { error: updateError } = await supabaseAdmin
      .from('profiles')
      .update({
        full_name: full_name.trim(),
        role: role,
        company_id: currentProfile.company_id,
        is_company_owner: false,
        created_by: userId,
      })
      .eq('id', newUser.user.id);

    if (updateError) {
      console.error('[CREATE-USER] Erreur mise à jour profil:', updateError);
      await supabaseAdmin.auth.admin.deleteUser(newUser.user.id);
      throw new Error(`Impossible de configurer le profil: ${updateError.message}`);
    }

    console.log('[CREATE-USER] Nettoyage entreprise orpheline...');
    const { data: orphanCompany } = await supabaseAdmin
      .from('companies')
      .select('id')
      .eq('created_by', newUser.user.id)
      .neq('id', currentProfile.company_id)
      .single();

    if (orphanCompany) {
      await supabaseAdmin
        .from('companies')
        .delete()
        .eq('id', orphanCompany.id);
      console.log('[CREATE-USER] Entreprise orpheline supprimée:', orphanCompany.id);
    }

    console.log('[CREATE-USER] ✅ Utilisateur créé avec succès:', newUser.user.id, 'Rôle:', role);

    return new Response(
      JSON.stringify({
        success: true,
        message: 'Utilisateur créé avec succès',
        user: {
          id: newUser.user.id,
          email: email.toLowerCase().trim(),
          full_name: full_name.trim(),
          role: role,
        },
      }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('[CREATE-USER] ❌ Erreur globale:', error.message, error.stack);
    return new Response(
      JSON.stringify({ success: false, error: error.message || 'Erreur inconnue' }),
      { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});