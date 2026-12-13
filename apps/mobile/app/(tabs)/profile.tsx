import { useCallback, useState } from "react";
import { ActivityIndicator, Alert, Pressable, StyleSheet, Text, View } from "react-native";
import { useFocusEffect, router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { Screen, Card } from "../../src/components/Screen";
import { colors } from "../../src/design/tokens";
import { supabase } from "../../src/lib/supabase";

type ProfileData = { display_name: string; username: string; bio: string | null };
export default function ProfileScreen() {
  const [email,setEmail]=useState("");
  const [profile,setProfile]=useState<ProfileData|null>(null);
  const [loading,setLoading]=useState(true);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState("");
  const load=useCallback(async()=>{
    if(!supabase){setLoading(false);setError("Supabase is not configured.");return;}
    setLoading(true);setError("");
    try{
      const {data,error:userError}=await supabase.auth.getUser();
      if(userError)throw userError;
      if(!data.user){setEmail("");setProfile(null);return;}
      setEmail(data.user.email||"");
      const {data:row,error:profileError}=await supabase.from("profiles").select("display_name,username,bio").eq("id",data.user.id).maybeSingle();
      if(profileError)throw profileError;
      setProfile(row as ProfileData|null);
    }catch(e){setError(e instanceof Error?e.message:"Could not load your account.");}
    finally{setLoading(false);}
  },[]);
  useFocusEffect(useCallback(()=>{void load();},[load]));
  const signOut=async()=>{
    if(!supabase)return;
    setBusy(true);
    const {error:signOutError}=await supabase.auth.signOut({scope:"local"});
    setBusy(false);
    if(signOutError){Alert.alert("Couldn't sign out",signOutError.message);return;}
    setProfile(null);setEmail("");router.replace("/");
  };
  const deleteAccount=()=>{
    Alert.alert("Delete your account?", "Your profile, personal check-ins, Stories and photos will be deleted. Shared challenges will pass to the longest-standing eligible active member; challenges without one will be closed. This action cannot be undone.", [
      {text:"Cancel",style:"cancel"},
      {text:"Continue",style:"destructive",onPress:()=>Alert.alert("Final confirmation", "Are you sure you want to permanently delete your CheckInCrew account?", [
        {text:"Keep account",style:"cancel"},
        {text:"Delete permanently",style:"destructive",onPress:async()=>{
          if(!supabase)return;setBusy(true);
          try{
            const {error}=await supabase.functions.invoke("delete-account",{body:{confirm:true}});
            if(error)throw error;
            await supabase.auth.signOut({scope:"local"});
            setProfile(null);setEmail("");router.replace("/");
          }catch(e){Alert.alert("Account not deleted",e instanceof Error?e.message:"The account deletion service is not available yet. Please try again later.");}
          finally{setBusy(false);}
        }}
      ])}
    ]);
  };
  return <Screen>
    <Text style={s.eyebrow}>YOUR JOURNEY</Text><Text style={s.title}>Profile</Text><Text style={s.subtitle}>Your space, your pace.</Text>
    {loading?<Card><ActivityIndicator color={colors.purple}/><Text style={s.body}>Loading your account…</Text></Card>:error?<Card><Text style={s.name}>Account unavailable</Text><Text style={s.body}>{error}</Text><Pressable onPress={load} style={s.action}><Text style={s.actionText}>Try again</Text></Pressable></Card>:profile?<Card>
      <View style={s.profileTop}><View style={s.avatar}><Text style={s.avatarText}>{(profile.display_name||"C").slice(0,1).toUpperCase()}</Text></View><View style={s.identity}><Text style={s.name}>{profile.display_name}</Text><Text style={s.handle}>@{profile.username}</Text></View><Ionicons name="checkmark-circle" size={20} color={colors.green}/></View>
      <View style={s.separator}/><Text style={s.label}>SIGNED IN AS</Text><Text style={s.email}>{email}</Text>
      {!!profile.bio&&<Text style={s.body}>{profile.bio}</Text>}
      <View style={s.accountNote}><Ionicons name="shield-checkmark-outline" size={17} color={colors.purpleLight}/><Text style={s.accountNoteText}>Your account is connected to CheckInCrew.</Text></View>
      <Pressable onPress={()=>router.push("/profile/edit")} style={s.menuRow}><Ionicons name="create-outline" size={18} color={colors.purpleLight}/><Text style={s.menuText}>Edit profile</Text><Ionicons name="chevron-forward" size={18} color={colors.muted}/></Pressable>
      <Pressable onPress={()=>router.push("/settings/privacy")} style={s.menuRow}><Ionicons name="shield-outline" size={18} color={colors.purpleLight}/><Text style={s.menuText}>Privacy & safety</Text><Ionicons name="chevron-forward" size={18} color={colors.muted}/></Pressable>
      <Pressable onPress={signOut} disabled={busy} style={s.signOut}>{busy?<ActivityIndicator color="#E7DFF1"/>:<><Ionicons name="log-out-outline" size={17} color="#E7DFF1"/><Text style={s.signOutText}>Sign out</Text></>}</Pressable>
      <Pressable onPress={deleteAccount} disabled={busy} style={s.delete}><Ionicons name="trash-outline" size={16} color="#E5A0A0"/><Text style={s.deleteText}>Delete account</Text></Pressable>
    </Card>:<Card>
      <View style={s.avatar}><Text style={s.avatarText}>cc</Text></View><Text style={s.name}>Your CheckInCrew profile</Text><Text style={s.body}>Sign in to keep your account and challenge progress together across sessions.</Text>
      <Pressable onPress={()=>router.push("/auth")} style={s.primary}><Text style={s.primaryText}>Sign in or create account</Text><Ionicons name="arrow-forward" size={17} color="#171020"/></Pressable>
    </Card>}
    <View style={s.privacy}><Ionicons name="lock-closed-outline" size={16} color={colors.muted}/><Text style={s.privacyText}>Your challenges start private. Your progress is shared only where the challenge allows it.</Text></View>
  </Screen>;
}
const s=StyleSheet.create({eyebrow:{color:colors.purpleLight,fontSize:10,fontWeight:"800",letterSpacing:1.3},title:{color:colors.text,fontSize:32,fontWeight:"900",letterSpacing:-1},subtitle:{color:colors.muted,fontSize:14,marginTop:-10},profileTop:{flexDirection:"row",alignItems:"center",gap:12},avatar:{width:58,height:58,borderRadius:20,backgroundColor:"#35254F",alignItems:"center",justifyContent:"center",borderWidth:1,borderColor:"#62458E"},avatarText:{color:colors.purpleLight,fontWeight:"900",fontSize:20},identity:{flex:1},name:{color:colors.text,fontSize:18,fontWeight:"900"},handle:{color:colors.muted,fontSize:12,marginTop:3},separator:{height:1,backgroundColor:colors.border,marginVertical:14},label:{color:colors.muted,fontSize:9,fontWeight:"900",letterSpacing:1.3},email:{color:colors.text,fontSize:13,marginTop:6},body:{color:colors.muted,fontSize:13,lineHeight:20},accountNote:{flexDirection:"row",alignItems:"center",gap:8,backgroundColor:"#211A30",padding:12,borderRadius:12,marginTop:15},accountNoteText:{color:"#D1C2E8",fontSize:11,flex:1},menuRow:{flexDirection:"row",alignItems:"center",gap:10,minHeight:44,borderBottomWidth:1,borderBottomColor:colors.border},menuText:{color:colors.text,fontSize:12,fontWeight:"700",flex:1},signOut:{height:46,borderRadius:13,borderWidth:1,borderColor:"#453A4F",backgroundColor:"#211B28",flexDirection:"row",alignItems:"center",justifyContent:"center",gap:8,marginTop:16},signOutText:{color:"#E7DFF1",fontSize:12,fontWeight:"800"},delete:{flexDirection:"row",alignItems:"center",justifyContent:"center",gap:7,paddingVertical:13},deleteText:{color:"#E5A0A0",fontSize:11,fontWeight:"800"},primary:{minHeight:50,borderRadius:14,backgroundColor:colors.purple,flexDirection:"row",alignItems:"center",justifyContent:"center",gap:8,marginTop:10},primaryText:{color:"#171020",fontSize:13,fontWeight:"900"},action:{padding:10},actionText:{color:colors.purpleLight,fontWeight:"800"},privacy:{flexDirection:"row",alignItems:"flex-start",gap:9,paddingHorizontal:5},privacyText:{color:colors.muted,fontSize:11,lineHeight:17,flex:1}});
