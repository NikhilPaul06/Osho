// Saare lectures yahan hain. Naya lecture add karna ho toh bas ek line jodo:
//   { id: "YOUTUBE_VIDEO_ID", title: "Video ka title" }
// Video ID = YouTube link mein "watch?v=" ke baad wala hissa.
window.CATEGORIES = [
  {
    // Spotify wala channel: poori podcast series ek saath chalti hai
    key: "ashtavakra", emoji: "🕉️", name: "Ashtavakra Mahageeta", nameHi: "अष्टावक्र महागीता",
    desc: "Osho ke Hindi pravachan, poori series. Spotify par smooth chalti hai.",
    type: "spotify",
    uri: "spotify:show:41FxpQdlyXQyuU6FQsiAh1",
    cover: "https://image-cdn-fa.spotifycdn.com/image/ab6765630000ba8a8d45c75df370c4ad8c7d42d7",
    lectures: [{ id: "spotify", title: "Ashtavakra Mahageeta (Spotify)" }]
  },
  {
    key: "dhyaan", emoji: "🧘", name: "Dhyan", nameHi: "ध्यान",
    desc: "Meditation, awareness and the art of watching.",
    lectures: [
      { id: "2_3st3f-DJ8", title: "Meditation: The Most Valuable Contribution the East Has Made" },
      { id: "0tCujHezg7E", title: "Meditation: The Art of Watching" },
      { id: "wNl-_dRaLnw", title: "Meditation Leads to No-Mind" },
      { id: "TqmqB54JQ6s", title: "Zen: The Quantum Leap From Mind to No-Mind" }
    ]
  },
  {
    key: "prem", emoji: "❤️", name: "Prem", nameHi: "प्रेम",
    desc: "Talks on love, relationships and freedom.",
    lectures: [
      { id: "OAXghwgkqFg", title: "Love Is Authentic Only When It Gives Freedom" },
      { id: "1Swlo78Uz6Y", title: "Love Is the Highest Value in Life" },
      { id: "HCecWMgsVLY", title: "Your Lover Is an Experience of a Greater Love" }
    ]
  },
  {
    key: "jeevan", emoji: "🔥", name: "Jeevan aur Sahas", nameHi: "जीवन और साहस",
    desc: "Living fully, courage and change.",
    lectures: [
      { id: "HY9aw5cQRDQ", title: "The Greatest Courage Is Being Capable of Change" },
      { id: "jzeeViE_fvY", title: "From Unconsciousness to Consciousness" },
      { id: "3HQ2whW6zEU", title: "How Old Are You?" }
    ]
  },
  {
    key: "mrityu", emoji: "🌑", name: "Mrityu", nameHi: "मृत्यु",
    desc: "Death, impermanence and celebration.",
    lectures: [
      { id: "ygj-Cl8ebFE", title: "The Day You Will Die" },
      { id: "2nEyPAmMr5A", title: "Zen and the Art of Escaping the Circle of Life and Death" },
      { id: "gpk0YBKlWzU", title: "If You Knew the Day You Are Going to Die" },
      { id: "20jZW1Ak94g", title: "Yes, We Celebrate Death Too" }
    ]
  },
  {
    key: "hindi", emoji: "🕉️", name: "Hindi Pravachan", nameHi: "हिंदी प्रवचन",
    desc: "Osho ke Hindi pravachan.",
    lectures: [
      { id: "X1E6UJeQS3U", title: "मैं रोज-रोज तुम्हें समझाऊंगा" },
      { id: "D9RYvFjCxLs", title: "धर्म नहीं, खुद पर ध्यान दो" },
      { id: "_L3KPgvAFp0", title: "मुक्ति के लिए मोह का त्याग करना ही पड़ेगा" }
    ]
  }
];
