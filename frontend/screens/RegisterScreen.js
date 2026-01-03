import React from "react";
import {
  Keyboard,
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
} from "react-native";
const RegisterScreen = ({ navigation }) => {
  const [firstName, SetFirstName] = React.useState("");
  const [lastName, SetLastName] = React.useState("");
  const [email, SetEmail] = React.useState("");
  const [password, SetPassword] = React.useState("");

  const handleRegister = async () => {
    try {
      const response = await fetch("http://10.100.40.173:3000/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          firstName,
          lastName,
          email,
          password,
        }),
      });

      const data = await response.json();
      console.log(data);

      if (data.success) {
        alert("Account Created Successfully");
        navigation.navigate("Login");
      } else {
        alert(data.message || "Registration Failed");
      }
    } catch (error) {
      console.log("Register Error:", error);
      alert("Something went wrong");
    }
  };

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
      <View style={styles.container}>
        <Text style={styles.title}>Create an account</Text>

        <TextInput
          style={styles.input}
          placeholder="First Name"
          value={firstName}
          onChangeText={SetFirstName}
        />

        <TextInput
          style={styles.input}
          placeholder="Last Name"
          value={lastName}
          onChangeText={SetLastName}
        />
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

        <TouchableOpacity style={styles.customButton} onPress={handleRegister}>
          <Text style={styles.bottomText}>Register</Text>
        </TouchableOpacity>
      </View>
    </TouchableWithoutFeedback>
  );
};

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
});

export default RegisterScreen;
