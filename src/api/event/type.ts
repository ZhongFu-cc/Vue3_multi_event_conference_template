export interface Event {
  eventId: string | null;
  parentId: string | null;
  title: string;
  description: string;
  startAt: string;
  endAt: string;
  location: string;
  capacity: number;
  registrationOpenAt: string;
  registrationCloseAt: string;
  isMain: number;
  allowGroupRegistration: number;
  isActive: number;
}