import { StyleSheet, Text, View } from "react-native";
import { Screen, Card } from "../../src/components/Screen";
import { colors } from "../../src/design/tokens";

export default function TodayScreen() {
  return (
    <Screen>
      <View style={styles.top}>
        <View>
          <Text style={styles.eyebrow}>SUNDAY, DECEMBER 13</Text>
          <Text style={styles.title}>Show up today.</Text>
          <Text style={styles.subtitle}>Small steps feel bigger together.</Text>
        </View>
        <View style={styles.avatar}><Text style={styles.avatarText}>CC</Text></View>
      </View>

      <Card>
        <View style={styles.row}>
          <Text style={styles.cardLabel}>YOUR DAILY MOMENT</Text>
          <Text style={styles.pill}>TODAY</Text>
        </View>
        <Text style={styles.challenge}>Make 20 minutes for yourself.</Text>
        <Text style={styles.body}>A little progress is still progress. Take a moment that belongs to you.</Text>
        <View style={styles.action}><Text style={styles.actionText}>Check in</Text><Text style={styles.arrow}>↗</Text></View>
      </Card>

      <View style={styles.sectionRow}>
        <Text style={styles.sectionTitle}>Your rhythm</Text>
        <Text style={styles.link}>This week</Text>
      </View>
      <Card>
        <View style={styles.stats}>
          <View><Text style={styles.statNumber}>0</Text><Text style={styles.body}>Day streak</Text></View>
          <View><Text style={styles.statNumber}>0/7</Text><Text style={styles.body}>Weekly goal</Text></View>
          <View><Text style={styles.statNumber}>0</Text><Text style={styles.body}>Check-ins</Text></View>
        </View>
        <Text style={styles.note}>Your real progress will appear here after your first check-in.</Text>
      </Card>

      <Text style={styles.sectionTitle}>Made for your crew</Text>
      <Card>
        <Text style={styles.challengeSmall}>Consistency is better together.</Text>
        <Text style={styles.body}>Create a private challenge and invite the people who keep you going.</Text>
      </Card>
      <Text style={styles.preview}>NATIVE APP PREVIEW · SAMPLE CONTENT</Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  top:{flexDirection:"row",justifyContent:"space-between",alignItems:"center",marginBottom:6},
  eyebrow:{color:colors.purpleLight,fontSize:10,fontWeight:"800",letterSpacing:1.6,marginBottom:10},
  title:{color:colors.text,fontSize:30,fontWeight:"800",letterSpacing:-1},
  subtitle:{color:colors.muted,fontSize:13,marginTop:6},
  avatar:{width:46,height:46,borderRadius:16,backgroundColor:"#302348",alignItems:"center",justifyContent:"center",borderWidth:1,borderColor:"#5D4385"},
  avatarText:{color:colors.purpleLight,fontSize:14,fontWeight:"900"},
  row:{flexDirection:"row",justifyContent:"space-between",alignItems:"center"},
  cardLabel:{color:colors.muted,fontSize:10,fontWeight:"800",letterSpacing:1.3},
  pill:{color:colors.yellow,fontSize:9,fontWeight:"900",letterSpacing:1,backgroundColor:"#40331C",paddingHorizontal:10,paddingVertical:6,borderRadius:99},
  challenge:{color:colors.text,fontSize:23,fontWeight:"800",lineHeight:29,marginTop:8},
  challengeSmall:{color:colors.text,fontSize:18,fontWeight:"800"},
  body:{color:colors.muted,fontSize:13,lineHeight:20},
  action:{marginTop:10,backgroundColor:colors.purple,borderRadius:15,padding:15,flexDirection:"row",justifyContent:"space-between",alignItems:"center"},
  actionText:{color:"#160D25",fontWeight:"900",fontSize:14},
  arrow:{color:"#160D25",fontSize:18,fontWeight:"900"},
  sectionRow:{flexDirection:"row",justifyContent:"space-between",alignItems:"center",marginTop:4},
  sectionTitle:{color:colors.text,fontSize:19,fontWeight:"800"},
  link:{color:colors.purpleLight,fontSize:12,fontWeight:"700"},
  stats:{flexDirection:"row",justifyContent:"space-between"},
  statNumber:{color:colors.text,fontSize:24,fontWeight:"900",marginBottom:4},
  note:{color:"#817A8D",fontSize:11,lineHeight:17,marginTop:6},
  preview:{color:"#716B7D",fontSize:9,fontWeight:"800",letterSpacing:1.4,textAlign:"center",marginTop:4}
});
