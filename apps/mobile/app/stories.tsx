import { useCallback, useEffect, useState } from "react";
import { Alert, ActivityIndicator, Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { router, useFocusEffect, useLocalSearchParams } from "expo-router";
import { Image } from "expo-image";
import * as ImagePicker from "expo-image-picker";
import { Ionicons } from "@expo/vector-icons";
import { Screen, Card } from "../src/components/Screen";
import { colors } from "../src/design/tokens";
import { supabase } from "../src/lib/supabase";
import { deleteStory, fetchCommunityStories, markStorySeen, publishStory, reactToStory, type Story } from "../src/features/stories/api";

type ChallengeOption = { id: string; title: string };

export default function StoriesScreen() {
  const { storyId } = useLocalSearchParams<{ storyId?: string }>();
  const [stories, setStories] = useState<Story[]>([]);
  const [userId, setUserId] = useState<string | null>(null);
  const [challengeOptions, setChallengeOptions] = useState<ChallengeOption[]>([]);
  const [selectedChallengeId, setSelectedChallengeId] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [caption, setCaption] = useState("");
  const [composerOpen, setComposerOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const load = useCallback(async () => {
    if (!supabase) { setLoading(false); setError("Supabase is not configured."); return; }
    setLoading(true); setError("");
    try {
      const { data: userData, error: userError } = await supabase.auth.getUser();
      if (userError) throw userError;
      const user = userData.user;
      setUserId(user?.id || null);
      if (!user) {
        setChallengeOptions([]);
        setStories([]);
        setLoading(false);
        return;
      }
      const { data: membershipRows, error: challengeError } = await supabase.from("challenge_members")
        .select("challenge_id,challenges!inner(id,title,is_community,status)")
        .eq("user_id", user.id)
        .is("left_at", null)
        .eq("challenges.status", "active")
        .eq("challenges.is_community", false);
      if (challengeError) throw challengeError;
      const options = (membershipRows || []).map((row: any) => {
        const challenge = Array.isArray(row.challenges) ? row.challenges[0] : row.challenges;
        return challenge ? { id: challenge.id as string, title: challenge.title as string } : null;
      }).filter((item): item is ChallengeOption => Boolean(item));
      setChallengeOptions(options);
      setSelectedChallengeId((current) => current && options.some((item) => item.id === current)
        ? current
        : options.length === 1 ? options[0].id : "");
      setStories(await fetchCommunityStories());
    } catch (e) { setError(e instanceof Error ? e.message : "Could not load Stories."); }
    finally { setLoading(false); }
  }, []);
  useFocusEffect(useCallback(() => { void load(); }, [load]));
  useEffect(() => {
    const client = supabase;
    if (!client || !userId) return;
    const channel = client.channel("checkincrew-native-stories")
      .on("postgres_changes", { event: "*", schema: "public", table: "stories" }, () => { void load(); })
      .on("postgres_changes", { event: "*", schema: "public", table: "story_reactions" }, () => { void load(); })
      .subscribe();
    return () => { void client.removeChannel(channel); };
  }, [load, userId]);
  const openPicker = async (source: "camera" | "library") => {
    try {
      const permission = source === "camera" ? await ImagePicker.requestCameraPermissionsAsync() : await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) { Alert.alert("Permission needed", source === "camera" ? "Allow camera access to take a Story photo." : "Allow photo access to choose a Story photo."); return; }
      const result = source === "camera"
        ? await ImagePicker.launchCameraAsync({ mediaTypes: ["images"], allowsEditing: true, aspect: [9, 16], quality: 0.85 })
        : await ImagePicker.launchImageLibraryAsync({ mediaTypes: ["images"], allowsEditing: true, aspect: [9, 16], quality: 0.85 });
      if (!result.canceled && result.assets[0]?.uri) { setPhotoUri(result.assets[0].uri); setCaption(""); if (challengeOptions.length === 1) setSelectedChallengeId(challengeOptions[0].id); setComposerOpen(true); }
    } catch (e) { Alert.alert("Could not open photos", e instanceof Error ? e.message : "Please try again."); }
  };
  const addStory = () => {
    if (!userId) { router.push("/auth"); return; }
    if (challengeOptions.length === 0) {
      Alert.alert("Join a challenge first", "Stories are shared inside a private crew. Create or join a challenge before posting a Story.", [
        { text: "Not now", style: "cancel" },
        { text: "Explore challenges", onPress: () => router.push("/(tabs)/explore") },
      ]);
      return;
    }
    Alert.alert("Add a Story", "Choose a photo to share with one of your private crews.", [
    { text: "Take a photo", onPress: () => { void openPicker("camera"); } },
    { text: "Choose from library", onPress: () => { void openPicker("library"); } },
    { text: "Cancel", style: "cancel" },
    ]);
  };
  const postStory = async () => {
    if (!photoUri) return;
    if (!selectedChallengeId) { Alert.alert("Choose a private crew", "Select the challenge whose members can see this Story."); return; }
    setBusy(true);
    try { await publishStory(photoUri, caption, selectedChallengeId); setComposerOpen(false); setPhotoUri(null); setCaption(""); await load(); Alert.alert("Story shared", "Your moment is now available to members of the selected private challenge for 24 hours."); }
    catch (e) { Alert.alert("Story not shared", e instanceof Error ? e.message : "Please try again."); }
    finally { setBusy(false); }
  };
  const currentStory = activeIndex === null ? null : stories[activeIndex] || null;
  const openStory = async (index: number) => {
    setActiveIndex(index);
    const item = stories[index];
    if (item && item.author_id !== userId && !item.seen_by_me) {
      try {
        await markStorySeen(item.id);
        setStories((current) => current.map((story) => story.id === item.id ? { ...story, seen_by_me: true } : story));
      } catch { /* View failure must not block playback. */ }
    }
  };
  useEffect(() => {
    if (!storyId || loading || activeIndex !== null) return;
    const index = stories.findIndex((story) => story.id === storyId);
    if (index >= 0) void openStory(index);
  }, [storyId, stories, loading, activeIndex]);
  const moveStory = async (direction: -1 | 1) => {
    if (activeIndex === null) return;
    const next = activeIndex + direction;
    if (next < 0 || next >= stories.length) { setActiveIndex(null); return; }
    setActiveIndex(next);
    const item = stories[next];
    if (item && item.author_id !== userId && !item.seen_by_me) {
      try {
        await markStorySeen(item.id);
        setStories((current) => current.map((story) => story.id === item.id ? { ...story, seen_by_me: true } : story));
      } catch { /* View tracking does not block playback. */ }
    }
  };
  useEffect(() => {
    if (activeIndex === null || !currentStory) return;
    const timer = setTimeout(() => { void moveStory(1); }, 5000);
    return () => clearTimeout(timer);
  }, [activeIndex, stories.length]);

  const manageStoryAuthor = (story: Story) => {
    Alert.alert(story.author_name, "Choose an action for this account.", [
      { text: "Report Story", onPress: () => Alert.alert("Report this Story?", "This report will be sent for review.", [
        { text: "Cancel", style: "cancel" },
        { text: "Report", style: "destructive", onPress: async () => {
          try {
            const { data: userData, error: userError } = await supabase!.auth.getUser();
            if (userError) throw userError;
            if (!userData.user) throw new Error("Please sign in again.");
            const { error } = await supabase!.from("reports").insert({
              reporter_id: userData.user.id,
              reported_user_id: story.author_id,
              reason: "Inappropriate content",
              details: `Story ID: ${story.id}`,
            });
            if (error) throw error;
            Alert.alert("Report submitted", "Thank you. The report has been recorded for review.");
          } catch (e) { Alert.alert("Could not submit report", e instanceof Error ? e.message : "Please try again."); }
        } },
      ]) },
      { text: "Block account", style: "destructive", onPress: () => Alert.alert("Block this account?", "Their Stories and crew content will be hidden from you.", [
        { text: "Cancel", style: "cancel" },
        { text: "Block", style: "destructive", onPress: async () => {
          try {
            const { data: userData, error: userError } = await supabase!.auth.getUser();
            if (userError) throw userError;
            if (!userData.user) throw new Error("Please sign in again.");
            const { error } = await supabase!.from("user_blocks").insert({ blocker_id: userData.user.id, blocked_id: story.author_id });
            if (error && error.code !== "23505") throw error;
            setStories((items) => items.filter((item) => item.author_id !== story.author_id));
            setActiveIndex(null);
            Alert.alert("Account blocked", "You can manage blocked accounts in Profile → Privacy & Safety.");
          } catch (e) { Alert.alert("Could not block account", e instanceof Error ? e.message : "Please try again."); }
        } },
      ]) },
      { text: "Cancel", style: "cancel" },
    ]);
  };

  const sendReaction = async (reaction: "heart" | "fire" | "muscle" | "clap") => {
    if (!currentStory || currentStory.author_id === userId) return;
    try {
      const previous = await reactToStory(currentStory.id, reaction);
      setStories((items) => items.map((story) => {
        if (story.id !== currentStory.id) return story;
        const counts = { ...story.reaction_counts };
        if (previous !== reaction) {
          if (previous) counts[previous] = Math.max(0, counts[previous] - 1);
          counts[reaction] = counts[reaction] + 1;
        }
        return { ...story, my_reaction: reaction, reaction_counts: counts };
      }));
    } catch (e) { Alert.alert("Could not send reaction", e instanceof Error ? e.message : "Please try again."); }
  };
  const remove = () => {
    if (!currentStory) return;
    Alert.alert("Delete this Story?", "This removes the photo and Story from the community feed.", [
      { text: "Cancel", style: "cancel" },
      { text: "Delete", style: "destructive", onPress: async () => {
        try { await deleteStory(currentStory.id); setStories((items) => items.filter((item) => item.id !== currentStory.id)); setActiveIndex(null); }
        catch (e) { Alert.alert("Could not delete Story", e instanceof Error ? e.message : "Please try again."); }
      } },
    ]);
  };
  const remainingLabel = (expiresAt: string) => { const hours = Math.max(0, Math.ceil((new Date(expiresAt).getTime() - Date.now()) / 3600000)); return hours <= 1 ? "Less than 1 hour left" : `${hours} hours left`; };

  return <Screen>
    <View style={s.topRow}><View style={{ flex: 1 }}><Text style={s.eyebrow}>LITTLE MOMENTS, SHARED</Text><Text style={s.title}>Stories</Text><Text style={s.subtitle}>A glimpse of the people showing up.</Text></View><Pressable onPress={addStory} style={s.addButton}><Ionicons name="camera-outline" size={18} color="#170F25"/><Text style={s.addButtonText}>Add</Text></Pressable></View>
    <Card>
      <View style={s.railHead}><Text style={s.sectionTitle}>Your private crews</Text><Text style={s.railMeta}>24 HOURS</Text></View>
      {loading ? <ActivityIndicator color={colors.purple}/> : error ? <><Text style={s.body}>{error}</Text><Pressable onPress={load} style={s.tryAgain}><Text style={s.link}>Try again</Text></Pressable></> : !userId ? <><Text style={s.body}>Sign in to share moments and see Stories from your community.</Text><Pressable onPress={() => router.push("/auth")} style={s.primary}><Text style={s.primaryText}>Sign in</Text></Pressable></> : stories.length === 0 ? <><Text style={s.body}>No Stories yet in your crews. Share a small moment with one of the people in your challenges.</Text><Pressable onPress={addStory} style={s.emptyAction}><Ionicons name="add-circle-outline" size={17} color={colors.purpleLight}/><Text style={s.link}>Add the first Story</Text></Pressable></> : <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.rail}>
        {stories.map((story, index) => <Pressable key={story.id} onPress={() => { void openStory(index); }} style={s.storyBubble}>
          <View style={[s.ring, story.author_id === userId ? s.ownRing : story.seen_by_me ? s.seenRing : null]}><Image source={{ uri: story.media_url }} style={s.avatarImage} contentFit="cover"/></View>
          <Text style={s.storyName} numberOfLines={1}>{story.author_id === userId ? "Your Story" : story.author_name}</Text>
        </Pressable>)}
      </ScrollView>}
    </Card>
    <Card><View style={s.infoRow}><Ionicons name="time-outline" size={17} color={colors.purpleLight}/><Text style={s.body}>Stories disappear from the feed after 24 hours. Only active members of the selected private challenge can see each Story.</Text></View></Card>
    <Modal visible={composerOpen} animationType="slide" presentationStyle="fullScreen" onRequestClose={() => setComposerOpen(false)}>
      <ScrollView style={s.modalScreen} contentContainerStyle={s.modalContent} keyboardShouldPersistTaps="handled">
        <View style={s.modalHeader}><Pressable onPress={() => setComposerOpen(false)} hitSlop={12}><Ionicons name="close" size={25} color={colors.text}/></Pressable><Text style={s.modalTitle}>New Story</Text><View style={{ width: 25 }}/></View>
        {photoUri ? <Image source={{ uri: photoUri }} style={s.previewPhoto} contentFit="cover"/> : null}
        <View style={s.challengePicker}>
          <Text style={s.label}>SHARE WITH A PRIVATE CREW</Text>
          <View style={s.challengeChoices}>
            {challengeOptions.map((item) => <Pressable key={item.id} onPress={() => setSelectedChallengeId(item.id)} style={[s.challengeChoice, selectedChallengeId === item.id && s.challengeChoiceActive]}>
              <Text numberOfLines={1} style={[s.challengeChoiceText, selectedChallengeId === item.id && s.challengeChoiceTextActive]}>{item.title}</Text>
              {selectedChallengeId === item.id ? <Ionicons name="checkmark-circle" size={16} color={colors.purpleLight}/> : null}
            </Pressable>)}
          </View>
          {challengeOptions.length === 0 ? <Text style={s.privacyNote}>Join or create a private challenge before sharing a Story.</Text> : null}
        </View>
        <View style={s.captionWrap}><Text style={s.label}>ADD A CAPTION · OPTIONAL</Text><TextInput value={caption} onChangeText={setCaption} maxLength={120} placeholder="A small moment from today…" placeholderTextColor="#817A8D" style={s.captionInput}/><Text style={s.counter}>{caption.length}/120</Text></View>
        <Pressable onPress={postStory} disabled={busy || !photoUri || !selectedChallengeId} style={[s.primary,s.postButton]}>{busy ? <ActivityIndicator color="#170F25"/> : <><Text style={s.primaryText}>Share Story</Text><Ionicons name="arrow-up" size={17} color="#170F25"/></>}</Pressable>
        <Text style={s.privacyNote}>Your photo is stored privately and is visible only to active members of the selected challenge. It expires after 24 hours.</Text>
      </ScrollView>
    </Modal>
    <Modal visible={Boolean(currentStory)} animationType="fade" presentationStyle="fullScreen" onRequestClose={() => setActiveIndex(null)}>
      {currentStory ? <View style={s.viewer}>
        <Image source={{ uri: currentStory.media_url }} style={s.viewerPhoto} contentFit="cover"/>
        <View style={s.viewerShade}/>
        <View style={s.progressTrack}>{stories.map((story, index) => <View key={story.id} style={[s.progressSegment,index <= (activeIndex || 0) ? s.progressActive : null]}/>)}</View>
        <View style={s.viewerHeader}><View style={s.viewerAvatar}><Text style={s.viewerInitial}>{currentStory.author_name.slice(0,1).toUpperCase()}</Text></View><View style={s.viewerIdentity}><Text style={s.viewerName}>{currentStory.author_name}</Text><Text style={s.viewerMeta}>{remainingLabel(currentStory.expires_at)}</Text></View>
          {currentStory.author_id === userId ? <Pressable onPress={remove} style={s.viewerIcon} hitSlop={10}><Ionicons name="trash-outline" size={20} color="#fff"/></Pressable> : <Pressable onPress={() => manageStoryAuthor(currentStory)} style={s.viewerIcon} hitSlop={10}><Ionicons name="ellipsis-horizontal" size={21} color="#fff"/></Pressable>}
          <Pressable onPress={() => setActiveIndex(null)} style={s.viewerIcon} hitSlop={10}><Ionicons name="close" size={24} color="#fff"/></Pressable>
        </View>
        <View style={s.viewerCaption}><Text style={s.viewerCaptionText}>{currentStory.caption || "A little moment from today."}</Text><Text style={s.viewerHandle}>@{currentStory.username}</Text><Text style={s.viewerCrew}>{currentStory.challenge_title}</Text></View>
        <View style={s.viewerActions}><Pressable onPress={() => { void moveStory(-1); }} style={s.viewerNav} hitSlop={10}><Ionicons name="chevron-back" size={22} color="#fff"/></Pressable><View style={s.reactions}>
            {currentStory.author_id === userId ? <Text style={s.ownerOnly}>YOUR STORY</Text> : (["heart","fire","muscle","clap"] as const).map((reaction) => <Pressable key={reaction} onPress={() => { void sendReaction(reaction); }} style={[s.reaction,currentStory.my_reaction===reaction&&s.reactionSelected]} hitSlop={6}>
              <Text style={s.reactionText}>{reaction==="heart"?"❤️":reaction==="fire"?"🔥":reaction==="muscle"?"💪":"👏"}</Text>
              <Text style={s.reactionCount}>{currentStory.reaction_counts[reaction]||""}</Text>
            </Pressable>)}
          </View><Pressable onPress={() => { void moveStory(1); }} style={s.viewerNav}><Ionicons name="chevron-forward" size={22} color="#fff"/></Pressable></View>
      </View> : null}
    </Modal>
  </Screen>;
}

