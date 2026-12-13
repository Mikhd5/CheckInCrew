import { router } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Screen, Card } from "../../src/components/Screen";
import { colors } from "../../src/design/tokens";

export default function TodayScreen() {
  const date = new Intl.DateTimeFormat("en", { weekday: "long", month: "long", day: "numeric" }).format(new Date());
  return <Screen>
    <View style={styles.header}>
      <View style={styles.brandLine}><View style={styles.brandMark}><Text style={styles.brandLetters}>cc</Text></View><Text style={styles.brand}>CHECKINCREW</Text></View>
      <Text style={styles.eyebrow}>{date.toUpperCase()}</Text>
      <Text style={styles.title}>Show up today.</Text>
      <Text style={styles.subtitle}>Small steps feel bigger together.</Text>
    </View>
    <Card>
      <View style={styles.cardTop}><Text style={styles.cardLabel}>YOUR NEXT SMALL WIN</Text><View style={styles.spark}><Ionicons name="sparkles" size={14} color="#1B1428"/></View></View>
      <Text style={styles.heroTitle}>Your story starts with one challenge.</Text>
      <Text style={styles.body}>Choose something meaningful and manageable. You can build a private crew around it whenever you're ready.</Text>
      <Pressable onPress={()=>router.push("/explore")} style={styles.primary}><Text style={styles.primaryText}>Explore challenges</Text><Ionicons name="arrow-forward" size={18} color="#170F25"/></Pressable>
      <Pressable onPress={()=>router.push("/create")} style={styles.secondary}><Ionicons name="add" size={17} color={colors.purpleLight}/><Text style={styles.secondaryText}>Create your own challenge</Text></Pressable>
    </Card>
    <View style={styles.sectionHeader}><Text style={styles.sectionTitle}>Your rhythm</Text><Text style={styles.sectionMeta}>BUILT ONE DAY AT A TIME</Text></View>
    <Card>
      <View style={styles.emptyCircle}><Ionicons name="calendar-outline" size={25} color={colors.purpleLight}/></View>
      <Text style={styles.emptyTitle}>Your progress will appear here.</Text>
      <Text style={styles.body}>Once you join a challenge and check in, you'll see your activity, streak and weekly rhythm here. No made-up numbers.</Text>
    </Card>
    <View style={styles.footer}><Ionicons name="people-outline" size={18} color={colors.purpleLight}/><Text style={styles.footerText}>A little encouragement goes a long way.</Text></View>
  </Screen>;
}
const styles=StyleSheet.create({header:{gap:7,marginBottom:8},brandLine:{flexDirection:"row",alignItems:"center",gap:9,marginBottom:15},brandMark:{width:29,height:29,borderRadius:10,backgroundColor:"#302344",alignItems:"center",justifyContent:"center"},brandLetters:{color:colors.purpleLight,fontSize:13,fontWeight:"900"},brand:{color:"#AFA5BF",fontSize:9,fontWeight:"900",letterSpacing:1.6},eyebrow:{color:colors.purpleLight,fontSize:10,fontWeight:"900",letterSpacing:1.4},title:{color:colors.text,fontSize:34,fontWeight:"900",letterSpacing:-1.3},subtitle:{color:colors.muted,fontSize:14},cardTop:{flexDirection:"row",justifyContent:"space-between",alignItems:"center"},cardLabel:{color:colors.muted,fontSize:9,fontWeight:"900",letterSpacing:1.5},spark:{width:29,height:29,borderRadius:10,backgroundColor:colors.yellow,alignItems:"center",justifyContent:"center"},heroTitle:{color:colors.text,fontSize:24,lineHeight:29,fontWeight:"900",letterSpacing:-.6},body:{color:colors.muted,fontSize:13,lineHeight:20},primary:{minHeight:52,borderRadius:15,backgroundColor:colors.purple,flexDirection:"row",alignItems:"center",justifyContent:"center",gap:9,marginTop:8},primaryText:{color:"#170F25",fontSize:14,fontWeight:"900"},secondary:{minHeight:43,flexDirection:"row",alignItems:"center",justifyContent:"center",gap:6},secondaryText:{color:colors.purpleLight,fontSize:12,fontWeight:"800"},sectionHeader:{flexDirection:"row",alignItems:"center",justifyContent:"space-between"},sectionTitle:{color:colors.text,fontSize:19,fontWeight:"900"},sectionMeta:{color:"#827A91",fontSize:8,fontWeight:"900",letterSpacing:1},emptyCircle:{width:50,height:50,borderRadius:17,backgroundColor:"#302344",alignItems:"center",justifyContent:"center"},emptyTitle:{color:colors.text,fontSize:17,fontWeight:"900"},footer:{flexDirection:"row",alignItems:"center",justifyContent:"center",gap:8,paddingVertical:9},footerText:{color:colors.muted,fontSize:11,fontWeight:"700"}});