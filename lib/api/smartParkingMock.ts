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
  VehicleType,
  LocationRequest,
} from "@/types/api";
import { setAccessToken } from "./httpClient";

const mockToken = "mock-token";

const mockUser: User = {
  userId: "00000000-0000-0000-0000-000000000001",
  username: "demo",
  password: "***",
  roles: [{ roleId: 1, name: "BASIC" }],
};

let mockProfile: DriverProfileResponseDto | null = {
  hasElderlyCredential: false,
  hasPcdCredential: false,
  birthDate: "2000-01-01",
};

let mockVehicles: VehicleResponseDto[] = [
  createMockVehicle("1", "ABC1234", "Ford", "Ka", "Prata", "CAR"),
  createMockVehicle("2", "XYZ9876", "Honda", "Biz", "Vermelha", "MOTORCYCLE"),
];

function createMockVehicle(
  id: string,
  plate: string,
  brand: string,
  model: string,
  color: string,
  type: VehicleType
): VehicleResponseDto {
  return {
    id,
    plate,
    brand,
    model,
    color,
    type,
  };
}

const mockEnterprises: NearbyEnterpriseResponse[] = [
  {
    id: 1,
    name: "Estacionamento Central",
    address: "Rua Principal, 123",
    latitude: -5.0,
    longitude: -35.0,
    distanceInMeters: 120,
  },
  {
    id: 2,
    name: "Shopping Natal Parking",
    address: "Av. Comerciantes, 456",
    latitude: -5.01,
    longitude: -35.01,
    distanceInMeters: 450,
  },
];

export function createSmartParkingMockApi(): SmartParkingApi {
  return {
    async login(payload: LoginRequest): Promise<LoginResponse> {
      // mockzinho simples
      if (payload.username !== "demo" || payload.password !== "demo") {
        throw new Error("Credenciais inválidas (mock). Use demo/demo");
      }

      const response: LoginResponse = {
        accessToken: mockToken,
        expiresIn: 3600,
      };

      setAccessToken(response.accessToken);
      return response;
    },

    async registerUser(_payload: CreateUserDto): Promise<void> {
      // no mock não faz nada
      return;
    },

    async listUsers(): Promise<User[]> {
      return [mockUser];
    },

    async getProfile(): Promise<DriverProfileResponseDto | null> {
      await delay(150);
      return mockProfile;
    },

    async updateProfile(payload: UpdateDriverProfileDto): Promise<void> {
      await delay(100);
      mockProfile = { ...payload };
    },

    async listVehicles(): Promise<VehicleResponseDto[]> {
      await delay(150);
      return mockVehicles;
    },

    async createVehicle(
      payload: CreateVehicleDto
    ): Promise<VehicleResponseDto> {
      await delay(150);
      const newVehicle: VehicleResponseDto = {
        id: String(Date.now()),
        ...payload,
      };
      mockVehicles = [...mockVehicles, newVehicle];
      return newVehicle;
    },

    async updateVehicle(
      id: string,
      payload: UpdateVehicleDto
    ): Promise<VehicleResponseDto> {
      await delay(150);
      const index = mockVehicles.findIndex((v) => v.id === id);
      if (index === -1) throw new Error("Veículo não encontrado (mock)");

      const updated: VehicleResponseDto = {
        ...mockVehicles[index],
        ...payload,
      };
      mockVehicles[index] = updated;
      return updated;
    },

    async deleteVehicle(id: string): Promise<void> {
      await delay(100);
      mockVehicles = mockVehicles.filter((v) => v.id !== id);
    },

    async getNearbyEnterprises(
      _location: LocationRequest
    ): Promise<NearbyEnterpriseResponse[]> {
      await delay(200);
      return mockEnterprises;
    },

    async suggestParking(
      payload: ParkingSuggestionRequest
    ): Promise<ParkingSuggestionResponse[]> {
      await delay(200);
      // mock bruto: gera algumas vagas em volta da enterpriseId
      return [
        {
          id: 1,
          code: "A-01",
          level: "1",
          type: "REGULAR",
          latitude: -5.0,
          longitude: -35.0,
          distanceInMeters: 30,
          allowedForUser: true,
        },
        {
          id: 2,
          code: "B-02",
          level: "2",
          type: "PCD",
          latitude: -5.0002,
          longitude: -35.0002,
          distanceInMeters: 55,
          allowedForUser: payload.enterpriseId === 2 ? false : true,
        },
      ];
    },
  };
}

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
