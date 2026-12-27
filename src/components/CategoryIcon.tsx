import {
  BookOpen,
  Briefcase,
  Compass,
  Globe,
  MessageSquare,
  Monitor,
} from 'lucide-react';

interface CategoryIconProps {
  categoryId: string;
  className?: string;
}

export function CategoryIcon({ categoryId, className = 'h-5 w-5' }: CategoryIconProps) {
  switch (categoryId) {
    case 'teknologi-digital':
      return <Monitor className={className} aria-hidden="true" />;
    case 'pengembangan-diri':
      return <Compass className={className} aria-hidden="true" />;
    case 'bahasa-komunikasi':
      return <MessageSquare className={className} aria-hidden="true" />;
    case 'bisnis-kewirausahaan':
      return <Briefcase className={className} aria-hidden="true" />;
    case 'pengetahuan-umum':
      return <Globe className={className} aria-hidden="true" />;
    default:
      return <BookOpen className={className} aria-hidden="true" />;
  }
}
