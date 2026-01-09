import { createClient } from 'npm:@supabase/supabase-js@2.39.3';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Client-Info, Apikey',
};

interface DeleteUserRequest {
  user_id: string;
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
      console.error('[DELETE-USER] Authorization header manquant');
      throw new Error('Non authentifié');
    }

    const token = authHeader.replace('Bearer ', '');
    console.log('[DELETE-USER] Vérification du token...');

    // Vérifier le token avec le service role key pour éviter les erreurs de refresh token
    const { data: { user: currentUser }, error: authError } = await supabaseAdmin.auth.getUser(token);

    if (authError) {
      console.error('[DELETE-USER] Erreur validation token:', authError.message);
      // Si erreur de token, vérifier directement dans la base de données
      // En utilisant le JWT décodé
      try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        const userId = payload.sub;
        
        if (!userId) {
          throw new Error('Token invalide');
        }

        console.log('[DELETE-USER] Vérification utilisateur via DB:', userId);
        const { data: currentProfile, error: profileError } = await supabaseAdmin
          .from('profiles')
          .select('id, company_id, role, is_active')
          .eq('id', userId)
          .single();

        if (profileError || !currentProfile) {
          console.error('[DELETE-USER] Profil non trouvé:', profileError?.message);
          throw new Error('Session invalide ou expirée');
        }

        if (currentProfile.role !== 'admin' && currentProfile.role !== 'super_admin') {
          console.error('[DELETE-USER] Utilisateur non admin:', currentProfile.role);
          throw new Error('Accès refusé: vous devez être administrateur');
        }

        if (!currentProfile.is_active) {
          throw new Error('Votre compte est désactivé');
        }

        // Continuer avec la suppression
        const body: DeleteUserRequest = await req.json();

        if (!body.user_id) {
          throw new Error('user_id requis');
        }

        console.log('[DELETE-USER] Suppression utilisateur:', body.user_id);

        // Vérifier que l'utilisateur à supprimer appartient à la même entreprise
        const { data: targetProfile } = await supabaseAdmin
          .from('profiles')
          .select('company_id, role, email')
          .eq('id', body.user_id)
          .single();

        if (!targetProfile) {
          throw new Error('Utilisateur à supprimer non trouvé');
        }

        if (targetProfile.company_id !== currentProfile.company_id) {
          throw new Error('Vous ne pouvez supprimer que les utilisateurs de votre entreprise');
        }

        if (targetProfile.role === 'admin' || targetProfile.role === 'super_admin') {
          throw new Error('Impossible de supprimer un administrateur');
        }

        // Supprimer l'utilisateur
        const { error: deleteError } = await supabaseAdmin.auth.admin.deleteUser(body.user_id);

        if (deleteError) {
          console.error('[DELETE-USER] Erreur suppression:', deleteError);
          throw new Error(deleteError.message || 'Erreur lors de la suppression');
        }

        console.log('[DELETE-USER] ✅ Utilisateur supprimé avec succès:', body.user_id);

        return new Response(
          JSON.stringify({
            success: true,
            message: 'Utilisateur supprimé avec succès',
            deleted_user_id: body.user_id,
            deleted_user_email: targetProfile.email,
          }),
          {
            status: 200,
            headers: {
              ...corsHeaders,
              'Content-Type': 'application/json',
            },
          }
        );
      } catch (decodeError) {
        console.error('[DELETE-USER] Erreur décodage token:', decodeError);
        throw new Error('Session invalide ou expirée. Veuillez vous reconnecter.');
      }
    }

    // Si pas d'erreur auth, utiliser currentUser
    if (!currentUser) {
      throw new Error('Session invalide ou expirée');
    }

    console.log('[DELETE-USER] Utilisateur authentifié:', currentUser.id);

    const { data: currentProfile, error: profileError } = await supabaseAdmin
      .from('profiles')
      .select('company_id, role, is_active')
      .eq('id', currentUser.id)
      .single();

    if (profileError || !currentProfile) {
      console.error('[DELETE-USER] Profil non trouvé:', profileError?.message);
      throw new Error('Profil utilisateur non trouvé');
    }

    if (currentProfile.role !== 'admin' && currentProfile.role !== 'super_admin') {
      console.error('[DELETE-USER] Utilisateur non admin:', currentProfile.role);
      throw new Error('Accès refusé: vous devez être administrateur');
    }

    if (!currentProfile.is_active) {
      throw new Error('Votre compte est désactivé');
    }

    const body: DeleteUserRequest = await req.json();

    if (!body.user_id) {
      throw new Error('user_id requis');
    }

    console.log('[DELETE-USER] Suppression utilisateur:', body.user_id);

    // Vérifier que l'utilisateur à supprimer appartient à la même entreprise
    const { data: targetProfile } = await supabaseAdmin
      .from('profiles')
      .select('company_id, role, email')
      .eq('id', body.user_id)
      .single();

    if (!targetProfile) {
      throw new Error('Utilisateur à supprimer non trouvé');
    }

    if (targetProfile.company_id !== currentProfile.company_id) {
      throw new Error('Vous ne pouvez supprimer que les utilisateurs de votre entreprise');
    }

    if (targetProfile.role === 'admin' || targetProfile.role === 'super_admin') {
      throw new Error('Impossible de supprimer un administrateur');
    }

    // Supprimer l'utilisateur
    const { error: deleteError } = await supabaseAdmin.auth.admin.deleteUser(body.user_id);

    if (deleteError) {
      console.error('[DELETE-USER] Erreur suppression:', deleteError);
      throw new Error(deleteError.message || 'Erreur lors de la suppression');
    }

    console.log('[DELETE-USER] ✅ Utilisateur supprimé avec succès:', body.user_id);

    return new Response(
      JSON.stringify({
        success: true,
        message: 'Utilisateur supprimé avec succès',
        deleted_user_id: body.user_id,
        deleted_user_email: targetProfile.email,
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
    console.error('[DELETE-USER] ❌ Erreur globale:', error.message);
    return new Response(
      JSON.stringify({
        error: error.message || 'Erreur lors de la suppression',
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