const s=StyleSheet.create({
 topRow:{flexDirection:"row",alignItems:"center",gap:12},eyebrow:{color:colors.purpleLight,fontSize:9,fontWeight:"900",letterSpacing:1.5},title:{color:colors.text,fontSize:31,fontWeight:"900",letterSpacing:-1},subtitle:{color:colors.muted,fontSize:12,marginTop:4},
 addButton:{height:42,paddingHorizontal:14,borderRadius:13,backgroundColor:colors.purple,flexDirection:"row",alignItems:"center",gap:6},addButtonText:{color:"#170F25",fontSize:12,fontWeight:"900"},railHead:{flexDirection:"row",alignItems:"center",justifyContent:"space-between"},sectionTitle:{color:colors.text,fontSize:15,fontWeight:"900"},railMeta:{color:colors.muted,fontSize:8,fontWeight:"900",letterSpacing:1.3},body:{color:colors.muted,fontSize:12,lineHeight:19},rail:{gap:14,paddingVertical:7},storyBubble:{width:70,alignItems:"center",gap:6},ring:{width:64,height:64,borderRadius:22,borderWidth:2,borderColor:colors.purple,padding:3},ownRing:{borderColor:colors.yellow},seenRing:{borderColor:"#5D566A"},avatarImage:{width:"100%",height:"100%",borderRadius:17,backgroundColor:"#302344"},storyName:{color:colors.text,fontSize:9,fontWeight:"700",maxWidth:70},
 tryAgain:{paddingTop:8},link:{color:colors.purpleLight,fontSize:12,fontWeight:"800"},emptyAction:{flexDirection:"row",alignItems:"center",gap:7,paddingTop:10},primary:{minHeight:49,borderRadius:14,backgroundColor:colors.purple,flexDirection:"row",alignItems:"center",justifyContent:"center",gap:8,marginTop:8},primaryText:{color:"#170F25",fontSize:13,fontWeight:"900"},infoRow:{flexDirection:"row",gap:10,alignItems:"center"},
 modalScreen:{flex:1,backgroundColor:colors.background},modalContent:{flexGrow:1,paddingHorizontal:22,paddingTop:55,paddingBottom:30},challengePicker:{marginTop:16,gap:9},challengeChoices:{gap:7},challengeChoice:{minHeight:42,paddingHorizontal:12,borderRadius:12,borderWidth:1,borderColor:colors.border,backgroundColor:"#100D17",flexDirection:"row",alignItems:"center",justifyContent:"space-between"},challengeChoiceActive:{borderColor:colors.purple,backgroundColor:"#302344"},challengeChoiceText:{color:colors.muted,fontSize:11,fontWeight:"700",flex:1},challengeChoiceTextActive:{color:"#E5D8FF"},modalHeader:{height:45,flexDirection:"row",alignItems:"center",justifyContent:"space-between"},modalTitle:{color:colors.text,fontSize:16,fontWeight:"900"},previewPhoto:{width:"100%",height:280,borderRadius:22,marginTop:16},captionWrap:{marginTop:18},label:{color:colors.muted,fontSize:9,fontWeight:"900",letterSpacing:1.2,marginBottom:8},captionInput:{minHeight:48,borderWidth:1,borderColor:colors.border,borderRadius:13,paddingHorizontal:13,color:colors.text,backgroundColor:"#100D17"},counter:{color:colors.muted,fontSize:9,textAlign:"right",marginTop:5},postButton:{marginTop:16},privacyNote:{color:colors.muted,fontSize:10,lineHeight:16,textAlign:"center",marginTop:12},
 viewer:{flex:1,backgroundColor:"#09070D",justifyContent:"space-between",paddingTop:57,paddingBottom:34},viewerPhoto:{...StyleSheet.absoluteFill},viewerShade:{...StyleSheet.absoluteFill,backgroundColor:"rgba(4,3,7,0.27)"},progressTrack:{position:"absolute",top:48,left:16,right:16,flexDirection:"row",gap:4},progressSegment:{height:3,flex:1,borderRadius:2,backgroundColor:"rgba(255,255,255,.35)"},progressActive:{backgroundColor:"#fff"},
 viewerHeader:{flexDirection:"row",alignItems:"center",gap:9,paddingHorizontal:16,paddingTop:12},viewerAvatar:{width:36,height:36,borderRadius:13,backgroundColor:"#49335F",alignItems:"center",justifyContent:"center",borderWidth:1,borderColor:"rgba(255,255,255,.6)"},viewerInitial:{color:"#fff",fontWeight:"900"},viewerIdentity:{flex:1},viewerName:{color:"#fff",fontSize:12,fontWeight:"900"},viewerMeta:{color:"rgba(255,255,255,.75)",fontSize:9,marginTop:3},viewerIcon:{width:35,height:35,alignItems:"center",justifyContent:"center"},
 viewerCaption:{paddingHorizontal:20,marginBottom:20},viewerCaptionText:{color:"#fff",fontSize:19,fontWeight:"800",textShadowColor:"rgba(0,0,0,.4)",textShadowRadius:10},viewerHandle:{color:"rgba(255,255,255,.78)",fontSize:11,marginTop:7},viewerCrew:{color:"#D9C3FF",fontSize:10,fontWeight:"800",marginTop:6},viewerActions:{flexDirection:"row",alignItems:"center",justifyContent:"space-between",paddingHorizontal:13},viewerNav:{width:36,height:42,alignItems:"center",justifyContent:"center"},reactions:{flexDirection:"row",gap:12},reaction:{minWidth:50,height:48,paddingHorizontal:7,borderRadius:16,backgroundColor:"rgba(14,10,20,.62)",alignItems:"center",justifyContent:"center",borderWidth:1,borderColor:"rgba(255,255,255,.14)",flexDirection:"row",gap:3},reactionSelected:{backgroundColor:"rgba(155,109,255,.38)",borderColor:"#C4A5FF"},reactionText:{fontSize:18},reactionCount:{color:"#fff",fontSize:9,fontWeight:"900"},ownerOnly:{color:"rgba(255,255,255,.82)",fontSize:9,fontWeight:"900",letterSpacing:1.2,paddingHorizontal:12,paddingVertical:10,borderRadius:99,backgroundColor:"rgba(14,10,20,.62)"}
});