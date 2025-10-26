import { UsersProfiles } from './user-profile.schema';

export function normalizeUserProfile(profile: UsersProfiles) {
  return {
    ...profile,
    user: profile.user ?? null,
    name: profile.name ?? null,
    email: profile.email ?? null,
    phone: profile.phone ?? null,
    phone_secondary: profile.phone_secondary ?? null,
    cpf: profile.cpf ?? null,
    rne: profile.rne ?? null,
    document_type: profile.document_type ?? null,
    birth_date: profile.birth_date ?? null,
    address: profile.address
      ? {
          cep: profile.address.cep ?? null,
          street: profile.address.street ?? null,
          number: profile.address.number ?? null,
          complement: profile.address.complement ?? null,
          city: profile.address.city ?? null,
          state: profile.address.state ?? null,
        }
      : {
          cep: null,
          street: null,
          number: null,
          complement: null,
          city: null,
          state: null,
        },
    nationality: profile.nationality ?? null,
    monthly_income: profile.monthly_income ?? null,
    live_in_sao_paulo: profile.live_in_sao_paulo ?? null,
    education_level: profile.education_level ?? null,
    housing_status: profile.housing_status ?? null,
    work_history: profile.work_history ?? null,
    gender: profile.gender ?? null,
    sexual_orientation: profile.sexual_orientation ?? null,
    race: profile.race ?? null,
    disabilities: profile.disabilities ?? [],
    how_did_you_know: profile.how_did_you_know ?? null,
    social_programs: profile.social_programs ?? [],
    interests: profile.interests ?? [],
    sub_interests: profile.sub_interests ?? [],
    profile_completeness: profile.profile_completeness ?? 0,
  };
}
