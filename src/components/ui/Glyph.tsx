import {
  BarChart3,
  Boxes,
  Bug,
  Building2,
  Code2,
  CreditCard,
  FileText,
  HardDrive,
  Headphones,
  Layers,
  MessageSquare,
  PenTool,
  Rocket,
  Sparkles,
  Users,
  Zap,
  type LucideIcon,
} from 'lucide-react';

const glyphs: Record<string, LucideIcon> = {
  slack: MessageSquare,
  github: Code2,
  figma: PenTool,
  card: CreditCard,
  layers: Layers,
  file: FileText,
  zap: Zap,
  users: Users,
  headset: Headphones,
  drive: HardDrive,
  bug: Bug,
  analytics: BarChart3,
  sparkles: Sparkles,
  building: Building2,
  chart: BarChart3,
  rocket: Rocket,
  boxes: Boxes,
};

export function Glyph({ name, className }: { name: string; className?: string }) {
  const Icon = glyphs[name] ?? Boxes;
  return <Icon className={className} />;
}
