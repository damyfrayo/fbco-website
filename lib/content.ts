/**
 * Public-site content for First Baptist Church, Ojodu (copy, service times, ministries, photo paths).
 * Things the admin edits live in the database instead:
 * events (Admin > Events), contact details and giving (Admin > Settings), counseling (Admin > Counseling),
 * and every photo (Admin > Site photos).
 *
 * PHOTOS: the pastors' photos are in /public/images/church (WebP; cut-outs have transparent backgrounds).
 * Other sections still use neutral stock photos from /public/images/sample until more church photos arrive.
 */

export type Gathering = {
  id: string;
  day: string;
  time: string;
  title: string;
  description: string;
  image: string;
};

/** Neutral stock photos (placeholders until the church's own photos are added). */
const IMG = (n: string) => `/images/sample/${n}.jpg`;
/** The church's own photos (compressed WebP in /public/images/church). */
export const CH = (n: string) => `/images/church/${n}.webp`;

/** Hero headline, from the church's statement: extending the love of Christ to all nations. */
export const HERO_HEADLINE = {
  line1: "Extending the love",
  lead: "of Christ to",
  highlight: "all nations",
};

export const HERO_TAGLINE =
  "Preaching the Gospel of Jesus Christ and making disciples in Ojodu and beyond. Come as you are; there is a seat for you here.";

export const HERO_IMAGES = {
  colA: [CH("senior-pastor-preaching"), IMG("choir"), CH("communion-table"), IMG("fellowship"), CH("senior-pastor-smiling"), IMG("children")],
  colB: [CH("pastors-red-stole"), IMG("family-2"), CH("senior-pastor-white-agbada"), IMG("outreach"), CH("pastors-yellow-wall"), IMG("youth")],
};

export const QUICK_LINKS = [
  { eyebrow: "Who we are", title: "About us", href: "/about", image: CH("senior-pastor-white-agbada") },
  { eyebrow: "Become part of the family", title: "Connect with us", href: "/join", image: IMG("worship") },
  { eyebrow: "What's coming up", title: "Events", href: "/events", image: IMG("choir") },
];

export const MANIFESTO = [
  "The Gospel",
  "Discipleship",
  "Worship",
  "The Word",
  "Prayer",
  "Fellowship",
  "Missions",
];

export const WELCOME = {
  description:
    "First Baptist Church, Ojodu has been a home for families by Berger since 1980. We are known as The Loving People, and whether you are visiting for the first time, searching for God or looking for a church to call home, there is a seat for you here.",
};

/** Placeholder letter: the Lead Pastor should review and approve this wording. */
export const PASTOR_LETTER = {
  heading: "Welcome home.",
  paragraphs: [
    "Dear friend,",
    "Thank you for stopping by. Whatever brought you here today, whether curiosity, a season of searching or a longing for a church family, we believe it is no accident.",
    "At First Baptist Church, Ojodu, our desire is simple: to extend the love of Christ to all nations by preaching the Gospel and through discipleship. We gather to worship, to study the Word, to pray and to carry one another's burdens as a family.",
    "Come as you are. We would love to meet you, pray with you and walk with you as we follow Jesus Christ together.",
  ],
  signOff: "With love,",
};

export const GATHERINGS: Gathering[] = [
  {
    id: "sunday-school",
    day: "Sunday",
    time: "8:00 AM",
    title: "Sunday School",
    description: "Classes for every age, opening the Bible together before service.",
    image: IMG("bible-study"),
  },
  {
    id: "discipleship",
    day: "Sunday",
    time: "8:45 AM",
    title: "Disciple Lifestyle",
    description: "Growing as followers of Jesus in everyday life.",
    image: IMG("fellowship"),
  },
  {
    id: "sunday-service",
    day: "Sunday",
    time: "9:45 AM",
    title: "Sunday Service",
    description: "Praise, worship and the Word: our main family gathering.",
    image: IMG("choir"),
  },
  {
    id: "bible-study",
    day: "Monday",
    time: "6:30 PM",
    title: "Bible Study",
    description: "Going deeper into Scripture together, book by book.",
    image: IMG("sunday-service"),
  },
  {
    id: "prayer",
    day: "Wednesday",
    time: "6:30 PM",
    title: "Midweek Prayer Meeting",
    description: "An evening of prayer for the church, our families and the nation.",
    image: IMG("prayer"),
  },
];

/** Look up a service by id (used by emails and the call to action). */
export const gathering = (id: string) => GATHERINGS.find((g) => g.id === id) ?? GATHERINGS[0];

export const GALLERY = {
  heading: "Life at FBC Ojodu",
  copy: "Moments of worship, prayer and fellowship from our church family in Ojodu.",
  images: [
    CH("communion-table"),
    IMG("choir"),
    CH("senior-pastor-preaching"),
    IMG("hospitality"),
    CH("pastors-blue"),
    IMG("children"),
    CH("senior-pastor-smiling"),
    IMG("outreach"),
  ],
};

