export type PublicRoom = {
  id: string;
  room_number: string;
  status: "available" | "reserved" | "occupied" | "maintenance";
  base_price: number;
  area?: number | null;
  max_people: number;
  images?: string[];
  address?: string | null;
  deposit_amount?: number | null;
  property: { id: string; name: string; address: string };
};

export type BrowseRoomsFilter = {
  q?: string;
  minPrice?: number;
  maxPrice?: number;
  minPeople?: number;
  status?: PublicRoom["status"];
};

