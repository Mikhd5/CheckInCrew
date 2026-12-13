import { useState } from "react";
import { router } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";

const purple = "#A477FF";
const muted = "#A39BAF";
export default function WelcomeScreen() {
  const [language,setLanguage]=useState("English");
  const [appearance,setAppearance]=useState("Midnight");
  return <SafeAreaView style={s.safe}>
    <View style={s.top}><View style={s.logo}><Text style={s.logoText}>cc</Text></View><Text style={s.wordmark}>CheckInCrew</Text><Text style={s.tagline}>SHOW UP. LEVEL UP. TOGETHER.</Text></View>
    <View style={s.hero}><View style={s.orb}><Ionicons name="people" size={48} color="#D9C7FF"/><View style={s.spark}><Ionicons name="sparkles" size={19} color="#20152F"/></View></View><Text style={s.title}>Small steps.{ "\n" }Stronger together.</Text><Text style={s.copy}>Build better habits with the people who make showing up feel easier.</Text></View>
    <View style={s.panel}>
      <Text style={s.label}>LANGUAGE</Text><View style={s.options}>{["English","Українська","Svenska","Español","Deutsch"].map(x=><Pressable key={x} onPress={()=>setLanguage(x)} style={[s.option,language===x&&s.selected]}><Text style={[s.optionText,language===x&&s.selectedText]}>{x}</Text>{language===x&&<Ionicons name="checkmark-circle" size={17} color={purple}/>}</Pressable>)}</View>
      <Text style={[s.label,{marginTop:18}]}>APPEARANCE</Text><View style={s.options}>{["Midnight","Aurora","Daylight"].map(x=><Pressable key={x} onPress={()=>setAppearance(x)} style={[s.theme,appearance===x&&s.selected]}><View style={[s.swatch,{backgroundColor:x==="Midnight"?"#171321":x==="Aurora"?"#17332F":"#F3F0F8"}]}/><Text style={[s.optionText,appearance===x&&s.selectedText]}>{x}</Text>{appearance===x&&<Ionicons name="checkmark-circle" size={17} color={purple}/>}</Pressable>)}</View>
      <Pressable onPress={()=>router.push({pathname:"/auth",params:{language,appearance}})} style={s.cta}><Text style={s.ctaText}>Continue</Text><Ionicons name="arrow-forward" size={19} color="#170F25"/></Pressable>
      <Text style={s.foot}>You can change these preferences any time.</Text>
    </View>
  </SafeAreaView>;
}
const s=StyleSheet.create({safe:{flex:1,backgroundColor:"#0B0912",paddingHorizontal:24},top:{alignItems:"center",paddingTop:18},logo:{width:54,height:54,borderRadius:18,backgroundColor:"#241A35",borderWidth:1,borderColor:"#5D4385",alignItems:"center",justifyContent:"center"},logoText:{color:"#C8A9FF",fontSize:24,fontWeight:"900"},wordmark:{color:"#F8F5FF",fontSize:18,fontWeight:"900",marginTop:10,letterSpacing:-.4},tagline:{color:"#9F85D1",fontSize:9,fontWeight:"900",letterSpacing:2,marginTop:5},hero:{alignItems:"center",paddingTop:24,paddingBottom:24},orb:{width:112,height:112,borderRadius:36,backgroundColor:"#21192F",borderWidth:1,borderColor:"#47355F",alignItems:"center",justifyContent:"center",marginBottom:20},spark:{position:"absolute",right:-7,top:-7,width:34,height:34,borderRadius:12,backgroundColor:"#FFD66B",alignItems:"center",justifyContent:"center"},title:{color:"#F8F5FF",fontSize:34,lineHeight:39,fontWeight:"900",letterSpacing:-1.3,textAlign:"center"},copy:{color:muted,fontSize:14,lineHeight:21,textAlign:"center",maxWidth:300,marginTop:10},panel:{backgroundColor:"#15121E",borderColor:"#2B2539",borderWidth:1,borderRadius:24,padding:17},label:{color:"#AFA5BF",fontSize:10,fontWeight:"900",letterSpacing:1.6,marginBottom:10},options:{flexDirection:"row",flexWrap:"wrap",gap:7},option:{minHeight:39,paddingHorizontal:11,borderRadius:12,borderWidth:1,borderColor:"#302A3D",backgroundColor:"#100D17",flexDirection:"row",alignItems:"center",gap:6},selected:{borderColor:purple,backgroundColor:"#2A203B"},optionText:{color:muted,fontSize:11,fontWeight:"700"},selectedText:{color:"#E5D8FF"},theme:{flex:1,minWidth:88,minHeight:42,paddingHorizontal:8,borderRadius:12,borderWidth:1,borderColor:"#302A3D",backgroundColor:"#100D17",flexDirection:"row",alignItems:"center",gap:6},swatch:{width:15,height:15,borderRadius:6,borderWidth:1,borderColor:"#777184"},cta:{height:54,marginTop:20,borderRadius:16,backgroundColor:purple,flexDirection:"row",alignItems:"center",justifyContent:"center",gap:10},ctaText:{color:"#170F25",fontSize:15,fontWeight:"900"},foot:{color:"#766F83",fontSize:10,textAlign:"center",marginTop:11}})
