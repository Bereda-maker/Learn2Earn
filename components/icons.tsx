import { Award, CalendarCheck, Camera, Coins, Footprints, Layers, Milk, Recycle, Search, Sprout, Star, TrendingUp, Trophy, CloudSun, Egg, type LucideIcon } from "lucide-react";
import type { Strand } from "../lib/types";

export const BADGE_ICONS: Record<string, LucideIcon> = { Footprints, Recycle, Search, CalendarCheck, TrendingUp, Camera, Star, Sprout, Trophy, Award };
export const STRAND_ICONS: Record<Strand, LucideIcon> = { SOIL: Layers, CROP: Sprout, LIVESTOCK: Egg, CLIMATE: CloudSun, ENTERPRISE: Coins };
export { Milk };
