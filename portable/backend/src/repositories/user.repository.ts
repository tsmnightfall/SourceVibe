import { BaseRepository } from './base.repository';
import { User } from '../models';

export class UserRepository extends BaseRepository {
  constructor() {
    super(User);
  }

  findByEmail(email: string) {
    return User.findOne({ where: { email } } as any);
  }
}
