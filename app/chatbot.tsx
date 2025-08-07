import React, { useState } from "react";
import { Button, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";

export default function ChatBotScreen() {
  const [question, setQuestion] = useState("");
  const [response, setResponse] = useState("");
  const [loading, setLoading] = useState(false);

  const sendQuestion = async () => {
    if (!question.trim()) return;

    setLoading(true);
    setResponse("");

    try {
      const res = await fetch("http://localhost:8000/api/chat/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ question }),
      });

      const data = await res.json();
      if (res.ok) {
        setResponse(data.reply);
      } else {
        setResponse("Erreur : " + (data.error || "Problème serveur"));
      }
    } catch (error) {
      setResponse("Erreur réseau : " + error.message);
    }

    setLoading(false);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Chatbot Agricole 🌾</Text>

      <TextInput
        style={styles.input}
        placeholder="Pose ta question..."
        value={question}
        onChangeText={setQuestion}
        editable={!loading}
      />

      <Button title={loading ? "Chargement..." : "Envoyer"} onPress={sendQuestion} disabled={loading} />

      <ScrollView style={styles.responseContainer}>
        <Text style={styles.responseText}>{response}</Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, marginTop: 50 },
  title: { fontSize: 24, fontWeight: "bold", marginBottom: 20, textAlign: "center" },
  input: { borderColor: "#ccc", borderWidth: 1, borderRadius: 5, padding: 10, marginBottom: 10 },
  responseContainer: { marginTop: 20, backgroundColor: "#f0f0f0", padding: 10, borderRadius: 5, flex: 1 },
  responseText: { fontSize: 16 },
});
