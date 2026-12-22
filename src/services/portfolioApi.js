import { supabase } from '../lib/supabase';

// 1. Profile (single row)
export async function getProfile() {
  const { data, error } = await supabase
    .from('profile')
    .select('*')
    .limit(1)
    .maybeSingle();

  if (error) throw error;
  return data;
}

// 2. All Projects (Projects page)
export async function getProjects() {
  const { data, error } = await supabase
    .from('projects')
    .select('*')
    .order('display_order', { ascending: true })
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data ?? [];
}

// 3. Featured Projects (Home page preview)
export async function getFeaturedProjects(limit = 4) {
  const { data, error } = await supabase
    .from('projects')
    .select('id, title, slug, category, short_summary, tech_stack, thumbnail_url, live_url, github_url, is_featured')
    .eq('is_featured', true)
    .order('display_order', { ascending: true })
    .limit(limit);

  if (error) throw error;
  return data ?? [];
}

// 4. Single Project by slug (Project Details page)
export async function getProjectBySlug(slug) {
  const { data, error } = await supabase
    .from('projects')
    .select('*')
    .eq('slug', slug)
    .maybeSingle();

  if (error) throw error;
  return data;
}

// 5. Skills (featuredOnly=true for Home snapshot, false for About page)
export async function getSkills({ featuredOnly = false } = {}) {
  let query = supabase
    .from('skills')
    .select('*')
    .order('display_order', { ascending: true });

  if (featuredOnly) {
    query = query.eq('is_featured', true);
  }

  const { data, error } = await query;
  if (error) throw error;
  return data ?? [];
}

export function groupSkillsByCategory(skills) {
  return skills.reduce((groups, skill) => {
    const key = skill.category || 'Other';
    if (!groups[key]) groups[key] = [];
    groups[key].push(skill);
    return groups;
  }, {});
}

// 6. Experience & Leadership
export async function getExperience({ featuredOnly = false } = {}) {
  let query = supabase
    .from('experience')
    .select('*')
    .order('display_order', { ascending: true })
    .order('start_date', { ascending: false });

  if (featuredOnly) {
    query = query.eq('is_featured', true);
  }

  const { data, error } = await query;
  if (error) throw error;
  return data ?? [];
}

// 7. Education
export async function getEducation() {
  const { data, error } = await supabase
    .from('education')
    .select('*')
    .order('display_order', { ascending: true })
    .order('start_year', { ascending: false });

  if (error) throw error;
  return data ?? [];
}

// 8. Publications & Achievements
export async function getPublications(type = null) {
  let query = supabase
    .from('publications')
    .select('*')
    .order('display_order', { ascending: true })
    .order('date', { ascending: false });

  if (type) {
    query = query.eq('type', type);
  }

  const { data, error } = await query;
  if (error) throw error;
  return data ?? [];
}

// 9. Parallel loader for the Home page
export async function getHomePageData() {
  const [profile, featuredProjects, skills, highlights] = await Promise.all([
    getProfile(),
    getFeaturedProjects(4),
    getSkills({ featuredOnly: true }),
    getExperience({ featuredOnly: true }),
  ]);

  return {
    profile,
    featuredProjects,
    skillsByCategory: groupSkillsByCategory(skills),
    highlights,
  };
}