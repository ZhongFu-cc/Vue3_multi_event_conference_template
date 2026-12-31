export interface EventExclusiveGroup {
  eventExclusiveGroupId: string;
  name: string;
  // 互斥的活動, 每位會員只能報名其中一個
  eventIds: string[];
}

export type AddEventExclusiveGroup = Omit<EventExclusiveGroup, "eventExclusiveGroupId">;

export type PutEventExclusiveGroup = EventExclusiveGroup;
