import { createClient } from 'npm:@supabase/supabase-js@2.39.3';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Client-Info, Apikey',
};

interface UpdateUserRequest {
  user_id: string;
  full_name?: string;
  email?: string;
  password?: string;
  role?: string;
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false,
        },
      }
    );

    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      console.error('[UPDATE-USER] Authorization header manquant');
      throw new Error('Non authentifié');
    }

    const token = authHeader.replace('Bearer ', '');
    console.log('[UPDATE-USER] Vérification du token...');

    const { data: { user: currentUser }, error: authError } = await supabaseAdmin.auth.getUser(token);

    let userId: string;
    
    if (authError) {
      console.error('[UPDATE-USER] Erreur validation token:', authError.message);
      try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        userId = payload.sub;
        
        if (!userId) {
          throw new Error('Token invalide');
        }
        console.log('[UPDATE-USER] Utilisateur via JWT décodé:', userId);
      } catch (decodeError) {
        console.error('[UPDATE-USER] Erreur décodage token:', decodeError);
        throw new Error('Session invalide ou expirée. Veuillez vous reconnecter.');
      }
    } else {
      if (!currentUser) {
        throw new Error('Session invalide ou expirée');
      }
      userId = currentUser.id;
      console.log('[UPDATE-USER] Utilisateur authentifié:', userId);
    }

    const { data: currentProfile, error: profileError } = await supabaseAdmin
      .from('profiles')
      .select('company_id, role, is_active')
      .eq('id', userId)
      .single();

    if (profileError || !currentProfile) {
      console.error('[UPDATE-USER] Profil non trouvé:', profileError?.message);
      throw new Error('Profil utilisateur non trouvé');
    }

    if (currentProfile.role !== 'admin' && currentProfile.role !== 'super_admin') {
      console.error('[UPDATE-USER] Utilisateur non admin:', currentProfile.role);
      throw new Error('Accès refusé: vous devez être administrateur');
    }

    if (!currentProfile.is_active) {
      throw new Error('Votre compte est désactivé');
    }

    const body: UpdateUserRequest = await req.json();

    if (!body.user_id) {
      throw new Error('user_id requis');
    }

    console.log('[UPDATE-USER] Modification utilisateur:', body.user_id);

    const { data: targetProfile, error: targetError } = await supabaseAdmin
      .from('profiles')
      .select('company_id, role, email')
      .eq('id', body.user_id)
      .single();

    if (targetError || !targetProfile) {
      throw new Error('Utilisateur à modifier non trouvé');
    }

    if (targetProfile.company_id !== currentProfile.company_id) {
      throw new Error('Vous ne pouvez modifier que les utilisateurs de votre entreprise');
    }

    if (targetProfile.role === 'super_admin') {
      throw new Error('Impossible de modifier un super administrateur');
    }

    const authUpdates: any = {};
    if (body.email && body.email !== targetProfile.email) {
      authUpdates.email = body.email;
    }
    if (body.password) {
      authUpdates.password = body.password;
    }

    if (Object.keys(authUpdates).length > 0) {
      console.log('[UPDATE-USER] Mise à jour auth.users');
      const { error: authUpdateError } = await supabaseAdmin.auth.admin.updateUserById(
        body.user_id,
        authUpdates
      );

      if (authUpdateError) {
        console.error('[UPDATE-USER] Erreur mise à jour auth:', authUpdateError);
        throw new Error(`Erreur mise à jour auth: ${authUpdateError.message}`);
      }
    }

    const profileUpdates: any = {};
    if (body.full_name) {
      profileUpdates.full_name = body.full_name;
    }
    if (body.email) {
      profileUpdates.email = body.email;
    }
    if (body.role && (body.role === 'admin' || body.role === 'gestionnaire')) {
      profileUpdates.role = body.role;
    }

    if (Object.keys(profileUpdates).length > 0) {
      console.log('[UPDATE-USER] Mise à jour profil');
      const { error: profileUpdateError } = await supabaseAdmin
        .from('profiles')
        .update(profileUpdates)
        .eq('id', body.user_id);

      if (profileUpdateError) {
        console.error('[UPDATE-USER] Erreur mise à jour profil:', profileUpdateError);
        throw new Error(`Erreur mise à jour profil: ${profileUpdateError.message}`);
      }
    }

    console.log('[UPDATE-USER] ✅ Utilisateur modifié avec succès:', body.user_id);

    return new Response(
      JSON.stringify({
        success: true,
        message: 'Utilisateur modifié avec succès',
      }),
      {
        status: 200,
        headers: {
          ...corsHeaders,
          'Content-Type': 'application/json',
        },
      }
    );
  } catch (error: any) {
    console.error('[UPDATE-USER] ❌ Erreur globale:', error.message);
    return new Response(
      JSON.stringify({
        error: error.message || 'Erreur lors de la modification',
      }),
      {
        status: 400,
        headers: {
          ...corsHeaders,
          'Content-Type': 'application/json',
        },
      }
    );
  }
});