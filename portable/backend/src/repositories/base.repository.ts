import { ModelStatic } from 'sequelize';

export class BaseRepository {
  constructor(protected model: ModelStatic<any>) {}

  findAll(options: any = {}) {
    return this.model.findAll(options as any);
  }

  findById(id: number) {
    return this.model.findByPk(id as any);
  }

  create(data: any) {
    return this.model.create(data as any);
  }

  update(id: number, data: any) {
    return this.model.update(data as any, { where: { id } as any } as any);
  }

  delete(id: number) {
    return this.model.destroy({ where: { id } as any } as any);
  }
}
