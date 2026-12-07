// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// BIRTHDAY CONFIGURATION
// Edit this file to personalize the experience
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

const birthdayConfig = {
  // The birthday person's name
  recipientName: "Tanya",

  // ── INTRO SCENE ──────────────────────────
  intro: {
    line1: "Some people make the world a little more beautiful just by being in it.",
    line2: "Tonight, a little universe has been created just for you.",
    cta: "Enter Your Little Universe",
  },

  // ── BIRTHDAY REVEAL ──────────────────────
  birthday: {
    title: "Happy Birthday",
    subtitle: "Today we celebrate you ✨",
    cta: "Discover Memories",
  },

  // ── MEMORY GALLERY ───────────────────────
  // Place your own photos in public/images/memories/ and update the paths below (.jpg, .png, or .svg)

  memories: [
    {
      id: 1,
      src: "/images/memories/memory-1.jpeg",
      caption: "One of my favorite memories.",
      rotate: -3,
    },
    {
      id: 2,
      src: "/images/memories/memory-2.png",
      caption: "Moments I wish I could relive.",
      rotate: 2,
    },
    {
      id: 3,
      src: "/images/memories/memory-3.png",
      caption: "Some memories never fade.",
      rotate: -1,
    },
    {
      id: 4,
      src: "/images/memories/memory-4.png",
      caption: "Every picture tells a story.",
      rotate: 4,
    },
    {
      id: 5,
      src: "/images/memories/memory-5.png",
      caption: "Chasing horizon.",
      rotate: -2,
    },
    {
      id: 6,
      src: "/images/memories/memory-6.svg",
      caption: "Just a little piece of happiness.",
      rotate: 1,
    },
  ],


  // ── LETTER ───────────────────────────────
  letter: {
    teaser: "There's something I wanted to tell you...",
    greeting: "Hey Tanya! 🎀",
    body: `Happiest Birthday to You! 🎂🥳

So, it's your special day! Another year older, another year wiser (hopefully 😂), and another year of giving people reasons to laugh and sometimes get annoyed too!

First of all, I hope you have an amazing birthday filled with good food, lots of laughter, fun, surprises, and everything that makes you happy.

I'm genuinely glad to have a friend like you. Life becomes a little more fun when there are friends around who make ordinary moments memorable. And honestly, that's what friendship is all about — silly conversations, random jokes, unexpected plans, and memories that we'll laugh about later.

I hope this year brings you lots of success, new experiences, exciting opportunities, and plenty of reasons to be proud of yourself.

May you achieve all your goals, travel to the places you dream about, eat all your favourite food without worrying about calories (at least on your birthday 😂), and enjoy every little moment of life.

And please, don't become too mature this year. We still need the same crazy, fun version of you! 😂

Anyway, enjoy your day to the fullest. Keep smiling, keep laughing, and keep being yourself.

Once again, Happy Birthday, Tanya! Have the best year ahead! 🎉💗`,
    closing: "With all my love,",
    signature: "Your Friend ❤️",
  },

  // ── CAKE ─────────────────────────────────
  cake: {
    candleCount: 5,
    makeAWish: "Make a wish.",
    blowCTA: "Blow Out the Candles",
    wish: "May all your wishes come true! 🎂",
  },

  // ── MAGICAL FLOWER BLOOM ─────────────────
  flowers: {
    enabled: true,
    cta: "Let Flowers Bloom ✨",
    replayCTA: "Watch Bloom Again",
    nextCTA: "Grand Finale",
    message:
      "Like flowers bloom into something beautiful, may your life bloom into endless happiness.",
    finalText: "Happy Birthday ❤️",
    duration: 9, // Total bloom sequence duration in seconds
  },

  // ── GRAND FINALE ─────────────────────────
  finale: {
    line1: "May this year bring you everything your heart has been quietly wishing for.",
    line2: "You deserve all the beautiful things this universe has to offer.",
    finalWish: "Happy Birthday",
    replayCTA: "Relive the Magic ✨",
  },

  // ── GLOBAL BACKGROUND MUSIC ──────────────
  // Place your custom track at public/audio/birthday-music.mp3
  backgroundMusic: {
    enabled: true,
    src: "/audio/birthday-music.mp3",
    loop: true,
    volume: 0.5,
    autoplayAfterInteraction: true,
  },

  // ── AUDIO ────────────────────────────────
  audio: {
    customBirthday: "/audio/birthday-music.mp3",
    backgroundMusic: "/audio/birthday-music.mp3",
    musicVolume: 0.5,
    envelopeOpen: "/audio/envelope.mp3",
    candleBlow: "/audio/blow.mp3",
    celebration: "/audio/celebration.mp3",
  },
};

export default birthdayConfig;
