import { useCallback, useState } from "react";
import { Alert, ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { router, useFocusEffect } from "expo-router";
import { Screen, Card } from "../../src/components/Screen";
import { colors } from "../../src/design/tokens";
import { supabase } from "../../src/lib/supabase";

export default function EditProfileScreen() {
  const [name,setName]=useState(""); const [username,setUsername]=useState(""); const [bio,setBio]=useState("");
  const [loading,setLoading]=useState(true); const [saving,setSaving]=useState(false);
  const load=useCallback(async()=>{
    if(!supabase){setLoading(false);return;} setLoading(true);
    try{
      const {data:userData,error:userError}=await supabase.auth.getUser(); if(userError)throw userError;
      if(!userData.user){router.replace("/auth");return;}
      const {data,error}=await supabase.from("profiles").select("display_name,username,bio").eq("id",userData.user.id).single();
      if(error)throw error; setName(data.display_name||"");setUsername(data.username||"");setBio(data.bio||"");
    }catch(e){Alert.alert("Could not load profile",e instanceof Error?e.message:"Please try again.");}
    finally{setLoading(false);}
  },[]);
  useFocusEffect(useCallback(()=>{void load();},[load]));
  const save=async()=>{
    const cleanName=name.trim(); const cleanUsername=username.trim().toLowerCase(); const cleanBio=bio.trim();
    if(cleanName.length<1||cleanName.length>32)return Alert.alert("Check your name","Your name must be between 1 and 32 characters.");
    if(!/^[a-z0-9_]{2,24}$/.test(cleanUsername))return Alert.alert("Check your username","Use 2–24 characters: lowercase letters, numbers or underscores.");
    if(cleanBio.length>100)return Alert.alert("Bio is too long","Keep your bio to 100 characters or fewer.");
    if(!supabase)return;setSaving(true);
    try{
      const {data:userData,error:userError}=await supabase.auth.getUser();if(userError)throw userError;if(!userData.user)throw new Error("Please sign in again.");
      const {error}=await supabase.from("profiles").update({display_name:cleanName,username:cleanUsername,bio:cleanBio}).eq("id",userData.user.id);
      if(error)throw error;Alert.alert("Profile saved","Your profile has been updated.");router.back();
    }catch(e){Alert.alert("Could not save profile",e instanceof Error?e.message:"Please try again.");}
    finally{setSaving(false);}
  };
  return <Screen><View style={s.header}><Text style={s.eyebrow}>MAKE IT YOURS</Text><Text style={s.title}>Edit profile</Text><Text style={s.subtitle}>A little detail helps your crew recognise you.</Text></View>
    {loading?<Card><ActivityIndicator color={colors.purple}/></Card>:<Card>
      <Text style={s.label}>DISPLAY NAME</Text><TextInput value={name} onChangeText={setName} maxLength={32} placeholder="Your name" placeholderTextColor="#777080" style={s.input}/>
      <Text style={s.label}>USERNAME</Text><TextInput value={username} onChangeText={setUsername} autoCapitalize="none" autoCorrect={false} maxLength={24} placeholder="your_username" placeholderTextColor="#777080" style={s.input}/><Text style={s.hint}>2–24 letters, numbers or underscores. Must be unique.</Text>
      <Text style={s.label}>BIO</Text><TextInput value={bio} onChangeText={setBio} multiline maxLength={100} placeholder="A sentence about what you are working on…" placeholderTextColor="#777080" style={[s.input,s.multiline]}/><Text style={s.counter}>{bio.length}/100</Text>
      <Pressable onPress={save} disabled={saving} style={s.primary}>{saving?<ActivityIndicator color="#171020"/>:<Text style={s.primaryText}>Save changes</Text>}</Pressable>
    </Card>}
  </Screen>;
}
const s=StyleSheet.create({header:{gap:6},eyebrow:{color:colors.purpleLight,fontSize:10,fontWeight:"900",letterSpacing:1.4},title:{color:colors.text,fontSize:30,fontWeight:"900",letterSpacing:-.8},subtitle:{color:colors.muted,fontSize:13},label:{color:"#B2A9C0",fontSize:9,fontWeight:"900",letterSpacing:1.2,marginTop:8},input:{minHeight:49,borderWidth:1,borderColor:colors.border,borderRadius:13,backgroundColor:"#0E0B16",paddingHorizontal:14,paddingVertical:12,color:colors.text,fontSize:13},multiline:{minHeight:90,textAlignVertical:"top"},hint:{color:colors.muted,fontSize:10,lineHeight:15,marginTop:-8},counter:{color:colors.muted,fontSize:9,textAlign:"right",marginTop:-7},primary:{minHeight:51,borderRadius:14,backgroundColor:colors.purple,alignItems:"center",justifyContent:"center",marginTop:13},primaryText:{color:"#170F25",fontSize:14,fontWeight:"900"}});