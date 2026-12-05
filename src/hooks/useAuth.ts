import { useEffect,useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase } from '../lib/supabaseClient';
export function useAuth(){
 const [session,setSession]=useState<Session|null>(null),[loading,setLoading]=useState(!!supabase);
 useEffect(()=>{if(!supabase)return;supabase.auth.getSession().then(({data})=>{setSession(data.session);setLoading(false);});const {data:{subscription}}=supabase.auth.onAuthStateChange((_e,s)=>setSession(s));return()=>subscription.unsubscribe();},[]);
 const signIn=async(email:string,password:string)=>{if(!supabase)throw new Error('Supabase未設定のためローカルデモモードです');const {error}=await supabase.auth.signInWithPassword({email,password});if(error)throw error;};
 const signUp=async(email:string,password:string)=>{if(!supabase)throw new Error('Supabase未設定です');const {error}=await supabase.auth.signUp({email,password});if(error)throw error;};
 const signOut=async()=>{if(supabase)await supabase.auth.signOut();};
 return {session,user:session?.user||null,loading,signIn,signUp,signOut};
}