import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Audio } from 'expo-av';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  Alert,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import * as Progress from 'react-native-progress';
import FontAwesome from 'react-native-vector-icons/FontAwesome';

const playPrompt = async (file: string) => {
  try {
    const { sound } = await Audio.Sound.createAsync({ uri: file });
    await sound.playAsync();
  } catch (e) {
    console.log("Erreur de lecture audio :", e);
  }
};

function FakeVideo({ thumbnail, videoUrl }: { thumbnail: string; videoUrl: string }) {
  const play = async () => {
   
    await playPrompt(videoUrl);
  };

  return (
    <TouchableOpacity activeOpacity={0.8} style={styles.videoContainer} onPress={play}>
      <Image
        source={{ uri: thumbnail }}
        style={styles.thumbnail}
        resizeMode="cover"
      />
      <View style={styles.playIconBackground}>
        <Ionicons name="play-circle" size={64} color="#fff" />
      </View>
    </TouchableOpacity>
  );
}

export default function ModuleScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();

  const [moduleData, setModuleData] = useState<{
    title: string;
    description: string;
    videoUrl: string;
  } | null>(null);
  const [completed, setCompleted] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchModule = async () => {
      try {
        setLoading(true);
        const response = await fetch(`http://localhost:8001/api/modules/${id}`);
        if (!response.ok) throw new Error('Erreur lors de la récupération du module');
        const data = await response.json();

        setModuleData({
          title: data.title,
          description: data.description,
          videoUrl: data.videoUrl,
        });

        const status = await AsyncStorage.getItem(`module-${id}`);
        setCompleted(status === 'completed');

     
      } catch (error) {
        console.error(error);
        Alert.alert('Erreur', 'Impossible de charger le module.');
      } finally {
        setLoading(false);
      }
    };

    fetchModule();
  }, [id]);

  const markAsComplete = async () => {
    await AsyncStorage.setItem(`module-${id}`, 'completed');
    setCompleted(true);
   
    await playPrompt('https://example.com/audio/success.mp3');
    Alert.alert('Félicitations !', 'Module complété', [
      {
        text: 'Commencer le quiz',
        onPress: () => router.push({ pathname: '/quiz', params: { id: id as string } }),
      },
    ]);
  };

  const resetModule = async () => {
    await AsyncStorage.removeItem(`module-${id}`);
    setCompleted(false);
  };

  const goToChatbot = () => {
    router.push('/chatbot');
  };

  if (loading) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <Text>Chargement du module...</Text>
      </View>
    );
  }

  if (!moduleData) {
    return (
      <View style={styles.container}>
        <Text>Module introuvable.</Text>
      </View>
    );
  }

    const thumbnailUrl = 'https://via.placeholder.com/400x220.png?text=Thumbnail+indisponible';

  return (
    <View style={styles.container}>
      <TouchableOpacity
  style={[styles.button, { backgroundColor: '#1565c0', marginBottom: 20 }]}
  activeOpacity={0.7}
  onPress={() => router.push('/ebook')}
>
  <Text style={styles.buttonText}> Go to Ebook</Text>
</TouchableOpacity>
      <Text style={styles.title}>{moduleData.title}</Text>
      
      <Text style={{ marginBottom: 20, color: '#444' }}>{moduleData.description}</Text>

      <FakeVideo thumbnail={thumbnailUrl} videoUrl={moduleData.videoUrl} />

      <TouchableOpacity
        activeOpacity={completed ? 1 : 0.7}
        style={[styles.button, completed && styles.buttonDone]}
        onPress={markAsComplete}
        disabled={completed}
      >
        <FontAwesome
          name={completed ? 'check-circle' : 'check'}
          size={22}
          color="white"
          style={{ marginRight: 8 }}
        />
        <Text style={styles.buttonText}>{completed ? 'Complété' : 'Marquer comme complété'}</Text>
      </TouchableOpacity>

      {completed && (
        <TouchableOpacity
          activeOpacity={0.7}
          style={[styles.button, styles.resetButton]}
          onPress={resetModule}
        >
          <FontAwesome name="refresh" size={22} color="white" style={{ marginRight: 8 }} />
          <Text style={styles.buttonText}>Réinitialiser le module</Text>
        </TouchableOpacity>
      )}

      <View style={styles.progressBar}>
        <Progress.Bar
          progress={completed ? 1 : 0.3}
          width={220}
          color="#4CAF50"
          borderRadius={12}
          unfilledColor="#d0f0c0"
          borderWidth={0}
          height={12}
        />
      </View>

      {/* <TouchableOpacity
        style={styles.chatbotFloatingButton}
        activeOpacity={0.7}
        onPress={goToChatbot}
      >
        <FontAwesome name="comments" size={28} color="white" />
      </TouchableOpacity> */}
    </View>
  );
}


const styles = StyleSheet.create({
  container: {
    padding: 24,
    flex: 1,
    backgroundColor: '#e6f4ea',
    justifyContent: 'center',
  },
  title: {
    fontSize: 32,
    fontWeight: '800',
    color: '#2e7d32',
    textAlign: 'center',
    marginBottom: 30,
    fontFamily: 'System',
  },
  videoContainer: {
    height: 220,
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 35,
    backgroundColor: '#a5d6a7',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  thumbnail: {
    width: '100%',
    height: '100%',
  },
  playIconBackground: {
    position: 'absolute',
    backgroundColor: 'rgba(46, 125, 50, 0.6)',
    padding: 10,
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
  },
  button: {
    flexDirection: 'row',
    backgroundColor: '#388e3c',
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
    elevation: 4,
    shadowColor: '#2e7d32',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.4,
    shadowRadius: 5,
  },
  buttonDone: {
    backgroundColor: '#81c784',
  },
  resetButton: {
    backgroundColor: '#e53935',
    elevation: 4,
    shadowColor: '#b71c1c',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.5,
    shadowRadius: 5,
  },
  buttonText: {
    color: 'white',
    fontSize: 22,
    fontWeight: '700',
  },
  progressBar: {
    alignItems: 'center',
    marginTop: 10,
  },
  chatbotFloatingButton: {
    position: 'absolute',
    bottom: 30,
    right: 30,
    backgroundColor: '#1976d2',
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
  },
});
