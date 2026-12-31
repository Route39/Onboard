from fastapi import APIRouter
from app.models.common import City
from app.models.vehicle import VehicleIn, VehicleOut
from app.services import vehicle_service

router = APIRouter(prefix="/api/vehicles", tags=["vehicles"])


@router.post("", response_model=VehicleOut, status_code=201)
async def create_vehicle(body: VehicleIn):
    return await vehicle_service.create(body.vehicle_code, body.reg_no, body.vin, body.city.value)


@router.get("", response_model=list[VehicleOut])
async def list_vehicles(city: City | None = None, available: bool = False):
    return await vehicle_service.list_all(city.value if city else None, available)


@router.get("/{reg_no}", response_model=VehicleOut)
async def get_vehicle(reg_no: str):
    return await vehicle_service.get(reg_no)
