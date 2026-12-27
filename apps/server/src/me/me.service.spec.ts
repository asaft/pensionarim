import { ConflictException, NotFoundException } from '@nestjs/common';
import { getModelToken } from '@nestjs/sequelize';
import { Test } from '@nestjs/testing';
import { UniqueConstraintError } from 'sequelize';
import { ClerkUsersService } from '../auth/clerk-users.service.js';
import { EventsService } from '../events/events.service.js';
import { NotificationsService } from '../notifications/notifications.service.js';
import { Gender, User } from '../users/user.model.js';
import { MeService } from './me.service.js';

const profile = {
  firstName: 'Rivka',
  lastName: 'Levi',
  gender: Gender.Female,
  birthDate: '1962-07-01',
  phoneNumber: '052-7654321',
};

describe('MeService', () => {
  let service: MeService;
  const userModel = { findOne: vi.fn(), create: vi.fn() };
  const eventsService = { create: vi.fn(), findByCreator: vi.fn() };
  const notificationsService = { create: vi.fn(), findByUser: vi.fn() };
  const clerkUsersService = { getVerifiedEmails: vi.fn() };

  beforeEach(async () => {
    vi.resetAllMocks();
    clerkUsersService.getVerifiedEmails.mockResolvedValue([]);
    const moduleRef = await Test.createTestingModule({
      providers: [
        MeService,
        { provide: getModelToken(User), useValue: userModel },
        { provide: EventsService, useValue: eventsService },
        { provide: NotificationsService, useValue: notificationsService },
        { provide: ClerkUsersService, useValue: clerkUsersService },
      ],
    }).compile();
    service = moduleRef.get(MeService);
  });

  it('throws NotFoundException when the member has no profile yet', async () => {
    userModel.findOne.mockResolvedValue(null);
    await expect(service.getProfile('user_1')).rejects.toBeInstanceOf(NotFoundException);
    expect(userModel.findOne).toHaveBeenCalledWith({ where: { clerkId: 'user_1' } });
  });

  it('links an existing profile to a new login with the same verified email', async () => {
    const member = { id: 3, update: vi.fn().mockResolvedValue({ id: 3, clerkId: 'user_2' }) };
    userModel.findOne.mockResolvedValueOnce(null).mockResolvedValueOnce(member);
    clerkUsersService.getVerifiedEmails.mockResolvedValue(['rivka@example.com']);
    await expect(service.getProfile('user_2')).resolves.toEqual({ id: 3, clerkId: 'user_2' });
    expect(member.update).toHaveBeenCalledWith({ clerkId: 'user_2' });
  });

  it('does not look for a profile by email when none is verified', async () => {
    userModel.findOne.mockResolvedValue(null);
    await expect(service.getProfile('user_2')).rejects.toBeInstanceOf(NotFoundException);
    expect(userModel.findOne).toHaveBeenCalledTimes(1);
  });

  it('creates the profile on first save, linked to the Clerk id', async () => {
    userModel.findOne.mockResolvedValue(null);
    userModel.create.mockResolvedValue({ id: 3 });
    await service.saveProfile('user_1', { ...profile, email: '  ' });
    expect(userModel.create).toHaveBeenCalledWith({ ...profile, email: null, clerkId: 'user_1' });
  });

  it('updates an existing profile', async () => {
    const user = { update: vi.fn().mockResolvedValue({ id: 3 }) };
    userModel.findOne.mockResolvedValue(user);
    await service.saveProfile('user_1', { ...profile, email: 'rivka@example.com' });
    expect(user.update).toHaveBeenCalledWith({ ...profile, email: 'rivka@example.com' });
    expect(userModel.create).not.toHaveBeenCalled();
  });

  it('throws ConflictException when the phone number is taken', async () => {
    userModel.findOne.mockResolvedValue(null);
    userModel.create.mockRejectedValue(new UniqueConstraintError({ fields: { phone_number: 'x' } }));
    await expect(service.saveProfile('user_1', profile)).rejects.toBeInstanceOf(ConflictException);
  });

  it('adds an event owned by the member', async () => {
    userModel.findOne.mockResolvedValue({ id: 3 });
    const dto = { title: 'טיול לגליל', typeId: 1, dateStart: '2026-12-10T07:00:00.000Z' };
    await service.addEvent('user_1', dto);
    expect(eventsService.create).toHaveBeenCalledWith(dto, 3);
  });

  it('refuses to add an event before the profile is saved', async () => {
    userModel.findOne.mockResolvedValue(null);
    await expect(
      service.addEvent('user_1', { title: 'x', typeId: 1, dateStart: '2026-12-10T07:00:00.000Z' }),
    ).rejects.toBeInstanceOf(NotFoundException);
    expect(eventsService.create).not.toHaveBeenCalled();
  });

  it("lists only the member's own events", async () => {
    userModel.findOne.mockResolvedValue({ id: 3 });
    eventsService.findByCreator.mockResolvedValue([]);
    await service.getEvents('user_1');
    expect(eventsService.findByCreator).toHaveBeenCalledWith(3);
  });

  it('posts a notice authored by the member', async () => {
    userModel.findOne.mockResolvedValue({ id: 3 });
    const dto = { title: 'מחפשים מניין', body: 'מניין שחרית בשכונה' };
    await service.addNotification('user_1', dto);
    expect(notificationsService.create).toHaveBeenCalledWith(dto, 3);
  });

  it("lists only the member's own notices", async () => {
    userModel.findOne.mockResolvedValue({ id: 3 });
    await service.getNotifications('user_1');
    expect(notificationsService.findByUser).toHaveBeenCalledWith(3);
  });
});
