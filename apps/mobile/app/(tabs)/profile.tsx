import { StyleSheet, Text, View } from "react-native";
import { Screen, Card } from "../../src/components/Screen";
import { colors } from "../../src/design/tokens";

const settings = ["Account & security", "Notifications", "Appearance", "Language", "Privacy & safety", "Help & support"];

export default function ProfileScreen() {
  return (
    <Screen>
      <Text style={styles.eyebrow}>YOUR JOURNEY</Text>
      <Text style={styles.title}>Profile</Text>
      <Card>
        <View style={styles.avatar}><Text style={styles.avatarText}>CC</Text></View>
        <Text style={styles.name}>Your CheckInCrew profile</Text>
        <Text style={styles.body}>Your name, photo, achievements, and personal progress will live here.</Text>
      </Card>
      <Text style={styles.sectionTitle}>Your space</Text>
      {settings.map((item) => <View style={styles.setting} key={item}><Text style={styles.settingText}>{item}</Text><Text style={styles.chevron}>›</Text></View>)}
      <Text style={styles.preview}>PROFILE PREVIEW · ACCOUNT CONNECTION COMES NEXT</Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  eyebrow:{color:colors.purpleLight,fontSize:10,fontWeight:"800",letterSpacing:1.3},
  title:{color:colors.text,fontSize:32,fontWeight:"900"},
  avatar:{width:64,height:64,borderRadius:22,backgroundColor:"#35254F",alignItems:"center",justifyContent:"center",borderWidth:1,borderColor:"#62458E"},
  avatarText:{color:colors.purpleLight,fontWeight:"900",fontSize:18},
  name:{color:colors.text,fontSize:19,fontWeight:"900"},
  body:{color:colors.muted,fontSize:13,lineHeight:20},
  sectionTitle:{color:colors.text,fontSize:18,fontWeight:"900",marginTop:6},
  setting:{backgroundColor:colors.surface,borderColor:colors.border,borderWidth:1,borderRadius:14,padding:16,flexDirection:"row",justifyContent:"space-between",alignItems:"center"},
  settingText:{color:colors.text,fontSize:13,fontWeight:"700"},
  chevron:{color:colors.muted,fontSize:22},
  preview:{color:"#716B7D",fontSize:9,fontWeight:"800",letterSpacing:1,textAlign:"center",marginTop:8}
});
