'use client';

import { useState, useEffect, useRef } from 'react';
import { parseCommand, generateResponse, isValidCommand } from '@/utils/nlp';
import { categorizeItem } from '@/utils/storeCategorization';

interface VoiceInputProps {
  onCommand: (data: any) => void;
}

export default function VoiceInput({ onCommand }: VoiceInputProps) {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [feedback, setFeedback] = useState('');
  const [isSupported, setIsSupported] = useState(false);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    // Check if Web Speech API is supported
    if (typeof window !== 'undefined') {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      setIsSupported(!!SpeechRecognition);

      if (SpeechRecognition) {
        const recognition = new SpeechRecognition();
        recognition.continuous = false;
        recognition.interimResults = true;
        recognition.lang = 'en-US';

        recognition.onstart = () => {
          setIsListening(true);
          setFeedback('Listening...');
        };

        recognition.onresult = (event: any) => {
          const current = event.resultIndex;
          const transcriptText = event.results[current][0].transcript;
          setTranscript(transcriptText);

          // If it's a final result, process the command
          if (event.results[current].isFinal) {
            processCommand(transcriptText);
          }
        };

        recognition.onerror = (event: any) => {
          console.error('Speech recognition error:', event.error);
          setIsListening(false);
          setFeedback(`Error: ${event.error}`);
          setTimeout(() => setFeedback(''), 3000);
        };

        recognition.onend = () => {
          setIsListening(false);
        };

        recognitionRef.current = recognition;
      }
    }

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, []);

  const processCommand = (text: string) => {
    const command = parseCommand(text);

    if (!command || !isValidCommand(command)) {
      setFeedback("I didn't understand that. Try saying 'add milk' or 'I'm at Costco'");
      setTimeout(() => setFeedback(''), 4000);
      return;
    }

    // Handle different command types
    if (command.type === 'add' && command.item) {
      const { primaryStore } = categorizeItem(command.item);
      const itemData = {
        name: command.item,
        quantity: command.quantity,
        store: command.store || primaryStore,
        notes: command.notes,
      };

      onCommand(itemData);
      const response = generateResponse(command, true);
      setFeedback(response);
      setTimeout(() => setFeedback(''), 3000);
    } else if (command.type === 'location') {
      setFeedback(generateResponse(command, true));
      setTimeout(() => setFeedback(''), 3000);
    } else {
      setFeedback("Command recognized but not yet implemented");
      setTimeout(() => setFeedback(''), 3000);
    }

    setTranscript('');
  };

  const toggleListening = () => {
    if (!recognitionRef.current) return;

    if (isListening) {
      recognitionRef.current.stop();
    } else {
      setTranscript('');
      setFeedback('');
      recognitionRef.current.start();
    }
  };

  if (!isSupported) {
    return (
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
        <p className="text-sm text-yellow-800">
          Voice input is not supported in your browser. Please use Chrome, Edge, or Safari.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex flex-col items-center space-y-4">
        <h2 className="text-lg font-semibold text-gray-900">Voice Input</h2>

        {/* Microphone button */}
        <button
          onClick={toggleListening}
          className={`w-20 h-20 rounded-full flex items-center justify-center transition-all ${
            isListening
              ? 'bg-red-500 hover:bg-red-600 recording-pulse'
              : 'bg-blue-600 hover:bg-blue-700'
          } shadow-lg`}
          aria-label={isListening ? 'Stop listening' : 'Start listening'}
        >
          {isListening ? (
            <svg className="w-10 h-10 text-white" fill="currentColor" viewBox="0 0 20 20">
              <rect x="6" y="6" width="8" height="8" rx="1" />
            </svg>
          ) : (
            <svg className="w-10 h-10 text-white" fill="currentColor" viewBox="0 0 20 20">
              <path d="M7 4a3 3 0 016 0v6a3 3 0 11-6 0V4z" />
              <path d="M5.5 9.643a.75.75 0 00-1.5 0V10c0 3.06 2.29 5.585 5.25 5.954V17.5h-1.5a.75.75 0 000 1.5h4.5a.75.75 0 000-1.5h-1.5v-1.546A6.001 6.001 0 0016 10v-.357a.75.75 0 00-1.5 0V10a4.5 4.5 0 01-9 0v-.357z" />
            </svg>
          )}
        </button>

        {/* Status text */}
        <div className="text-center min-h-[60px]">
          {isListening && (
            <p className="text-sm text-gray-500 mb-2">
              Tap the button again to stop
            </p>
          )}

          {transcript && (
            <p className="text-lg text-gray-900 font-medium">
              "{transcript}"
            </p>
          )}

          {feedback && (
            <p className={`text-sm ${
              feedback.includes('Error') ? 'text-red-600' : 'text-green-600'
            } font-medium`}>
              {feedback}
            </p>
          )}

          {!isListening && !transcript && !feedback && (
            <p className="text-sm text-gray-500">
              Tap the microphone to start
            </p>
          )}
        </div>

        {/* Examples */}
        <div className="w-full mt-4 pt-4 border-t border-gray-200">
          <p className="text-xs text-gray-500 mb-2 font-medium">Try saying:</p>
          <div className="space-y-1">
            <p className="text-xs text-gray-600">"Add milk to my list"</p>
            <p className="text-xs text-gray-600">"I need 2 pounds of chicken"</p>
            <p className="text-xs text-gray-600">"I'm at Costco"</p>
          </div>
        </div>
      </div>
    </div>
  );
}
