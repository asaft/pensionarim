import { ConflictException, NotFoundException } from '@nestjs/common';
import { getModelToken } from '@nestjs/sequelize';
import { Test } from '@nestjs/testing';
import { UniqueConstraintError } from 'sequelize';
import { Gender, User } from './user.model.js';
import { UsersService } from './users.service.js';

const dto = {
  firstName: 'Moshe',
  lastName: 'Cohen',
  gender: Gender.Male,
  birthDate: '1958-03-12',
  phoneNumber: '050-1234567',
};

describe('UsersService', () => {
  let service: UsersService;
  const userModel = {
    findAll: vi.fn(),
    findByPk: vi.fn(),
    create: vi.fn(),
  };

  beforeEach(async () => {
    vi.resetAllMocks();
    const moduleRef = await Test.createTestingModule({
      providers: [UsersService, { provide: getModelToken(User), useValue: userModel }],
    }).compile();
    service = moduleRef.get(UsersService);
  });

  it('creates a user', async () => {
    userModel.create.mockResolvedValue({ id: 1, ...dto });
    await expect(service.create(dto)).resolves.toEqual({ id: 1, ...dto });
    expect(userModel.create).toHaveBeenCalledWith(dto);
  });

  it('throws ConflictException on duplicate phone number', async () => {
    userModel.create.mockRejectedValue(new UniqueConstraintError({}));
    await expect(service.create(dto)).rejects.toBeInstanceOf(ConflictException);
  });

  it('throws NotFoundException for a missing user', async () => {
    userModel.findByPk.mockResolvedValue(null);
    await expect(service.findOne(99)).rejects.toBeInstanceOf(NotFoundException);
  });

  it('updates an existing user', async () => {
    const user = { update: vi.fn().mockResolvedValue({ id: 1, ...dto, lastName: 'Levi' }) };
    userModel.findByPk.mockResolvedValue(user);
    await expect(service.update(1, { lastName: 'Levi' })).resolves.toMatchObject({ lastName: 'Levi' });
    expect(user.update).toHaveBeenCalledWith({ lastName: 'Levi' });
  });

  it('removes an existing user', async () => {
    const user = { destroy: vi.fn().mockResolvedValue(undefined) };
    userModel.findByPk.mockResolvedValue(user);
    await service.remove(1);
    expect(user.destroy).toHaveBeenCalled();
  });
});
