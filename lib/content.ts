/**
 * SAMPLE CONTENT for the public site (copy, service times, ministries, photo paths).
 * Replace with real content. Things the admin edits live in the database instead:
 * events (Admin > Events), contact details and giving (Admin > Settings), counseling (Admin > Counseling).
 * Images live in /public/images/sample: replace them with real photos using the same file names.
 */

export type Gathering = {
  id: string;
  day: string;
  time: string;
  title: string;
  description: string;
  image: string;
};

const IMG = (n: string) => `/images/sample/${n}.jpg`;

/** Hero: an open statement (Isaiah 56:7), the highlighted phrase in gold. */
export const HERO_HEADLINE = {
  line1: "A house of prayer",
  lead: "for",
  highlight: "all nations",
};
/** Real photos from PCCG Indianapolis (compressed WebP in /public/images/church). */
export const CH = (n: string) => `/images/church/${n}.webp`;

export const HERO_TAGLINE =
  "Spirit-filled worship and prayer, the living Word, salvation in Jesus Christ and revival for every heart. Come as you are; there is a seat for you here in Indianapolis.";

export const HERO_IMAGES = {
  colA: [
    CH("worship-wide"),
    CH("women-worship"),
    CH("pastor-preaching"),
    CH("prayer-night"),
    CH("celebration"),
    CH("welcome"),
  ],
  colB: [
    CH("prayer"),
    CH("general-overseer-ministering"),
    CH("womens-fellowship"),
    CH("sunday-service"),
    CH("offering"),
    CH("family-celebration"),
  ],
};

export const QUICK_LINKS = [
  {
    eyebrow: "Who we are",
    title: "About us",
    href: "/about",
    image: CH("sunday-service"),
  },
  {
    eyebrow: "Become part of the family",
    title: "Connect with us",
    href: "/join",
    image: CH("celebration"),
  },
  {
    eyebrow: "What's coming up",
    title: "Events",
    href: "/events",
    image: CH("women-worship"),
  },
];

export const MANIFESTO = [
  "Salvation",
  "Prayer",
  "Worship",
  "The Word",
  "Fellowship",
  "Charity",
  "Revival",
];

export const WELCOME = {
  description:
    "Prayer Centre Church of God is a growing family of believers with a heart for lost souls and a hunger for revival. Whether you are visiting for the first time, searching for God or looking for a church to call home, there is a seat for you here.",
};

export const PASTOR_LETTER = {
  heading: "Welcome home.",
  paragraphs: [
    "Dear friend,",
    "Thank you for stopping by. Whatever brought you here today, whether curiosity, a season of searching or a longing to pray with others, we believe it is no accident.",
    "At Prayer Centre Church of God, prayer is the heartbeat of everything we do. We gather to worship, to study the Word and to carry one another's burdens as a family, believing God for lost souls to be saved and for revival in our city.",
    "Come as you are. We would love to meet you, pray with you and walk with you as we follow Jesus Christ together.",
  ],
  signOff: "With love,",
};

export const GATHERINGS: Gathering[] = [
  {
    id: "01",
    day: "Sunday",
    time: "10:00 AM",
    title: "Worship Service",
    description: "Praise, worship and the Word: our main family gathering.",
    image: CH("worship-wide"),
  },
  {
    id: "02",
    day: "Tuesday",
    time: "7:00 PM",
    title: "Bible Study",
    description: "Going deeper into Scripture together, verse by verse.",
    image: CH("pastor-preaching"),
  },
  {
    id: "03",
    day: "Friday",
    time: "7:00 PM",
    title: "Prayer Night",
    description: "An evening of intercession, healing and breakthrough prayer.",
    image: CH("prayer-night"),
  },
  {
    id: "04",
    day: "First Saturday",
    time: "9:00 AM",
    title: "Youth & Family",
    description: "Fellowship, mentoring and activities for every generation.",
    image: CH("family-celebration"),
  },
];

export const GALLERY = {
  heading: "Life at PCCG",
  copy: "Moments of worship, prayer and fellowship from our church family in Indianapolis.",
  images: [
    CH("celebration"),
    CH("go-and-pastor-victor"),
    CH("prayer"),
    CH("thanksgiving-dinner"),
    CH("child-dedication"),
    CH("womens-fellowship"),
    CH("general-overseer-ministering"),
    CH("mens-fellowship"),
  ],
};

export const ABOUT = {
  story: [
    "Prayer Centre Church of God Worldwide is a ministry built on prayer, the uncompromised Word of God and the love of Jesus Christ shown in charity. Under the leadership of our General Overseer, the church has grown into a family of congregations.",
    "The Indianapolis branch carries that same fire to the heart of Indiana: a place where the lost find salvation in Jesus Christ, believers are revived, and people encounter God in prayer, grow in faith, find true community and reach out in charity to families and neighbours in need.",
  ],
  beliefs: [
    {
      title: "Salvation",
      text: "Jesus Christ came to seek and save the lost. We share the Gospel so every soul can find new life in Him.",
    },
    {
      title: "Prayer",
      text: "We believe prayer changes things, and we make it the foundation of all we do.",
    },
    {
      title: "The Word",
      text: "Scripture is our authority for faith and life.",
    },
    {
      title: "The Spirit",
      text: "We welcome the presence and power of the Holy Spirit.",
    },
    {
      title: "Charity",
      text: "We show the love of Christ in practical ways, caring for the needy, the widow and our neighbours, and making church a family where everyone belongs.",
    },
    {
      title: "Revival",
      text: "We pray and labour for a fresh move of God in our lives, our city and the nations.",
    },
  ],
};

