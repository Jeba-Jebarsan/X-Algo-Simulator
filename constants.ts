
import { ActionDef } from './types';

export const ACTIONS: ActionDef[] = [
  // High weight positive signals
  { key: "watch_video", label: "P(Watch Video)", group: "pos", description: "Watching video > few seconds. Massive VQV boost." },
  { key: "dwell", label: "P(Dwell)", group: "pos", description: "Significant time spent reading post. Strong signal." },
  { key: "follow", label: "P(Follow)", group: "pos", description: "Inspiring a follow is a primary boost signal." },
  { key: "share_dm", label: "P(Share via DM)", group: "pos", description: "Private sharing indicates high content value." },

  // Interaction signals
  { key: "reply", label: "P(Reply)", group: "pos", description: "Probability user engages in conversation." },
  { key: "quote", label: "P(Quote)", group: "pos", description: "High-value context-added share." },
  { key: "repost", label: "P(Repost)", group: "pos", description: "Probability of direct content distribution." },
  { key: "like", label: "P(Like)", group: "pos", description: "General positive interaction." },
  { key: "profile_click", label: "P(Profile Click)", group: "pos", description: "Interest in the author behind the post." },
  { key: "photo_click", label: "P(Photo Click)", group: "pos", description: "Engagement with visual assets." },

  // Negative signals (Deboosting)
  { key: "not_interested", label: "P(Not Interested)", group: "neg", description: "Explicit request for less of this content." },
  { key: "mute", label: "P(Mute)", group: "neg", description: "User hides author permanently. Heavy dock." },
  { key: "block", label: "P(Block)", group: "neg", description: "Severe negative feedback. Kills reach." },
  { key: "report", label: "P(Report)", group: "neg", description: "Safety violation signal. Total suppression." },
];

export const WEIGHTS: Record<string, number> = {
  watch_video: 15.0,
  dwell: 12.0,
  follow: 25.0,
  share_dm: 18.0,
  reply: 8.5,
  quote: 10.5,
  repost: 7.0,
  like: 2.0,
  profile_click: 12.0,
  photo_click: 4.0,

  not_interested: -15.0,
  mute: -50.0,
  block: -80.0,
  report: -200.0
};

export const BASE_SCORE = 0.0;
export const DECAY_CONSTANT = 0.72; // Slightly steeper decay for Author Diversity Penalty
