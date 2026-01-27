
import { supabase } from './supabaseClient';
import { Profile, Beneficiary } from '../components/types';

export const signInWithGoogle = async () => {
    try {
        const { data, error } = await supabase.auth.signInWithOAuth({
            provider: 'google',
            options: {
                redirectTo: window.location.origin
            }
        });
        if (error) throw error;
        return data;
    } catch (error) {
        console.error("Detailed Sign In Error:", error);
        throw error;
    }
};

export const signUpWithEmail = async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
            emailRedirectTo: window.location.origin
        }
    });
    if (error) throw error;
    return data;
};

export const signInWithEmail = async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password
    });
    if (error) throw error;
    return data;
};

export const signOut = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
};

export const subscribeToProfiles = (
    userId: string,
    callback: (profiles: Profile[]) => void
) => {
    // Initial fetch
    supabase
        .from('profiles')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .then(({ data, error }) => {
            if (error) {
                console.error('Error fetching initial profiles:', {
                    message: error.message,
                    code: error.code,
                    details: error.details,
                    hint: error.hint
                });
                return;
            }
            if (data) {
                try {
                    callback(data.map(mapSupabaseProfile));
                } catch (e) {
                    console.error('Error mapping initial profiles:', e);
                }
            }
        }, err => {
            console.error('Unhandled error in initial fetch:', err);
        });

    // Realtime subscription
    const channel = supabase
        .channel('profiles-changes')
        .on(
            'postgres_changes',
            {
                event: '*',
                schema: 'public',
                table: 'profiles',
                filter: `user_id=eq.${userId}`
            },
            (payload) => {
                console.log('Realtime update received:', payload);
                // Refresh all profiles on any change (simple approach) or handle specific events
                supabase
                    .from('profiles')
                    .select('*')
                    .eq('user_id', userId)
                    .order('created_at', { ascending: false })
                    .then(({ data, error }) => {
                        if (error) {
                            console.error('Error refetching profiles:', error);
                            return;
                        }
                        if (data) callback(data.map(mapSupabaseProfile));
                    }, err => console.error('Unhandled error in refetch:', err));
            }
        )
        .subscribe((status, err) => {
            console.log('Subscription status:', status);
            if (err) {
                console.error('Subscription error:', err);
            }
        });

    return () => {
        supabase.removeChannel(channel);
    };
};

export const createProfile = async (
    userId: string,
    profile: Omit<Profile, 'id' | 'createdAt' | 'updatedAt'>
) => {
    const { data, error } = await supabase
        .from('profiles')
        .insert({
            user_id: userId,
            name: profile.name,
            address: profile.address,
            beneficiaries: profile.beneficiaries,
        })
        .select()
        .single();

    if (error) throw error;
    return data.id;
};

export const deleteProfile = async (userId: string, profileId: string) => {
    const { error } = await supabase
        .from('profiles')
        .delete()
        .eq('id', profileId)
        .eq('user_id', userId);

    if (error) throw error;
};

const mapSupabaseProfile = (data: any): Profile => {
    return {
        id: data.id,
        name: data.name,
        address: data.address,
        beneficiaries: data.beneficiaries,
        createdAt: new Date(data.created_at),
        updatedAt: new Date(data.updated_at),
    };
};
