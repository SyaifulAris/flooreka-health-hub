import {
  Stethoscope, ClipboardCheck, HeartPulse, Syringe, Baby, Flower2, FileCheck2, FlaskConical, Bandage, Scissors,
  MessageCircle, Clock, Tag, CalendarCheck, BookOpen, Gamepad2, Brain, Calculator, Megaphone, Lightbulb, HelpCircle,
  MapPin, Newspaper, Sparkles, ShieldPlus, Activity, Thermometer, Bug, Droplets, Apple, HandHeart, UserRound, MonitorPlay, type LucideIcon,
} from 'lucide-react';

const MAP: Record<string, LucideIcon> = {
  Stethoscope, ClipboardCheck, HeartPulse, Syringe, Baby, Flower2, FileCheck2, FlaskConical, Bandage, Scissors,
  MessageCircle, Clock, Tag, CalendarCheck, BookOpen, Gamepad2, Brain, Calculator, Megaphone, Lightbulb, HelpCircle,
  MapPin, Newspaper, Sparkles, ShieldPlus, Activity, Thermometer, Bug, Droplets, Apple, HandHeart, UserRound, MonitorPlay,
};

export const ICON_NAMES = Object.keys(MAP);

export function Icon({ name, className, 'aria-hidden': ariaHidden = true }: { name: string; className?: string; 'aria-hidden'?: boolean }) {
  const C = MAP[name] || Sparkles;
  return <C className={className} aria-hidden={ariaHidden} />;
}
