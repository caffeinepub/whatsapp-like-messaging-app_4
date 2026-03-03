# WhatsApp-like Messaging App

## Current State
- Basic frontend with chat UI (sidebar + chat panel), emoji picker, conversation list with sample data
- No backend persistence — all state is in-memory in React context
- No authentication or login system
- No calling feature

## Requested Changes (Diff)

### Add
- Phone number login screen: enter phone number → OTP verification flow (simulated/mock OTP for demo)
- After login, user profile is stored in backend (name, phone number, avatar initial)
- Backend persistence for conversations and messages (stored in Motoko stable vars)
- Real-feel chat: typing indicators, message status (sent/delivered/read ticks), timestamps, online/offline presence
- Voice call UI: in-call screen overlay with caller info, mute/end buttons, call duration timer (simulated, no real WebRTC)
- Video call UI: video call overlay with local/remote video placeholders, camera/mic toggle, end call button (simulated)
- Incoming call notification overlay with accept/decline buttons
- Message reactions (long press or hover to react with emoji)

### Modify
- App entry point: show login screen if not authenticated, else show chat
- Sidebar: show logged-in user's profile at bottom with logout option
- ChatContext replaced with backend-connected hooks
- Conversations and messages fetched from and saved to backend

### Remove
- Hardcoded sample data (replaced by backend seeded data per user)

## Implementation Plan
1. Backend: define User, Conversation, Message types. Stable storage for users, conversations, messages. APIs: registerUser, loginUser (by phone), sendMessage, getConversations, getMessages, setTyping, updateMessageStatus
2. Frontend login flow: PhoneLogin screen (enter phone) → OTPVerify screen → lands on chat
3. Update ChatContext to call backend APIs and persist state
4. Add calling UI components: VoiceCallScreen, VideoCallScreen, IncomingCallOverlay
5. Add typing indicator component in ChatPanel
6. Add message reaction UI (hover/long-press emoji picker on message bubble)
7. Add message status ticks (sent ✓, delivered ✓✓, read ✓✓ in blue)
8. Ensure mobile responsive layout preserved
