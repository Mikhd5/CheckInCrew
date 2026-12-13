import { useCallback, useState } from "react";
import { router, useFocusEffect } from "expo-router";
import { ActivityIndicator, Alert, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { Screen, Card } from "../../src/components/Screen";
import { colors } from "../../src/design/tokens";
import { supabase } from "../../src/lib/supabase";
import { dateInTimeZone, syncProfileTimeZone } from "../../src/lib/dates";
import { fetchCommunityStories, type Story } from "../../src/features/stories/api";

type Challenge = { id: string; title: string; daily_action: string; duration_days: number; starts_on: string; category: string };
type Membership = { challenge_id: string; challenges: Challenge | Challenge[] };

export default function TodayScreen() {
  const [challenges, setChallenges] = useState<Challenge[]>([]);
  const [checked, setChecked] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [signedIn, setSignedIn] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [stories, setStories] = useState<Story[]>([]);
  const [userId, setUserId] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!supabase) { setLoading(false); setLoadError("Connect the Supabase project to load your real challenges."); return; }
    setLoading(true); setLoadError("");
    try {
      const { data: userData, error: userError } = await supabase.auth.getUser();
      if (userError) throw userError;
      const user = userData.user;
      setSignedIn(Boolean(user));
      setUserId(user?.id || null);
      if (!user) { setChallenges([]); setChecked([]); setLoading(false); return; }
      const timezone = await syncProfileTimeZone(user.id);
      const today = dateInTimeZone(timezone);
      const { error: lifecycleError } = await supabase.rpc("complete_expired_challenges");
      if (lifecycleError) throw lifecycleError;
      try { setStories(await fetchCommunityStories()); } catch { setStories([]); }
      const { data, error } = await supabase.from("challenge_members")
        .select("challenge_id, challenges!inner(id,title,daily_action,duration_days,starts_on,category,status,is_community)")
        .eq("user_id", user.id).is("left_at", null).eq("challenges.status", "active").eq("challenges.is_community", false);
      if (error) throw error;
      const rows = (data || []) as unknown as Membership[];
      const items = rows.map((row) => Array.isArray(row.challenges) ? row.challenges[0] : row.challenges).filter((item): item is Challenge => Boolean(item));
      setChallenges(items);
      if (items.length) {
        const { data: checkins, error: checkinError } = await supabase.from("checkins").select("challenge_id")
          .eq("user_id", user.id).eq("local_date", today).in("challenge_id", items.map((item) => item.id));
        if (checkinError) throw checkinError;
        setChecked((checkins || []).map((item) => item.challenge_id));
      } else setChecked([]);
    } catch (e) { setLoadError(e instanceof Error ? e.message : "Could not load your challenges."); }
    finally { setLoading(false); }
  }, []);

  useFocusEffect(useCallback(() => { void load(); }, [load]));

  const checkIn = async (challenge: Challenge) => {
    if (!supabase) return;
    setBusyId(challenge.id);
    try {
      const { data, error: userError } = await supabase.auth.getUser();
      if (userError) throw userError;
      if (!data.user) { router.push("/auth"); return; }
      const timezone = await syncProfileTimeZone(data.user.id);
      const { error } = await supabase.from("checkins").insert({
        challenge_id: challenge.id, user_id: data.user.id, local_date: dateInTimeZone(timezone), timezone, note: "",
      });
      if (error) throw error;
      setChecked((current) => [...current, challenge.id]);
    } catch (e) {
      const message = e instanceof Error ? e.message : "Your check-in could not be saved.";
      if (/duplicate|unique/i.test(message) || /23505/.test(message)) setChecked((current) => current.includes(challenge.id) ? current : [...current, challenge.id]);
      else Alert.alert("Check-in not saved", message);
    } finally { setBusyId(null); }
  };

  const date = new Intl.DateTimeFormat("en", { weekday: "long", month: "long", day: "numeric" }).format(new Date());
  return <Screen>
    <View style={styles.header}>
      <View style={styles.brandLine}><View style={styles.brandMark}><Text style={styles.brandLetters}>cc</Text></View><Text style={styles.brand}>CHECKINCREW</Text></View>
      <Text style={styles.eyebrow}>{date.toUpperCase()}</Text><Text style={styles.title}>Show up today.</Text><Text style={styles.subtitle}>Small steps feel bigger together.</Text>
    </View>
    {signedIn && <View style={styles.storySection}>
      <View style={styles.storyHeader}><Text style={styles.sectionTitle}>Stories</Text><Pressable onPress={() => router.push("/stories")}><Text style={styles.storyLink}>View all</Text></Pressable></View>
      {stories.length === 0 ? <Pressable onPress={() => router.push("/stories")} style={styles.storyEmpty}><View style={styles.storyAdd}><Ionicons name="add" size={22} color={colors.purpleLight}/></View><View style={{flex:1}}><Text style={styles.storyEmptyTitle}>Share a moment</Text><Text style={styles.body}>Stories are a simple way to encourage your crew.</Text></View><Ionicons name="chevron-forward" size={18} color={colors.muted}/></Pressable> : <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.storyList}>
        {stories.slice(0,8).map((story) => <Pressable key={story.id} onPress={() => router.push({pathname:"/stories",params:{storyId:story.id}})} style={styles.storyItem}><View style={[styles.storyRing,story.author_id === userId ? styles.storyOwnRing : story.seen_by_me ? styles.storySeenRing : null]}><Image source={{uri:story.media_url}} style={styles.storyThumb} contentFit="cover"/></View><Text style={styles.storyName} numberOfLines={1}>{story.author_id===userId?"Your Story":story.author_name}</Text></Pressable>)}
        <Pressable onPress={() => router.push("/stories")} style={styles.storyItem}><View style={styles.storyAdd}><Ionicons name="add" size={22} color={colors.purpleLight}/></View><Text style={styles.storyName}>Add Story</Text></Pressable>
      </ScrollView>}
    </View>}
    {loading ? <Card><ActivityIndicator color={colors.purple}/><Text style={styles.body}>Loading your crew progress…</Text></Card> : loadError ? <Card><Text style={styles.emptyTitle}>We couldn't load your progress.</Text><Text style={styles.body}>{loadError}</Text><Pressable onPress={load} style={styles.secondary}><Text style={styles.secondaryText}>Try again</Text></Pressable></Card> : !signedIn ? <Card>
      <View style={styles.cardTop}><Text style={styles.cardLabel}>YOUR NEXT SMALL WIN</Text><Ionicons name="sparkles" size={18} color={colors.yellow}/></View>
      <Text style={styles.heroTitle}>A good habit is easier with your people.</Text><Text style={styles.body}>Sign in to keep your progress, or explore challenge ideas before creating an account.</Text>
      <Pressable onPress={() => router.push("/auth")} style={styles.primary}><Text style={styles.primaryText}>Sign in or create account</Text><Ionicons name="arrow-forward" size={18} color="#170F25"/></Pressable>
      <Pressable onPress={() => router.push("/explore")} style={styles.secondary}><Text style={styles.secondaryText}>Explore challenges</Text></Pressable>
    </Card> : challenges.length === 0 ? <Card>
      <View style={styles.cardTop}><Text style={styles.cardLabel}>YOUR NEXT SMALL WIN</Text><Ionicons name="sparkles" size={18} color={colors.yellow}/></View>
      <Text style={styles.heroTitle}>Start with one thing you want to show up for.</Text><Text style={styles.body}>Choose a manageable daily action. Invite your people when you're ready.</Text>
      <Pressable onPress={() => router.push("/explore")} style={styles.primary}><Text style={styles.primaryText}>Explore challenges</Text><Ionicons name="arrow-forward" size={18} color="#170F25"/></Pressable>
      <Pressable onPress={() => router.push("/create")} style={styles.secondary}><Ionicons name="add" size={17} color={colors.purpleLight}/><Text style={styles.secondaryText}>Create your own challenge</Text></Pressable>
    </Card> : <>
      <View style={styles.sectionHeader}><Text style={styles.sectionTitle}>Your challenges</Text><Text style={styles.sectionMeta}>{challenges.length} ACTIVE</Text></View>
      {challenges.map((challenge) => {
        const done = checked.includes(challenge.id);
        return <Card key={challenge.id}>
          <View style={styles.cardTop}><Text style={styles.cardLabel}>{challenge.category.toUpperCase()} · {challenge.duration_days} DAYS</Text><View style={[styles.status, done && styles.statusDone]}><Text style={[styles.statusText, done && styles.statusDoneText]}>{done ? "DONE TODAY" : "IN PROGRESS"}</Text></View></View>
          <Pressable onPress={() => router.push({pathname:"/challenge/[id]",params:{id:challenge.id}})}><Text style={styles.heroTitle}>{challenge.title}</Text><Text style={styles.body}>{challenge.daily_action}</Text><Text style={styles.storyLink}>View challenge details →</Text></Pressable>
          <Pressable onPress={() => checkIn(challenge)} disabled={done || busyId === challenge.id} style={[styles.primary, done && styles.doneButton]}>
            {busyId === challenge.id ? <ActivityIndicator color="#171020"/> : <><Ionicons name={done ? "checkmark-circle" : "checkmark"} size={18} color={done ? colors.green : "#170F25"}/><Text style={[styles.primaryText, done && styles.doneText]}>{done ? "Checked in for today" : "Check in today"}</Text></>}
          </Pressable>
        </Card>;
      })}
      <Pressable onPress={() => router.push("/explore")} style={styles.secondary}><Ionicons name="add" size={17} color={colors.purpleLight}/><Text style={styles.secondaryText}>Find another challenge</Text></Pressable>
    </>}
    <View style={styles.footer}><Ionicons name="people-outline" size={18} color={colors.purpleLight}/><Text style={styles.footerText}>A little encouragement goes a long way.</Text></View>
  </Screen>;
}

