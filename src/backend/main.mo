import Map "mo:core/Map";
import List "mo:core/List";
import Iter "mo:core/Iter";
import Principal "mo:core/Principal";
import Time "mo:core/Time";
import Nat "mo:core/Nat";
import Text "mo:core/Text";
import Migration "migration";

(with migration = Migration.run)
actor {
  type UserId = Text;
  type ConversationId = Nat;
  type MessageId = Nat;

  // User profile and presence
  public type UserProfile = {
    userId : UserId;
    phoneNumber : Text;
    displayName : Text;
    lastSeen : Time.Time;
    isOnline : Bool;
  };

  // Conversation between two users
  public type Conversation = {
    id : ConversationId;
    participantA : UserId;
    participantB : UserId;
    createdAt : Time.Time;
  };

  // Message status
  public type MessageStatus = {
    #sent;
    #delivered;
    #read;
  };

  // Message in a conversation
  public type Message = {
    id : MessageId;
    conversationId : ConversationId;
    senderId : UserId;
    content : Text;
    timestamp : Time.Time;
    status : MessageStatus;
  };

  // Typing indicator
  public type TypingIndicator = {
    userId : UserId;
    conversationId : ConversationId;
    isTyping : Bool;
  };

  // Storage
  var nextConversationId : ConversationId = 1;
  var nextMessageId : MessageId = 1;
  let users = Map.empty<UserId, UserProfile>();
  let conversations = Map.empty<ConversationId, Conversation>();
  let messages = Map.empty<ConversationId, List.List<Message>>();
  let typingIndicators = Map.empty<ConversationId, TypingIndicator>();

  // User management
  public shared ({ caller }) func createUser(userId : UserId, phoneNumber : Text, displayName : Text) : async Bool {
    let userProfile : UserProfile = {
      userId;
      phoneNumber;
      displayName;
      lastSeen = Time.now();
      isOnline = true;
    };
    users.add(userId, userProfile);
    true;
  };

  public query ({ caller }) func getUserProfile(userId : UserId) : async ?UserProfile {
    users.get(userId);
  };

  public query ({ caller }) func getAllUsers() : async [UserProfile] {
    users.values().toArray();
  };

  // Conversations
  public shared ({ caller }) func createConversation(participantA : UserId, participantB : UserId) : async ?Conversation {
    switch (users.get(participantA), users.get(participantB)) {
      case (?_a, ?_b) {
        let convId = nextConversationId;
        nextConversationId += 1;
        let conversation : Conversation = {
          id = convId;
          participantA;
          participantB;
          createdAt = Time.now();
        };
        conversations.add(convId, conversation);
        ?conversation;
      };
      case (_, _) { null };
    };
  };

  public query ({ caller }) func getConversations(userId : UserId) : async [Conversation] {
    conversations.values().filter(
      func(conversation) {
        conversation.participantA == userId or conversation.participantB == userId
      }
    ).toArray();
  };

  public query ({ caller }) func getConversation(conversationId : ConversationId) : async ?Conversation {
    conversations.get(conversationId);
  };

  // Messages
  public shared ({ caller }) func sendMessage(conversationId : ConversationId, senderId : UserId, content : Text) : async ?Message {
    switch (conversations.get(conversationId), users.get(senderId)) {
      case (?_conv, ?_sender) {
        let msgId = nextMessageId;
        nextMessageId += 1;
        let message : Message = {
          id = msgId;
          conversationId;
          senderId;
          content;
          timestamp = Time.now();
          status = #sent;
        };

        switch (messages.get(conversationId)) {
          case (?msgList) {
            msgList.add(message);
          };
          case (null) {
            let newList = List.empty<Message>();
            newList.add(message);
            messages.add(conversationId, newList);
          };
        };
        ?message;
      };
      case (_, _) { null };
    };
  };

  public query ({ caller }) func getMessages(conversationId : ConversationId) : async [Message] {
    switch (messages.get(conversationId)) {
      case (?msgList) { msgList.toArray() };
      case (null) { [] };
    };
  };

  public query ({ caller }) func getLastNMessages(conversationId : ConversationId, n : Nat) : async [Message] {
    switch (messages.get(conversationId)) {
      case (?msgList) {
        let array = msgList.toArray();
        let arraySize = array.size();
        if (arraySize <= n) {
          return array;
        } else {
          let start = if (n >= arraySize) { 0 } else { arraySize - n };
          return array.sliceToArray(start, arraySize);
        };
      };
      case (null) { [] };
    };
  };

  public shared ({ caller }) func updateMessageStatus(conversationId : ConversationId, messageId : MessageId, status : MessageStatus) : async Bool {
    switch (messages.get(conversationId)) {
      case (?msgList) {
        let updatedList = msgList.map<Message, Message>(
          func(msg) {
            if (msg.id == messageId) {
              { msg with status };
            } else {
              msg;
            };
          }
        );
        messages.add(conversationId, updatedList);
        true;
      };
      case (null) { false };
    };
  };

  // Typing indicators
  public shared ({ caller }) func setTypingIndicator(userId : UserId, conversationId : ConversationId, isTyping : Bool) : async () {
    let indicator : TypingIndicator = {
      userId;
      conversationId;
      isTyping;
    };
    typingIndicators.add(conversationId, indicator);
  };

  public query ({ caller }) func getTypingIndicator(conversationId : ConversationId) : async ?TypingIndicator {
    typingIndicators.get(conversationId);
  };

  // Presence
  public shared ({ caller }) func setUserOnline(userId : UserId) : async Bool {
    switch (users.get(userId)) {
      case (?profile) {
        let updatedProfile = { profile with isOnline = true };
        users.add(userId, updatedProfile);
        true;
      };
      case (null) { false };
    };
  };

  public shared ({ caller }) func setUserOffline(userId : UserId) : async Bool {
    switch (users.get(userId)) {
      case (?profile) {
        let updatedProfile = { profile with isOnline = false; lastSeen = Time.now() };
        users.add(userId, updatedProfile);
        true;
      };
      case (null) { false };
    };
  };

  public query ({ caller }) func getUserPresence(userId : UserId) : async ?Bool {
    switch (users.get(userId)) {
      case (?profile) { ?profile.isOnline };
      case (null) { null };
    };
  };

  public query ({ caller }) func getLastSeen(userId : UserId) : async ?Time.Time {
    switch (users.get(userId)) {
      case (?profile) { ?profile.lastSeen };
      case (null) { null };
    };
  };

  // Simple test function
  public query ({ caller }) func ping() : async () {
    ();
  };
};
