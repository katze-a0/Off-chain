import React from "react";
import { View, Text, TouchableOpacity, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import styles from "../styles/WelcomeScreenStyles";
import { SvgXml } from "react-native-svg";
import logoXmlString from "../assets/logoData.js";

const WelcomeScreen = () => {
  const navigation = useNavigation();

  const handleGetStarted = () => {
    navigation.navigate("BluetoothPayment");
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.logoContainer}>
          <SvgXml xml={logoXmlString} width="280" height="280" />
        </View>

        <View style={styles.textContainer}>
          <Text style={styles.title}>Welcome to OffChain</Text>
          <Text style={styles.subtitle}>
            Secure offline payments using Bluetooth LE and cryptographic tokens.
            Pay anywhere, anytime with
            <Text style={styles.brandName}>OffChain</Text>
          </Text>
        </View>

        <TouchableOpacity
          onPress={handleGetStarted}
          style={styles.customButton}
        >
          <Text style={styles.bottomText}>Let's Get Started</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
};

export default WelcomeScreen;