const styles=StyleSheet.create({
 storySection:{gap:10},storyHeader:{flexDirection:"row",alignItems:"center",justifyContent:"space-between"},storyLink:{color:colors.purpleLight,fontSize:10,fontWeight:"800",marginTop:5},
 storyEmpty:{flexDirection:"row",alignItems:"center",gap:12,backgroundColor:colors.surface,borderWidth:1,borderColor:colors.border,borderRadius:17,padding:13},storyAdd:{width:54,height:54,borderRadius:19,borderWidth:1.5,borderColor:colors.purple,borderStyle:"dashed",alignItems:"center",justifyContent:"center",backgroundColor:"#211A30"},storyEmptyTitle:{color:colors.text,fontSize:13,fontWeight:"900"},
 storyList:{gap:13},storyItem:{width:68,alignItems:"center",gap:5},storyRing:{width:64,height:64,borderRadius:22,borderWidth:2,borderColor:colors.purple,padding:3},storyOwnRing:{borderColor:colors.yellow},storySeenRing:{borderColor:"#5D566A"},storyThumb:{width:"100%",height:"100%",borderRadius:17,backgroundColor:"#302344"},storyName:{color:colors.text,fontSize:9,fontWeight:"700",maxWidth:68,textAlign:"center"},emptyTitle:{color:colors.text,fontSize:17,fontWeight:"900"},
 header:{gap:7,marginBottom:8},brandLine:{flexDirection:"row",alignItems:"center",gap:9,marginBottom:15},brandMark:{width:29,height:29,borderRadius:10,backgroundColor:"#302344",alignItems:"center",justifyContent:"center"},brandLetters:{color:colors.purpleLight,fontSize:13,fontWeight:"900"},brand:{color:"#AFA5BF",fontSize:9,fontWeight:"900",letterSpacing:1.6},eyebrow:{color:colors.purpleLight,fontSize:10,fontWeight:"900",letterSpacing:1.4},title:{color:colors.text,fontSize:34,fontWeight:"900",letterSpacing:-1.3},subtitle:{color:colors.muted,fontSize:14},
 cardTop:{flexDirection:"row",justifyContent:"space-between",alignItems:"center"},cardLabel:{color:colors.muted,fontSize:9,fontWeight:"900",letterSpacing:1.2},heroTitle:{color:colors.text,fontSize:24,lineHeight:29,fontWeight:"900",letterSpacing:-.6},body:{color:colors.muted,fontSize:13,lineHeight:20},
 primary:{minHeight:52,borderRadius:15,backgroundColor:colors.purple,flexDirection:"row",alignItems:"center",justifyContent:"center",gap:9,marginTop:8},primaryText:{color:"#170F25",fontSize:13,fontWeight:"900"},doneButton:{backgroundColor:"#1D3028"},doneText:{color:colors.green},
 secondary:{minHeight:43,flexDirection:"row",alignItems:"center",justifyContent:"center",gap:6},secondaryText:{color:colors.purpleLight,fontSize:12,fontWeight:"800"},sectionHeader:{flexDirection:"row",alignItems:"center",justifyContent:"space-between"},sectionTitle:{color:colors.text,fontSize:19,fontWeight:"900"},sectionMeta:{color:"#827A91",fontSize:8,fontWeight:"900",letterSpacing:1},
 status:{paddingHorizontal:8,paddingVertical:5,borderRadius:99,backgroundColor:"#302344"},statusDone:{backgroundColor:"#1D3028"},statusText:{color:"#D9C3FF",fontSize:8,fontWeight:"900"},statusDoneText:{color:colors.green},footer:{flexDirection:"row",alignItems:"center",justifyContent:"center",gap:8,paddingVertical:9},footerText:{color:colors.muted,fontSize:11,fontWeight:"700"}
});
