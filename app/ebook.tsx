import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  Dimensions,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import Carousel from 'react-native-reanimated-carousel';
import Tts from 'react-native-tts';
import Icon from 'react-native-vector-icons/MaterialIcons';

const { width, height } = Dimensions.get('window');

const formatTime = (ms) => {
  const totalSeconds = Math.floor(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60)
    .toString()
    .padStart(2, '0');
  const seconds = (totalSeconds % 60).toString().padStart(2, '0');
  return `${minutes}:${seconds}`;
};

export default function EbookCarousel() {
  const [pages, setPages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const progress = useRef(new Animated.Value(0)).current;
  const timer = useRef(null);

  useEffect(() => {
    fetch('http://localhost:8000/api/prompts/') 
      .then(res => res.json())
      .then(data => {
       
        setPages(
          data.map(item => ({
            title: item.key,
            content: item.description || 'Pas de description',
          }))
        );
        setLoading(false);
      })
      .catch(err => {
        console.error('Erreur fetch API:', err);
        setLoading(false);
      });
  }, []);

  const estimateDuration = (text) => text.length * 50;
  const totalDuration = pages[currentPage] ? estimateDuration(pages[currentPage].content) : 0;

  const startAnimation = (duration) => {
    progress.setValue(0);
    Animated.timing(progress, {
      toValue: 1,
      duration,
      useNativeDriver: false,
    }).start(({ finished }) => {
      if (finished) {
        setIsPlaying(false);
        setElapsed(duration);
        progress.setValue(1);
        clearInterval(timer.current);
      }
    });
  };

  const stopAnimation = () => {
    progress.stopAnimation();
    progress.setValue(0);
    clearInterval(timer.current);
    setElapsed(0);
  };

  const startTimer = () => {
    let startTime = Date.now();
    timer.current = setInterval(() => {
      let now = Date.now();
      let diff = now - startTime;
      if (diff > totalDuration) diff = totalDuration;
      setElapsed(diff);
    }, 100);
  };

  const togglePlay = () => {
    if (isPlaying) {
      Tts.stop();
      setIsPlaying(false);
      stopAnimation();
    } else {
      if (pages[currentPage]) {
        Tts.speak(pages[currentPage].content);
        setIsPlaying(true);
        startAnimation(totalDuration);
        startTimer();
      }
    }
  };

  const onPageChange = (index) => {
    setCurrentPage(index);
    if (isPlaying) {
      Tts.stop();
      setIsPlaying(false);
      stopAnimation();
    }
  };

  const progressWidth = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [0, width * 0.7],
  });

  if (loading) {
    return (
      <View style={[styles.container, { justifyContent: 'center' }]}>
        <ActivityIndicator size="large" color="#2f6d2f" />
        <Text>Chargement...</Text>
      </View>
    );
  }

  if (pages.length === 0) {
    return (
      <View style={[styles.container, { justifyContent: 'center' }]}>
        <Text>Aucune donnée disponible.</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Carousel
        width={width * 0.85}
        height={height * 0.7}
        data={pages}
        loop={false}
        autoPlay={false}
        mode="parallax"
        modeConfig={{
          parallaxScrollingScale: 0.9,
          parallaxScrollingOffset: 50,
        }}
        onSnapToItem={onPageChange}
        renderItem={({ index }) => {
          const page = pages[index];
          return (
            <View style={styles.page}>
              <Text style={styles.title}>{page.title}</Text>
              <Text style={styles.content}>{page.content}</Text>
              {index === currentPage && (
                <View style={styles.audioPlayer}>
                  <TouchableOpacity onPress={togglePlay} style={styles.playButton}>
                    <Icon
                      name={isPlaying ? 'pause-circle-filled' : 'play-circle-filled'}
                      size={48}
                      color="#2f6d2f"
                    />
                  </TouchableOpacity>
                  <View style={styles.progressBarBackground}>
                    <Animated.View style={[styles.progressBarFill, { width: progressWidth }]} />
                  </View>
                  <Text style={styles.time}>
                    {formatTime(elapsed)} / {formatTime(totalDuration)}
                  </Text>
                </View>
              )}
            </View>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: '#f0f7ef',
  },
  page: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 24,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 8,
    flex: 1,
    justifyContent: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 16,
    color: '#2f6d2f',
  },
  content: {
    fontSize: 18,
    lineHeight: 28,
    color: '#444',
  },
  audioPlayer: {
    marginTop: 30,
    alignItems: 'center',
    width: '100%',
  },
  playButton: {
    marginBottom: 12,
  },
  progressBarBackground: {
    width: width * 0.7,
    height: 6,
    backgroundColor: '#dcdcdc',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: 6,
    backgroundColor: '#2f6d2f',
    borderRadius: 3,
  },
  time: {
    marginTop: 8,
    fontSize: 14,
    color: '#2f6d2f',
    fontWeight: '600',
  },
});
