
import { useState } from 'react';
import { Button, FlatList, KeyboardAvoidingView, Platform, StyleSheet, Text, TextInput, View } from 'react-native';

export default function ChatbotPopup({ onClose }) {
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState([]);

  const handleSend = async () => {
    if (!message.trim()) return;

    const userMessage = { from: 'user', text: message };
    setMessages((prev) => [...prev, userMessage]);
    setMessage('');

    try {
      const response = await fetch('http://localhost:8000/api/chat/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: message }),
      });

      const data = await response.json();
      const botMessage = { from: 'bot', text: data.reply || 'Aucune réponse.' };
      setMessages((prev) => [...prev, botMessage]);
    } catch (err) {
      setMessages((prev) => [...prev, { from: 'bot', text: 'Erreur serveur' }]);
    }
  };

  return (
    <View style={styles.popup}>
      <View style={styles.header}>
        <Text style={styles.headerText}>Assistant Agricole</Text>
        <Button title="X" onPress={onClose} />
      </View>
      <FlatList
        data={messages}
        keyExtractor={(_, i) => i.toString()}
        renderItem={({ item }) => (
          <Text style={item.from === 'user' ? styles.userMessage : styles.botMessage}>
            {item.text}
          </Text>
        )}
        contentContainerStyle={{ paddingBottom: 10 }}
      />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <View style={styles.inputContainer}>
          <TextInput
            style={styles.input}
            placeholder="Pose ta question..."
            value={message}
            onChangeText={setMessage}
          />
          <Button title="Envoyer" onPress={handleSend} />
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  popup: {
    position: 'absolute',
    bottom: 90,
    right: 20,
    width: 300,
    height: 400,
    backgroundColor: 'white',
    borderRadius: 15,
    padding: 10,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 4 },
    elevation: 10,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  headerText: {
    fontWeight: 'bold',
    fontSize: 16,
    color: '#2e7d32',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
  },
  input: {
    flex: 1,
    borderColor: '#2e7d32',
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 10,
    marginRight: 10,
  },
  userMessage: {
    alignSelf: 'flex-end',
    backgroundColor: '#c8e6c9',
    padding: 8,
    marginVertical: 4,
    borderRadius: 10,
    maxWidth: '80%',
  },
  botMessage: {
    alignSelf: 'flex-start',
    backgroundColor: '#e0e0e0',
    padding: 8,
    marginVertical: 4,
    borderRadius: 10,
    maxWidth: '80%',
  },
});
