/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface StoryScene {
  id: string;
  timeStart: number; // in seconds
  timeEnd: number;   // in seconds
  title: string;
  subtitle: string;
  narrative: string;
  imageUrl: string;
  imageAlt: string;
  overlayText?: string;
  heartbeatBpm: number;
  triggerSound?: 'whisper' | 'scream' | 'buzz' | 'glitch' | 'none';
  vhsEffect?: boolean;
  panDirection?: 'up' | 'down' | 'left' | 'right' | 'zoom';
}

export const FILM_TOTAL_DURATION = 55; // 55 seconds (perfectly inside 45-60 range)

export const storyScenes: StoryScene[] = [
  {
    id: "scene_1_wakeup",
    timeStart: 0,
    timeEnd: 6,
    title: "The Whispering Alarm",
    subtitle: "At exactly 3:07 AM, Ananya woke to the sound of someone whispering her name.",
    narrative: "\"Ananya...\"",
    imageUrl: "https://images.unsplash.com/photo-1518384401463-d3873e664887?q=80&w=800&auto=format&fit=crop",
    imageAlt: "A pitch-black bedroom at night with deep blue moonlight filtering through the window, casting eerie long shadows.",
    overlayText: "03:07 AM",
    heartbeatBpm: 65,
    triggerSound: 'whisper',
    panDirection: 'zoom'
  },
  {
    id: "scene_2_alone",
    timeStart: 6,
    timeEnd: 12,
    title: "Shadows and Silences",
    subtitle: "She lived alone. She checked every room. Nothing.",
    narrative: "Silence stretched through the narrow apartment. Not a soul was there.",
    imageUrl: "https://images.unsplash.com/photo-1509248961158-e54f6934749c?q=80&w=800&auto=format&fit=crop",
    imageAlt: "A dark, empty corridor inside an apartment, with doors slightly open and creepy shadows falling on the concrete floor.",
    overlayText: "ALONE IN THE DARK",
    heartbeatBpm: 72,
    panDirection: 'left'
  },
  {
    id: "scene_3_nextnight",
    timeStart: 12,
    timeEnd: 18,
    title: "The Closet Door",
    subtitle: "The next night... 3:07 AM again. \"Ananya...\" This time, it came from inside her wardrobe.",
    narrative: "A dry raspy voice, calling from behind the wooden doors.",
    imageUrl: "https://images.unsplash.com/photo-1558882224-cca166733365?q=80&w=800&auto=format&fit=crop",
    imageAlt: "A looming dark wooden vintage wardrobe standing in the corner of a dimly lit room, its double doors slightly open.",
    overlayText: "03:07 AM - NIGHT 2",
    heartbeatBpm: 85,
    triggerSound: 'whisper',
    panDirection: 'zoom'
  },
  {
    id: "scene_4_footprint",
    timeStart: 18,
    timeEnd: 24,
    title: "Hanging footprint",
    subtitle: "Hands shaking, she pulled it open. Only clothes. But hanging between them was a wet footprint... on the ceiling.",
    narrative: "A dripping, wet barefoot print, stamped flat onto the wooden ceiling of the closet.",
    imageUrl: "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?q=80&w=800&auto=format&fit=crop",
    imageAlt: "Inside a dark wardrobe. Hanging clothes parted to reveal the top panel, where a wet footprint resides, dripping down.",
    overlayText: "WARDROBE CEILING",
    heartbeatBpm: 98,
    vhsEffect: true,
    panDirection: 'up'
  },
  {
    id: "scene_5_watchman",
    timeStart: 24,
    timeEnd: 30,
    title: "The Watchman's Pale Warning",
    subtitle: "She didn't sleep. The following morning, she asked the elderly watchman about the apartment. His face turned pale. \"The previous tenant... was found hanging inside that wardrobe.\"",
    narrative: "\"She was a young woman... hanging inside that exact wardrobe...\"",
    imageUrl: "https://images.unsplash.com/photo-1601513525393-8393e5978ac8?q=80&w=800&auto=format&fit=crop",
    imageAlt: "A foggy morning light, highlighting the old security guard cabin at the entrance of a grey, concrete highrise building.",
    overlayText: "THE WATCHMAN",
    heartbeatBpm: 80,
    panDirection: 'down'
  },
  {
    id: "scene_6_no_407",
    timeStart: 30,
    timeEnd: 36,
    title: "Apartment 407 Doesn't Exist",
    subtitle: "Ananya laughed. \"That's impossible.\" The watchman stared. \"Nobody told you? Apartment 407 doesn't exist.\" Confused, she looked at her key. It read 407. She ran upstairs. The corridor ended at 406.",
    narrative: "No door. No keyhole. Just a flat brick wall where her home had been.",
    imageUrl: "https://images.unsplash.com/photo-1517430816045-df4b7de11d1d?q=80&w=800&auto=format&fit=crop",
    imageAlt: "A metallic keychain with \"407\" stamped into it, held against a blank solid grey wall with no doors in sight.",
    overlayText: "THE CORRIDOR END",
    heartbeatBpm: 105,
    panDirection: 'right'
  },
  {
    id: "scene_7_phonebuzz",
    timeStart: 36,
    timeEnd: 42,
    title: "The Notification",
    subtitle: "Her phone buzzed. A notification from her own security camera. \"Motion detected inside Apartment 407.\" Hands trembling, she opened the live feed.",
    narrative: "A vibration in her palm. The app shows the camera inside her empty apartment.",
    imageUrl: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?q=80&w=800&auto=format&fit=crop",
    imageAlt: "A hand holding a mobile phone in a dark room. The screen illuminates the face with a bright glowing notification popup.",
    overlayText: "MOTION DETECTED",
    heartbeatBpm: 115,
    triggerSound: 'buzz',
    panDirection: 'zoom'
  },
  {
    id: "scene_8_camerafeed",
    timeStart: 42,
    timeEnd: 48,
    title: "The Woman in the Feed",
    subtitle: "The apartment was there. Empty. Until... a woman with long black hair slowly stepped into view. She looked directly into the camera... and smiled. Then whispered: \"Your turn.\"",
    narrative: "She comes closer, her face filling the camera feed with a wide, unnatural grin.",
    imageUrl: "https://images.unsplash.com/photo-1549490349-8643362247b5?q=80&w=800&auto=format&fit=crop",
    imageAlt: "Monochrome grainy green security camera feed of an empty room, a dark creepy shape standing in the center.",
    overlayText: "CAM_407 LIVE FEED",
    heartbeatBpm: 135,
    vhsEffect: true,
    triggerSound: 'scream',
    panDirection: 'zoom'
  },
  {
    id: "scene_9_wallwhisper",
    timeStart: 48,
    timeEnd: 55,
    title: "The Empty Wall Answers",
    subtitle: "The screen went black. The next morning, neighbors complained about strange whispers coming from the empty wall... Every night at 3:07 AM... someone still answers them.",
    narrative: "Two brick walls enclosing a space that doesn't exist... but still breathes.",
    imageUrl: "https://images.unsplash.com/photo-1563089145-599997674d42?q=80&w=800&auto=format&fit=crop",
    imageAlt: "A close-up of a cracked apartment wall with neon-style violet light leaking from the tiny cracks, high cinematic contrast.",
    overlayText: "THE EMPTY WALL",
    heartbeatBpm: 60,
    triggerSound: 'glitch',
    vhsEffect: true,
    panDirection: 'zoom'
  }
];
