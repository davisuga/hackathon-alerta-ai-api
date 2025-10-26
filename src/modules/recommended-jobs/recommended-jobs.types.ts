export type CateJobsResponse = {
  current_page: number;
  data: Item[];

  from?: number;
  last_page?: number;
  last_page_url?: string;
  links?: Link[];
  next_page_url?: string;
  path?: string;
  per_page?: number;

  to?: number;
  total: number;
  sum_total_jobs: string;
};

export type Item = {
  id: number;
  occupation_id: number;
  description?: string;
  available_jobs: number;
  seats: number;
  sine_id: string;
  is_cate_managed: number;
  salary: number;
  salary_type: string;
  benefits: string[];
  contract_type: string;
  journey: string;
  job_type: string;
  job_scale: string;
  must_job_register: number;
  obs: string;
  status: string;
  close_reason: null;
  active_at: Date;
  is_meet_on_cate: number;
  is_meet_on_company: number;
  is_meet_tell: number;
  company_id: number;
  adress_id: number;
  responsable_id: number;
  schooling_level_id: number;
  experience_level_id: number;
  segment_id: number;
  created_at: Date;
  updated_at: Date;
  deleted_at: null;
  closed_at: null;
  is_tech: number;
  tech_keywords: any[];
  hidden_salary: number;
  interview_obs: string;
  same_job_location: number;
  job_location_id: null;
  cate_responsable: string;
  work_regions: string;
  is_online_meeting: number;
  online_meeting_url: null;
  title: string;
  is_company_created: number;
  cc_status: null;
  cc_status_at: null;
  cc_reponsable_id: null;
  is_work_program_sp: number;
  work_program: null;
  start_age: number | null;
  end_age: number | null;
  last_schedule_end_at: Date | string;
  job_id: number;
  used_seats_job_id: null;
  used_seats_amount: null;
  available_seats: number;
  available_seats_kpi: number;
  total_applications: number;
  total_approved_applications: number;
  expire_at: string;
  total_waiting_applications: number;
  registered_by: null;
  job_location_string: string;
  schedule_seats: number;
  responsable_creator: null;
  requirements: Requirement[];
  schedules: Schedule[];
  company: Company;
  experience_level: ExperienceLevel;
  occupation: Occupation;
  segment: ExperienceLevel;
  schooling_level: SchoolingLevel;
  responsable: Responsable;
  adress: Adress;
  meet_phones: any[];
};

export type Adress = {
  id: number;
  adress: string;
  district: string;
  number: string;
  complement: null | string;
  cep: string;
  region: string;
  city: string;
  state: string;
  created_at: Date;
  updated_at: Date;
  reference: null | string;
};

export type Company = {
  id: number;
  name: string;
  cnpj: string;
  activity_id: number;
  phone: string;
  email: string;
  adress_id: number;
  created_at: Date;
  updated_at: Date;
  deleted_at: null;
  company_class: string;
  collaborators_amount: number;
  description: string;
  is_public_published: number;
  wp_user_id: null;
  reviewed: number;
  reviewed_by: number | null;
  reviewed_at: Date | null;
  logo_path: null;
  jobs_amount: JobsAmount[];
  total_applications: number;
  total_jobs: number;
  unclosed_jobs: number;
  logo_url: null;
};

export type JobsAmount = {
  status: string;
  amount: number;
  available_seats: number;
  available_seats_kpi: number;
  total_applications: number;
  total_approved_applications: number;
  expire_at: null;
  total_waiting_applications: number;
  registered_by: null;
  job_location_string: string;
  schedule_seats: number;
  responsable_creator: null;
};

export type ExperienceLevel = {
  id: number;
  name: string;
  months?: number;
  created_at: Date;
  updated_at: Date;
};

export type Occupation = {
  id: number;
  name: string;
  cbo_code: string;
  created_at: Date;
  updated_at: Date;
  cate_axis_id: number;
};

export type Requirement = {
  id: number;
  job_id: number;
  key: string;
  option: string;
  value: string;
  created_at: Date;
  updated_at: Date;
};

export type Responsable = {
  id: number;
  full_name: string;
  job_role: string;
  email: string;
  phone: string;
  cell: string;
  primary: number;
  company_id: number;
  created_at: Date;
  updated_at: Date;
  signin_code: null;
  signin_code_at: null;
  last_signin_at: null;
  signin_count: null;
};

export type Schedule = {
  id: number;
  start_at: Date | string;
  end_at: Date | string;
  seats: number;
  job_id: number;
  created_at: Date;
  updated_at: Date;
  used_seats: number;
  available_seats: number;
  done: boolean;
};

export type SchoolingLevel = {
  id: number;
  name: string;
  level: number;
};

export type Link = {
  url: null | string;
  label: string;
  active: boolean;
};

