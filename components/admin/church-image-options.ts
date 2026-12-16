/** Ready-made photos the admin can pick for events. Add the church's own photos here as they arrive. */
export const CHURCH_IMAGE_OPTIONS = [
  { label: "Choir", file: "choir" },
  { label: "Prayer", file: "prayer" },
  { label: "Bible study", file: "bible-study" },
  { label: "Sunday service", file: "sunday-service" },
  { label: "Fellowship", file: "fellowship" },
  { label: "Children", file: "children" },
  { label: "Hospitality", file: "hospitality" },
  { label: "Outreach", file: "outreach" },
  { label: "Worship", file: "worship" },
  { label: "Youth", file: "youth" },
  { label: "Media", file: "media" },
].map((image) => ({ ...image, url: `/images/sample/${image.file}.jpg` }));
