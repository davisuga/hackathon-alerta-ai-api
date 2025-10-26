import {
  ICreateUserCateProfileDTO,
  IUpdateUserCateProfileDTO,
} from '../user-cate-profile.interface';

export interface IMutateUserCateProfile {
  create(data: ICreateUserCateProfileDTO): Promise<any>;
  findByUserId(userId: string): Promise<any>;
  update(userId: string, data: IUpdateUserCateProfileDTO): Promise<any>;
  delete(userId: string): Promise<any>;
}
