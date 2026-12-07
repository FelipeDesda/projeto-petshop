import type { Socket } from "socket.io-client";

export type Role = "user" | "admin" | "moderator";

export interface User {
    id: number;
    name: string;
    email: string;
    phone: string | null;
    picture: string | null;
    role: Role;
    created_at: string;
    updated_at: string;
}

export interface Address {
    id: number;
    id_user: number;
    name: string;
    district: string;
    city: string;
    created_at: string;
    updated_at: string;
}

export interface Pet {
    id: number;
    id_user: number;
    name: string;
    species: string;
    breed: string | null;
    birth_date: string | null;
    created_at: string;
    updated_at: string;
}

export interface Product {
    id: number;
    name: string;
    description: string | null;
    category: string;
    price: number | string;
    stock: number;
    created_at: string;
    updated_at: string;
}

export interface OrderItem {
    id: number;
    id_order: number;
    id_product: number;
    quantity: number;
    unit_price: number | string;
}

export interface Order {
    id: number;
    id_user: number;
    status: string;
    total: number | string;
    items?: OrderItem[];
    created_at: string;
    updated_at: string;
}

export interface Room {
    id: number;
    name: string;
    description: string | null;
}

export interface ChatMessage {
    id: number;
    id_room: number;
    id_user: number;
    text: string;
    created_at: string;
    author?: Omit<User, "created_at" | "updated_at">;
}

export interface Paginated<T> {
    page: number;
    limit: number;
    total: number;
    next: number | null;
    data: T[];
}

/** Tipos derivados para criacao e atualizacao */
export type CreateUser = Pick<User, "name" | "email"> & Partial<Pick<User, "phone">> & { password: string };
export type UpdateUser = Partial<Pick<User, "name" | "email" | "phone">>;
export type CreateAddress = Omit<Address, "id" | "created_at" | "updated_at">;
export type UpdateAddress = Partial<Omit<CreateAddress, "id_user">>;
export type CreatePet = Omit<Pet, "id" | "created_at" | "updated_at">;
export type UpdatePet = Partial<Omit<CreatePet, "id_user">>;
export type CreateProduct = Omit<Product, "id" | "created_at" | "updated_at">;
export type UpdateProduct = Partial<CreateProduct>;
export type CreateOrderItem = Pick<OrderItem, "id_product" | "quantity">;
export type CreateOrder = Pick<Order, "id_user"> & { items: CreateOrderItem[] };
export type UpdateOrder = Partial<Pick<Order, "status">>;
export type CreateRoom = Omit<Room, "id">;
export type UpdateRoom = Partial<CreateRoom>;

export interface LoginPayload {
    email: string;
    password: string;
}

/** Eventos do Socket.IO (cliente -> servidor) */
export interface ClientToServerEvents {
    "chat:join": (payload: { roomId: number }) => void;
    "chat:message": (payload: { roomId: number; text: string }) => void;
    "chat:typing": (payload: { roomId: number; typing: boolean }) => void;
}

export interface ChatMessageEvent {
    type: "message";
    roomId: number;
    userId: number;
    text: string;
    sent_at: string;
}

export interface ChatTypingEvent {
    type: "typing";
    roomId: number;
    userId: number;
    typing: boolean;
}

/** Eventos do Socket.IO (servidor -> cliente) */
export interface ServerToClientEvents {
    "chat:message": (payload: ChatMessageEvent) => void;
    "chat:typing": (payload: ChatTypingEvent) => void;
    "chat:online": (payload: { roomId: number; users: number[] }) => void;
    "chat:error": (payload: { error: string }) => void;
}

export type ChatSocket = Socket<ServerToClientEvents, ClientToServerEvents>;
