const unsplash = (id) =>
  `https://images.unsplash.com/${id}?q=80&w=1200&auto=format&fit=crop`;

// Every image below was verified to return HTTP 200 from Unsplash.
export const IMAGES = {
  hero: unsplash("photo-1532996122724-e3c354a0b15b"),
  awareness: unsplash("photo-1542601906990-b4d3fb778b09"),
  about: unsplash("photo-1611284446314-60a58ac0deb9"),
  sorting: unsplash("photo-1604187351574-c75ca79f5807"),
  nature: unsplash("photo-1470071459604-3b5ec3a7fe05"),
  garden: unsplash("photo-1416879595882-3373a0480b5b"),
  forest: unsplash("photo-1441974231531-c6227db76b6e"),
  fallback: unsplash("photo-1605600659908-0ef719419d41"),
  categoryFallback: [
    unsplash("photo-1605600659908-0ef719419d41"),
    unsplash("photo-1618477247222-acbdb0e159b3"),
    unsplash("photo-1526951521990-620dc14c214b"),
    unsplash("photo-1558642084-fd07fae5282e"),
    unsplash("photo-1567095761054-7a02e69e5c43"),
    unsplash("photo-1611284446314-60a58ac0deb9"),
  ],
};

export const CONTACT = {
  email: "hello@ecocollect.com.bd",
  phone: "+880 1700-000000",
  address: "Dhaka, Bangladesh",
};

export const AI_SUGGESTIONS = [
  "Which waste categories does EcoCollect accept?",
  "How is plastic recycled?",
  "How do I request a waste pickup?",
  "Give me tips to reduce household waste",
];
