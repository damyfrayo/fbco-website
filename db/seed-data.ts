import type { NewChurchEvent } from "./schema";

/** Sample events, used to seed a fresh database. Delete them in Admin > Events once real ones exist. */
export const SEED_EVENTS: NewChurchEvent[] = [
  { slug: "christmas-carol-service", title: "Christmas Carol Service", category: "Celebration", startsAt: new Date("2026-12-20T17:00:00-05:00"), location: "Main Sanctuary", imageUrl: "/images/church/women-worship.webp", description: "An evening of carols, scripture readings and thanksgiving as we celebrate the birth of Christ.", isPublished: true, isFeatured: true },
  { slug: "crossover-night", title: "Crossover Night", category: "Service", startsAt: new Date("2026-12-31T22:00:00-05:00"), location: "Main Sanctuary", imageUrl: "/images/church/worship-wide.webp", description: "Pray out the old year and worship into the new one together as a church family.", isPublished: true },
  { slug: "21-days-prayer-fasting", title: "21 Days of Prayer & Fasting", category: "Prayer", startsAt: new Date("2027-01-04T06:00:00-05:00"), location: "Church & Online", imageUrl: "/images/church/prayer-night.webp", description: "Start the year on our knees: daily prayer points, morning devotions and evening prayer meetings.", isPublished: true },
  { slug: "youth-hangout", title: "Youth Hangout", category: "Youth", startsAt: new Date("2027-01-16T15:00:00-05:00"), location: "Fellowship Hall", imageUrl: "/images/church/celebration.webp", description: "Games, honest conversations and fellowship for teens and young adults.", isPublished: true },
  { slug: "community-outreach", title: "Community Outreach", category: "Outreach", startsAt: new Date("2027-02-06T10:00:00-05:00"), location: "Indianapolis", imageUrl: "/images/church/welcome.webp", description: "Serving our neighbours with food, prayer and the love of Christ.", isPublished: true },
];
