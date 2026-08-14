import React from 'react';
import {
  User,
  Users,
  Baby,
  Crown,
  Shield,
  Ticket,
  DoorOpen,
  GraduationCap,
  Briefcase,
  Sparkles,
  Heart,
  Car,
  Wine,
  Coffee,
  CheckCircle2,
  LucideProps
} from 'lucide-react';

interface CategoryIconProps extends LucideProps {
  name: string;
}

export const CategoryIcon: React.FC<CategoryIconProps> = ({ name, ...props }) => {
  switch (name.toLowerCase()) {
    case 'baby':
      return <Baby {...props} />;
    case 'crown':
      return <Crown {...props} />;
    case 'shield':
      return <Shield {...props} />;
    case 'ticket':
      return <Ticket {...props} />;
    case 'door-open':
    case 'door':
      return <DoorOpen {...props} />;
    case 'graduation-cap':
    case 'student':
      return <GraduationCap {...props} />;
    case 'briefcase':
      return <Briefcase {...props} />;
    case 'sparkles':
      return <Sparkles {...props} />;
    case 'heart':
      return <Heart {...props} />;
    case 'car':
      return <Car {...props} />;
    case 'wine':
      return <Wine {...props} />;
    case 'coffee':
      return <Coffee {...props} />;
    case 'users':
      return <Users {...props} />;
    case 'user':
    default:
      return <User {...props} />;
  }
};

export const AVAILABLE_ICONS = [
  { id: 'user', label: 'Single Person' },
  { id: 'users', label: 'Group / General' },
  { id: 'baby', label: 'Children / Kids' },
  { id: 'crown', label: 'VIP / Special' },
  { id: 'shield', label: 'Staff / Security' },
  { id: 'ticket', label: 'Ticket / Pass' },
  { id: 'door-open', label: 'Entrance / Gate' },
  { id: 'graduation-cap', label: 'Student / Youth' },
  { id: 'briefcase', label: 'Corporate / Member' },
  { id: 'sparkles', label: 'Performer / Artist' },
  { id: 'wine', label: 'Bar / Hospitality' },
  { id: 'car', label: 'Valet / Vehicle' },
];

export const AVAILABLE_COLORS = [
  { label: 'Blue', value: '#3b82f6' },
  { label: 'Emerald', value: '#10b981' },
  { label: 'Amber', value: '#f59e0b' },
  { label: 'Purple', value: '#8b5cf6' },
  { label: 'Rose', value: '#f43f5e' },
  { label: 'Cyan', value: '#06b6d4' },
  { label: 'Indigo', value: '#6366f1' },
  { label: 'Orange', value: '#ea580c' },
  { label: 'Teal', value: '#14b8a6' },
  { label: 'Pink', value: '#ec4899' },
];
