import { useState } from "react";
import { ActivityIndicator, Alert, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { Screen, Card } from "../../src/components/Screen";
import { colors } from "../../src/design/tokens";
import { supabase } from "../../src/lib/supabase";
import { dateInTimeZone, syncProfileTimeZone } from "../../src/lib/dates";

const durations = [7,14,21,30];
const categories = ["Activity","Learning","Wellness","Lifestyle","Creativity"];
export default function CreateScreen() {
 const params=useLocalSearchParams<{title?:string;action?:string;category?:string;duration?:string}>();
 const [title,setTitle]=useState(params.title||"");const [action,setAction]=useState(params.action||"");const [description,setDescription]=useState("");const [category,setCategory]=useState(categories.includes(params.category||"")?params.category!:"Wellness");const [duration,setDuration]=useState(Number(params.duration)||14);const [busy,setBusy]=useState(false);
 const submit=async()=>{
  if(!title.trim())return Alert.alert("Add a challenge name","Give your challenge a short, clear name.");
  if(!action.trim())return Alert.alert("Add a daily action","Describe one concrete thing you will do each day.");
  if(!supabase)return Alert.alert("Not connected","The Supabase project is not configured in this build.");
  setBusy(true);
  try{
   const {data,error:userError}=await supabase.auth.getUser();
   if(userError)throw userError;
   if(!data.user){Alert.alert("Sign in first","Your challenge needs an account so your progress can be saved.",[{text:"Cancel",style:"cancel"},{text:"Sign in",onPress:()=>router.push("/auth")}]);return;}
   const timezone=await syncProfileTimeZone(data.user.id);
   const {data:created,error}=await supabase.from("challenges").insert({creator_id:data.user.id,title:title.trim(),daily_action:action.trim(),description:description.trim(),category,duration_days:duration,starts_on:dateInTimeZone(timezone),visibility:"private"}).select("id").single();
   if(error)throw error;
   if(!created?.id)throw new Error("The challenge was not returned after saving.");
   Alert.alert("Challenge created","Your private challenge is ready. Invite your crew and check in from its detail page.",[{text:"Open challenge",onPress:()=>router.replace({pathname:"/challenge/[id]",params:{id:created.id}}) }]);
  }catch(e){Alert.alert("Couldn't create challenge",e instanceof Error?e.message:"Please try again.");}
  finally{setBusy(false);}
 };
 return <Screen>
  <Text style={s.eyebrow}>MAKE IT HAPPEN TOGETHER</Text><Text style={s.title}>Create a challenge</Text><Text style={s.subtitle}>One clear action. A goal that feels doable.</Text>
  <Card>
   <Text style={s.label}>CHALLENGE NAME <Text style={s.required}>*</Text></Text><TextInput value={title} onChangeText={setTitle} maxLength={48} placeholder="e.g. Read every day" placeholderTextColor="#756D80" style={s.input}/><Text style={s.counter}>{title.length}/48</Text>
   <Text style={s.label}>DAILY ACTION <Text style={s.required}>*</Text></Text><TextInput value={action} onChangeText={setAction} maxLength={140} multiline placeholder="What will you do each day?" placeholderTextColor="#756D80" style={[s.input,s.multiline]}/><Text style={s.counter}>{action.length}/140</Text>
   <Text style={s.label}>DESCRIPTION <Text style={s.optional}>OPTIONAL</Text></Text><TextInput value={description} onChangeText={setDescription} maxLength={180} multiline placeholder="A little context for your crew..." placeholderTextColor="#756D80" style={[s.input,s.multiline]}/>
   <Text style={s.label}>CATEGORY</Text><View style={s.wrap}>{categories.map(x=><Pressable key={x} onPress={()=>setCategory(x)} style={[s.chip,category===x&&s.chipActive]}><Text style={[s.chipText,category===x&&s.chipTextActive]}>{x}</Text></Pressable>)}</View>
   <Text style={s.label}>DURATION</Text><View style={s.wrap}>{durations.map(x=><Pressable key={x} onPress={()=>setDuration(x)} style={[s.chip,duration===x&&s.chipActive]}><Text style={[s.chipText,duration===x&&s.chipTextActive]}>{x} days</Text></Pressable>)}</View>
   <View style={s.private}><Text style={s.privateTitle}>◈  Private by default</Text><Text style={s.privateCopy}>Your challenge starts private. Invite your crew when you're ready.</Text></View>
   <Pressable onPress={submit} disabled={busy} style={[s.button,busy&&{opacity:.6}]}>{busy?<ActivityIndicator color="#170F25"/>:<Text style={s.buttonText}>Create private challenge</Text>}</Pressable>
   <Text style={s.note}>Your challenge is saved to your CheckInCrew account.</Text>
  </Card>
 </Screen>;
}
const s=StyleSheet.create({eyebrow:{color:colors.purpleLight,fontSize:10,fontWeight:"900",letterSpacing:1.4},title:{color:colors.text,fontSize:30,fontWeight:"900",letterSpacing:-1},subtitle:{color:colors.muted,fontSize:13},label:{color:"#B2A9C0",fontSize:9,fontWeight:"900",letterSpacing:1.2,marginTop:8},required:{color:"#DCA5A5"},optional:{color:"#777184",fontSize:8},input:{minHeight:49,borderWidth:1,borderColor:colors.border,borderRadius:13,backgroundColor:"#0E0B16",paddingHorizontal:14,paddingVertical:12,color:colors.text,fontSize:13},multiline:{minHeight:82,textAlignVertical:"top"},counter:{color:"#766F83",fontSize:9,textAlign:"right",marginTop:-6},wrap:{flexDirection:"row",flexWrap:"wrap",gap:7},chip:{paddingHorizontal:12,paddingVertical:10,borderWidth:1,borderColor:colors.border,borderRadius:99,backgroundColor:"#100D17"},chipActive:{borderColor:colors.purple,backgroundColor:"#302344"},chipText:{color:colors.muted,fontSize:10,fontWeight:"800"},chipTextActive:{color:"#E5D8FF"},private:{backgroundColor:"#211A30",borderRadius:13,padding:13,gap:5},privateTitle:{color:colors.text,fontSize:12,fontWeight:"900"},privateCopy:{color:"#B7A9CE",fontSize:11,lineHeight:17},button:{backgroundColor:colors.purple,borderRadius:14,minHeight:51,alignItems:"center",justifyContent:"center"},buttonText:{color:"#170F25",fontSize:14,fontWeight:"900"},note:{color:"#817A8D",fontSize:9,lineHeight:14,textAlign:"center"}});
