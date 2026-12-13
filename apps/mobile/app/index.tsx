import { useEffect, useState } from "react";
import { router } from "expo-router";
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { colors, radius } from "../src/design/tokens";
import { supabase } from "../src/lib/supabase";

export default function EntryScreen() {
  const [checking, setChecking] = useState(true);
  useEffect(() => {
    let active = true;
    const route = async () => {
      if (!supabase) { if (active) setChecking(false); return; }
      try {
        const { data, error } = await supabase.auth.getSession();
        if (error) throw error;
        if (active && data.session) router.replace("/(tabs)");
        else if (active) setChecking(false);
      } catch { if (active) setChecking(false); }
    };
    void route();
    return () => { active = false; };
  }, []);
  if (checking) return <SafeAreaView style={loading.safe}><View style={loading.center}><ActivityIndicator color={colors.purple}/><Text style={loading.text}>Getting your space ready…</Text></View></SafeAreaView>;
  return <WelcomeScreen />;
}

function WelcomeScreen() {
  return <SafeAreaView style={s.safe}>
    <View style={s.topRow}><View style={s.brandMark}><Text style={s.brandLetters}>cc</Text></View><Text style={s.brandName}>CheckInCrew</Text><View style={s.spacer}/><Pressable onPress={() => router.push("/auth")}><Text style={s.signIn}>Sign in</Text></Pressable></View>
    <View style={s.hero}>
      <View style={s.art}><View style={s.glow}/><View style={s.orbitOne}/><View style={s.orbitTwo}/><View style={s.centerBadge}><Text style={s.peopleGlyph}>✦</Text></View><View style={[s.person,s.personA]}/><View style={[s.person,s.personB]}/><View style={[s.person,s.personC]}/><View style={s.sparkle}/></View>
      <Text style={s.eyebrow}>BETTER, SIDE BY SIDE</Text>
      <Text style={s.headline}>Show up for{"\n"}the things that{"\n"}matter.</Text>
      <Text style={s.subhead}>Build a habit with your people. Small steps count more when you take them together.</Text>
    </View>
    <View style={s.bottom}>
      <Benefit symbol="✓" text="One small promise, made doable"/>
      <Benefit symbol="♡" text="A crew that keeps you going"/>
      <Benefit symbol="↗" text="Progress you can actually feel"/>
      <Pressable onPress={() => router.push("/auth")} style={({pressed})=>[s.primary,pressed&&s.pressed]}><Text style={s.primaryText}>Get started</Text><Text style={s.arrow}>→</Text></Pressable>
      <Pressable onPress={() => router.replace("/(tabs)")} style={s.guest}><Text style={s.guestText}>Explore first</Text></Pressable>
      <Text style={s.terms}>By continuing, you agree to our Terms and Privacy Policy.</Text>
    </View>
  </SafeAreaView>;
}

function Benefit({symbol,text}:{symbol:string;text:string}) { return <View style={s.benefit}><Text style={s.benefitSymbol}>{symbol}</Text><Text style={s.benefitText}>{text}</Text></View>; }
const loading=StyleSheet.create({safe:{flex:1,backgroundColor:colors.background},center:{flex:1,alignItems:"center",justifyContent:"center",gap:15},text:{color:colors.muted,fontSize:13}});
const s=StyleSheet.create({
 safe:{flex:1,backgroundColor:colors.background,paddingHorizontal:24},topRow:{height:54,flexDirection:"row",alignItems:"center",gap:10},
 brandMark:{width:36,height:36,borderRadius:12,backgroundColor:"#2B2040",alignItems:"center",justifyContent:"center",borderWidth:1,borderColor:"#554071"},brandLetters:{color:"#D8C3FF",fontSize:18,fontWeight:"900"},brandName:{color:colors.text,fontSize:16,fontWeight:"800"},spacer:{flex:1},signIn:{color:colors.purpleLight,fontSize:13,fontWeight:"700",padding:8},
 hero:{flex:1,justifyContent:"center",alignItems:"flex-start",paddingBottom:8},art:{alignSelf:"center",width:224,height:206,alignItems:"center",justifyContent:"center",marginBottom:24},glow:{position:"absolute",width:166,height:166,borderRadius:83,backgroundColor:"#241A35"},
 orbitOne:{position:"absolute",width:202,height:148,borderRadius:100,borderWidth:1,borderColor:"#403050",transform:[{rotate:"-23deg"}]},orbitTwo:{position:"absolute",width:164,height:192,borderRadius:100,borderWidth:1,borderColor:"#33283F",transform:[{rotate:"34deg"}]},
 centerBadge:{width:104,height:104,borderRadius:34,backgroundColor:colors.purple,alignItems:"center",justifyContent:"center",transform:[{rotate:"-7deg"}],shadowColor:colors.purple,shadowOpacity:.24,shadowRadius:24,shadowOffset:{width:0,height:10},elevation:8},peopleGlyph:{fontSize:45,color:colors.text},
 person:{position:"absolute",width:42,height:42,borderRadius:15,borderWidth:2,borderColor:colors.background},personA:{backgroundColor:"#FFD66B",top:16,left:34,transform:[{rotate:"-12deg"}]},personB:{backgroundColor:"#F4A8C6",top:26,right:28,transform:[{rotate:"12deg"}]},personC:{backgroundColor:"#82D9B0",bottom:12,left:38,transform:[{rotate:"9deg"}]},sparkle:{position:"absolute",right:28,bottom:20,width:34,height:34,borderRadius:12,backgroundColor:"#FFD66B"},
 eyebrow:{color:colors.purpleLight,fontSize:10,fontWeight:"800",letterSpacing:2,marginBottom:12},headline:{color:colors.text,fontSize:42,lineHeight:45,fontWeight:"800",letterSpacing:-1.8},subhead:{color:colors.muted,fontSize:15,lineHeight:23,marginTop:14,maxWidth:320},
 bottom:{paddingBottom:16},benefit:{flexDirection:"row",alignItems:"center",gap:12,marginBottom:12},benefitSymbol:{width:34,height:34,borderRadius:12,backgroundColor:"#211A2E",textAlign:"center",textAlignVertical:"center",color:colors.purpleLight,fontSize:19,fontWeight:"900",overflow:"hidden"},benefitText:{color:"#D9D3E3",fontSize:13,fontWeight:"600"},
 primary:{height:56,borderRadius:radius.md,backgroundColor:colors.purple,flexDirection:"row",alignItems:"center",justifyContent:"center",gap:10,marginTop:12},pressed:{opacity:.86,transform:[{scale:.99}]},primaryText:{color:"#171020",fontSize:15,fontWeight:"800"},arrow:{color:"#171020",fontSize:20,fontWeight:"700"},guest:{alignItems:"center",paddingVertical:13},guestText:{color:colors.purpleLight,fontSize:13,fontWeight:"700"},terms:{color:"#70697B",textAlign:"center",fontSize:9,lineHeight:14}
});