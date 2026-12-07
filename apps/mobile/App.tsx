import React from 'react';
import { SafeAreaView, ScrollView, Text, View, Pressable, StyleSheet } from 'react-native';
import { StatusBar } from 'expo-status-bar';

const categories = ['Groceries', 'Fashion', 'Electronics', 'Agriculture', 'Food & Dining', 'Services'];

export default function App() {
  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar style="light" />
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.brand}>MtaaConnect</Text>
        <View style={styles.hero}>
          <Text style={styles.eyebrow}>RONGO & MIGORI · KENYA</Text>
          <Text style={styles.title}>Your marketplace.{"\n"}Your business.</Text>
          <Text style={styles.copy}>Discover local businesses, shop products and manage your business in one place.</Text>
          <Pressable style={styles.button}><Text style={styles.buttonText}>Explore marketplace</Text></Pressable>
        </View>
        <Text style={styles.heading}>Explore categories</Text>
        <View style={styles.grid}>
          {categories.map((item) => <View style={styles.tile} key={item}><Text style={styles.tileText}>{item}</Text></View>)}
        </View>
        <Text style={styles.footer}>Connecting Businesses. Empowering Communities.</Text>
      </ScrollView>
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
  safe:{flex:1,backgroundColor:'#f5f8fb'},container:{padding:20,paddingTop:34},
  brand:{fontSize:25,fontWeight:'800',color:'#102e50',marginBottom:22},
  hero:{backgroundColor:'#102e50',borderRadius:22,padding:24},
  eyebrow:{color:'#bfe8d9',fontSize:11,fontWeight:'700',letterSpacing:1},
  title:{color:'white',fontSize:36,fontWeight:'800',marginTop:18,lineHeight:42},
  copy:{color:'#d9e6ee',fontSize:15,lineHeight:23,marginTop:14},
  button:{backgroundColor:'#e8bd50',padding:15,borderRadius:10,alignSelf:'flex-start',marginTop:22},
  buttonText:{color:'#182b3d',fontWeight:'800'},
  heading:{fontSize:23,fontWeight:'800',color:'#102e50',marginTop:30,marginBottom:14},
  grid:{flexDirection:'row',flexWrap:'wrap',gap:10},
  tile:{backgroundColor:'white',borderRadius:12,padding:18,width:'48%',borderWidth:1,borderColor:'#e3eaf0'},
  tileText:{fontWeight:'700',color:'#26394c'},
  footer:{textAlign:'center',color:'#637184',marginTop:32,marginBottom:20,fontSize:12}
});
