// enums
export type VehicleType = "CAR" | "MOTORCYCLE" | "TRUCK" | "VAN";

export type TypeParkingSpace =
  | "REGULAR"
  | "IDOSO"
  | "PCD"
  | "ELETRICO"
  | "MOTO"
  | "SEGURANCA";

// auth
export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  accessToken: string;
  expiresIn: number;
}

// users
export interface CreateUserDto {
  username: string;
  password: string;
}

export type RoleName = "ADMIN" | "BASIC";

export interface Role {
  roleId: number;
  name: RoleName;
}

export interface User {
  userId: string;
  username: string;
  password: string;
  roles: Role[];
}

// profile
export interface DriverProfileResponseDto {
  hasElderlyCredential: boolean | null;
  hasPcdCredential: boolean | null;
  birthDate: string | null; // yyyy-MM-dd
}

export type UpdateDriverProfileDto = DriverProfileResponseDto;

// vehicles
export interface VehicleResponseDto {
  id: string; // UUID
  plate: string;
  brand: string;
  model: string;
  color: string;
  type: VehicleType;
}

export interface CreateVehicleDto {
  plate: string;
  brand: string;
  model: string;
  color: string;
  type: VehicleType;
}

export interface UpdateVehicleDto {
  brand: string;
  model: string;
  color: string;
  type: VehicleType;
}

// enterprises
export interface LocationRequest {
  latitude: number;
  longitude: number;
}

export interface NearbyEnterpriseResponse {
  id: number;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  distanceInMeters: number;
}

// parking suggestion
export interface ParkingSuggestionRequest {
  enterpriseId: number;
  vehicleId: string;
  latitude: number;
  longitude: number;
}

export interface ParkingSuggestionResponse {
  id: number;
  code: string;
  level: string;
  type: TypeParkingSpace;
  latitude: number;
  longitude: number;
  distanceInMeters: number;
  allowedForUser: boolean;
}
