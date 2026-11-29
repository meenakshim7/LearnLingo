import { useState, useRef, useEffect, useCallback } from 'react';
import { getLanguageByCode } from '../constants/languages';
import { api } from '../api';

export const useVoiceRecorder = (languageCode = 'en') => {
  const [isRecording, setIsRecording] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [audioVolume, setAudioVolume] = useState(0);
  const [audioBlob, setAudioBlob] = useState(null);
  const [permissionError, setPermissionError] = useState(null);
  const [isTranscribing, setIsTranscribing] = useState(false);

  const recognitionRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const audioContextRef = useRef(null);
  const analyserRef = useRef(null);
  const streamRef = useRef(null);
  const animationFrameRef = useRef(null);
  const audioChunksRef = useRef([]);

  // Initialize SpeechRecognition if available
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      
      const langConfig = getLanguageByCode(languageCode);
      recognition.lang = langConfig.sttCode || 'en-IN';

      recognition.onresult = (event) => {
        let currentTranscript = '';
        for (let i = 0; i < event.results.length; i++) {
          currentTranscript += event.results[i][0].transcript;
        }
        setTranscript(currentTranscript);
      };

      recognition.onerror = (event) => {
        console.warn('Speech recognition error:', event.error);
        if (event.error === 'not-allowed') {
          setPermissionError('Microphone permission was denied. Please allow microphone access in your browser.');
        }
      };

      recognition.onend = () => {
        // Recognition completed or paused
      };

      recognitionRef.current = recognition;
    }
    
    return () => {
      if (recognitionRef.current) {
        try { recognitionRef.current.abort(); } catch (e) {}
      }
    };
  }, [languageCode]);

  // Audio volume analyzer loop
  const updateVolumeAnalysis = useCallback(() => {
    if (!analyserRef.current || !isRecording) return;
    const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);
    analyserRef.current.getByteFrequencyData(dataArray);

    let sum = 0;
    for (let i = 0; i < dataArray.length; i++) {
      sum += dataArray[i];
    }
    const average = sum / dataArray.length;
    setAudioVolume(Math.min(100, Math.round((average / 128) * 100)));

    animationFrameRef.current = requestAnimationFrame(updateVolumeAnalysis);
  }, [isRecording]);

  const startRecording = async () => {
    setPermissionError(null);
    setTranscript('');
    audioChunksRef.current = [];

    try {
      // 1. Request microphone stream
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      // 2. Setup AudioContext for visualizer
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      const audioCtx = new AudioCtx();
      audioContextRef.current = audioCtx;
      const source = audioCtx.createMediaStreamSource(stream);
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 64;
      source.connect(analyser);
      analyserRef.current = analyser;

      // 3. Setup MediaRecorder
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        setAudioBlob(blob);
      };

      mediaRecorder.start(250);

      // 4. Start Web Speech Recognition if available
      if (recognitionRef.current) {
        try {
          const langConfig = getLanguageByCode(languageCode);
          recognitionRef.current.lang = langConfig.sttCode || 'en-IN';
          recognitionRef.current.start();
        } catch (e) {
          console.log('Recognition already active or restart:', e);
        }
      }

      setIsRecording(true);
      animationFrameRef.current = requestAnimationFrame(updateVolumeAnalysis);
    } catch (err) {
      console.error('Error starting voice recording:', err);
      setPermissionError('Microphone access is required to speak your question. Please grant mic permissions.');
      setIsRecording(false);
    }
  };

  const stopRecording = useCallback(async () => {
    setIsRecording(false);
    setAudioVolume(0);

    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
    }

    if (recognitionRef.current) {
      try { recognitionRef.current.stop(); } catch (e) {}
    }

    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }

    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
    }

    if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
      try { audioContextRef.current.close(); } catch (e) {}
    }

    // Return the final recognized transcript or fallback
    return transcript;
  }, [transcript]);

  const resetRecording = () => {
    setTranscript('');
    setAudioBlob(null);
    setAudioVolume(0);
    setPermissionError(null);
  };

  return {
    isRecording,
    transcript,
    setTranscript,
    audioVolume,
    audioBlob,
    permissionError,
    isTranscribing,
    startRecording,
    stopRecording,
    resetRecording
  };
};
