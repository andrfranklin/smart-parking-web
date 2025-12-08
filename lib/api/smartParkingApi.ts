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
import { createSmartParkingHttpApi } from "./smartParkingHttp";
import { createSmartParkingMockApi } from "./smartParkingMock";

export interface SmartParkingApi {
  // auth
  login(payload: LoginRequest): Promise<LoginResponse>;
  registerUser(payload: CreateUserDto): Promise<void>;

  // users (admin)
  listUsers(): Promise<User[]>;

  // profile
  getProfile(): Promise<DriverProfileResponseDto | null>;
  updateProfile(payload: UpdateDriverProfileDto): Promise<void>;

  // vehicles
  listVehicles(): Promise<VehicleResponseDto[]>;
  createVehicle(payload: CreateVehicleDto): Promise<VehicleResponseDto>;
  updateVehicle(
    id: string,
    payload: UpdateVehicleDto
  ): Promise<VehicleResponseDto>;
  deleteVehicle(id: string): Promise<void>;

  // enterprises
  getNearbyEnterprises(
    location: LocationRequest
  ): Promise<NearbyEnterpriseResponse[]>;

  // parking suggestion
  suggestParking(
    payload: ParkingSuggestionRequest
  ): Promise<ParkingSuggestionResponse[]>;
}

const useMock =
  typeof process.env.NEXT_PUBLIC_USE_MOCK !== "undefined"
    ? process.env.NEXT_PUBLIC_USE_MOCK === "true"
    : false;

let apiInstance: SmartParkingApi | null = null;

export function getSmartParkingApi(): SmartParkingApi {
  if (!apiInstance) {
    apiInstance = useMock
      ? createSmartParkingMockApi()
      : createSmartParkingHttpApi();
  }
  return apiInstance;
}
