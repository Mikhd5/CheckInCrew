import { useCallback, useState } from "react";
import { ActivityIndicator, Alert, Pressable, Share, StyleSheet, Text, TextInput, View } from "react-native";
import { useFocusEffect, router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { Screen, Card } from "../../src/components/Screen";
import { colors } from "../../src/design/tokens";
import { supabase } from "../../src/lib/supabase";
import { dateInTimeZone, syncProfileTimeZone } from "../../src/lib/dates";

type Challenge = { id:string; title:string; invite_code:string };
type OwnRow = { challenge_id:string; challenges:Challenge|Challenge[] };
type MemberRow = { challenge_id:string; user_id:string; profiles:{display_name:string;username:string}|{display_name:string;username:string}[] };
type CrewGroup = { challenge:Challenge; members:{id:string;name:string;username:string}[] };

export default function CrewScreen(){
 const [groups,setGroups]=useState<CrewGroup[]>([]);
 const [sent,setSent]=useState<string[]>([]);
 const [loading,setLoading]=useState(true);
 const [signedIn,setSignedIn]=useState(false);
 const [currentUserId,setCurrentUserId]=useState<string|null>(null);
 const [busy,setBusy]=useState<string|null>(null);
 const [error,setError]=useState("");
 const [inviteCode,setInviteCode]=useState("");
 const [joining,setJoining]=useState(false);
 const load=useCallback(async()=>{
  if(!supabase){setLoading(false);setError("Supabase is not configured.");return;}
  setLoading(true);setError("");
  try{
   const {data:userData,error:userError}=await supabase.auth.getUser();if(userError)throw userError;
   const user=userData.user;setSignedIn(Boolean(user));setCurrentUserId(user?.id||null);
   if(!user){setGroups([]);setLoading(false);return;}
   const timezone=await syncProfileTimeZone(user.id);
   const today=dateInTimeZone(timezone);
   const {data:ownData,error:ownError}=await supabase.from("challenge_members").select("challenge_id,challenges!inner(id,title,invite_code,status,is_community)").eq("user_id",user.id).is("left_at",null).eq("challenges.status","active").eq("challenges.is_community",false);
   if(ownError)throw ownError;
   const own=(ownData||[]) as unknown as OwnRow[];
   const challenges=own.map(row=>Array.isArray(row.challenges)?row.challenges[0]:row.challenges).filter((item):item is Challenge=>Boolean(item));
   if(!challenges.length){setGroups([]);setSent([]);return;}
   const ids=challenges.map(c=>c.id);
   const {data:memberData,error:memberError}=await supabase.from("challenge_members").select("challenge_id,user_id,profiles!inner(display_name,username)").in("challenge_id",ids).is("left_at",null);
   if(memberError)throw memberError;
   const rows=(memberData||[]) as unknown as MemberRow[];
   const mapped=challenges.map(challenge=>({challenge,members:rows.filter(row=>row.challenge_id===challenge.id).map(row=>{const p=Array.isArray(row.profiles)?row.profiles[0]:row.profiles;return {id:row.user_id,name:p?.display_name||"Crew member",username:p?.username||""};})}));
   setGroups(mapped);
   const {data:cheers,error:cheerError}=await supabase.from("kudos").select("to_user_id").eq("from_user_id",user.id).eq("local_date",today);
   if(cheerError)throw cheerError;
   setSent(Array.from(new Set((cheers||[]).map(item=>item.to_user_id))));
  }catch(e){setError(e instanceof Error?e.message:"Could not load your crew.");}
  finally{setLoading(false);}
 },[]);
 useFocusEffect(useCallback(()=>{void load();},[load]));
 const join=async()=>{
  const code=inviteCode.trim();
  if(!code)return Alert.alert("Add an invite code","Paste the private code shared by your friend.");
  if(!supabase)return;
  setJoining(true);
  try{
   const {data,error:userError}=await supabase.auth.getUser();
   if(userError)throw userError;
   if(!data.user){router.push("/auth");return;}
   const {error}=await supabase.rpc("join_challenge",{invite_code_input:code});
   if(error)throw error;
   setInviteCode("");await load();
   Alert.alert("You're in","The private challenge has been added to your crew.");
  }catch(e){Alert.alert("Couldn't join challenge",e instanceof Error?e.message:"Check the invite code and try again.");}
  finally{setJoining(false);}
 };
 const invite=async(challenge:Challenge)=>{
  try{await Share.share({message:`Join me on CheckInCrew for “${challenge.title}”. Use this private invite code: ${challenge.invite_code}`});}
  catch(e){Alert.alert("Couldn't share invite",e instanceof Error?e.message:"Please try again.");}
 };
 const manageMember=(member:{id:string;name:string},challengeId:string)=>{
  Alert.alert(member.name,"Choose how you would like to handle this account.",[
   {text:"Report",onPress:()=>router.push({pathname:"/report",params:{userId:member.id,challengeId,name:member.name}})},
   {text:"Block",style:"destructive",onPress:()=>Alert.alert("Block this account?", "They will no longer be able to interact with you in shared crew and Story spaces.",[
    {text:"Cancel",style:"cancel"},
    {text:"Block account",style:"destructive",onPress:async()=>{
     if(!supabase)return;
     try{
      const {data:userData,error:userError}=await supabase.auth.getUser();if(userError)throw userError;if(!userData.user)throw new Error("Please sign in again.");
      const {error}=await supabase.from("user_blocks").insert({blocker_id:userData.user.id,blocked_id:member.id});
      if(error&&error.code!=="23505")throw error;
      setGroups(current=>current.map(group=>({...group,members:group.members.filter(item=>item.id!==member.id)})));
      setSent(current=>current.filter(id=>id!==member.id));
      Alert.alert("Account blocked","You can manage blocked accounts in Profile → Privacy & Safety.");
     }catch(e){Alert.alert("Could not block account",e instanceof Error?e.message:"Please try again.");}
    }}
   ])},
   {text:"Cancel",style:"cancel"}
  ]);
 };
 const cheer=async(challengeId:string,recipientId:string)=>{
  if(!supabase)return;setBusy(recipientId);
  try{
   const {data,error:userError}=await supabase.auth.getUser();if(userError)throw userError;if(!data.user)throw new Error("Please sign in again.");
   const timezone=await syncProfileTimeZone(data.user.id);
   const {error}=await supabase.from("kudos").insert({challenge_id:challengeId,from_user_id:data.user.id,to_user_id:recipientId,local_date:dateInTimeZone(timezone)});
   if(error)throw error;
   setSent(current=>current.includes(recipientId)?current:[...current,recipientId]);
  }catch(e){Alert.alert("Couldn't send a cheer",e instanceof Error?e.message:"Please try again.");}
  finally{setBusy(null);}
 };
 return <Screen>
  <Text style={s.eyebrow}>BETTER, TOGETHER</Text><Text style={s.title}>Your crew</Text><Text style={s.subtitle}>The people who make showing up feel easier.</Text>
  {signedIn&&!loading&&<Card><Text style={s.cardEyebrow}>HAVE AN INVITE?</Text><Text style={s.cardTitle}>Join a friend's challenge</Text><Text style={s.body}>Paste the private invite code they shared with you.</Text><TextInput value={inviteCode} onChangeText={setInviteCode} autoCapitalize="none" autoCorrect={false} placeholder="Paste invite code" placeholderTextColor="#777080" style={s.inviteInput}/><Pressable onPress={join} disabled={joining} style={s.primary}>{joining?<ActivityIndicator color="#171020"/>:<Text style={s.primaryText}>Join challenge</Text>}</Pressable></Card>}
  {loading?<Card><ActivityIndicator color={colors.purple}/><Text style={s.body}>Finding your people…</Text></Card>:error?<Card><Text style={s.cardTitle}>Your crew couldn't load.</Text><Text style={s.body}>{error}</Text><Pressable onPress={load} style={s.secondary}><Text style={s.secondaryText}>Try again</Text></Pressable></Card>:!signedIn?<Card><Text style={s.cardTitle}>Your people are one sign-in away.</Text><Text style={s.body}>Sign in to create private challenges, invite friends and send a little encouragement.</Text><Pressable onPress={()=>router.push("/auth")} style={s.primary}><Text style={s.primaryText}>Sign in</Text></Pressable></Card>:groups.length===0?<Card><View style={s.emptyIcon}><Ionicons name="people-outline" size={23} color={colors.purpleLight}/></View><Text style={s.cardTitle}>Your crew starts with one challenge.</Text><Text style={s.body}>Create a private challenge, then invite the people you'd like beside you.</Text><Pressable onPress={()=>router.push("/create")} style={s.primary}><Text style={s.primaryText}>Create a challenge</Text><Ionicons name="arrow-forward" size={17} color="#171020"/></Pressable></Card>:groups.map(group=><Card key={group.challenge.id}>
   <View style={s.groupHead}><View style={{flex:1}}><Text style={s.cardEyebrow}>PRIVATE CHALLENGE</Text><Pressable onPress={()=>router.push({pathname:"/challenge/[id]",params:{id:group.challenge.id}})}><Text style={s.cardTitle}>{group.challenge.title}</Text><Text style={s.inviteText}>View details →</Text></Pressable></View><Pressable onPress={()=>invite(group.challenge)} style={s.invite}><Ionicons name="person-add-outline" size={15} color={colors.purpleLight}/><Text style={s.inviteText}>Invite</Text></Pressable></View>
   {group.members.map(member=><View key={member.id} style={s.member}><View style={s.avatar}><Text style={s.avatarText}>{member.name.slice(0,1).toUpperCase()}</Text></View><View style={s.memberInfo}><Text style={s.memberName}>{member.name}</Text><Text style={s.memberHandle}>@{member.username}</Text></View>{member.id===currentUserId?<Text style={s.youLabel}>YOU</Text>:<View style={s.memberActions}><Pressable onPress={()=>cheer(group.challenge.id,member.id)} disabled={busy===member.id||sent.includes(member.id)} style={[s.cheer,sent.includes(member.id)&&s.cheered]}>{busy===member.id?<ActivityIndicator size="small" color={colors.purpleLight}/>:<><Ionicons name={sent.includes(member.id)?"checkmark":"heart"} size={14} color={sent.includes(member.id)?colors.green:colors.purpleLight}/><Text style={[s.cheerText,sent.includes(member.id)&&{color:colors.green}]}>{sent.includes(member.id)?"Sent":"Cheer"}</Text></>}</Pressable><Pressable onPress={()=>manageMember(member,group.challenge.id)} style={s.more} hitSlop={6}><Ionicons name="ellipsis-horizontal" size={18} color={colors.muted}/></Pressable></View>}</View>)}
   <Text style={s.footerNote}>One cheer per person each day.</Text>
  </Card>)}
 </Screen>;
}
const s=StyleSheet.create({eyebrow:{color:colors.purpleLight,fontSize:10,fontWeight:"800",letterSpacing:1.3},title:{color:colors.text,fontSize:32,fontWeight:"900",letterSpacing:-1},subtitle:{color:colors.muted,fontSize:13,marginTop:-10},emptyIcon:{width:48,height:48,borderRadius:16,backgroundColor:"#302344",alignItems:"center",justifyContent:"center"},cardTitle:{color:colors.text,fontSize:18,fontWeight:"900"},body:{color:colors.muted,fontSize:13,lineHeight:20},primary:{minHeight:49,borderRadius:14,backgroundColor:colors.purple,flexDirection:"row",alignItems:"center",justifyContent:"center",gap:8,marginTop:8},primaryText:{color:"#171020",fontSize:13,fontWeight:"900"},secondary:{padding:9,alignItems:"center"},secondaryText:{color:colors.purpleLight,fontWeight:"800"},groupHead:{flexDirection:"row",alignItems:"center",gap:10},cardEyebrow:{color:colors.muted,fontSize:8,fontWeight:"900",letterSpacing:1.3,marginBottom:5},invite:{flexDirection:"row",alignItems:"center",gap:5,paddingHorizontal:11,paddingVertical:9,borderRadius:12,borderWidth:1,borderColor:colors.border},inviteText:{color:colors.purpleLight,fontSize:10,fontWeight:"800"},inviteInput:{height:47,borderWidth:1,borderColor:colors.border,borderRadius:12,backgroundColor:"#100D17",paddingHorizontal:13,color:colors.text,fontSize:13},member:{flexDirection:"row",alignItems:"center",gap:10,paddingTop:13},avatar:{width:38,height:38,borderRadius:13,backgroundColor:"#302344",alignItems:"center",justifyContent:"center"},avatarText:{color:colors.purpleLight,fontSize:14,fontWeight:"900"},memberInfo:{flex:1},memberName:{color:colors.text,fontSize:12,fontWeight:"800"},memberHandle:{color:colors.muted,fontSize:10,marginTop:2},cheer:{flexDirection:"row",alignItems:"center",gap:5,paddingHorizontal:12,paddingVertical:10,minHeight:42,borderRadius:12,backgroundColor:"#282039"},cheered:{backgroundColor:"#1D3028"},cheerText:{color:colors.purpleLight,fontSize:10,fontWeight:"800"},youLabel:{color:colors.muted,fontSize:9,fontWeight:"900",letterSpacing:1},memberActions:{flexDirection:"row",alignItems:"center",gap:3},more:{width:40,height:42,alignItems:"center",justifyContent:"center"},footerNote:{color:"#817A8D",fontSize:9,marginTop:12}});
