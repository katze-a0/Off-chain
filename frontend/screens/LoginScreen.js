import React, { useState } from "react";
import {
  Keyboard,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  TouchableWithoutFeedback,
} from "react-native";

export default function LoginScreen({ navigation }) {
  const [email, SetEmail] = useState("");
  const [password, SetPassword] = useState("");
  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
      <View style={styles.container}>
        <Text style={styles.title}>Login to access</Text>
        <TextInput
          style={styles.input}
          placeholder="Email"
          value={email}
          onChangeText={SetEmail}
        />
        
        <TextInput
          style={styles.input}
          placeholder="Password"
          value={password}
          onChangeText={SetPassword}
        />
        <TouchableOpacity style={styles.customButton}>
          <Text style={styles.bottomText}>Login</Text>
        </TouchableOpacity>
        <Text>
          Don't have an account?
          <TouchableOpacity onPress={() => navigation.navigate("Register")}>
            <Text style={styles.brandColor}> Register Here</Text>
          </TouchableOpacity>
        </Text>
      </View>
    </TouchableWithoutFeedback>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  title: {
    fontWeight: "bold",
    fontSize: 30,
    marginBottom: 20,
  },
  input: {
    width: "70%",
    height: 50,
    borderColor: "#ccc",
    borderWidth: 1,
    fontSize: 18,
    paddingHorizontal: 10,
    marginBottom: 20,
  },
  customButton: {
    backgroundColor: "#4A90E2",
    paddingVertical: 15,
    paddingHorizontal: 40,
    borderRadius: 20,
    marginBottom: 40,
  },
  bottomText: {
    color: "#fff",
    fontSize: 18,
  },
  brandColor: {
    fontWeight: "600",
    color: "#4A90E2",
  },
});