/** Leader profiles (source: pccgmd.com/about and prayercentrechurchofgod.org). */
export const LEADER_BIOS = {
  generalOverseer: {
    role: "General Overseer",
    note: "Founder, Prayer Centre Church of God Worldwide",
    roles: ["Founder of PCCG, headquartered in Akure, Nigeria"],
    bio: [
      "Prophet Samson Oluwamodede was born into a Muslim family in Iwo, Osun State, Nigeria. He worked as a butcher, a newspaper vendor and a civil servant before giving his life to Christ in 1987.",
      'During a three-day marathon fast he received a vision in which a heavenly voice declared: "What I gave to Peter and John is what I have given to you." That encounter launched a ministry of prayer, deliverance and prophetic instruction that has grown into PCCG Worldwide, with branches across Nigeria, the United Kingdom and the United States.',
      "He regularly ministers in North America through his Prophetic Tours, gathering people for intensive prayer, deliverance and pastoral counseling.",
    ],
  },
  goWife: {
    role: "Wife of the General Overseer",
    note: "Prayer Centre Church of God Worldwide",
    roles: [] as string[],
    bio: [
      "Lady Evangelist Olajumoke Oluwamodede serves alongside her husband, Prophet Samson Oluwamodede, in the work of Prayer Centre Church of God Worldwide.",
    ],
  },
  headPastor: {
    role: "Lead Pastor",
    note: "Executive Director, International Operations & Administration",
    roles: [
      "Executive Director, International Operations & Administration",
      "Oversees PCCG's US branches: Indianapolis, Baltimore & Houston",
      "Worldwide Youth President",
      "Registrar, PCCG Bible College",
      "Director, Discipleship Ministry",
      "Chairman, Sunday School Editorial Board",
    ],
    bio: [
      "As Executive Director of International Operations and Administration, Pastor Victor Ayobami Oluwamodede is based in the United States, where he oversees and coordinates the affairs of PCCG's three US branches in Indianapolis, Baltimore and Houston. He works directly under the supervision of the General Overseer at the international headquarters in Nigeria, ensuring that the vision, policies and administrative direction of the church are implemented across its US branches.",
      "He is passionate about preaching the Gospel of Jesus Christ, making disciples, developing leaders and raising believers who are firmly grounded in God's Word.",
      "He holds a B.Sc. in Economics from Bowen University and a Master's degree from the University of Dundee, Scotland. He is devoted to teaching the Word, mentoring young leaders and helping people grow in their faith and fulfill God's purpose for their lives.",
      "He is happily married to Elizabeth Oluwamodede, and they are blessed with a daughter.",
    ],
  },
};

export const MINISTRIES = [
  {
    title: "Youth",
    text: "Faith, friendship and purpose for teens and young adults.",
    image: CH("prayer-night"),
  },
  {
    title: "Children",
    text: "A safe, joyful place for kids to know and love Jesus Christ.",
    image: CH("child-dedication"),
  },
  {
    title: "Choir & Worship",
    text: "Leading the church into God's presence through song.",
    image: CH("women-worship"),
  },
  {
    title: "Prayer Team",
    text: "Standing in the gap for the church, the city and the nations.",
    image: CH("prayer"),
  },
  {
    title: "Hospitality",
    text: "Welcoming every guest like family from the moment they arrive.",
    image: CH("thanksgiving-dinner"),
  },
  {
    title: "Evangelism & Outreach",
    text: "Taking the Gospel of Jesus Christ to the streets of Indianapolis so lost souls can be saved and restored.",
    image: CH("welcome"),
  },
];

export const CHURCH_FAMILY = {
  text: "From first-time guests to long-time members, PCCG Indianapolis is a family that prays together, reaches the lost together and does life together.",
  images: [
    CH("celebration"),
    CH("family-celebration"),
    CH("womens-fellowship"),
    CH("mens-fellowship"),
  ],
};

export const PASTOR_IMAGES = {
  portrait: "/images/pastor/pastor-victor-arms.jpg",
  chin: "/images/pastor/pastor-victor-chin.jpg",
  smile: "/images/pastor/pastor-victor-smile.jpg",
  grey: "/images/pastor/pastor-victor-grey.jpg",
  fullCutout: "/images/pastor/pastor-victor-full-cutout.webp",
  smileCutout: "/images/pastor/pastor-victor-smile-cutout.webp",
  headshot: "/images/pastor/pastor-victor-headshot.jpg",
  welcome: "/images/pastor/pastor-victor-welcome.jpg",
  welcomeCutout: "/images/pastor/pastor-victor-welcome-cutout.webp",
};

/** Cut-out of the General Overseer preaching, blended into the home hero. */
export const GENERAL_OVERSEER_CUTOUT = CH("general-overseer-portrait-cutout");

export const US_FLAG = IMG("us-flag");

export const LEADER_IMAGES = {
  generalOverseer: IMG("leader-general-overseer"),
  /** About page: studio portrait in white jacket and clergy shirt */
  generalOverseerAlt: CH("general-overseer-stairs"),
  goWife: CH("lady-evangelist"),
  headPastor: "/images/pastor/pastor-victor-headshot.jpg",
};
