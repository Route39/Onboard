from contextlib import asynccontextmanager
from fastapi import FastAPI, Depends
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings
from app.core.database import create_indexes
from app.core.security import require_admin
from app.routes import auth_routes, driver_routes, vehicle_routes, file_routes, staff_routes, employee_routes, vehicle_app_routes, audit_routes, driver_audit_routes


@asynccontextmanager
async def lifespan(app: FastAPI):
    await create_indexes()
    yield


app = FastAPI(title="Route39 Driver Onboard", lifespan=lifespan)
app.add_middleware(CORSMiddleware, allow_origins=settings.CORS_ORIGINS,
                   allow_methods=["*"], allow_headers=["*"])

protected = [Depends(require_admin)]
app.include_router(auth_routes.router)
app.include_router(driver_routes.router, dependencies=protected)
app.include_router(vehicle_routes.router, dependencies=protected)
app.include_router(file_routes.router, dependencies=protected)
app.include_router(employee_routes.router, dependencies=protected)
app.include_router(vehicle_app_routes.router)
app.include_router(audit_routes.router)
app.include_router(driver_audit_routes.router)
app.include_router(staff_routes.router)
app.include_router(staff_routes.me_router)


@app.get("/api/health", tags=["health"])
async def health():
    return {"status": "ok"}
