export type AdminOffer = { name: string; price: number; within?: string };

export type AdminExpert = {
  user_id: string;
  full_name: string;
  email: string | null;
  phone: string;
  skills: string[];
  offered_services: unknown;
  teaching_services: unknown;
  created_at: string;
};

export type AdminFeedback = {
  id: string;
  expert_id: string;
  expert_name: string;
  expert_email: string | null;
  message: string;
  created_at: string;
};
