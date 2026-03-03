import Map "mo:core/Map";
import List "mo:core/List";
import Nat "mo:core/Nat";
import Text "mo:core/Text";
import Time "mo:core/Time";

module {
  type UserId = Text;
  type ConversationId = Nat;
  type MessageId = Nat;

  public type NewUserProfile = {
    userId : UserId;
    phoneNumber : Text;
    displayName : Text;
    lastSeen : Time.Time;
    isOnline : Bool;
  };

  public type NewConversation = {
    id : ConversationId;
    participantA : UserId;
    participantB : UserId;
    createdAt : Time.Time;
  };

  public type NewMessageStatus = {
    #sent;
    #delivered;
    #read;
  };

  public type NewMessage = {
    id : MessageId;
    conversationId : ConversationId;
    senderId : UserId;
    content : Text;
    timestamp : Time.Time;
    status : NewMessageStatus;
  };

  public type NewTypingIndicator = {
    userId : UserId;
    conversationId : ConversationId;
    isTyping : Bool;
  };

  public type NewActor = {
    nextConversationId : ConversationId;
    nextMessageId : MessageId;
    users : Map.Map<UserId, NewUserProfile>;
    conversations : Map.Map<ConversationId, NewConversation>;
    messages : Map.Map<ConversationId, List.List<NewMessage>>;
    typingIndicators : Map.Map<ConversationId, NewTypingIndicator>;
  };

  public func run(old : {}) : NewActor {
    {
      nextConversationId = 1;
      nextMessageId = 1;
      users = Map.empty<UserId, NewUserProfile>();
      conversations = Map.empty<ConversationId, NewConversation>();
      messages = Map.empty<ConversationId, List.List<NewMessage>>();
      typingIndicators = Map.empty<ConversationId, NewTypingIndicator>();
    };
  };
};
