export interface Contact {
  id: string;
  name: string;
  initials: string;
  online: boolean;
  lastSeen?: string;
  avatarColor: string;
}

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  text: string;
  timestamp: Date;
  status: "sent" | "delivered" | "read";
}

export interface Conversation {
  id: string;
  contactId: string;
  messages: Message[];
  unreadCount: number;
  lastMessage?: Message;
}

const now = new Date();

function daysAgo(days: number, hours = 0, minutes = 0): Date {
  const d = new Date(now);
  d.setDate(d.getDate() - days);
  d.setHours(hours, minutes, 0, 0);
  return d;
}

function today(hours: number, minutes: number): Date {
  const d = new Date(now);
  d.setHours(hours, minutes, 0, 0);
  return d;
}

function yesterday(hours: number, minutes: number): Date {
  return daysAgo(1, hours, minutes);
}

export const CONTACTS: Contact[] = [
  {
    id: "c1",
    name: "Sarah Johnson",
    initials: "SJ",
    online: true,
    avatarColor: "bg-purple-500",
  },
  {
    id: "c2",
    name: "Marcus Rivera",
    initials: "MR",
    online: false,
    lastSeen: "last seen today at 1:45 PM",
    avatarColor: "bg-blue-500",
  },
  {
    id: "c3",
    name: "Emily Chen",
    initials: "EC",
    online: true,
    avatarColor: "bg-orange-500",
  },
  {
    id: "c4",
    name: "David Okafor",
    initials: "DO",
    online: false,
    lastSeen: "last seen yesterday at 9:30 PM",
    avatarColor: "bg-teal-500",
  },
  {
    id: "c5",
    name: "Priya Nair",
    initials: "PN",
    online: true,
    avatarColor: "bg-pink-500",
  },
  {
    id: "c6",
    name: "Jake Thompson",
    initials: "JT",
    online: false,
    lastSeen: "last seen 2 days ago",
    avatarColor: "bg-indigo-500",
  },
];

