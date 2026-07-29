import { api } from './api';

export interface UserInfo {
  _id: string;
  username: string;
  email: string;
}

export interface RoomData {
  _id: string;
  name: string;
  members: UserInfo[];
  isGroup: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface MessageData {
  _id: string;
  roomId: string;
  senderId: UserInfo | string; // populated or raw ID
  text: string;
  createdAt: string;
  updatedAt: string;
}

export interface RoomsResponse {
  success: boolean;
  message: string;
  data: RoomData[];
}

export interface CreateRoomResponse {
  success: boolean;
  message: string;
  data: RoomData;
}

export interface MessagesResponse {
  success: boolean;
  message: string;
  data: {
    messages: MessageData[];
    pagination: {
      page: number;
      limit: number;
      totalMessages: number;
      totalPages: number;
    };
  };
}

export const roomService = {
  getRooms: async (): Promise<RoomsResponse> => {
    const response = await api.get<RoomsResponse>('/rooms');
    return response.data;
  },

  createRoom: async (name: string, members: string[] = [], isGroup: boolean = true): Promise<CreateRoomResponse> => {
    const response = await api.post<CreateRoomResponse>('/rooms', {
      name,
      members,
      isGroup,
    });
    return response.data;
  },

  getRoomMessages: async (roomId: string, page = 1, limit = 50): Promise<MessagesResponse> => {
    const response = await api.get<MessagesResponse>(`/rooms/${roomId}/messages`, {
      params: { page, limit },
    });
    return response.data;
  },
};
