import { StyleSheet, Text, View } from "react-native";
import { Screen, Card } from "../../src/components/Screen";
import { colors } from "../../src/design/tokens";

const ideas = [
  ["Mind & focus", "Read 10 pages", "A quiet win for your mind.", "#31234B"],
  ["Move", "Take a 20-minute walk", "Fresh air counts as progress.", "#1D3A3A"],
  ["Everyday", "Drink a glass of water", "Start with one simple promise.", "#3C3320"],
];

export default function ExploreScreen() {
  return (
    <Screen>
      <Text style={styles.eyebrow}>FIND YOUR NEXT SMALL WIN</Text>
      <Text style={styles.title}>Explore</Text>
      <Text style={styles.subtitle}>Good habits start with one doable thing.</Text>
      {ideas.map(([category, title, description, tint]) => (
        <Card key={title}>
          <View style={[styles.art, { backgroundColor: tint }]}><Text style={styles.artMark}>✦</Text></View>
          <Text style={styles.category}>{category.toUpperCase()}</Text>
          <Text style={styles.cardTitle}>{title}</Text>
          <Text style={styles.description}>{description}</Text>
          <Text style={styles.link}>View challenge  ↗</Text>
        </Card>
      ))}
      <Text style={styles.preview}>SAMPLE IDEAS · CONNECTED CHALLENGE CATALOG COMING NEXT</Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  eyebrow:{color:colors.purpleLight,fontSize:10,fontWeight:"800",letterSpacing:1.4},
  title:{color:colors.text,fontSize:32,fontWeight:"900"},
  subtitle:{color:colors.muted,fontSize:14,marginTop:-10},
  art:{height:74,borderRadius:15,justifyContent:"center",paddingHorizontal:18},
  artMark:{color:"#E5D5FF",fontSize:30},
  category:{color:colors.purpleLight,fontSize:10,fontWeight:"900",letterSpacing:1.2,marginTop:4},
  cardTitle:{color:colors.text,fontSize:19,fontWeight:"800"},
  description:{color:colors.muted,fontSize:13},
  link:{color:colors.purpleLight,fontSize:12,fontWeight:"800",marginTop:6},
  preview:{color:"#716B7D",fontSize:9,fontWeight:"800",letterSpacing:1,textAlign:"center"}
});
