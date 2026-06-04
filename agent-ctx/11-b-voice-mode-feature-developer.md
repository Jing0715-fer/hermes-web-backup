---
Task ID: 11-b
Agent: Voice Mode Feature Developer
Task: Add Voice Mode panel with TTS/ASR integration

Work Log:
- Created /src/app/api/tts/route.ts - POST endpoint for text-to-speech using z-ai-web-dev-sdk
- Created /src/app/api/asr/route.ts - POST endpoint for speech-to-text using z-ai-web-dev-sdk
- Created /src/components/hermes/voice-panel.tsx - Comprehensive voice panel with 4 tabs
- Updated /src/lib/store.ts - Added 'voice' to PanelType union
- Updated /src/components/hermes/sidebar.tsx - Added Voice/Mic button between Messaging and Profiles
- Updated /src/app/page.tsx - Added VoicePanel import, panel component, and label
- Fixed pre-existing lint error in chat-panel.tsx (missing closing brace in placeholder JSX)

Stage Summary:
- Voice panel with TTS/ASR integration complete
- Backend API routes for text-to-speech and speech-to-text using z-ai-web-dev-sdk
- Frontend voice panel with 4 tabs: Input, Output, Settings, History
  - Input: Large mic button with pulse animation, waveform visualization, transcription, send-to-chat
  - Output: Voice selection (6 voices), speed/volume sliders, TTS text input, playback controls with waveform
  - Settings: Language selection (8 languages), auto-speak, push-to-talk, noise suppression, VAD sensitivity
  - History: Recent voice interactions list with playback, delete, clear all
- Integrated into sidebar navigation (between Messaging and Profiles)
- Panel routing added to main page
- Lint passes cleanly
