import { useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { Screen, Card } from "../../src/components/Screen";
import { colors } from "../../src/design/tokens";

const durations = ["7 days", "14 days", "21 days", "30 days"];

export default function CreateScreen() {
  const [title, setTitle] = useState("");
  const [duration, setDuration] = useState("7 days");

  return (
    <Screen>
      <Text style={styles.eyebrow}>MAKE IT HAPPEN TOGETHER</Text>
      <Text style={styles.title}>Create a challenge</Text>
      <Text style={styles.subtitle}>Keep it simple. Make it yours.</Text>
      <Card>
        <Text style={styles.label}>CHALLENGE NAME</Text>
        <TextInput value={title} onChangeText={setTitle} placeholder="e.g. 20 minutes of reading" placeholderTextColor="#766F83" style={styles.input} />
        <Text style={styles.label}>DURATION</Text>
        <View style={styles.choices}>
          {durations.map((item) => (
            <Pressable key={item} onPress={() => setDuration(item)} style={[styles.choice, duration === item && styles.choiceActive]}>
              <Text style={[styles.choiceText, duration === item && styles.choiceTextActive]}>{item}</Text>
            </Pressable>
          ))}
        </View>
        <View style={styles.info}><Text style={styles.infoText}>Your challenge will be private by default. You can invite your crew after setup.</Text></View>
        <Pressable style={styles.button} onPress={() => {}}><Text style={styles.buttonText}>Continue</Text></Pressable>
        <Text style={styles.helper}>Preview only — challenge creation will connect to your account in the next integration stage.</Text>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  eyebrow:{color:colors.purpleLight,fontSize:10,fontWeight:"800",letterSpacing:1.3},
  title:{color:colors.text,fontSize:30,fontWeight:"900"},
  subtitle:{color:colors.muted,fontSize:14,marginTop:-10},
  label:{color:colors.muted,fontSize:10,fontWeight:"900",letterSpacing:1.1,marginTop:8},
  input:{backgroundColor:"#0E0B16",borderColor:colors.border,borderWidth:1,borderRadius:13,padding:15,color:colors.text,fontSize:14},
  choices:{flexDirection:"row",flexWrap:"wrap",gap:8},
  choice:{borderColor:colors.border,borderWidth:1,borderRadius:99,paddingVertical:10,paddingHorizontal:13},
  choiceActive:{backgroundColor:"#35254F",borderColor:colors.purple},
  choiceText:{color:colors.muted,fontSize:12,fontWeight:"700"},
  choiceTextActive:{color:colors.purpleLight},
  info:{backgroundColor:"#211A30",padding:13,borderRadius:12},
  infoText:{color:"#B7A9CE",fontSize:12,lineHeight:18},
  button:{backgroundColor:colors.purple,padding:15,borderRadius:14,alignItems:"center"},
  buttonText:{color:"#160D25",fontWeight:"900",fontSize:14},
  helper:{color:"#817A8D",fontSize:10,lineHeight:15}
});
