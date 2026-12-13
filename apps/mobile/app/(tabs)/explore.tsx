import { router } from "expo-router";
import { ImageBackground, Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Screen, Card } from "../../src/components/Screen";
import { colors } from "../../src/design/tokens";

const ideas = [
 {category:"LEARNING",title:"Read 10 pages",action:"Read at least 10 pages of a book.",description:"A quiet win for your mind.",duration:14,image:"https://images.pexels.com/photos/6550479/pexels-photo-6550479.jpeg?auto=compress&cs=tinysrgb&w=1200&h=900&dpr=1"},
 {category:"ACTIVITY",title:"Take a 20-minute walk",action:"Go for a 20-minute walk outdoors.",description:"Fresh air counts as progress.",duration:7,image:"https://images.pexels.com/photos/4804023/pexels-photo-4804023.jpeg?auto=compress&cs=tinysrgb&w=1200&h=900&dpr=1"},
 {category:"WELLNESS",title:"Make space to recharge",action:"Take 10 minutes for a calm reset.",description:"A small pause can change your day.",duration:7,image:"https://images.pexels.com/photos/33743597/pexels-photo-33743597.jpeg?auto=compress&cs=tinysrgb&w=1200&h=900&dpr=1"},
 {category:"CREATIVITY",title:"Create something small",action:"Spend 15 minutes making something.",description:"Make room for your creative side.",duration:14,image:"https://images.pexels.com/photos/4224422/pexels-photo-4224422.jpeg?auto=compress&cs=tinysrgb&w=1200&h=900&dpr=1"}
];
export default function ExploreScreen() {
 return <Screen>
  <Text style={s.eyebrow}>FIND YOUR NEXT SMALL WIN</Text><Text style={s.title}>Explore</Text><Text style={s.subtitle}>Good habits start with one doable thing.</Text>
  <View style={s.filters}><Text style={s.filterActive}>For you</Text><Text style={s.filter}>Mind & focus</Text><Text style={s.filter}>Move</Text><Text style={s.filter}>Wellness</Text></View>
  {ideas.map(item=><Card key={item.title}>
   <ImageBackground source={{uri:item.image}} imageStyle={s.image} style={s.imageWrap}>
    <View style={s.imageShade}/><View style={s.imageTop}><Text style={s.imageCategory}>{item.category}</Text><View style={s.duration}><Ionicons name="time-outline" size={12} color="#fff"/><Text style={s.durationText}>{item.duration} DAYS</Text></View></View>
    <View style={s.imageBottom}><Text style={s.cardTitle}>{item.title}</Text><Text style={s.description}>{item.description}</Text></View>
   </ImageBackground>
   <Pressable onPress={()=>router.push({pathname:"/create",params:{title:item.title,action:item.action,category:item.category[0]+item.category.slice(1).toLowerCase(),duration:String(item.duration)}})} style={s.cta}><Text style={s.ctaText}>Make it yours</Text><Ionicons name="arrow-forward" size={16} color={colors.purpleLight}/></Pressable>
  </Card>)}
  <Text style={s.note}>Curated inspiration · create a private version for your own crew.</Text>
 </Screen>;
}
const s=StyleSheet.create({eyebrow:{color:colors.purpleLight,fontSize:10,fontWeight:"900",letterSpacing:1.4},title:{color:colors.text,fontSize:32,fontWeight:"900",letterSpacing:-1},subtitle:{color:colors.muted,fontSize:13},filters:{flexDirection:"row",flexWrap:"wrap",gap:7},filter:{color:colors.muted,fontSize:10,fontWeight:"800",paddingHorizontal:11,paddingVertical:9,borderRadius:99,borderWidth:1,borderColor:colors.border},filterActive:{color:"#E5D8FF",fontSize:10,fontWeight:"900",paddingHorizontal:12,paddingVertical:9,borderRadius:99,borderWidth:1,borderColor:colors.purple,backgroundColor:"#302344"},imageWrap:{height:205,justifyContent:"space-between",padding:15,overflow:"hidden"},image:{borderRadius:15},imageShade:{...StyleSheet.absoluteFillObject,backgroundColor:"rgba(9,7,15,0.28)"},imageTop:{flexDirection:"row",justifyContent:"space-between",alignItems:"center"},imageCategory:{color:"#fff",fontSize:9,fontWeight:"900",letterSpacing:1.3},duration:{flexDirection:"row",alignItems:"center",gap:5,paddingHorizontal:9,paddingVertical:6,borderRadius:99,backgroundColor:"rgba(12,9,18,0.65)"},durationText:{color:"#fff",fontSize:8,fontWeight:"900",letterSpacing:.7},imageBottom:{gap:5},cardTitle:{color:"#fff",fontSize:22,fontWeight:"900",letterSpacing:-.5},description:{color:"rgba(255,255,255,.88)",fontSize:11,fontWeight:"600"},cta:{minHeight:39,flexDirection:"row",alignItems:"center",justifyContent:"space-between"},ctaText:{color:colors.purpleLight,fontSize:12,fontWeight:"900"},note:{color:"#817A8D",fontSize:10,lineHeight:16,textAlign:"center"}});