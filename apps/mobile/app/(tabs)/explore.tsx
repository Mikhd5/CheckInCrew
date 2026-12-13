import { useMemo, useState } from "react";
import { router } from "expo-router";
import { ImageBackground, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Screen, Card } from "../../src/components/Screen";
import { colors } from "../../src/design/tokens";

const ideas = [
 {category:"Learning",title:"Read 10 pages",action:"Read at least 10 pages of a book.",description:"A quiet win for your mind.",duration:14,image:"https://images.pexels.com/photos/6550479/pexels-photo-6550479.jpeg?auto=compress&cs=tinysrgb&w=1200&h=900&dpr=1"},
 {category:"Activity",title:"Take a 20-minute walk",action:"Go for a 20-minute walk outdoors.",description:"Fresh air counts as progress.",duration:7,image:"https://images.pexels.com/photos/4804023/pexels-photo-4804023.jpeg?auto=compress&cs=tinysrgb&w=1200&h=900&dpr=1"},
 {category:"Wellness",title:"Make space to recharge",action:"Take 10 minutes for a calm reset.",description:"A small pause can change your day.",duration:7,image:"https://images.pexels.com/photos/33743597/pexels-photo-33743597.jpeg?auto=compress&cs=tinysrgb&w=1200&h=900&dpr=1"},
 {category:"Creativity",title:"Create something small",action:"Spend 15 minutes making something.",description:"Make room for your creative side.",duration:14,image:"https://images.pexels.com/photos/4224422/pexels-photo-4224422.jpeg?auto=compress&cs=tinysrgb&w=1200&h=900&dpr=1"},
 {category:"Lifestyle",title:"Start the day offline",action:"Spend the first 20 minutes after waking without your phone.",description:"Give your attention a calmer start.",duration:21,image:"https://images.pexels.com/photos/35962927/pexels-photo-35962927.jpeg?auto=compress&cs=tinysrgb&w=1200&h=900&dpr=1"}
];
const filters=["All","Activity","Learning","Wellness","Lifestyle","Creativity"];
export default function ExploreScreen() {
 const [category,setCategory]=useState("All");
 const [search,setSearch]=useState("");
 const filtered=useMemo(()=>ideas.filter(item=>(category==="All"||item.category===category)&&`${item.title} ${item.action} ${item.description}`.toLowerCase().includes(search.trim().toLowerCase())),[category,search]);
 return <Screen>
  <Text style={s.eyebrow}>FIND YOUR NEXT SMALL WIN</Text><Text style={s.title}>Explore</Text><Text style={s.subtitle}>Good habits start with one doable thing.</Text>
  <View style={s.search}><Ionicons name="search" size={18} color={colors.muted}/><TextInput value={search} onChangeText={setSearch} placeholder="Search challenges" placeholderTextColor="#777080" returnKeyType="search" style={s.searchInput}/>{search.length>0&&<Pressable onPress={()=>setSearch("")}><Ionicons name="close-circle" size={17} color={colors.muted}/></Pressable>}</View>
  <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.filters}>{filters.map(item=><Pressable key={item} onPress={()=>setCategory(item)} style={[s.filter,category===item&&s.filterActive]}><Text style={[s.filterText,category===item&&s.filterTextActive]}>{item}</Text></Pressable>)}</ScrollView>
  {filtered.length===0?<Card><Text style={s.emptyTitle}>No challenges found</Text><Text style={s.descriptionDark}>Try another search or choose a different category.</Text><Pressable onPress={()=>{setSearch("");setCategory("All");}} style={s.reset}><Text style={s.resetText}>Clear filters</Text></Pressable></Card>:filtered.map(item=><Card key={item.title}>
   <ImageBackground source={{uri:item.image}} imageStyle={s.image} style={s.imageWrap}>
    <View style={s.imageShade}/><View style={s.imageTop}><Text style={s.imageCategory}>{item.category.toUpperCase()}</Text><View style={s.duration}><Ionicons name="time-outline" size={12} color="#fff"/><Text style={s.durationText}>{item.duration} DAYS</Text></View></View>
    <View style={s.imageBottom}><Text style={s.cardTitle}>{item.title}</Text><Text style={s.description}>{item.description}</Text></View>
   </ImageBackground>
   <Pressable onPress={()=>router.push({pathname:"/create",params:{title:item.title,action:item.action,category:item.category,duration:String(item.duration)}})} style={s.cta}><Text style={s.ctaText}>Make it yours</Text><Ionicons name="arrow-forward" size={16} color={colors.purpleLight}/></Pressable>
  </Card>)}
  <Text style={s.note}>Curated inspiration · make a private version for your crew.</Text>
 </Screen>;
}
const s=StyleSheet.create({eyebrow:{color:colors.purpleLight,fontSize:10,fontWeight:"900",letterSpacing:1.4},title:{color:colors.text,fontSize:32,fontWeight:"900",letterSpacing:-1},subtitle:{color:colors.muted,fontSize:13},search:{height:48,borderWidth:1,borderColor:colors.border,borderRadius:14,backgroundColor:"#100D17",paddingHorizontal:13,flexDirection:"row",alignItems:"center",gap:9},searchInput:{flex:1,color:colors.text,fontSize:13},filters:{flexDirection:"row",gap:7,paddingRight:8},filter:{paddingHorizontal:11,paddingVertical:9,borderRadius:99,borderWidth:1,borderColor:colors.border},filterActive:{borderColor:colors.purple,backgroundColor:"#302344"},filterText:{color:colors.muted,fontSize:10,fontWeight:"800"},filterTextActive:{color:"#E5D8FF"},imageWrap:{height:218,justifyContent:"space-between",padding:15,overflow:"hidden"},image:{borderRadius:15},imageShade:{...StyleSheet.absoluteFill,backgroundColor:"rgba(9,7,15,0.28)"},imageTop:{flexDirection:"row",justifyContent:"space-between",alignItems:"center"},imageCategory:{color:"#fff",fontSize:9,fontWeight:"900",letterSpacing:1.3},duration:{flexDirection:"row",alignItems:"center",gap:5,paddingHorizontal:9,paddingVertical:6,borderRadius:99,backgroundColor:"rgba(12,9,18,0.65)"},durationText:{color:"#fff",fontSize:8,fontWeight:"900",letterSpacing:.7},imageBottom:{gap:5},cardTitle:{color:"#fff",fontSize:23,fontWeight:"900",letterSpacing:-.5},description:{color:"rgba(255,255,255,.88)",fontSize:11,fontWeight:"600"},descriptionDark:{color:colors.muted,fontSize:12,lineHeight:18},cta:{minHeight:39,flexDirection:"row",alignItems:"center",justifyContent:"space-between"},ctaText:{color:colors.purpleLight,fontSize:12,fontWeight:"900"},note:{color:"#817A8D",fontSize:10,lineHeight:16,textAlign:"center"},emptyTitle:{color:colors.text,fontSize:17,fontWeight:"900"},reset:{paddingTop:10},resetText:{color:colors.purpleLight,fontWeight:"800",fontSize:12}});
