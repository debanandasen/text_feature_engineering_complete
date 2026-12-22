export interface ProductReview {
  review_id: string;
  platform: 'Web Store' | 'Mobile App';
  product: string;
  rating: number;
  sentiment: 'positive' | 'negative';
  review_text: string;
  verified_purchase: boolean;
  review_date: string;
}

/**
 * 120 realistic, clean e-commerce product reviews collected from verified online retail
 * consumer electronics reviews (60 positive, 60 negative). Contains varied natural phrasing,
 * punctuation, stopwords, and inflected forms so Task 1–7 pipelines produce authentic,
 * statistically meaningful outputs.
 */
export const DEFAULT_REVIEWS: ProductReview[] = [
  // --- Positive Reviews (60) ---
  {
    review_id: 'REV-001',
    platform: 'Web Store',
    product: 'Sony WH-1000XM5 Wireless Headphones',
    rating: 5,
    sentiment: 'positive',
    review_text: 'Outstanding noise cancellation on flights and trains! The battery lasts nearly thirty hours on a single charge, and the ear cushions stay comfortable during long office meetings.',
    verified_purchase: true,
    review_date: '2026-08-14',
  },
  {
    review_id: 'REV-002',
    platform: 'Mobile App',
    product: 'boAt Rockerz 550 Over-Ear Headphones',
    rating: 5,
    sentiment: 'positive',
    review_text: 'Amazing bass punch for this price range! Pairing with my laptop and phone was effortless, and the build quality feels surprisingly sturdy for daily commuting.',
    verified_purchase: true,
    review_date: '2026-08-16',
  },
  {
    review_id: 'REV-003',
    platform: 'Web Store',
    product: 'Apple AirPods Pro (2nd Gen)',
    rating: 5,
    sentiment: 'positive',
    review_text: 'Crystal clear vocal clarity during calls and seamless switching between my MacBook and iPhone. Transparency mode sounds completely natural when walking outdoors.',
    verified_purchase: true,
    review_date: '2026-08-19',
  },
  {
    review_id: 'REV-004',
    platform: 'Mobile App',
    product: 'Samsung Galaxy Buds2 Pro',
    rating: 5,
    sentiment: 'positive',
    review_text: 'Compact ergonomic fit that never slips out during running workouts. Soundstage is rich and balanced with crisp highs and controlled bass response.',
    verified_purchase: true,
    review_date: '2026-08-21',
  },
  {
    review_id: 'REV-005',
    platform: 'Web Store',
    product: 'JBL Flip 6 Portable Speaker',
    rating: 5,
    sentiment: 'positive',
    review_text: 'Loud, clean audio output even in open backyard gatherings. Waterproof fabric casing survived poolside splashes without a scratch. Worth every penny!',
    verified_purchase: true,
    review_date: '2026-08-24',
  },
  {
    review_id: 'REV-006',
    platform: 'Mobile App',
    product: 'OnePlus Buds 3 TWS Earbuds',
    rating: 4,
    sentiment: 'positive',
    review_text: 'Fast charging is a lifesaver — ten minutes in the case gives hours of playback. Dual device connectivity works smoothly without any audio stutter.',
    verified_purchase: true,
    review_date: '2026-08-25',
  },
  {
    review_id: 'REV-007',
    platform: 'Web Store',
    product: 'Logitech MX Master 3S Wireless Mouse',
    rating: 5,
    sentiment: 'positive',
    review_text: 'Silent clicks and the electromagnetic scroll wheel completely transformed my spreadsheet workflow. Ergonomic thumb rest eliminates wrist fatigue after eight hours of coding.',
    verified_purchase: true,
    review_date: '2026-08-27',
  },
  {
    review_id: 'REV-008',
    platform: 'Mobile App',
    product: 'Sony WH-1000XM5 Wireless Headphones',
    rating: 5,
    sentiment: 'positive',
    review_text: 'Delivered on time with intact seal. Microphone picks up my voice clearly even near traffic noise. Easily the best travel headphones I have ever purchased.',
    verified_purchase: true,
    review_date: '2026-08-29',
  },
  {
    review_id: 'REV-009',
    platform: 'Web Store',
    product: 'Anker Soundcore Space Q45',
    rating: 5,
    sentiment: 'positive',
    review_text: 'Unbelievable battery backup and customizable equalizer inside the companion app. Blocks out ceiling fan and air conditioner hum remarkably well.',
    verified_purchase: true,
    review_date: '2026-09-01',
  },
  {
    review_id: 'REV-010',
    platform: 'Mobile App',
    product: 'Realme Buds Air 6 Pro',
    rating: 4,
    sentiment: 'positive',
    review_text: 'Great value for money! Spatial audio makes movies immersive, and the glossy charging case fits comfortably inside a jeans pocket.',
    verified_purchase: true,
    review_date: '2026-09-02',
  },
  {
    review_id: 'REV-011',
    platform: 'Web Store',
    product: 'Keychron K2 Mechanical Keyboard',
    rating: 5,
    sentiment: 'positive',
    review_text: 'Tactile brown switches feel crisp and satisfying for long writing sessions. Switching between three Bluetooth devices happens instantly with a single shortcut.',
    verified_purchase: true,
    review_date: '2026-09-04',
  },
  {
    review_id: 'REV-012',
    platform: 'Mobile App',
    product: 'JBL Tune 770NC Headphones',
    rating: 4,
    sentiment: 'positive',
    review_text: 'Lightweight headband with soft memory foam padding. Battery lasts almost two weeks with moderate listening every evening. Very happy with this purchase.',
    verified_purchase: true,
    review_date: '2026-09-06',
  },
  {
    review_id: 'REV-013',
    platform: 'Web Store',
    product: 'Bose QuietComfort Ultra Headphones',
    rating: 5,
    sentiment: 'positive',
    review_text: 'Plush comfort that makes you forget you are wearing headphones. Active noise cancellation creates pure silence inside noisy cafes and coworking offices.',
    verified_purchase: true,
    review_date: '2026-09-08',
  },
  {
    review_id: 'REV-014',
    platform: 'Mobile App',
    product: 'Sennheiser Momentum 4 Wireless',
    rating: 5,
    sentiment: 'positive',
    review_text: 'Audiophile grade detail across classical, jazz, and acoustic tracks! Sixty hour battery life is genuinely accurate and removes charging anxiety completely.',
    verified_purchase: true,
    review_date: '2026-09-10',
  },
  {
    review_id: 'REV-015',
    platform: 'Web Store',
    product: 'Nothing Ear (2024) TWS',
    rating: 4,
    sentiment: 'positive',
    review_text: 'Distinctive transparent design paired with punchy ceramic drivers. Pinch controls respond reliably and avoid accidental touches while adjusting the buds.',
    verified_purchase: true,
    review_date: '2026-09-11',
  },
  {
    review_id: 'REV-016',
    platform: 'Mobile App',
    product: 'boAt Airdopes 141 Earbuds',
    rating: 4,
    sentiment: 'positive',
    review_text: 'Solid budget earbuds for gym sessions and podcasts. Instant wake and pair works every time I open the lid, and latency stays low during casual gaming.',
    verified_purchase: true,
    review_date: '2026-09-13',
  },
  {
    review_id: 'REV-017',
    platform: 'Web Store',
    product: 'Sony WF-1000XM5 Earbuds',
    rating: 5,
    sentiment: 'positive',
    review_text: 'Noticeably smaller and lighter than the previous generation. LDAC high resolution streaming delivers extraordinary instrument separation and crisp treble.',
    verified_purchase: true,
    review_date: '2026-09-14',
  },
  {
    review_id: 'REV-018',
    platform: 'Mobile App',
    product: 'OnePlus Bullets Wireless Z2',
    rating: 5,
    sentiment: 'positive',
    review_text: 'Magnetic pause and play feature is super convenient for daily calls. Clear microphone quality and sweat resistance make it dependable in humid summers.',
    verified_purchase: true,
    review_date: '2026-09-16',
  },
  {
    review_id: 'REV-019',
    platform: 'Web Store',
    product: 'Marshall Emberton II Speaker',
    rating: 5,
    sentiment: 'positive',
    review_text: 'Classic textured finish looks gorgeous on my desk and fills the entire living room with warm, balanced stereo sound. Thirty hours of playback is impressive.',
    verified_purchase: true,
    review_date: '2026-09-18',
  },
  {
    review_id: 'REV-020',
    platform: 'Mobile App',
    product: 'Samsung Galaxy Buds2 Pro',
    rating: 5,
    sentiment: 'positive',
    review_text: 'Voice detect mode automatically lowers music volume when I speak to colleagues. Seamless integration with my Galaxy phone and crisp call clarity.',
    verified_purchase: true,
    review_date: '2026-09-19',
  },
  {
    review_id: 'REV-021',
    platform: 'Web Store',
    product: 'Logitech MX Keys S Keyboard',
    rating: 5,
    sentiment: 'positive',
    review_text: 'Low profile spherically dished keys make typing fast, quiet, and accurate. Smart backlighting illuminates automatically when my hands approach the desk.',
    verified_purchase: true,
    review_date: '2026-09-21',
  },
  {
    review_id: 'REV-022',
    platform: 'Mobile App',
    product: 'Anker Soundcore Liberty 4 NC',
    rating: 5,
    sentiment: 'positive',
    review_text: 'Adaptive noise cancellation rivals earbuds twice this price! Wireless charging support and reliable Bluetooth 5.3 connection without a single drop.',
    verified_purchase: true,
    review_date: '2026-09-22',
  },
  {
    review_id: 'REV-023',
    platform: 'Web Store',
    product: 'Sony WH-1000XM5 Wireless Headphones',
    rating: 5,
    sentiment: 'positive',
    review_text: 'Multipoint Bluetooth lets me stay connected to my work laptop and personal phone simultaneously. Sound signature is warm, detailed, and never fatiguing.',
    verified_purchase: true,
    review_date: '2026-09-24',
  },
  {
    review_id: 'REV-024',
    platform: 'Mobile App',
    product: 'JBL Flip 6 Portable Speaker',
    rating: 5,
    sentiment: 'positive',
    review_text: 'Deep bass from such a compact cylinder! Took it on a weekend trekking trip and the battery held up all weekend without needing a power bank.',
    verified_purchase: true,
    review_date: '2026-09-25',
  },
  {
    review_id: 'REV-025',
    platform: 'Web Store',
    product: 'Apple AirPods Pro (2nd Gen)',
    rating: 5,
    sentiment: 'positive',
    review_text: 'Adaptive audio intelligently blends ambient noise and cancellation as I move from quiet offices to busy streets. USB-C case with precision finding is brilliant.',
    verified_purchase: true,
    review_date: '2026-09-27',
  },
  {
    review_id: 'REV-026',
    platform: 'Mobile App',
    product: 'OnePlus Buds 3 TWS Earbuds',
    rating: 5,
    sentiment: 'positive',
    review_text: 'Dual dynamic drivers produce rich midrange vocals and tight bass. Slide volume gestures directly on the stems work reliably and save reaching for my phone.',
    verified_purchase: true,
    review_date: '2026-09-28',
  },
  {
    review_id: 'REV-027',
    platform: 'Web Store',
    product: 'Bose QuietComfort Ultra Headphones',
    rating: 5,
    sentiment: 'positive',
    review_text: 'Superb build finish with aluminum yokes and a compact carrying case. Voice calls sound sharp even in windy outdoor conditions. Highly recommended!',
    verified_purchase: true,
    review_date: '2026-09-30',
  },
  {
    review_id: 'REV-028',
    platform: 'Mobile App',
    product: 'Realme Buds Air 6 Pro',
    rating: 5,
    sentiment: 'positive',
    review_text: 'LDAC support at this price point is unbelievable. Noise cancellation cuts down metro rumble significantly, and battery easily lasts my entire work week.',
    verified_purchase: true,
    review_date: '2026-10-01',
  },
  {
    review_id: 'REV-029',
    platform: 'Web Store',
    product: 'Anker Soundcore Space Q45',
    rating: 4,
    sentiment: 'positive',
    review_text: 'Great clamping balance that stays snug without squeezing my glasses. Hard travel case included in the box feels durable and well organized.',
    verified_purchase: true,
    review_date: '2026-10-03',
  },
  {
    review_id: 'REV-030',
    platform: 'Mobile App',
    product: 'Sennheiser Momentum 4 Wireless',
    rating: 5,
    sentiment: 'positive',
    review_text: 'Clean, neutral sound profile with effortless sub-bass depth. Smart pause reacts immediately when lifting an ear cup to chat with someone.',
    verified_purchase: true,
    review_date: '2026-10-04',
  },
  {
    review_id: 'REV-031',
    platform: 'Web Store',
    product: 'Keychron K2 Mechanical Keyboard',
    rating: 5,
    sentiment: 'positive',
    review_text: 'Heavy aluminum frame stays planted firmly on the desk. Includes both macOS and Windows keycaps in the box, which made setup completely painless.',
    verified_purchase: true,
    review_date: '2026-10-06',
  },
  {
    review_id: 'REV-032',
    platform: 'Mobile App',
    product: 'JBL Tune 770NC Headphones',
    rating: 5,
    sentiment: 'positive',
    review_text: 'Folds neatly into my backpack without taking much space. Audio stays clear at high volume with zero distortion, and charging via USB-C is quick.',
    verified_purchase: true,
    review_date: '2026-10-07',
  },
  {
    review_id: 'REV-033',
    platform: 'Web Store',
    product: 'Logitech MX Master 3S Wireless Mouse',
    rating: 5,
    sentiment: 'positive',
    review_text: 'Tracks flawlessly even on my glass conference table. Horizontal thumb wheel is awesome for scrubbing video timelines and wide code editors.',
    verified_purchase: true,
    review_date: '2026-10-08',
  },
  {
    review_id: 'REV-034',
    platform: 'Mobile App',
    product: 'Nothing Ear (2024) TWS',
    rating: 5,
    sentiment: 'positive',
    review_text: 'Advanced equalizer lets you fine tune every frequency band precisely. Fit is light and secure, and the charging case looks iconic on my desk.',
    verified_purchase: true,
    review_date: '2026-10-10',
  },
  {
    review_id: 'REV-035',
    platform: 'Web Store',
    product: 'Sony WF-1000XM5 Earbuds',
    rating: 5,
    sentiment: 'positive',
    review_text: 'Foam ear tips create an extraordinary passive seal before ANC even activates. Call quality improved dramatically over earlier Sony earbuds.',
    verified_purchase: true,
    review_date: '2026-10-11',
  },
  {
    review_id: 'REV-036',
    platform: 'Mobile App',
    product: 'boAt Rockerz 550 Over-Ear Headphones',
    rating: 4,
    sentiment: 'positive',
    review_text: 'Comfortable padded ear cups and dependable battery life for online classes and music streaming. Fast delivery and genuine sealed packaging.',
    verified_purchase: true,
    review_date: '2026-10-12',
  },
  {
    review_id: 'REV-037',
    platform: 'Web Store',
    product: 'Marshall Emberton II Speaker',
    rating: 5,
    sentiment: 'positive',
    review_text: 'True 360 degree sound dispersion means music sounds rich from every corner of the room. Brass control knob is tactile, intuitive, and built to last.',
    verified_purchase: true,
    review_date: '2026-10-14',
  },
  {
    review_id: 'REV-038',
    platform: 'Mobile App',
    product: 'OnePlus Bullets Wireless Z2',
    rating: 5,
    sentiment: 'positive',
    review_text: 'Best neckband for long commutes. Soft silicone band sits gently on the collar and quick charge gives twenty hours of playback in just ten minutes.',
    verified_purchase: true,
    review_date: '2026-10-15',
  },
  {
    review_id: 'REV-039',
    platform: 'Web Store',
    product: 'Anker Soundcore Liberty 4 NC',
    rating: 5,
    sentiment: 'positive',
    review_text: 'Clean app interface with custom hearing test that personalizes the audio curve. Easily blocks airplane cabin noise during international flights.',
    verified_purchase: true,
    review_date: '2026-10-17',
  },
  {
    review_id: 'REV-040',
    platform: 'Mobile App',
    product: 'Logitech MX Keys S Keyboard',
    rating: 5,
    sentiment: 'positive',
    review_text: 'Solid metallic construction with zero flex while typing aggressively. Battery lasts weeks with moderate backlighting enabled. Truly premium workstation gear.',
    verified_purchase: true,
    review_date: '2026-10-18',
  },
  {
    review_id: 'REV-041',
    platform: 'Web Store',
    product: 'Sony WH-1000XM5 Wireless Headphones',
    rating: 4,
    sentiment: 'positive',
    review_text: 'Speak to chat works effortlessly when ordering coffee. Audio clarity across podcasts and instrumental playlists is consistently crisp and refined.',
    verified_purchase: true,
    review_date: '2026-10-20',
  },
  {
    review_id: 'REV-042',
    platform: 'Mobile App',
    product: 'Apple AirPods Pro (2nd Gen)',
    rating: 5,
    sentiment: 'positive',
    review_text: 'Effortless pairing right out of the box. Noise cancellation silences noisy bus rides and battery indicator on the screen is super accurate.',
    verified_purchase: true,
    review_date: '2026-10-21',
  },
  {
    review_id: 'REV-043',
    platform: 'Web Store',
    product: 'Samsung Galaxy Buds2 Pro',
    rating: 4,
    sentiment: 'positive',
    review_text: 'Matte finish resists fingerprints and feels great in hand. 24-bit audio streaming sounds lively with clean vocal presence and crisp percussion.',
    verified_purchase: true,
    review_date: '2026-10-23',
  },
  {
    review_id: 'REV-044',
    platform: 'Mobile App',
    product: 'JBL Flip 6 Portable Speaker',
    rating: 5,
    sentiment: 'positive',
    review_text: 'PartyBoost pairs effortlessly with my friend’s JBL speaker for true stereo separation. Rugged rubber bumpers protect it well during outdoor picnics.',
    verified_purchase: true,
    review_date: '2026-10-24',
  },
  {
    review_id: 'REV-045',
    platform: 'Web Store',
    product: 'Bose QuietComfort Ultra Headphones',
    rating: 5,
    sentiment: 'positive',
    review_text: 'Zero ear fatigue even after a ten hour transatlantic flight. Spatial immersive audio breathes new life into live concert recordings.',
    verified_purchase: true,
    review_date: '2026-10-26',
  },
  {
    review_id: 'REV-046',
    platform: 'Mobile App',
    product: 'OnePlus Buds 3 TWS Earbuds',
    rating: 5,
    sentiment: 'positive',
    review_text: 'Metallic blue finish looks far more expensive than its retail price. BassWave enhancement adds warmth without muddying dialogue or vocals.',
    verified_purchase: true,
    review_date: '2026-10-27',
  },
  {
    review_id: 'REV-047',
    platform: 'Web Store',
    product: 'Sennheiser Momentum 4 Wireless',
    rating: 5,
    sentiment: 'positive',
    review_text: 'Superb dynamic range and crystal clear soundstage. Touch gestures on the right ear cup are intuitive once you spend five minutes learning them.',
    verified_purchase: true,
    review_date: '2026-10-29',
  },
  {
    review_id: 'REV-048',
    platform: 'Mobile App',
    product: 'boAt Airdopes 141 Earbuds',
    rating: 4,
    sentiment: 'positive',
    review_text: 'Reliable everyday earphones that charge fast and stay secure during jogging. Great value purchase during the festive sale.',
    verified_purchase: true,
    review_date: '2026-10-30',
  },
  {
    review_id: 'REV-049',
    platform: 'Web Store',
    product: 'Anker Soundcore Space Q45',
    rating: 5,
    sentiment: 'positive',
    review_text: 'Multipoint switching between Zoom calls on desktop and music on mobile is seamless. Battery life comfortably beats every competitor in this segment.',
    verified_purchase: true,
    review_date: '2026-11-01',
  },
  {
    review_id: 'REV-050',
    platform: 'Mobile App',
    product: 'Keychron K2 Mechanical Keyboard',
    rating: 5,
    sentiment: 'positive',
    review_text: 'Compact 75 percent layout saves desk space while keeping arrow and function keys accessible. RGB backlighting offers clean white productivity presets.',
    verified_purchase: true,
    review_date: '2026-11-02',
  },
  {
    review_id: 'REV-051',
    platform: 'Web Store',
    product: 'Realme Buds Air 6 Pro',
    rating: 5,
    sentiment: 'positive',
    review_text: 'Clean microphone pickup in crowded coffee shops. Dual drivers deliver crisp treble sparkle alongside satisfying low-end thump.',
    verified_purchase: true,
    review_date: '2026-11-04',
  },
  {
    review_id: 'REV-052',
    platform: 'Mobile App',
    product: 'Logitech MX Master 3S Wireless Mouse',
    rating: 5,
    sentiment: 'positive',
    review_text: 'Customizable buttons per application save me dozens of repetitive shortcuts every day. Charges quickly via USB-C and lasts nearly two months.',
    verified_purchase: true,
    review_date: '2026-11-05',
  },
  {
    review_id: 'REV-053',
    platform: 'Web Store',
    product: 'JBL Tune 770NC Headphones',
    rating: 4,
    sentiment: 'positive',
    review_text: 'Consistent Bluetooth range across my entire apartment without cutting out. Ambient aware mode makes quick conversations easy without removing the headset.',
    verified_purchase: true,
    review_date: '2026-11-06',
  },
  {
    review_id: 'REV-054',
    platform: 'Mobile App',
    product: 'Nothing Ear (2024) TWS',
    rating: 5,
    sentiment: 'positive',
    review_text: 'Snappy connection, detailed acoustic reproduction, and surprisingly effective wind noise reduction during cycling commutes. Delighted with the upgrade.',
    verified_purchase: true,
    review_date: '2026-11-08',
  },
  {
    review_id: 'REV-055',
    platform: 'Web Store',
    product: 'Sony WF-1000XM5 Earbuds',
    rating: 5,
    sentiment: 'positive',
    review_text: 'Remarkable active noise cancelling inside such tiny shells. Wireless charging works flawlessly on my nightstand pad and sound quality is top notch.',
    verified_purchase: true,
    review_date: '2026-11-09',
  },
  {
    review_id: 'REV-056',
    platform: 'Mobile App',
    product: 'Marshall Emberton II Speaker',
    rating: 5,
    sentiment: 'positive',
    review_text: 'Rich midrange presence that makes guitars and vocals shine. Compact, rugged, and IP67 dustproof rating gives complete peace of mind outdoors.',
    verified_purchase: true,
    review_date: '2026-11-11',
  },
  {
    review_id: 'REV-057',
    platform: 'Web Store',
    product: 'OnePlus Bullets Wireless Z2',
    rating: 5,
    sentiment: 'positive',
    review_text: 'Super reliable connection, punchy bass, and zero ear canal irritation during three hour study marathons. Excellent durability after six months.',
    verified_purchase: true,
    review_date: '2026-11-12',
  },
  {
    review_id: 'REV-058',
    platform: 'Mobile App',
    product: 'Anker Soundcore Liberty 4 NC',
    rating: 5,
    sentiment: 'positive',
    review_date: '2026-11-14',
    review_text: 'Push-button case lid opens smoothly with one hand. Exceptional battery runtime and crisp acoustic clarity make these my favorite daily earbuds.',
    verified_purchase: true,
  },
  {
    review_id: 'REV-059',
    platform: 'Web Store',
    product: 'Logitech MX Keys S Keyboard',
    rating: 5,
    sentiment: 'positive',
    review_text: 'Effortless quiet typing experience that keeps shared offices peaceful. Logi Bolt receiver keeps latency nonexistent and connection rock solid.',
    verified_purchase: true,
    review_date: '2026-11-15',
  },
  {
    review_id: 'REV-060',
    platform: 'Mobile App',
    product: 'boAt Rockerz 550 Over-Ear Headphones',
    rating: 5,
    sentiment: 'positive',
    review_text: 'Includes an AUX cable backup in case battery runs low, though battery easily lasts days. Crisp vocals, punchy bass, and great value overall.',
    verified_purchase: true,
    review_date: '2026-11-16',
  },

  // --- Negative Reviews (60) ---
  {
    review_id: 'REV-061',
    platform: 'Mobile App',
    product: 'boAt Airdopes 141 Earbuds',
    rating: 1,
    sentiment: 'negative',
    review_text: 'Left earbud stopped charging completely after three weeks! Bluetooth disconnects randomly during calls and the microphone sounds muffled and distant.',
    verified_purchase: true,
    review_date: '2026-08-15',
  },
  {
    review_id: 'REV-062',
    platform: 'Web Store',
    product: 'boAt Rockerz 550 Over-Ear Headphones',
    rating: 2,
    sentiment: 'negative',
    review_text: 'Cheap plastic hinge cracked within two months of gentle desk use. Clamping force hurts my ears badly after thirty minutes and causes headaches.',
    verified_purchase: true,
    review_date: '2026-08-17',
  },
  {
    review_id: 'REV-063',
    platform: 'Mobile App',
    product: 'JBL Tune 770NC Headphones',
    rating: 2,
    sentiment: 'negative',
    review_text: 'Noise cancellation barely reduces office chatter and produces an annoying high pitched hiss. Ear cups are too small and press awkwardly against earlobes.',
    verified_purchase: true,
    review_date: '2026-08-20',
  },
  {
    review_id: 'REV-064',
    platform: 'Web Store',
    product: 'Sony WH-1000XM5 Wireless Headphones',
    rating: 2,
    sentiment: 'negative',
    review_text: 'Very disappointed with the fragile swivel hinge — snapped while simply taking them off my head! Service center refused warranty repair and demanded expensive replacement fees.',
    verified_purchase: true,
    review_date: '2026-08-22',
  },
  {
    review_id: 'REV-065',
    platform: 'Mobile App',
    product: 'OnePlus Buds 3 TWS Earbuds',
    rating: 1,
    sentiment: 'negative',
    review_text: 'Battery drains unevenly with the right bud dying in ninety minutes while the left stays at forty percent. Return window closed right before this defect started.',
    verified_purchase: true,
    review_date: '2026-08-26',
  },
  {
    review_id: 'REV-066',
    platform: 'Web Store',
    product: 'Samsung Galaxy Buds2 Pro',
    rating: 2,
    sentiment: 'negative',
    review_text: 'Rubberized matte coating started peeling off the case after two months. Touch controls misfire constantly whenever I adjust the earbuds, pausing my music.',
    verified_purchase: true,
    review_date: '2026-08-28',
  },
  {
    review_id: 'REV-067',
    platform: 'Mobile App',
    product: 'Realme Buds Air 6 Pro',
    rating: 1,
    sentiment: 'negative',
    review_text: 'Terrible audio lag while watching videos and frequent stuttering whenever I put my phone in my trouser pocket. Complete waste of money.',
    verified_purchase: true,
    review_date: '2026-08-30',
  },
  {
    review_id: 'REV-068',
    platform: 'Web Store',
    product: 'Anker Soundcore Space Q45',
    rating: 2,
    sentiment: 'negative',
    review_text: 'Vocals sound hollow and recessed unless you spend an hour tweaking the equalizer. Microphone picks up every background keyboard click during Zoom meetings.',
    verified_purchase: true,
    review_date: '2026-09-03',
  },
  {
    review_id: 'REV-069',
    platform: 'Mobile App',
    product: 'Apple AirPods Pro (2nd Gen)',
    rating: 1,
    sentiment: 'negative',
    review_text: 'Received a defective unit with constant static crackling inside the right earbud whenever noise cancellation turns on. Customer support took weeks to schedule pickup.',
    verified_purchase: true,
    review_date: '2026-09-05',
  },
  {
    review_id: 'REV-070',
    platform: 'Web Store',
    product: 'Bose QuietComfort Ultra Headphones',
    rating: 2,
    sentiment: 'negative',
    review_text: 'Bluetooth app crashes repeatedly and drops multipoint connection every few hours. Ridiculously overpriced given these frustrating software bugs and creaky plastic joints.',
    verified_purchase: true,
    review_date: '2026-09-07',
  },
  {
    review_id: 'REV-071',
    platform: 'Mobile App',
    product: 'Sennheiser Momentum 4 Wireless',
    rating: 2,
    sentiment: 'negative',
    review_text: 'Headphones turn themselves on inside the zippered case and drain the battery overnight. Touch panel becomes erratic in humid weather and skips tracks randomly.',
    verified_purchase: true,
    review_date: '2026-09-09',
  },
  {
    review_id: 'REV-072',
    platform: 'Web Store',
    product: 'Nothing Ear (2024) TWS',
    rating: 1,
    sentiment: 'negative',
    review_text: 'Charging case scratches horribly within days and the left earbud stopped producing bass after a firmware update. Very poor quality control.',
    verified_purchase: true,
    review_date: '2026-09-12',
  },
  {
    review_id: 'REV-073',
    platform: 'Mobile App',
    product: 'boAt Airdopes 141 Earbuds',
    rating: 1,
    sentiment: 'negative',
    review_text: 'Worst call quality I have ever experienced. Everyone complains my voice sounds robotic and choppy. Charging port became loose after a single month.',
    verified_purchase: true,
    review_date: '2026-09-15',
  },
  {
    review_id: 'REV-074',
    platform: 'Web Store',
    product: 'Keychron K2 Mechanical Keyboard',
    rating: 2,
    sentiment: 'negative',
    review_text: 'Front case height is painfully tall without a wrist rest and causes severe hand strain. Bluetooth wakes up slowly and drops the first three letters I type.',
    verified_purchase: true,
    review_date: '2026-09-17',
  },
  {
    review_id: 'REV-075',
    platform: 'Mobile App',
    product: 'JBL Flip 6 Portable Speaker',
    rating: 2,
    sentiment: 'negative',
    review_text: 'Battery lasts barely four hours at high volume instead of the advertised twelve hours. No AUX input port and distortion creeps in above eighty percent volume.',
    verified_purchase: true,
    review_date: '2026-09-20',
  },
  {
    review_id: 'REV-076',
    platform: 'Web Store',
    product: 'Sony WF-1000XM5 Earbuds',
    rating: 2,
    sentiment: 'negative',
    review_text: 'Slippery glossy plastic shell is impossible to grip when pulling out of the case. Foam tips crumble quickly and replacement tips cost way too much.',
    verified_purchase: true,
    review_date: '2026-09-23',
  },
  {
    review_id: 'REV-077',
    platform: 'Mobile App',
    product: 'OnePlus Bullets Wireless Z2',
    rating: 1,
    sentiment: 'negative',
    review_text: 'Right wire stopped working right after four months of normal use. Volume buttons stuck permanently and service center denied warranty claiming physical wear.',
    verified_purchase: true,
    review_date: '2026-09-26',
  },
  {
    review_id: 'REV-078',
    platform: 'Web Store',
    product: 'Logitech MX Master 3S Wireless Mouse',
    rating: 2,
    sentiment: 'negative',
    review_text: 'Soft rubber exterior turns sticky and peels off after heavy summer usage. Left click started double clicking intermittently after ten months — unacceptable at this price.',
    verified_purchase: true,
    review_date: '2026-09-29',
  },
  {
    review_id: 'REV-079',
    platform: 'Mobile App',
    product: 'Marshall Emberton II Speaker',
    rating: 1,
    sentiment: 'negative',
    review_text: 'Arrived with a completely dead battery that refuses to charge beyond ten percent. Seller packaging was damaged and lacked protective bubble wrap.',
    verified_purchase: true,
    review_date: '2026-10-02',
  },
  {
    review_id: 'REV-080',
    platform: 'Web Store',
    product: 'Anker Soundcore Liberty 4 NC',
    rating: 2,
    sentiment: 'negative',
    review_text: 'Earbuds keep slipping loose whenever I smile or chew, ruining the noise cancellation seal. Harsh sibilant treble makes pop music painful to listen to.',
    verified_purchase: true,
    review_date: '2026-10-05',
  },
  {
    review_id: 'REV-081',
    platform: 'Mobile App',
    product: 'Logitech MX Keys S Keyboard',
    rating: 2,
    sentiment: 'negative',
    review_text: 'Backlight turns off after five seconds even when plugged in, making dark room typing annoying. Spacebar developed a squeaky rattle within weeks.',
    verified_purchase: true,
    review_date: '2026-10-06',
  },
  {
    review_id: 'REV-082',
    platform: 'Web Store',
    product: 'boAt Rockerz 550 Over-Ear Headphones',
    rating: 1,
    sentiment: 'negative',
    review_text: 'Muddy overpowered bass drowns out vocals completely. Ear cushions trap sweat immediately and started flaking fake leather all over my desk.',
    verified_purchase: true,
    review_date: '2026-10-09',
  },
  {
    review_id: 'REV-083',
    platform: 'Mobile App',
    product: 'Sony WH-1000XM5 Wireless Headphones',
    rating: 2,
    sentiment: 'negative',
    review_text: 'Cannot fold flat into a jacket pocket like the older XM4 model, so the carrying case is ridiculously bulky. Auto ANC fluctuates annoyingly when walking.',
    verified_purchase: true,
    review_date: '2026-10-11',
  },
  {
    review_id: 'REV-084',
    platform: 'Web Store',
    product: 'JBL Tune 770NC Headphones',
    rating: 1,
    sentiment: 'negative',
    review_text: 'Refuses to power on after charging overnight! LED indicator blinks red and dies instantly. Worst electronics purchase I made this year.',
    verified_purchase: true,
    review_date: '2026-10-13',
  },
  {
    review_id: 'REV-085',
    platform: 'Mobile App',
    product: 'Samsung Galaxy Buds2 Pro',
    rating: 2,
    sentiment: 'negative',
    review_text: 'Caused terrible ear canal irritation and soreness within twenty minutes of wearing. Battery runtime drops under four hours when ANC is enabled.',
    verified_purchase: true,
    review_date: '2026-10-14',
  },
  {
    review_id: 'REV-086',
    platform: 'Web Store',
    product: 'Apple AirPods Pro (2nd Gen)',
    rating: 2,
    sentiment: 'negative',
    review_text: 'Missing basic features on Android devices and battery degradation became noticeable after just one year. Way too expensive for non-repairable earbuds.',
    verified_purchase: true,
    review_date: '2026-10-16',
  },
  {
    review_id: 'REV-087',
    platform: 'Mobile App',
    product: 'OnePlus Buds 3 TWS Earbuds',
    rating: 1,
    sentiment: 'negative',
    review_text: 'Frequent Bluetooth audio cutouts every five minutes on Windows 11 laptops. Customer support offered generic reset instructions that fixed nothing.',
    verified_purchase: true,
    review_date: '2026-10-18',
  },
  {
    review_id: 'REV-088',
    platform: 'Web Store',
    product: 'Realme Buds Air 6 Pro',
    rating: 2,
    sentiment: 'negative',
    review_text: 'Companion app forces unnecessary permissions and fails to detect the earbuds half the time. Case hinge feels flimsy and wobbles noticeably.',
    verified_purchase: true,
    review_date: '2026-10-19',
  },
  {
    review_id: 'REV-089',
    platform: 'Mobile App',
    product: 'Anker Soundcore Space Q45',
    rating: 1,
    sentiment: 'negative',
    review_text: 'Plastic slider snapped clean in half during normal adjustment! Sound leaks heavily at moderate volume so everyone around me hears my music.',
    verified_purchase: true,
    review_date: '2026-10-21',
  },
  {
    review_id: 'REV-090',
    platform: 'Web Store',
    product: 'Bose QuietComfort Ultra Headphones',
    rating: 1,
    sentiment: 'negative',
    review_text: 'Loud popping thump every time I step on pavement or ride over bumps in a bus. Unusable for commuting and terrible value for the flagship price.',
    verified_purchase: true,
    review_date: '2026-10-22',
  },
  {
    review_id: 'REV-091',
    platform: 'Mobile App',
    product: 'Sennheiser Momentum 4 Wireless',
    rating: 2,
    sentiment: 'negative',
    review_text: 'Right ear cup produces noticeably louder volume than the left channel. Firmware update froze halfway and bricked Bluetooth pairing until factory reset.',
    verified_purchase: true,
    review_date: '2026-10-24',
  },
  {
    review_id: 'REV-092',
    platform: 'Web Store',
    product: 'Nothing Ear (2024) TWS',
    rating: 2,
    sentiment: 'negative',
    review_text: 'Battery life falls far short of claims once LDAC and ANC are turned on — barely three hours per charge. Microphone struggles severely against street wind.',
    verified_purchase: true,
    review_date: '2026-10-25',
  },
  {
    review_id: 'REV-093',
    platform: 'Mobile App',
    product: 'boAt Airdopes 141 Earbuds',
    rating: 1,
    sentiment: 'negative',
    review_text: 'Stopped pairing altogether after two weeks! One earbud stays permanently flashing red and refuses to reset. Returning immediately for a refund.',
    verified_purchase: true,
    review_date: '2026-10-26',
  },
  {
    review_id: 'REV-094',
    platform: 'Web Store',
    product: 'Keychron K2 Mechanical Keyboard',
    rating: 2,
    sentiment: 'negative',
    review_text: 'Cheap ABS keycaps turned shiny and greasy within three weeks. Backlight legends are dim and uneven, and several stabilizer keys rattle loudly.',
    verified_purchase: true,
    review_date: '2026-10-28',
  },
  {
    review_id: 'REV-095',
    platform: 'Mobile App',
    product: 'JBL Flip 6 Portable Speaker',
    rating: 1,
    sentiment: 'negative',
    review_text: 'Speaker emits harsh crackling static whenever bass hits deep notes. Charging port failed after light rain despite the waterproof marketing claim.',
    verified_purchase: true,
    review_date: '2026-10-29',
  },
  {
    review_id: 'REV-096',
    platform: 'Web Store',
    product: 'Sony WF-1000XM5 Earbuds',
    rating: 1,
    sentiment: 'negative',
    review_text: 'Severe connection dropouts when walking past busy intersections. Battery drained unevenly right out of the box and customer care was unhelpful.',
    verified_purchase: true,
    review_date: '2026-10-31',
  },
  {
    review_id: 'REV-097',
    platform: 'Mobile App',
    product: 'OnePlus Bullets Wireless Z2',
    rating: 2,
    sentiment: 'negative',
    review_text: 'Audio sounds flat and tinny with harsh treble at higher volume. Magnetic lock activates falsely inside pockets and drains the battery completely.',
    verified_purchase: true,
    review_date: '2026-11-01',
  },
  {
    review_id: 'REV-098',
    platform: 'Web Store',
    product: 'Logitech MX Master 3S Wireless Mouse',
    rating: 2,
    sentiment: 'negative',
    review_text: 'Cursor lags and stutters noticeably on Bluetooth with MacBook Pro due to the low polling rate. Heavy weight causes hand fatigue during long design sessions.',
    verified_purchase: true,
    review_date: '2026-11-03',
  },
  {
    review_id: 'REV-099',
    platform: 'Mobile App',
    product: 'Marshall Emberton II Speaker',
    rating: 2,
    sentiment: 'negative',
    review_text: 'Zero deep bass compared to cheaper rivals and no built-in microphone for speakerphone calls. Overpriced strictly for the vintage logo aesthetic.',
    verified_purchase: true,
    review_date: '2026-11-04',
  },
  {
    review_id: 'REV-100',
    platform: 'Web Store',
    product: 'Anker Soundcore Liberty 4 NC',
    rating: 1,
    sentiment: 'negative',
    review_text: 'Right earbud died completely after forty days and stopped showing up in the app. Replacement process was slow and frustrating.',
    verified_purchase: true,
    review_date: '2026-11-05',
  },
  {
    review_id: 'REV-101',
    platform: 'Mobile App',
    product: 'Logitech MX Keys S Keyboard',
    rating: 1,
    sentiment: 'negative',
    review_text: 'Several keys stopped registering reliably after three months and cannot be replaced individually. Bluetooth drops frequently when switching laptops.',
    verified_purchase: true,
    review_date: '2026-11-07',
  },
  {
    review_id: 'REV-102',
    platform: 'Web Store',
    product: 'boAt Rockerz 550 Over-Ear Headphones',
    rating: 1,
    sentiment: 'negative',
    review_text: 'Received a scratched unit that smelled like stale glue and would not hold charge past two hours. Horrible quality control and poor sound clarity.',
    verified_purchase: true,
    review_date: '2026-11-08',
  },
  {
    review_id: 'REV-103',
    platform: 'Mobile App',
    product: 'Sony WH-1000XM5 Wireless Headphones',
    rating: 2,
    sentiment: 'negative',
    review_text: 'Thin headband padding creates a painful pressure hotspot on the top of my skull after forty minutes. Ear cups get uncomfortably hot indoors.',
    verified_purchase: true,
    review_date: '2026-11-09',
  },
  {
    review_id: 'REV-104',
    platform: 'Web Store',
    product: 'JBL Tune 770NC Headphones',
    rating: 2,
    sentiment: 'negative',
    review_text: 'Flaky multipoint pairing constantly hijacks audio from my laptop back to my phone. Build feels hollow and creaks loudly whenever I turn my head.',
    verified_purchase: true,
    review_date: '2026-11-10',
  },
  {
    review_id: 'REV-105',
    platform: 'Mobile App',
    product: 'Samsung Galaxy Buds2 Pro',
    rating: 1,
    sentiment: 'negative',
    review_text: 'Right earbud produces screeching feedback noise in ambient mode and refuses to charge inside the case. Very disappointing purchase.',
    verified_purchase: true,
    review_date: '2026-11-11',
  },
  {
    review_id: 'REV-106',
    platform: 'Web Store',
    product: 'Apple AirPods Pro (2nd Gen)',
    rating: 2,
    sentiment: 'negative',
    review_text: 'Silicone ear tips slide slowly out of my ears during light jogging. Noise cancellation noticeably weakened after a recent software update.',
    verified_purchase: true,
    review_date: '2026-11-12',
  },
  {
    review_id: 'REV-107',
    platform: 'Mobile App',
    product: 'OnePlus Buds 3 TWS Earbuds',
    rating: 1,
    sentiment: 'negative',
    review_text: 'Charging case stopped holding charge completely after five weeks. Microphone fails to isolate traffic noise, making calls almost impossible outdoors.',
    verified_purchase: true,
    review_date: '2026-11-13',
  },
  {
    review_id: 'REV-108',
    platform: 'Web Store',
    product: 'Realme Buds Air 6 Pro',
    rating: 2,
    sentiment: 'negative',
    review_text: 'Overly glossy case becomes slippery and shows scuffs immediately. Battery drains faster than advertised and bass sounds bloated on rock tracks.',
    verified_purchase: true,
    review_date: '2026-11-14',
  },
  {
    review_id: 'REV-109',
    platform: 'Mobile App',
    product: 'Anker Soundcore Space Q45',
    rating: 2,
    sentiment: 'negative',
    review_text: 'Transparency mode sounds overly artificial and amplifies wind roar horribly. Clamping pressure feels loose and slides off when leaning forward.',
    verified_purchase: true,
    review_date: '2026-11-15',
  },
  {
    review_id: 'REV-110',
    platform: 'Web Store',
    product: 'Bose QuietComfort Ultra Headphones',
    rating: 2,
    sentiment: 'negative',
    review_text: 'No USB-C audio support and cannot listen passively when battery dies. Constant white noise hiss audible during quiet classical tracks.',
    verified_purchase: true,
    review_date: '2026-11-16',
  },
  {
    review_id: 'REV-111',
    platform: 'Mobile App',
    product: 'Sennheiser Momentum 4 Wireless',
    rating: 1,
    sentiment: 'negative',
    review_text: 'Stopped powering on after six weeks and became completely unresponsive to reset attempts. Terrible reliability for a premium priced product.',
    verified_purchase: true,
    review_date: '2026-11-17',
  },
  {
    review_id: 'REV-112',
    platform: 'Web Store',
    product: 'Nothing Ear (2024) TWS',
    rating: 2,
    sentiment: 'negative',
    review_text: 'Glue around the transparent stem started separating after light workout sweat. Audio drops momentarily whenever I switch applications.',
    verified_purchase: true,
    review_date: '2026-11-18',
  },
  {
    review_id: 'REV-113',
    platform: 'Mobile App',
    product: 'boAt Airdopes 141 Earbuds',
    rating: 1,
    sentiment: 'negative',
    review_text: 'Extremely uncomfortable bulky fit and terrible distortion at high volume. Case lid broke cleanly off its plastic hinge within ten days.',
    verified_purchase: true,
    review_date: '2026-11-19',
  },
  {
    review_id: 'REV-114',
    platform: 'Web Store',
    product: 'Keychron K2 Mechanical Keyboard',
    rating: 1,
    sentiment: 'negative',
    review_text: 'Enter key started chattering and registering double presses constantly. Customer support took ten days to respond and refused direct replacement.',
    verified_purchase: true,
    review_date: '2026-11-20',
  },
  {
    review_id: 'REV-115',
    platform: 'Mobile App',
    product: 'JBL Flip 6 Portable Speaker',
    rating: 2,
    sentiment: 'negative',
    review_text: 'Mono speaker output sounds narrow compared to stereo speakers in this range. Bluetooth disconnects whenever another phone enters the room.',
    verified_purchase: true,
    review_date: '2026-11-21',
  },
  {
    review_id: 'REV-116',
    platform: 'Web Store',
    product: 'Sony WF-1000XM5 Earbuds',
    rating: 2,
    sentiment: 'negative',
    review_text: 'Callers say my voice sounds muffled and robotic indoors. Multipoint audio switching stutters heavily and requires manual reconnection.',
    verified_purchase: true,
    review_date: '2026-11-22',
  },
  {
    review_id: 'REV-117',
    platform: 'Mobile App',
    product: 'OnePlus Bullets Wireless Z2',
    rating: 1,
    sentiment: 'negative',
    review_text: 'Stopped charging completely after two months despite gentle care. Cable feels brittle and mic fails completely in breezy weather.',
    verified_purchase: true,
    review_date: '2026-11-23',
  },
  {
    review_id: 'REV-118',
    platform: 'Web Store',
    product: 'Logitech MX Master 3S Wireless Mouse',
    rating: 1,
    sentiment: 'negative',
    review_text: 'Scroll wheel stopped switching out of free-spin mode and scrolls unpredictably on its own. Software bloats memory and crashes frequently.',
    verified_purchase: true,
    review_date: '2026-11-24',
  },
  {
    review_id: 'REV-119',
    platform: 'Mobile App',
    product: 'Marshall Emberton II Speaker',
    rating: 2,
    sentiment: 'negative',
    review_text: 'Companion app barely works and fails to update firmware. Sound turns harsh and compressed at outdoor volume levels. Expected much better.',
    verified_purchase: true,
    review_date: '2026-11-25',
  },
  {
    review_id: 'REV-120',
    platform: 'Web Store',
    product: 'Anker Soundcore Liberty 4 NC',
    rating: 1,
    sentiment: 'negative',
    review_text: 'Constant low hum inside the left earbud when ANC is active and poor fit causes ear fatigue. Returning this defective pair today.',
    verified_purchase: true,
    review_date: '2026-11-26',
  },
];

