import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

const categoryImages = {
  soil: require('@/assets/images/soil.png'),
  planting: require('@/assets/images/planting.png'),
  water: require('@/assets/images/water.png'),
  pest: require('@/assets/images/pest.png'),
};

export default function CategoriesScreen() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [chatVisible, setChatVisible] = useState(false);
  const [question, setQuestion] = useState('');
  const [response, setResponse] = useState('');
  const [isSending, setIsSending] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const backendUrl = 'http://localhost:8001/api/categories'; 

    fetch(backendUrl)
      .then((res) => res.json())
      .then((data) => {
        setCategories(data['hydra:member']);
        setLoading(false);
      })
      .catch((error) => {
        console.error('Erreur API :', error);
        setLoading(false);
      });
  }, []);

  const sendQuestion = () => {
    if (!question.trim()) return;
    setIsSending(true);

    fetch('http://localhost:8000/api/chat/', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ question }),
    })
      .then((res) => res.json())
      .then((data) => {
        setResponse(data.reply || 'Pas de réponse.');
      })
      .catch((error) => {
        setResponse("Erreur lors de l'envoi de la question.");
        console.error(error);
      })
      .finally(() => {
        setIsSending(false);
      });
  };

  if (loading) {
    return (
      <View style={[styles.gradient, styles.center]}>
        <ActivityIndicator size="large" color="#2e7d32" />
        <Text style={{ marginTop: 10 }}>Chargement des catégories...</Text>
      </View>
    );
  }

  return (
    <LinearGradient colors={['#e0f7fa', '#a5d6a7']} style={styles.gradient}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>Choisir une catégorie</Text>
        {categories.map((cat) => (
          <TouchableOpacity
            key={cat.id}
            style={styles.card}
            onPress={() => router.push(`/lesson?id=${cat.id}`)}
          >
            <Image
              source={categoryImages[cat.image] || require('@/assets/images/default.png')}
              style={styles.image}
            />
            <Text style={styles.cardTitle}>{cat.name}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Bulle du chatbot */}
      <TouchableOpacity
        style={styles.chatButton}
        onPress={() => setChatVisible(true)}
      >
        <Text style={styles.chatButtonText}>💬</Text>
      </TouchableOpacity>

      {/* Modal chatbot */}
      <Modal
        visible={chatVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setChatVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.chatModal}>
            <Text style={styles.chatTitle}>Assistant Agricole 🌱</Text>
            <TextInput
              style={styles.input}
              placeholder="Posez votre question..."
              value={question}
              onChangeText={setQuestion}
            />
            <TouchableOpacity style={styles.sendButton} onPress={sendQuestion} disabled={isSending}>
              <Text style={styles.sendButtonText}>
                {isSending ? 'Envoi...' : 'Envoyer'}
              </Text>
            </TouchableOpacity>
            <ScrollView style={styles.responseContainer}>
              <Text style={styles.responseText}>{response}</Text>
            </ScrollView>
            <TouchableOpacity onPress={() => setChatVisible(false)}>
              <Text style={styles.closeText}>Fermer</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradient: {
    flex: 1,
  },
  container: {
    padding: 20,
    alignItems: 'center',
    paddingBottom: 100,
  },
  center: {
    justifyContent: 'center',
    alignItems: 'center',
    flex: 1,
  },
  title: {
    fontSize: 26,
    fontWeight: '600',
    color: '#2e7d32',
    marginBottom: 25,
  },
  card: {
    backgroundColor: '#ffffff',
    width: '100%',
    marginBottom: 16,
    padding: 16,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 6,
    elevation: 3,
  },
  cardTitle: {
    fontSize: 18,
    marginLeft: 15,
    color: '#333',
    fontWeight: '500',
  },
  image: {
    width: 50,
    height: 50,
    resizeMode: 'cover',
    borderRadius: 8,
  },
  chatButton: {
    position: 'absolute',
    bottom: 30,
    right: 30,
    backgroundColor: '#2e7d32',
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 5,
  },
  chatButtonText: {
    fontSize: 26,
    color: '#fff',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.3)',
    justifyContent: 'flex-end',
  },
 chatModal: {
  position: 'absolute',
  bottom: 10,
  right: 10,
  backgroundColor: '#fff',
  padding: 16,
  borderRadius: 16,
  maxHeight: '80%',
  width: 280, 
  shadowColor: '#000',
  shadowOpacity: 0.25,
  shadowOffset: { width: 0, height: 2 },
  shadowRadius: 4,
  elevation: 6,
  zIndex: 1000,
},


  chatTitle: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 10,
    color: '#2e7d32',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 10,
    borderRadius: 8,
    marginBottom: 10,
  },
  sendButton: {
    backgroundColor: '#2e7d32',
    padding: 10,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 10,
  },
  sendButtonText: {
    color: '#fff',
    fontWeight: '500',
  },
  responseContainer: {
    maxHeight: 150,
  },
  responseText: {
    fontSize: 16,
    color: '#333',
  },
  closeText: {
    color: '#2e7d32',
    marginTop: 10,
    textAlign: 'center',
    fontWeight: '600',
  },
});