export const ABOUT = {
  /** From fbcojodu.org. */
  vision: "To be a replica of Jesus Christ in this contemporary world and the image of the early church.",
  mission: "To fulfil the commission of Jesus Christ by bringing unchurched families to become members of God's family.",
  story: [
    "First Baptist Church, Ojodu was founded on 27 April 1980. Its first members had worshipped at First Baptist Church, Ikeja, and came together to plant a Baptist witness in Ojodu. Over the years the church has grown into a family known simply as The Loving People.",
    "Today we meet at 3/5 Church Street, Ojodu Abiodun, by Berger bus stop. As part of the Nigerian Baptist Convention, we exist to extend the love of Christ to all nations by preaching the Gospel and through discipleship: welcoming families, teaching the Word and sending believers out to serve.",
  ],
  beliefs: [
    {
      title: "The Bible",
      text: "The Scriptures are the inspired Word of God and our final authority for faith and life.",
    },
    {
      title: "Salvation",
      text: "Salvation is by grace through faith in Jesus Christ alone, who died for our sins and rose again.",
    },
    {
      title: "Baptism",
      text: "We practise believer's baptism by immersion, a public testimony of new life in Christ.",
    },
    {
      title: "Discipleship",
      text: "Every believer is called to grow in Christ and help others follow Him.",
    },
    {
      title: "Prayer",
      text: "We depend on God in prayer, as individuals and as a church family.",
    },
    {
      title: "Missions",
      text: "We are sent to share the Gospel and the love of Christ with our neighbours and the nations.",
    },
  ],
};

/**
 * The Diaconate: the church's deacons and deaconesses, shown under "Our leadership".
 * The section stays hidden until at least one entry is added. Example:
 *   { title: "Dn.", name: "Samuel Adeyemi", image: CH("deacon-samuel-adeyemi-white") },
 *   { title: "Dns.", name: "Grace Okafor" },   // no photo yet: shows initials
 * Put photos in /public/images/church as WebP.
 */
export type Deacon = { title: string; name: string; image?: string };
export const DIACONATE: Deacon[] = [
  { title: "Dn.", name: "Wasiu Samuel Adeyemi", image: CH("deacon-wasiu-adeyemi-white") },
  { title: "Dn.", name: "Oluwakayode Alfred Oyediran", image: CH("deacon-oluwakayode-oyediran-white") },
  { title: "Dn.", name: "Michael Olumide Ibiloro", image: CH("deacon-michael-ibiloro-white") },
  { title: "Dn.", name: "Adesakin 'Seyi Aderibigbe", image: CH("deacon-seyi-aderibigbe-white") },
  { title: "Dn.", name: "Oluwabukola Reuben Oyediran", image: CH("deacon-oluwabukola-oyediran-white") },
  { title: "Dns.", name: "Martha Oluwanifemi Farayola", image: CH("deaconess-martha-farayola-white") },
  { title: "Dns.", name: "Ifeoluwa Okikiola Tayo-Oke", image: CH("deaconess-ifeoluwa-tayo-oke-white") },
];

/**
 * Ministries (home page cards and the /ministries page).
 * Optional fields show on /ministries once filled in:
 *   leader: "Dns. Jane Doe"            who to speak to
 *   meets: "Saturdays, 4:00 PM"        when the group meets
 *   details: "A longer paragraph..."   more about the ministry
 */
export type Ministry = { title: string; text: string; image: string; leader?: string; meets?: string; details?: string };

export const MINISTRIES: Ministry[] = [
  {
    title: "Youth",
    text: "Faith, friendship and purpose for teens and young adults.",
    image: IMG("youth"),
  },
  {
    title: "Children",
    text: "A safe, joyful place for kids to know and love Jesus Christ.",
    image: IMG("children"),
  },
  {
    title: "Choir & Music",
    text: "Leading the church into God's presence through song.",
    image: IMG("choir"),
  },
  {
    title: "Men & Women",
    text: "Fellowship, prayer and service in the Baptist Men's and Women's groups.",
    image: IMG("fellowship"),
  },
  {
    title: "Hospitality",
    text: "Welcoming every guest like family from the moment they arrive.",
    image: IMG("hospitality"),
  },
  {
    title: "Evangelism & Missions",
    text: "Taking the Gospel of Jesus Christ to Ojodu, Lagos and the nations.",
    image: IMG("outreach"),
  },
];

/**
 * Church history timeline (About page). Hidden until it has at least two milestones.
 * Add entries oldest first: { year: "1985", title: "First building", text: "Optional detail." }
 */
export type Milestone = { year: string; title: string; text?: string };
export const HISTORY: Milestone[] = [
  {
    year: "1980",
    title: "The church is founded",
    text: "On 27 April 1980, members who had worshipped at First Baptist Church, Ikeja came together to plant a Baptist church in Ojodu.",
  },
];

export const CHURCH_FAMILY = {
  text: "From first-time guests to long-time members, FBC Ojodu is a family that worships together, grows together and serves together.",
  images: [IMG("family-2"), IMG("fellowship"), IMG("hospitality"), IMG("youth")],
};

/** Lead Pastor photos. Cut-outs are people on a transparent background. */
export const PASTOR_IMAGES = {
  /** Counseling page: warm, approachable portrait. */
  portrait: CH("senior-pastor-smiling"),
  /** Home "A note from our pastor" (cut-out of the Lead Pastor and his wife). */
  letterCutout: CH("pastors-cutout-embrace"),
  /** About "Meet our pastor" panel (cut-out). */
  spotlightCutout: CH("pastors-cutout-seated"),
  /** "You belong here" call to action (cut-out). */
  welcomeCutout: CH("pastors-cutout-standing"),
};

/** Faint portrait blended into the home hero (a cut-out). */
export const HERO_CUTOUT = CH("pastors-cutout-embrace");

export const LEADER_IMAGES = {
  /** "Our leadership": the Lead Pastor and his wife together. */
  leadPastor: CH("pastors-studio"),
};