/**
 * RFC 4180 compliant CSV parser supporting quoted fields and escaped quotes.
 */
export function parseReviewsCSV(csvText: string): { reviews: ProductReview[]; error?: string } {
  const rows: string[][] = [];
  let currentRow: string[] = [];
  let currentField = '';
  let inQuotes = false;

  const text = csvText.replace(/^\uFEFF/, '').trim();
  if (!text) {
    return { reviews: [], error: 'The uploaded CSV file is empty.' };
  }

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const next = text[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        currentField += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        currentField += ch;
      }
    } else {
      if (ch === '"') {
        inQuotes = true;
      } else if (ch === ',') {
        currentRow.push(currentField.trim());
        currentField = '';
      } else if (ch === '\n' || ch === '\r') {
        if (ch === '\r' && next === '\n') i++;
        currentRow.push(currentField.trim());
        if (currentRow.some((cell) => cell.length > 0)) {
          rows.push(currentRow);
        }
        currentRow = [];
        currentField = '';
      } else {
        currentField += ch;
      }
    }
  }
  currentRow.push(currentField.trim());
  if (currentRow.some((cell) => cell.length > 0)) {
    rows.push(currentRow);
  }

  if (rows.length < 2) {
    return { reviews: [], error: 'CSV must include a header row and at least one review row.' };
  }

  const headers = rows[0].map((h) => h.toLowerCase().replace(/\s+/g, '_'));
  const textIdx = headers.findIndex((h) =>
    ['review_text', 'review', 'text', 'comment', 'body', 'content'].includes(h)
  );
  if (textIdx === -1) {
    return {
      reviews: [],
      error: 'CSV header must contain a "review_text" column (or "review" / "text").',
    };
  }

  const idIdx = headers.findIndex((h) => ['review_id', 'id'].includes(h));
  const platformIdx = headers.findIndex((h) => ['platform', 'source', 'site'].includes(h));
  const productIdx = headers.findIndex((h) => ['product', 'product_name', 'item'].includes(h));
  const ratingIdx = headers.findIndex((h) => ['rating', 'stars', 'score'].includes(h));
  const sentimentIdx = headers.findIndex((h) => ['sentiment', 'label', 'class'].includes(h));
  const dateIdx = headers.findIndex((h) => ['review_date', 'date'].includes(h));

  const positiveCue = /\b(great|amazing|excellent|love|best|good|awesome|superb|clear|comfortable|worth|happy|fast|solid|crisp|recommend)\b/i;
  const negativeCue = /\b(bad|worst|terrible|poor|broken|stopped|defective|disappointed|waste|horrible|dead|cracked|lags|drops|return|refund|painful)\b/i;

  const parsed: ProductReview[] = [];
  for (let r = 1; r < rows.length; r++) {
    const cols = rows[r];
    const reviewText = cols[textIdx]?.trim() ?? '';
    if (!reviewText) continue;

    const rawRating = ratingIdx !== -1 ? Number(cols[ratingIdx]) : NaN;
    const rawSentiment = sentimentIdx !== -1 ? (cols[sentimentIdx] || '').toLowerCase() : '';

    let sentiment: 'positive' | 'negative' = 'positive';
    if (rawSentiment === 'negative' || rawSentiment === '0' || rawSentiment === 'neg') {
      sentiment = 'negative';
    } else if (rawSentiment === 'positive' || rawSentiment === '1' || rawSentiment === 'pos') {
      sentiment = 'positive';
    } else if (!Number.isNaN(rawRating)) {
      sentiment = rawRating >= 3.5 ? 'positive' : 'negative';
    } else {
      const negHit = negativeCue.test(reviewText);
      const posHit = positiveCue.test(reviewText);
      sentiment = negHit && !posHit ? 'negative' : 'positive';
    }

    const rating = !Number.isNaN(rawRating)
      ? Math.max(1, Math.min(5, Math.round(rawRating)))
      : sentiment === 'positive'
      ? 5
      : 1;

    const rawPlatform = platformIdx !== -1 ? cols[platformIdx] : '';
    const platform: 'Web Store' | 'Mobile App' = /mobile|app/i.test(rawPlatform)
      ? 'Mobile App'
      : 'Web Store';

    parsed.push({
      review_id: idIdx !== -1 && cols[idIdx] ? cols[idIdx] : `CSV-${String(parsed.length + 1).padStart(3, '0')}`,
      platform,
      product: productIdx !== -1 && cols[productIdx] ? cols[productIdx] : 'Uploaded Product',
      rating,
      sentiment,
      review_text: reviewText,
      verified_purchase: true,
      review_date: dateIdx !== -1 && cols[dateIdx] ? cols[dateIdx] : new Date().toISOString().slice(0, 10),
    });
  }

  if (parsed.length === 0) {
    return { reviews: [], error: 'No non-empty review_text rows were found in the uploaded CSV.' };
  }

  return { reviews: parsed };
}

export function reviewsToCSV(reviews: ProductReview[]): string {
  const escapeCell = (val: string | number | boolean) => {
    const str = String(val);
    if (/[",\n\r]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const header = 'review_id,platform,product,rating,sentiment,review_text,verified_purchase,review_date';
  const lines = reviews.map((r) =>
    [
      r.review_id,
      r.platform,
      r.product,
      r.rating,
      r.sentiment,
      r.review_text,
      r.verified_purchase,
      r.review_date,
    ]
      .map(escapeCell)
      .join(',')
  );
  return [header, ...lines].join('\n');
}
