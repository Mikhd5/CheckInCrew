import { useCallback, useState } from "react";
import { ActivityIndicator, Alert, Pressable, Share, StyleSheet, Text, View } from "react-native";
import { router, useFocusEffect, useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { Screen, Card } from "../../src/components/Screen";
import { colors } from "../../src/design/tokens";
import { supabase } from "../../src/lib/supabase";
import { dateInTimeZone, syncProfileTimeZone } from "../../src/lib/dates";

type Challenge = { id:string; creator_id:string|null; title:string; daily_action:string; description:string; category:string; duration_days:number; starts_on:string; status:"active"|"ended"|"completed"; invite_code:string };
type MemberRow = { user_id:string; role:"creator"|"member"; joined_at:string; left_at:string|null; profiles:{display_name:string;username:string}|{display_name:string;username:string}[] };
type CheckinRow = { user_id:string; local_date:string };

export default function ChallengeDetailScreen(){
 const { id }=useLocalSearchParams<{id:string}>();
 const [challenge,setChallenge]=useState<Challenge|null>(null);
 const [members,setMembers]=useState<MemberRow[]>([]);
 const [checkins,setCheckins]=useState<CheckinRow[]>([]);
 const [userId,setUserId]=useState<string|null>(null);
 const [today,setToday]=useState("");
 const [loading,setLoading]=useState(true);
 const [busy,setBusy]=useState(false);
 const [error,setError]=useState("");
 const load=useCallback(async()=>{
  if(!supabase||!id){setLoading(false);setError("This challenge is not available.");return;}
  setLoading(true);setError("");
  try{
   const {data:userData,error:userError}=await supabase.auth.getUser();if(userError)throw userError;
   const user=userData.user;if(!user)throw new Error("Please sign in to view this private challenge.");
   setUserId(user.id);
   const timezone=await syncProfileTimeZone(user.id);const localDay=dateInTimeZone(timezone);setToday(localDay);
   const {error:lifecycleError}=await supabase.rpc("complete_expired_challenges");if(lifecycleError)throw lifecycleError;
   const {data:challengeData,error:challengeError}=await supabase.from("challenges").select("id,creator_id,title,daily_action,description,category,duration_days,starts_on,status,invite_code").eq("id",id).maybeSingle();
   if(challengeError)throw challengeError;if(!challengeData)throw new Error("This challenge is private or no longer available.");
   setChallenge(challengeData as Challenge);
   const {data:memberData,error:memberError}=await supabase.from("challenge_members").select("user_id,role,joined_at,left_at,profiles!inner(display_name,username)").eq("challenge_id",id).order("joined_at",{ascending:true});
   if(memberError)throw memberError;setMembers((memberData||[]) as unknown as MemberRow[]);
   const {data:checkinData,error:checkinError}=await supabase.from("checkins").select("user_id,local_date").eq("challenge_id",id);
   if(checkinError)throw checkinError;setCheckins((checkinData||[]) as CheckinRow[]);
  }catch(e){setError(e instanceof Error?e.message:"Could not load this challenge.");}
  finally{setLoading(false);}
 },[id]);
 useFocusEffect(useCallback(()=>{void load();},[load]));
 const activeMembers=members.filter(member=>!member.left_at);
 const isCreator=Boolean(challenge&&userId&&challenge.creator_id===userId);
 const isMember=activeMembers.some(member=>member.user_id===userId);
 const checkedToday=checkins.some(row=>row.user_id===userId&&row.local_date===today);
 const checkedCount=checkins.filter(row=>row.local_date===today).length;
 const progress=activeMembers.length?Math.min(100,Math.round((checkedCount/activeMembers.length)*100)):0;
 const checkIn=async()=>{
  const client=supabase;
  if(!client||!challenge||!userId)return;
  setBusy(true);
  try{
   const timezone=await syncProfileTimeZone(userId);
   const {error}=await client.from("checkins").insert({challenge_id:challenge.id,user_id:userId,local_date:dateInTimeZone(timezone),timezone,note:""});
   if(error)throw error;await load();Alert.alert("Check-in complete","You showed up for yourself today.");
  }catch(e){Alert.alert("Check-in not saved",e instanceof Error?e.message:"Please try again.");}
  finally{setBusy(false);}
 };
 const share=async()=>{if(!challenge)return;try{await Share.share({message:`Join me on CheckInCrew for “${challenge.title}”. Use this private invite code: ${challenge.invite_code}`});}catch(e){Alert.alert("Could not share invite",e instanceof Error?e.message:"Please try again.");}};
 const leave=()=>{
  const client=supabase;
  if(!challenge||!client)return;
  Alert.alert("Leave this challenge?", "Your past check-ins will stay in the challenge history, but you will not be able to check in again unless you rejoin.",[
   {text:"Stay",style:"cancel"},
   {text:"Leave challenge",style:"destructive",onPress:async()=>{
    setBusy(true);try{const {error}=await client.rpc("leave_challenge",{challenge_id_input:challenge.id});if(error)throw error;Alert.alert("You left the challenge","Your history has been kept.",[{text:"Done",onPress:()=>router.replace("/(tabs)/crew")}]);}
    catch(e){Alert.alert("Could not leave challenge",e instanceof Error?e.message:"Please try again.");}finally{setBusy(false);}
   }}
  ]);
 };
 const end=()=>{
  const client=supabase;
  if(!challenge||!client)return;
  Alert.alert("End this challenge?", "This will stop new check-ins for every member. Existing history will remain visible.",[
   {text:"Cancel",style:"cancel"},
   {text:"End challenge",style:"destructive",onPress:async()=>{
    setBusy(true);try{const {error}=await client.rpc("end_challenge",{challenge_id_input:challenge.id});if(error)throw error;await load();Alert.alert("Challenge ended","The challenge is now closed to new check-ins.");}
    catch(e){Alert.alert("Could not end challenge",e instanceof Error?e.message:"Please try again.");}finally{setBusy(false);}
   }}
  ]);
 };
 const report=()=>router.push({pathname:"/report",params:{challengeId:id,name:challenge?.title||"challenge"}});
 const formatDate=(value:string)=>new Intl.DateTimeFormat("en",{day:"numeric",month:"long",year:"numeric",timeZone:"UTC"}).format(new Date(`${value}T12:00:00Z`));
 return <Screen>
  <View style={s.topBar}><Pressable onPress={()=>router.back()} style={s.back}><Ionicons name="chevron-back" size={20} color={colors.text}/><Text style={s.backText}>Back</Text></Pressable><View style={{flex:1}}/><Pressable onPress={report} style={s.iconButton}><Ionicons name="flag-outline" size={18} color={colors.muted}/></Pressable></View>
  {loading?<Card><ActivityIndicator color={colors.purple}/><Text style={s.body}>Loading challenge…</Text></Card>:error?<Card><Text style={s.cardTitle}>Challenge unavailable</Text><Text style={s.body}>{error}</Text><Pressable onPress={load} style={s.secondary}><Text style={s.link}>Try again</Text></Pressable></Card>:challenge?< >
   <View style={s.heading}><Text style={s.eyebrow}>{challenge.category.toUpperCase()} · {challenge.duration_days} DAYS</Text><Text style={s.title}>{challenge.title}</Text><Text style={s.body}>{challenge.description||"One small daily action, built together."}</Text></View>
   <Card><View style={s.statusRow}><View style={[s.statusDot,challenge.status!=="active"&&s.statusDotEnded]}/><Text style={s.statusText}>{challenge.status==="active"?"ACTIVE CHALLENGE":"CHALLENGE ENDED"}</Text><Text style={s.privateTag}><Ionicons name="lock-closed" size={11} color={colors.purpleLight}/> PRIVATE</Text></View>
    <Text style={s.sectionTitle}>Your daily action</Text><Text style={s.action}>{challenge.daily_action}</Text>
    <View style={s.metaRow}><View><Text style={s.metaLabel}>STARTED</Text><Text style={s.metaValue}>{formatDate(challenge.starts_on)}</Text></View><View><Text style={s.metaLabel}>DURATION</Text><Text style={s.metaValue}>{challenge.duration_days} days</Text></View><View><Text style={s.metaLabel}>CREW</Text><Text style={s.metaValue}>{activeMembers.length} {activeMembers.length===1?"person":"people"}</Text></View></View>
    {challenge.status==="active"&&isMember?<Pressable onPress={checkIn} disabled={busy||checkedToday} style={[s.primary,checkedToday&&s.done]}>{busy?<ActivityIndicator color="#171020"/>:<><Ionicons name={checkedToday?"checkmark-circle":"checkmark"} size={18} color={checkedToday?colors.green:"#171020"}/><Text style={[s.primaryText,checkedToday&&s.doneText]}>{checkedToday?"You checked in today":"Check in today"}</Text></>}</Pressable>:null}
    {challenge.status==="active"&&!isMember?<Text style={s.body}>You are not an active member of this private challenge. Ask a member for an invite code.</Text>:null}
   </Card>
   <View style={s.sectionRow}><Text style={s.sectionTitle}>Your crew</Text><Text style={s.metaLabel}>{activeMembers.length} MEMBERS</Text></View>
   <Card>{activeMembers.length===0?<Text style={s.body}>No active members.</Text>:activeMembers.map(member=>{const profile=Array.isArray(member.profiles)?member.profiles[0]:member.profiles;const count=checkins.filter(row=>row.user_id===member.user_id).length;return <View key={member.user_id} style={s.member}><View style={s.avatar}><Text style={s.avatarText}>{(profile?.display_name||"C").slice(0,1).toUpperCase()}</Text></View><View style={s.memberIdentity}><Text style={s.memberName}>{profile?.display_name||"Crew member"}{member.user_id===userId?" · You":""}</Text><Text style={s.memberMeta}>@{profile?.username||"member"} · {count} check-ins</Text></View>{member.role==="creator"?<Text style={s.creatorTag}>CREATOR</Text>:null}</View>;})}</Card>
   <View style={s.sectionRow}><Text style={s.sectionTitle}>Today in this crew</Text><Text style={s.metaLabel}>{checkedCount} CHECK-INS</Text></View>
   <Card><Text style={s.body}>Check-ins are self-reported. They show that a person marked their daily action complete, not independent proof of the activity.</Text><View style={s.progressTrack}><View style={[s.progressFill,{width:`${progress}%` as `${number}%`}]}/></View><Text style={s.progressCopy}>{checkedCount} of {activeMembers.length} active members checked in today.</Text></Card>
   {isMember&&challenge.status==="active"&&<Card><Text style={s.sectionTitle}>Challenge actions</Text><Pressable onPress={share} style={s.actionRow}><Ionicons name="person-add-outline" size={17} color={colors.purpleLight}/><Text style={s.actionText}>Invite someone</Text><Ionicons name="chevron-forward" size={17} color={colors.muted}/></Pressable>{isCreator?<Pressable onPress={end} style={s.dangerRow}><Ionicons name="stop-circle-outline" size={17} color="#E5A0A0"/><Text style={s.dangerText}>End challenge</Text></Pressable>:<Pressable onPress={leave} style={s.dangerRow}><Ionicons name="exit-outline" size={17} color="#E5A0A0"/><Text style={s.dangerText}>Leave challenge</Text></Pressable>}</Card>}
   {!isMember&&challenge.status==="active"?<Card><Pressable onPress={report} style={s.actionRow}><Ionicons name="flag-outline" size={17} color={colors.muted}/><Text style={s.actionText}>Report this challenge</Text><Ionicons name="chevron-forward" size={17} color={colors.muted}/></Pressable></Card>:null}
  </>:null}
 </Screen>;
}

const s=StyleSheet.create({topBar:{flexDirection:"row",alignItems:"center",minHeight:38},back:{flexDirection:"row",alignItems:"center",gap:3,paddingVertical:8},backText:{color:colors.muted,fontSize:12,fontWeight:"700"},iconButton:{width:36,height:36,borderRadius:12,alignItems:"center",justifyContent:"center",backgroundColor:colors.surface},heading:{gap:8,paddingVertical:7},eyebrow:{color:colors.purpleLight,fontSize:9,fontWeight:"900",letterSpacing:1.4},title:{color:colors.text,fontSize:31,fontWeight:"900",letterSpacing:-.8},body:{color:colors.muted,fontSize:12,lineHeight:19},cardTitle:{color:colors.text,fontSize:17,fontWeight:"900"},statusRow:{flexDirection:"row",alignItems:"center",gap:7},statusDot:{width:7,height:7,borderRadius:4,backgroundColor:colors.green},statusDotEnded:{backgroundColor:"#A49BAF"},statusText:{color:colors.muted,fontSize:8,fontWeight:"900",letterSpacing:1.2,flex:1},privateTag:{flexDirection:"row",alignItems:"center",gap:4,color:colors.purpleLight,fontSize:8,fontWeight:"900"},sectionTitle:{color:colors.text,fontSize:16,fontWeight:"900"},action:{color:colors.text,fontSize:18,lineHeight:25,fontWeight:"800"},metaRow:{flexDirection:"row",justifyContent:"space-between",paddingTop:11,borderTopWidth:1,borderTopColor:colors.border,marginTop:4},metaLabel:{color:colors.muted,fontSize:8,fontWeight:"900",letterSpacing:1},metaValue:{color:colors.text,fontSize:11,fontWeight:"700",marginTop:5},primary:{minHeight:50,borderRadius:14,backgroundColor:colors.purple,flexDirection:"row",alignItems:"center",justifyContent:"center",gap:8,marginTop:6},primaryText:{color:"#170F25",fontSize:13,fontWeight:"900"},done:{backgroundColor:"#1D3028"},doneText:{color:colors.green},sectionRow:{flexDirection:"row",alignItems:"center",justifyContent:"space-between"},member:{flexDirection:"row",alignItems:"center",gap:10,paddingVertical:9,borderBottomWidth:1,borderBottomColor:colors.border},avatar:{width:38,height:38,borderRadius:13,backgroundColor:"#302344",alignItems:"center",justifyContent:"center"},avatarText:{color:colors.purpleLight,fontWeight:"900",fontSize:14},memberIdentity:{flex:1},memberName:{color:colors.text,fontSize:12,fontWeight:"800"},memberMeta:{color:colors.muted,fontSize:9,marginTop:3},creatorTag:{color:colors.purpleLight,fontSize:8,fontWeight:"900",letterSpacing:.7},progressTrack:{height:7,backgroundColor:"#302A3D",borderRadius:99,overflow:"hidden",marginTop:14},progressFill:{height:7,backgroundColor:colors.purple,borderRadius:99},progressCopy:{color:colors.muted,fontSize:10,marginTop:7},actionRow:{flexDirection:"row",alignItems:"center",gap:10,minHeight:44},actionText:{color:colors.text,fontSize:12,fontWeight:"700",flex:1},dangerRow:{flexDirection:"row",alignItems:"center",gap:10,minHeight:44,borderTopWidth:1,borderTopColor:colors.border},dangerText:{color:"#E5A0A0",fontSize:12,fontWeight:"800"},secondary:{padding:10},link:{color:colors.purpleLight,fontWeight:"800"}});