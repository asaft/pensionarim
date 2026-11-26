import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { CreateUserDto } from './create-user.dto.js';

const valid = {
  firstName: 'Rivka',
  lastName: 'Levi',
  gender: 'female',
  birthDate: '1962-07-01',
  phoneNumber: '+972 52 765 4321',
};

const errorsFor = async (input: object) =>
  (await validate(plainToInstance(CreateUserDto, input))).map((e) => e.property);

describe('CreateUserDto', () => {
  it('accepts a valid user', async () => {
    expect(await errorsFor(valid)).toEqual([]);
  });

  it.each(['user', 'admin'])('accepts role %s', async (role) => {
    expect(await errorsFor({ ...valid, role })).toEqual([]);
  });

  it.each([
    ['gender', { gender: 'other' }],
    ['birthDate', { birthDate: '1962-13-40' }],
    ['birthDate', { birthDate: '1962-07-01T10:00:00Z' }],
    ['phoneNumber', { phoneNumber: 'abc' }],
    ['firstName', { firstName: '' }],
    ['role', { role: 'superuser' }],
  ])('rejects invalid %s', async (field, override) => {
    expect(await errorsFor({ ...valid, ...override })).toEqual([field]);
  });
});
