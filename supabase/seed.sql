-- Master skill directory seed for KINORA (idempotent)
insert into public.skills (name, category, description) values
  ('UI/UX Design', 'Design', 'User flows, wireframes, prototyping, and Figma design systems.'),
  ('Brand Identity', 'Design', 'Logos, typography systems, and visual storytelling.'),
  ('Motion Design', 'Design', 'Micro-interactions, After Effects, and interface motion.'),
  ('Frontend Dev', 'Engineering', 'React, Next.js, TypeScript, and modern CSS.'),
  ('Backend APIs', 'Engineering', 'Node.js, PostgreSQL, Supabase, and REST/GraphQL.'),
  ('Android / Expo', 'Engineering', 'React Native, Expo, and cross-platform mobile apps.'),
  ('Python & AI', 'Engineering', 'Automation, data pipelines, and applied ML.'),
  ('Arduino & IoT', 'Hardware', 'Microcontrollers, sensors, embedded C++, and prototyping.'),
  ('PCB Design', 'Hardware', 'Schematics, layout, and KiCad board prototyping.'),
  ('3D CAD & Printing', 'Hardware', 'Fusion 360, enclosures, and rapid prototyping.'),
  ('Video Editing', 'Media', 'Short-form storytelling, grading, and DaVinci Resolve.'),
  ('Copywriting', 'Growth', 'Landing page copy, product narratives, and launch emails.'),
  ('Growth Marketing', 'Growth', 'Community launch loops, SEO, and analytics.'),
  ('Product Strategy', 'Growth', 'Roadmapping, user interviews, and MVP scoping.'),
  ('Public Speaking', 'Communication', 'Pitch decks, storytelling, and demo day prep.'),
  ('Photography', 'Media', 'Portraits, product shoots, and lightroom workflows.')
on conflict (name) do nothing;
