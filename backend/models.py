from pydantic import BaseModel, Field, EmailStr, ConfigDict
from typing import Optional, List
from datetime import datetime

# User models
class User(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str
    email: EmailStr
    created_at: datetime

class UserCreate(BaseModel):
    email: EmailStr

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class OTPRequest(BaseModel):
    email: EmailStr

class OTPVerify(BaseModel):
    email: EmailStr
    otp: Optional[str] = "123456"  # For MVP, we'll accept any OTP

class TokenResponse(BaseModel):
    access_token: str
    token_type: str

# Project models
class Project(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str
    user_id: str
    name: str
    location: Optional[str] = None
    area_m2: Optional[float] = None
    style: Optional[str] = None
    budget: Optional[float] = None
    status: str = "draft"
    created_at: datetime
    updated_at: datetime

class ProjectCreate(BaseModel):
    name: str
    location: Optional[str] = None
    area_m2: Optional[float] = None
    style: Optional[str] = None
    budget: Optional[float] = None

class ProjectUpdate(BaseModel):
    name: Optional[str] = None
    location: Optional[str] = None
    area_m2: Optional[float] = None
    style: Optional[str] = None
    budget: Optional[float] = None
    status: Optional[str] = None

# Survey models
class Survey(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str
    project_id: str
    soil_type: Optional[str] = None
    ph: Optional[float] = None
    drainage: Optional[str] = None
    sun_exposure: Optional[str] = None
    wind_exposure: Optional[str] = None
    maintenance_level: Optional[str] = None
    notes: Optional[str] = None

class SurveyCreate(BaseModel):
    soil_type: Optional[str] = None
    ph: Optional[float] = None
    drainage: Optional[str] = None
    sun_exposure: Optional[str] = None
    wind_exposure: Optional[str] = None
    maintenance_level: Optional[str] = None
    notes: Optional[str] = None

# Plant models
class Plant(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str
    name_ru: str
    name_en: Optional[str] = None
    name_kz: Optional[str] = None
    name_latin: str
    type: str  # tree, shrub, perennial, groundcover
    height_m: Optional[float] = None
    spread_m: Optional[float] = None
    hardiness_zone: Optional[str] = None
    drought_tolerance: Optional[str] = None
    soil_type: Optional[List[str]] = None
    ph_range: Optional[str] = None
    sun_requirement: Optional[str] = None
    evergreen: bool = False
    bloom_period: Optional[str] = None
    care_level: Optional[str] = None
    styles: Optional[List[str]] = None
    image_url: Optional[str] = None
    price: float = 0.0
    description: Optional[str] = None

class PlantCreate(BaseModel):
    name_ru: str
    name_en: Optional[str] = None
    name_kz: Optional[str] = None
    name_latin: str
    type: str
    height_m: Optional[float] = None
    spread_m: Optional[float] = None
    hardiness_zone: Optional[str] = None
    drought_tolerance: Optional[str] = None
    soil_type: Optional[List[str]] = None
    ph_range: Optional[str] = None
    sun_requirement: Optional[str] = None
    evergreen: bool = False
    bloom_period: Optional[str] = None
    care_level: Optional[str] = None
    styles: Optional[List[str]] = None
    image_url: Optional[str] = None
    price: float = 0.0
    description: Optional[str] = None

# Recommendation models
class RecommendationItem(BaseModel):
    plant_id: str
    qty: int
    reason: str
    placement_hint: Optional[str] = None

class Recommendation(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str
    project_id: str
    items: List[RecommendationItem]
    generated_at: datetime

class RecommendationCreate(BaseModel):
    items: List[RecommendationItem]

# Plan models
class Zone(BaseModel):
    name: str
    type: str
    description: Optional[str] = None

class Plan(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str
    project_id: str
    zones: List[Zone]
    notes: Optional[str] = None

class PlanCreate(BaseModel):
    zones: List[Zone]
    notes: Optional[str] = None

# BOM models
class BOMLine(BaseModel):
    plant_id: str
    plant_name: str
    qty: int
    unit_price: float
    total: float

class BOM(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str
    project_id: str
    lines: List[BOMLine]
    total: float
    currency: str = "KZT"

class BOMCreate(BaseModel):
    lines: List[BOMLine]
    total: float
    currency: str = "KZT"
