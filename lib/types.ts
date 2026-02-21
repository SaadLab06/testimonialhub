export interface Profile {
  id: string;
  full_name: string | null;
  email: string;
  avatar_url: string | null;
  plan: "free" | "pro" | "agency";
  stripe_customer_id: string | null;
  stripe_subscription_id: string | null;
  stripe_price_id: string | null;
  subscription_status: "active" | "inactive" | "past_due" | "canceled" | "trialing";
  created_at: string;
  updated_at: string;
}

export interface Project {
  id: string;
  owner_id: string;
  name: string;
  slug: string;
  logo_url: string | null;
  primary_color: string;
  website_url: string | null;
  custom_domain: string | null;
  thank_you_message: string;
  questions: string[];
  settings: Record<string, unknown>;
  created_at: string;
  updated_at: string;
}

export type TestimonialType = "text" | "video" | "imported";
export type TestimonialSource =
  | "form"
  | "import_twitter"
  | "import_linkedin"
  | "import_google"
  | "import_manual"
  | "import_csv";
export type TestimonialStatus = "pending" | "approved" | "rejected" | "archived";
export type Sentiment = "positive" | "neutral" | "negative";

export interface Testimonial {
  id: string;
  project_id: string;
  submitter_name: string;
  submitter_email: string | null;
  submitter_title: string | null;
  submitter_company: string | null;
  submitter_avatar_url: string | null;
  submitter_social_url: string | null;
  type: TestimonialType;
  content: string | null;
  rating: number | null;
  video_url: string | null;
  video_thumbnail_url: string | null;
  video_duration: number | null;
  source: TestimonialSource;
  source_url: string | null;
  source_date: string | null;
  status: TestimonialStatus;
  is_featured: boolean;
  tags: string[];
  ai_summary: string | null;
  ai_sentiment: Sentiment | null;
  ai_social_image_url: string | null;
  created_at: string;
  updated_at: string;
}

export type WidgetType = "wall" | "carousel" | "card" | "badge" | "popup";
export type WidgetTheme = "light" | "dark" | "auto";
export type WidgetLayout = "masonry" | "grid" | "list";

export interface CardStyle {
  borderRadius: string;
  shadow: string;
  padding: string;
}

export interface Widget {
  id: string;
  project_id: string;
  name: string;
  type: WidgetType;
  theme: WidgetTheme;
  layout: WidgetLayout;
  columns: number;
  max_testimonials: number;
  show_rating: boolean;
  show_date: boolean;
  show_avatar: boolean;
  show_company: boolean;
  show_video: boolean;
  card_style: CardStyle;
  custom_css: string | null;
  filter_tags: string[];
  filter_min_rating: number;
  only_featured: boolean;
  show_branding: boolean;
  created_at: string;
  updated_at: string;
}

export interface WidgetView {
  id: string;
  widget_id: string;
  project_id: string;
  page_url: string | null;
  referrer: string | null;
  country: string | null;
  created_at: string;
}

export type TeamRole = "owner" | "admin" | "member";
export type InviteStatus = "pending" | "accepted" | "rejected";

export interface TeamMember {
  id: string;
  project_id: string;
  user_id: string;
  role: TeamRole;
  invited_email: string | null;
  invite_status: InviteStatus;
  created_at: string;
}