export const CONVERSATIONS: Conversation[] = [
  {
    id: "conv1",
    contactId: "c1",
    unreadCount: 0,
    messages: [
      {
        id: "m1-1",
        conversationId: "conv1",
        senderId: "c1",
        text: "Hey! Are you free this weekend? 😊",
        timestamp: daysAgo(2, 10, 15),
        status: "read",
      },
      {
        id: "m1-2",
        conversationId: "conv1",
        senderId: "me",
        text: "Yeah I should be! What did you have in mind?",
        timestamp: daysAgo(2, 10, 22),
        status: "read",
      },
      {
        id: "m1-3",
        conversationId: "conv1",
        senderId: "c1",
        text: "There's a new rooftop bar downtown that just opened. Some friends are going Saturday night 🎉",
        timestamp: daysAgo(2, 10, 35),
        status: "read",
      },
      {
        id: "m1-4",
        conversationId: "conv1",
        senderId: "me",
        text: "Oh nice! What time?",
        timestamp: daysAgo(2, 10, 40),
        status: "read",
      },
      {
        id: "m1-5",
        conversationId: "conv1",
        senderId: "c1",
        text: "Around 8pm. We can grab dinner first if you want?",
        timestamp: daysAgo(2, 10, 48),
        status: "read",
      },
      {
        id: "m1-6",
        conversationId: "conv1",
        senderId: "me",
        text: "Sounds perfect! I'm in 🙌",
        timestamp: daysAgo(2, 11, 0),
        status: "read",
      },
      {
        id: "m1-7",
        conversationId: "conv1",
        senderId: "c1",
        text: "Amazing! I'll send you the address. Can't wait! 💃",
        timestamp: yesterday(14, 20),
        status: "read",
      },
      {
        id: "m1-8",
        conversationId: "conv1",
        senderId: "me",
        text: "Got it, looking forward to it!",
        timestamp: yesterday(14, 35),
        status: "read",
      },
      {
        id: "m1-9",
        conversationId: "conv1",
        senderId: "c1",
        text: "By the way, dress code is smart casual 👗",
        timestamp: today(9, 15),
        status: "read",
      },
      {
        id: "m1-10",
        conversationId: "conv1",
        senderId: "me",
        text: "Perfect, I'll keep that in mind. See you Saturday!",
        timestamp: today(9, 22),
        status: "delivered",
      },
    ],
  },
  {
    id: "conv2",
    contactId: "c2",
    unreadCount: 5,
    messages: [
      {
        id: "m2-1",
        conversationId: "conv2",
        senderId: "me",
        text: "Hey Marcus! Did you watch the game last night?",
        timestamp: yesterday(20, 5),
        status: "read",
      },
      {
        id: "m2-2",
        conversationId: "conv2",
        senderId: "c2",
        text: "Yes! What a match! That last-minute goal was insane 🔥",
        timestamp: yesterday(20, 12),
        status: "read",
      },
      {
        id: "m2-3",
        conversationId: "conv2",
        senderId: "me",
        text: "I couldn't believe it! The whole stadium went crazy",
        timestamp: yesterday(20, 18),
        status: "read",
      },
      {
        id: "m2-4",
        conversationId: "conv2",
        senderId: "c2",
        text: "Were you there live?!",
        timestamp: yesterday(20, 22),
        status: "read",
      },
      {
        id: "m2-5",
        conversationId: "conv2",
        senderId: "me",
        text: "Nah, watched it at the pub with some mates. Still epic though",
        timestamp: yesterday(20, 30),
        status: "read",
      },
      {
        id: "m2-6",
        conversationId: "conv2",
        senderId: "c2",
        text: "Next home game is in two weeks. We should get tickets 👀",
        timestamp: today(8, 45),
        status: "read",
      },
      {
        id: "m2-7",
        conversationId: "conv2",
        senderId: "c2",
        text: "I already checked — there are still some decent seats available",
        timestamp: today(8, 50),
        status: "read",
      },
      {
        id: "m2-8",
        conversationId: "conv2",
        senderId: "c2",
        text: "Section B row 12, right behind the goal. £45 each",
        timestamp: today(9, 0),
        status: "read",
      },
      {
        id: "m2-9",
        conversationId: "conv2",
        senderId: "c2",
        text: "You in? We need to book today before they sell out",
        timestamp: today(9, 5),
        status: "read",
      },
      {
        id: "m2-10",
        conversationId: "conv2",
        senderId: "c2",
        text: "Also Tom and Raj are coming too, the more the merrier! ⚽",
        timestamp: today(9, 10),
        status: "read",
      },
    ],
  },
  {
    id: "conv3",
    contactId: "c3",
    unreadCount: 2,
    messages: [
      {
        id: "m3-1",
        conversationId: "conv3",
        senderId: "c3",
        text: "Hi! I just finished that book you recommended 📚",
        timestamp: daysAgo(2, 16, 30),
        status: "read",
      },
      {
        id: "m3-2",
        conversationId: "conv3",
        senderId: "me",
        text: "Oh nice! What did you think?",
        timestamp: daysAgo(2, 16, 45),
        status: "read",
      },
      {
        id: "m3-3",
        conversationId: "conv3",
        senderId: "c3",
        text: "I absolutely loved it! The ending completely surprised me",
        timestamp: daysAgo(2, 17, 0),
        status: "read",
      },
      {
        id: "m3-4",
        conversationId: "conv3",
        senderId: "me",
        text: "Right?! I stayed up until 2am finishing it haha",
        timestamp: daysAgo(2, 17, 10),
        status: "read",
      },
      {
        id: "m3-5",
        conversationId: "conv3",
        senderId: "c3",
        text: "Same! Do you have any other recommendations? I need more 😍",
        timestamp: daysAgo(2, 17, 20),
        status: "read",
      },
      {
        id: "m3-6",
        conversationId: "conv3",
        senderId: "me",
        text: "Definitely! I'll make you a list. The author has two other books that are just as good",
        timestamp: yesterday(11, 30),
        status: "read",
      },
      {
        id: "m3-7",
        conversationId: "conv3",
        senderId: "c3",
        text: "Perfect! Also, are you joining the book club meeting Thursday?",
        timestamp: today(10, 20),
        status: "read",
      },
      {
        id: "m3-8",
        conversationId: "conv3",
        senderId: "c3",
        text: "We're discussing this one and choosing the next read 🎊",
        timestamp: today(10, 22),
        status: "read",
      },
    ],
  },
  {
    id: "conv4",
    contactId: "c4",
    unreadCount: 12,
    messages: [
      {
        id: "m4-1",
        conversationId: "conv4",
        senderId: "me",
        text: "David! Long time no talk. How's the new job going?",
        timestamp: daysAgo(2, 9, 0),
        status: "read",
      },
      {
        id: "m4-2",
        conversationId: "conv4",
        senderId: "c4",
        text: "It's been incredible honestly! The team is great and the work is challenging",
        timestamp: daysAgo(2, 9, 20),
        status: "read",
      },
      {
        id: "m4-3",
        conversationId: "conv4",
        senderId: "me",
        text: "That's great to hear! Are you settling into the new city ok?",
        timestamp: daysAgo(2, 9, 35),
        status: "read",
      },
      {
        id: "m4-4",
        conversationId: "conv4",
        senderId: "c4",
        text: "Yeah mostly! Still exploring. Found an amazing coffee shop near the office",
        timestamp: daysAgo(2, 9, 50),
        status: "read",
      },
      {
        id: "m4-5",
        conversationId: "conv4",
        senderId: "c4",
        text: "You should come visit sometime! The city has a lot going on",
        timestamp: yesterday(15, 10),
        status: "read",
      },
      {
        id: "m4-6",
        conversationId: "conv4",
        senderId: "c4",
        text: "I found this amazing street food market too",
        timestamp: today(7, 30),
        status: "read",
      },
      {
        id: "m4-7",
        conversationId: "conv4",
        senderId: "c4",
        text: "Every Friday evening they have live music. It's so lively 🌟",
        timestamp: today(7, 35),
        status: "read",
      },
      {
        id: "m4-8",
        conversationId: "conv4",
        senderId: "c4",
        text: "Also there's an art exhibition this month that looks really cool",
        timestamp: today(7, 40),
        status: "read",
      },
      {
        id: "m4-9",
        conversationId: "conv4",
        senderId: "c4",
        text: "Modern photography — right up your alley I think 📸",
        timestamp: today(7, 45),
        status: "read",
      },
      {
        id: "m4-10",
        conversationId: "conv4",
        senderId: "c4",
        text: "I'll send you the details. When are you free next month?",
        timestamp: today(7, 50),
        status: "read",
      },
      {
        id: "m4-11",
        conversationId: "conv4",
        senderId: "c4",
        text: "The weekend of the 15th could work great, they have a festival then too",
        timestamp: today(7, 55),
        status: "read",
      },
      {
        id: "m4-12",
        conversationId: "conv4",
        senderId: "c4",
        text: "Let me know and I'll sort out accommodation for you!",
        timestamp: today(8, 0),
        status: "read",
      },
    ],
  },
  {
    id: "conv5",
    contactId: "c5",
    unreadCount: 0,
    messages: [
      {
        id: "m5-1",
        conversationId: "conv5",
        senderId: "c5",
        text: "The project proposal is looking really good!",
        timestamp: daysAgo(2, 14, 0),
        status: "read",
      },
      {
        id: "m5-2",
        conversationId: "conv5",
        senderId: "me",
        text: "Thank you! I spent a lot of time on the market research section",
        timestamp: daysAgo(2, 14, 15),
        status: "read",
      },
      {
        id: "m5-3",
        conversationId: "conv5",
        senderId: "c5",
        text: "It shows 💪 The data visualization slides are particularly strong",
        timestamp: daysAgo(2, 14, 30),
        status: "read",
      },
      {
        id: "m5-4",
        conversationId: "conv5",
        senderId: "me",
        text: "I think the board will respond well to the ROI projections",
        timestamp: daysAgo(2, 14, 45),
        status: "read",
      },
      {
        id: "m5-5",
        conversationId: "conv5",
        senderId: "c5",
        text: "Absolutely. Are you nervous about the presentation?",
        timestamp: yesterday(9, 0),
        status: "read",
      },
      {
        id: "m5-6",
        conversationId: "conv5",
        senderId: "me",
        text: "A little! But I've rehearsed it enough times now",
        timestamp: yesterday(9, 10),
        status: "read",
      },
      {
        id: "m5-7",
        conversationId: "conv5",
        senderId: "c5",
        text: "You'll smash it! Let me know how it goes 🤞",
        timestamp: yesterday(9, 15),
        status: "read",
      },
      {
        id: "m5-8",
        conversationId: "conv5",
        senderId: "me",
        text: "Will do! Thanks for all your support on this",
        timestamp: yesterday(9, 20),
        status: "read",
      },
      {
        id: "m5-9",
        conversationId: "conv5",
        senderId: "c5",
        text: "Of course! That's what colleagues are for 😊",
        timestamp: today(11, 5),
        status: "read",
      },
      {
        id: "m5-10",
        conversationId: "conv5",
        senderId: "me",
        text: "They approved the budget! We're moving forward 🎉",
        timestamp: today(11, 30),
        status: "delivered",
      },
    ],
  },
  {
    id: "conv6",
    contactId: "c6",
    unreadCount: 0,
    messages: [
      {
        id: "m6-1",
        conversationId: "conv6",
        senderId: "me",
        text: "Jake! Have you tried that new Thai place on Oak Street?",
        timestamp: daysAgo(2, 12, 0),
        status: "read",
      },
      {
        id: "m6-2",
        conversationId: "conv6",
        senderId: "c6",
        text: "Not yet but I've heard amazing things! Is it good?",
        timestamp: daysAgo(2, 12, 20),
        status: "read",
      },
      {
        id: "m6-3",
        conversationId: "conv6",
        senderId: "me",
        text: "SO good. Best pad thai I've ever had honestly",
        timestamp: daysAgo(2, 12, 30),
        status: "read",
      },
      {
        id: "m6-4",
        conversationId: "conv6",
        senderId: "c6",
        text: "You're killing me 😂 I need to go this week",
        timestamp: daysAgo(2, 12, 45),
        status: "read",
      },
      {
        id: "m6-5",
        conversationId: "conv6",
        senderId: "me",
        text: "Want to go together? Maybe Wednesday lunch?",
        timestamp: daysAgo(2, 13, 0),
        status: "read",
      },
      {
        id: "m6-6",
        conversationId: "conv6",
        senderId: "c6",
        text: "Wednesday works! What time? 12:30?",
        timestamp: yesterday(18, 30),
        status: "read",
      },
      {
        id: "m6-7",
        conversationId: "conv6",
        senderId: "me",
        text: "Perfect, 12:30 it is. I'll book a table",
        timestamp: yesterday(18, 45),
        status: "read",
      },
      {
        id: "m6-8",
        conversationId: "conv6",
        senderId: "c6",
        text: "Legend! See you then 🍜",
        timestamp: yesterday(19, 0),
        status: "read",
      },
      {
        id: "m6-9",
        conversationId: "conv6",
        senderId: "me",
        text: "See you Wednesday! 👋",
        timestamp: today(8, 30),
        status: "read",
      },
    ],
  },
];

// Attach lastMessage to each conversation
for (const conv of CONVERSATIONS) {
  if (conv.messages.length > 0) {
    conv.lastMessage = conv.messages[conv.messages.length - 1];
  }
}
