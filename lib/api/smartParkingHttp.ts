import { http, setAccessToken } from "./httpClient";
import { SmartParkingApi } from "./smartParkingApi";
import {
  CreateUserDto,
  DriverProfileResponseDto,
  LoginRequest,
  LoginResponse,
  NearbyEnterpriseResponse,
  ParkingSuggestionRequest,
  ParkingSuggestionResponse,
  UpdateDriverProfileDto,
  VehicleResponseDto,
  CreateVehicleDto,
  UpdateVehicleDto,
  User,
  LocationRequest,
} from "@/types/api";

export function createSmartParkingHttpApi(): SmartParkingApi {
  return {
    // auth
    async login(payload: LoginRequest): Promise<LoginResponse> {
      const { data } = await http.post<LoginResponse>("/login", payload);
      setAccessToken(data.accessToken);
      return data;
    },

    async registerUser(payload: CreateUserDto): Promise<void> {
      await http.post("/users", payload);
    },

    // users (admin)
    async listUsers(): Promise<User[]> {
      const { data } = await http.get<User[]>("/users");
      return data;
    },

    // profile
    async getProfile(): Promise<DriverProfileResponseDto | null> {
      const { data, status } = await http.get<DriverProfileResponseDto>(
        "/api/profile",
        {
          validateStatus: (s) => s === 200 || s === 204,
        }
      );

      if (status === 204) return null;
      return data;
    },

    async updateProfile(payload: UpdateDriverProfileDto): Promise<void> {
      await http.put("/api/profile", payload);
    },

    // vehicles
    async listVehicles(): Promise<VehicleResponseDto[]> {
      const { data } = await http.get<VehicleResponseDto[]>("/api/vehicles");
      return data;
    },

    async createVehicle(
      payload: CreateVehicleDto
    ): Promise<VehicleResponseDto> {
      const { data } = await http.post<VehicleResponseDto>(
        "/api/vehicles",
        payload
      );
      return data;
    },

    async updateVehicle(
      id: string,
      payload: UpdateVehicleDto
    ): Promise<VehicleResponseDto> {
      const { data } = await http.put<VehicleResponseDto>(
        `/api/vehicles/${id}`,
        payload
      );
      return data;
    },

    async deleteVehicle(id: string): Promise<void> {
      await http.delete(`/api/vehicles/${id}`);
    },

    // enterprises
    async getNearbyEnterprises(
      location: LocationRequest
    ): Promise<NearbyEnterpriseResponse[]> {
      const { data } = await http.post<NearbyEnterpriseResponse[]>(
        "/api/enterprises/nearby",
        location
      );
      return data;
    },

    // parking suggestion
    async suggestParking(
      payload: ParkingSuggestionRequest
    ): Promise<ParkingSuggestionResponse[]> {
      const { data } = await http.post<ParkingSuggestionResponse[]>(
        "/api/parking/suggest",
        payload
      );
      return data;
    },
  };
}
