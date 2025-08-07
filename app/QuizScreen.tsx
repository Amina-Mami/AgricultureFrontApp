import AsyncStorage from '@react-native-async-storage/async-storage';
import { Audio } from 'expo-av';
import React, { useEffect, useState } from 'react';
import { Alert, Image, StyleSheet, TouchableOpacity, View } from 'react-native';

const questions = [
  {
    id: 1,
    audio: 'https://your-server.com/audio/question1.mp3',
    options: [
      { id: 'a', image: require('../assets/images/option1.png'), isCorrect: false },
      { id: 'b', image: require('../assets/images/option2.png'), isCorrect: true },
      { id: 'c', image: require('../assets/images/option3.png'), isCorrect: false },
    ],
  },

];

export default function QuizScreen() {
  const [currentQuestion, setCurrentQuestion] = useState(0);

  useEffect(() => {
    playAudio(questions[currentQuestion].audio);
  }, [currentQuestion]);

  const playAudio = async (uri: string) => {
    const { sound } = await Audio.Sound.createAsync({ uri });
    await sound.playAsync();
  };

  const handleAnswer = async (isCorrect: boolean) => {
    const feedbackAudio = isCorrect
      ? 'https://your-server.com/audio/correct.mp3'
      : 'https://your-server.com/audio/wrong.mp3';

    await playAudio(feedbackAudio);

    if (isCorrect) {
      await AsyncStorage.setItem(`quiz-question-${questions[currentQuestion].id}`, 'correct');
    }

    setTimeout(() => {
      if (currentQuestion + 1 < questions.length) {
        setCurrentQuestion(currentQuestion + 1);
      } else {
        Alert.alert(' Quiz terminé', 'Bravo pour votre participation !');
      }
    }, 1500);
  };

  return (
    <View style={styles.container}>
      <View style={styles.optionsContainer}>
        {questions[currentQuestion].options.map((option) => (
          <TouchableOpacity key={option.id} onPress={() => handleAnswer(option.isCorrect)} style={styles.option}>
            <Image source={option.image} style={styles.image} resizeMode="contain" />
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    flex: 1,
    backgroundColor: '#fff',
    justifyContent: 'center',
  },
  optionsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  option: {
    width: 100,
    height: 100,
    borderRadius: 10,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: '#4CAF50',
  },
  image: {
    width: '100%',
    height: '100%',
  },
});
