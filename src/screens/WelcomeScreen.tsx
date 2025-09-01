import React from "react";
import { View, Text, StyleSheet, SafeAreaView } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import Button from "../components/Button";
import { AuthStackParamList } from "@/types";

type WelcomeScreenProps = NativeStackScreenProps<AuthStackParamList, "Welcome">;

const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ navigation }) => {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <View style={styles.logoContainer}>
          <Text style={styles.appTitle}>University Eats</Text>
          <Text style={styles.subtitle}>Campus food delivery made easy</Text>
        </View>

        <View style={styles.buttonContainer}>
          <Button
            title="Login"
            variant="primary"
            onPress={() => navigation.navigate("Login")}
            style={styles.button}
          />

          <Button
            title="Register"
            variant="outline"
            onPress={() => navigation.navigate("Register")}
            style={styles.button}
          />
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  content: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 32,
  },
  logoContainer: {
    alignItems: "center",
    marginBottom: 80,
  },
  appTitle: {
    fontSize: 32,
    fontWeight: "bold",
    color: "#007AFF",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: "#666",
    textAlign: "center",
  },
  buttonContainer: {
    width: "100%",
    gap: 16,
  },
  button: {
    width: "100%",
  },
});

export default WelcomeScreen;
