import { StyleSheet, Text, View } from "react-native";
import { Screen, Card } from "../../src/components/Screen";
import { colors } from "../../src/design/tokens";

const people = [{ initials:"YOU", name:"Your profile", role:"Your progress starts here" }, { initials:"CC", name:"Your future crew", role:"Invite friends to build together" }];

export default function CrewScreen() {
  return (
    <Screen>
      <Text style={styles.eyebrow}>BETTER, TOGETHER</Text>
      <Text style={styles.title}>Your crew</Text>
      <Text style={styles.subtitle}>A little encouragement goes a long way.</Text>
      <Card>
        <Text style={styles.emptyIcon}>＋</Text>
        <Text style={styles.cardTitle}>Your people make the difference.</Text>
        <Text style={styles.body}>Create a private crew, invite your friends, and celebrate the small wins together.</Text>
        <View style={styles.button}><Text style={styles.buttonText}>Invite friends</Text></View>
      </Card>
      {people.map((person) => (
        <View style={styles.person} key={person.initials}>
          <View style={styles.avatar}><Text style={styles.initials}>{person.initials}</Text></View>
          <View style={{flex:1}}><Text style={styles.name}>{person.name}</Text><Text style={styles.body}>{person.role}</Text></View>
        </View>
      ))}
      <Text style={styles.preview}>NO SAMPLE MEMBERS OR FAKE LEADERBOARDS</Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  eyebrow:{color:colors.purpleLight,fontSize:10,fontWeight:"800",letterSpacing:1.3},
  title:{color:colors.text,fontSize:32,fontWeight:"900"},
  subtitle:{color:colors.muted,fontSize:14,marginTop:-10},
  emptyIcon:{width:46,height:46,borderRadius:16,backgroundColor:"#35254F",color:colors.purpleLight,textAlign:"center",textAlignVertical:"center",fontSize:28,overflow:"hidden"},
  cardTitle:{color:colors.text,fontSize:20,fontWeight:"900"},
  body:{color:colors.muted,fontSize:13,lineHeight:20},
  button:{backgroundColor:colors.purple,padding:14,borderRadius:14,alignItems:"center",marginTop:8},
  buttonText:{color:"#160D25",fontWeight:"900"},
  person:{flexDirection:"row",alignItems:"center",gap:13,padding:14,backgroundColor:colors.surface,borderRadius:17,borderColor:colors.border,borderWidth:1},
  avatar:{width:42,height:42,borderRadius:14,backgroundColor:"#302348",alignItems:"center",justifyContent:"center"},
  initials:{color:colors.purpleLight,fontSize:11,fontWeight:"900"},
  name:{color:colors.text,fontWeight:"800",fontSize:14},
  preview:{color:"#716B7D",fontSize:9,fontWeight:"800",letterSpacing:1,textAlign:"center",marginTop:8}
});
