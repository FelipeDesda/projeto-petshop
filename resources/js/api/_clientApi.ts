import axios, { AxiosError } from "axios";
import type {
    Address,
    ChatMessage,
    CreatePet,
    CreateProduct,
    CreateRoom,
    CreateUser,
    LoginPayload,
    Paginated,
    Pet,
    Product,
    Room,
    UpdatePet,
    UpdateProduct,
    UpdateRoom,
    UpdateUser,
    User
} from "../types";

export const LOGIN_PAGE = "/login.html";

/** Cliente Axios unico: cookie httpOnly auth_token viaja via withCredentials */
export const clientApi = axios.create({
    baseURL: "/api",
    withCredentials: true
});

/** Resposta de listagem: pagina e o selo X-Cache (quando o backend envia) */
export interface ListResult<T> {
    page: Paginated<T>;
    cache: string | null;
}

export interface ApiOptions {
    signal?: AbortSignal;
}

const clearAuthCookie = (): void => {
    document.cookie = "auth_token=; Max-Age=0; path=/";
};

const goToLogin = (): void => {
    if (window.location.pathname === LOGIN_PAGE) return;
    window.location.assign(LOGIN_PAGE);
};

/** 401: apaga o cookie (o httpOnly so e removido pelo GET /logout) e volta ao login */
const handleUnauthorized = async (error: AxiosError): Promise<never> => {
    const isLoginRequest = error.config?.url === "/login";
    if (error.response?.status !== 401 || isLoginRequest) return Promise.reject(error);
    clearAuthCookie();
    try {
        await axios.get("/api/logout", { withCredentials: true });
    } catch {
        // sem rede: o redirecionamento acontece mesmo assim
    }
    goToLogin();
    return Promise.reject(error);
};

clientApi.interceptors.response.use((response) => response, handleUnauthorized);

export const getErrorMessage = (error: unknown): string => {
    if (axios.isAxiosError<{ error?: string | string[] }>(error)) {
        const apiError = error.response?.data?.error;
        const message = Array.isArray(apiError) ? apiError.join(", ") : apiError;
        return message ?? error.message;
    }
    return error instanceof Error ? error.message : "Erro inesperado";
};

export const isCanceled = (error: unknown): boolean => axios.isCancel(error);

const listPage = async <T>(url: string, params: Record<string, unknown>, options?: ApiOptions): Promise<ListResult<T>> => {
    const { data, headers } = await clientApi.get<Paginated<T>>(url, { params, signal: options?.signal });
    const cache = (headers["x-cache"] as string | undefined) ?? null;
    return { page: data, cache };
};

/** CRUD generico: GET/POST/PUT/DELETE em /resource */
export const createCrudApi = <T, TCreate, TUpdate = Partial<TCreate>>(resource: string, listPath: string = resource) => ({
    list: (page: number, limit: number, options?: ApiOptions) => listPage<T>(`/${listPath}`, { page, limit }, options),
    get: async (id: number, options?: ApiOptions): Promise<T> => {
        const { data } = await clientApi.get<T>(`/${resource}/${id}`, { signal: options?.signal });
        return data;
    },
    create: async (payload: TCreate): Promise<T> => {
        const { data } = await clientApi.post<T>(`/${resource}`, payload);
        return data;
    },
    update: async (id: number, payload: TUpdate): Promise<T> => {
        const { data } = await clientApi.put<T>(`/${resource}/${id}`, payload);
        return data;
    },
    remove: async (id: number): Promise<void> => {
        await clientApi.delete(`/${resource}/${id}`);
    }
});

export const usersApi = createCrudApi<User, CreateUser, UpdateUser>("users");
export const petsApi = createCrudApi<Pet, CreatePet, UpdatePet>("pets", "me/pets");
export const productsApi = createCrudApi<Product, CreateProduct, UpdateProduct>("products");
export const roomsApi = createCrudApi<Room, CreateRoom, UpdateRoom>("rooms");

/** Auth */
export const login = async (payload: LoginPayload): Promise<void> => {
    await clientApi.post("/login", payload);
};

export const logout = async (): Promise<void> => {
    await clientApi.get("/logout");
    clearAuthCookie();
};

export const register = (payload: CreateUser): Promise<User> => usersApi.create(payload);

/** Perfil */
export const getMe = async (options?: ApiOptions): Promise<User> => {
    const { data } = await clientApi.get<User>("/me", { signal: options?.signal });
    return data;
};

export const updateMe = async (payload: UpdateUser): Promise<User> => {
    const { data } = await clientApi.put<User>("/me", payload);
    return data;
};

export const uploadMeImage = async (file: File): Promise<string> => {
    const form = new FormData();
    form.append("image", file);
    const { data } = await clientApi.post<{ picture: string }>("/me/image", form);
    return data.picture;
};

export const getMeImage = async (options?: ApiOptions): Promise<Blob> => {
    const { data } = await clientApi.get<Blob>("/me/image", { responseType: "blob", signal: options?.signal });
    return data;
};

/** Recursos do usuario */
export const listMeAddresses = async (options?: ApiOptions): Promise<Address[]> => {
    const { data } = await clientApi.get<{ data: Address[] }>("/me/addresses", { signal: options?.signal });
    return data.data;
};

export const listMeRooms = async (options?: ApiOptions): Promise<Room[]> => {
    const { data } = await clientApi.get<{ data: Room[] }>("/me/rooms", { signal: options?.signal });
    return data.data;
};

export const joinRoom = async (roomId: number): Promise<void> => {
    await clientApi.post(`/me/rooms/${roomId}/join`);
};

export const leaveRoom = async (roomId: number): Promise<void> => {
    await clientApi.delete(`/me/rooms/${roomId}/join`);
};

/** Busca (Elasticsearch) */
export const searchProducts = (q: string, page: number, limit: number, options?: ApiOptions) =>
    listPage<Product>("/search/products", { q, page, limit }, options);

/** Chat */
export const listMessages = (roomId: number, page: number, limit: number, options?: ApiOptions) =>
    listPage<ChatMessage>(`/rooms/${roomId}/messages`, { page, limit }, options);
