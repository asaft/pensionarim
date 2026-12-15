import { BadRequestException, NotFoundException } from '@nestjs/common';
import { getModelToken } from '@nestjs/sequelize';
import { Test } from '@nestjs/testing';
import { Notification, NotificationStatus } from './notification.model.js';
import { NotificationsService, todayInIsrael } from './notifications.service.js';

describe('NotificationsService', () => {
  let service: NotificationsService;
  const notificationModel = { findAll: vi.fn(), findByPk: vi.fn(), create: vi.fn() };

  beforeEach(async () => {
    vi.resetAllMocks();
    const moduleRef = await Test.createTestingModule({
      providers: [NotificationsService, { provide: getModelToken(Notification), useValue: notificationModel }],
    }).compile();
    service = moduleRef.get(NotificationsService);
  });

  it('creates a notice with trimmed text and no expiry', async () => {
    await service.create({ title: '  מחפשים מניין ', body: ' שחרית בשכונה ', expiresOn: '' }, 3);
    expect(notificationModel.create).toHaveBeenCalledWith({
      userId: 3,
      title: 'מחפשים מניין',
      body: 'שחרית בשכונה',
      expiresOn: null,
    });
  });

  it('rejects an expiry date in the past', () => {
    expect(() => service.create({ title: 'x', body: 'y', expiresOn: '2000-01-01' }, 3)).toThrow(BadRequestException);
    expect(notificationModel.create).not.toHaveBeenCalled();
  });

  it("shows the author's first name and last initial only", async () => {
    notificationModel.findAll.mockResolvedValue([
      { toJSON: () => ({ id: 1, title: 't', user: { id: 3, firstName: 'Rivka', lastName: 'Levi' } }) },
    ]);
    await expect(service.findActive()).resolves.toEqual([{ id: 1, title: 't', author: 'Rivka L.' }]);
  });

  it('shows members approved notices only', async () => {
    notificationModel.findAll.mockResolvedValue([]);
    await service.findActive();
    expect(notificationModel.findAll).toHaveBeenCalledWith(
      expect.objectContaining({ where: expect.objectContaining({ status: 'approved' }) }),
    );
  });

  it('lists notices in every status for the admin', async () => {
    notificationModel.findAll.mockResolvedValue([]);
    await service.findAll();
    expect(notificationModel.findAll).toHaveBeenCalledWith(expect.not.objectContaining({ where: expect.anything() }));
  });

  it.each([NotificationStatus.Approved, NotificationStatus.Rejected])('sets the status to %s', async (status) => {
    const notice = { update: vi.fn().mockResolvedValue({ id: 1, status }) };
    notificationModel.findByPk.mockResolvedValue(notice);
    await expect(service.setStatus(1, status)).resolves.toEqual({ id: 1, status });
    expect(notice.update).toHaveBeenCalledWith({ status });
  });

  it('throws NotFoundException when setting the status of a missing notice', async () => {
    notificationModel.findByPk.mockResolvedValue(null);
    await expect(service.setStatus(99, NotificationStatus.Approved)).rejects.toBeInstanceOf(NotFoundException);
  });

  it("formats today's date in Israel", () => {
    // 23:30 UTC on Dec 31 is already Jan 1 in Israel.
    expect(todayInIsrael(new Date('2026-12-31T23:30:00Z'))).toBe('2027-01-01');
  });
});
