from fastapi import FastAPI, APIRouter, HTTPException, Depends, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from datetime import datetime, timezone, timedelta
import jwt
from passlib.context import CryptContext
import pyotp
from typing import Optional

from models import (
    User, UserCreate, UserLogin, OTPRequest, OTPVerify,
    Project, ProjectCreate, ProjectUpdate,
    Survey, SurveyCreate,
    Plant, PlantCreate,
    Recommendation, RecommendationCreate,
    Plan, PlanCreate,
    BOM, BOMCreate, BOMLine,
    TokenResponse
)
from ai_service import AIRecommendationService
from pdf_service import PDFExportService

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Security
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
security = HTTPBearer()
SECRET_KEY = os.getenv("SECRET_KEY", "your-secret-key-change-in-production")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60 * 24  # 24 hours

# Services
ai_service = AIRecommendationService()
pdf_service = PDFExportService()

# Create the main app without a prefix
app = FastAPI(title="GreenMind API")

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Helper functions
def create_access_token(data: dict):
    to_encode = data.copy()
    expire = datetime.now(timezone.utc) + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    try:
        token = credentials.credentials
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        user_id: str = payload.get("sub")
        if user_id is None:
            raise HTTPException(status_code=401, detail="Invalid authentication")
        user = await db.users.find_one({"id": user_id}, {"_id": 0})
        if user is None:
            raise HTTPException(status_code=401, detail="User not found")
        return User(**user)
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.JWTError:
        raise HTTPException(status_code=401, detail="Invalid token")

# Auth endpoints
@api_router.post("/auth/otp", response_model=dict)
async def request_otp(request: OTPRequest):
    # In production, send real OTP via email/SMS
    # For MVP, we'll just return success
    otp_code = pyotp.TOTP(pyotp.random_base32()).now()
    
    # Store OTP in memory/Redis in production
    # For MVP, we'll skip OTP verification and allow direct login
    
    return {"message": "OTP sent successfully", "email": request.email}

@api_router.post("/auth/verify", response_model=TokenResponse)
async def verify_otp(request: OTPVerify):
    # Check if user exists
    existing_user = await db.users.find_one({"email": request.email}, {"_id": 0})
    
    if existing_user:
        user = User(**existing_user)
    else:
        # Create new user
        import uuid
        user = User(
            id=str(uuid.uuid4()),
            email=request.email,
            created_at=datetime.now(timezone.utc)
        )
        user_dict = user.model_dump()
        user_dict['created_at'] = user_dict['created_at'].isoformat()
        await db.users.insert_one(user_dict)
    
    # Create token
    access_token = create_access_token(data={"sub": user.id})
    return TokenResponse(access_token=access_token, token_type="bearer")

@api_router.get("/me", response_model=User)
async def get_me(current_user: User = Depends(get_current_user)):
    return current_user

# Project endpoints
@api_router.post("/projects", response_model=Project)
async def create_project(
    project: ProjectCreate,
    current_user: User = Depends(get_current_user)
):
    import uuid
    new_project = Project(
        id=str(uuid.uuid4()),
        user_id=current_user.id,
        name=project.name,
        location=project.location,
        area_m2=project.area_m2,
        style=project.style,
        budget=project.budget,
        status="draft",
        created_at=datetime.now(timezone.utc),
        updated_at=datetime.now(timezone.utc)
    )
    
    project_dict = new_project.model_dump()
    project_dict['created_at'] = project_dict['created_at'].isoformat()
    project_dict['updated_at'] = project_dict['updated_at'].isoformat()
    
    await db.projects.insert_one(project_dict)
    return new_project

@api_router.get("/projects", response_model=list[Project])
async def get_projects(current_user: User = Depends(get_current_user)):
    projects = await db.projects.find({"user_id": current_user.id}, {"_id": 0}).to_list(100)
    
    for project in projects:
        if isinstance(project.get('created_at'), str):
            project['created_at'] = datetime.fromisoformat(project['created_at'])
        if isinstance(project.get('updated_at'), str):
            project['updated_at'] = datetime.fromisoformat(project['updated_at'])
    
    return [Project(**p) for p in projects]

@api_router.get("/projects/{project_id}", response_model=Project)
async def get_project(
    project_id: str,
    current_user: User = Depends(get_current_user)
):
    project = await db.projects.find_one(
        {"id": project_id, "user_id": current_user.id},
        {"_id": 0}
    )
    
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    
    if isinstance(project.get('created_at'), str):
        project['created_at'] = datetime.fromisoformat(project['created_at'])
    if isinstance(project.get('updated_at'), str):
        project['updated_at'] = datetime.fromisoformat(project['updated_at'])
    
    return Project(**project)

@api_router.patch("/projects/{project_id}", response_model=Project)
async def update_project(
    project_id: str,
    updates: ProjectUpdate,
    current_user: User = Depends(get_current_user)
):
    project = await db.projects.find_one(
        {"id": project_id, "user_id": current_user.id},
        {"_id": 0}
    )
    
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    
    update_data = updates.model_dump(exclude_unset=True)
    update_data['updated_at'] = datetime.now(timezone.utc).isoformat()
    
    await db.projects.update_one(
        {"id": project_id},
        {"$set": update_data}
    )
    
    updated_project = await db.projects.find_one({"id": project_id}, {"_id": 0})
    if isinstance(updated_project.get('created_at'), str):
        updated_project['created_at'] = datetime.fromisoformat(updated_project['created_at'])
    if isinstance(updated_project.get('updated_at'), str):
        updated_project['updated_at'] = datetime.fromisoformat(updated_project['updated_at'])
    
    return Project(**updated_project)

# Survey endpoints
@api_router.post("/projects/{project_id}/survey", response_model=Survey)
async def create_survey(
    project_id: str,
    survey: SurveyCreate,
    current_user: User = Depends(get_current_user)
):
    # Verify project exists and belongs to user
    project = await db.projects.find_one(
        {"id": project_id, "user_id": current_user.id},
        {"_id": 0}
    )
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    
    import uuid
    new_survey = Survey(
        id=str(uuid.uuid4()),
        project_id=project_id,
        **survey.model_dump()
    )
    
    survey_dict = new_survey.model_dump()
    await db.surveys.insert_one(survey_dict)
    
    return new_survey

@api_router.get("/projects/{project_id}/survey", response_model=Survey)
async def get_survey(
    project_id: str,
    current_user: User = Depends(get_current_user)
):
    survey = await db.surveys.find_one({"project_id": project_id}, {"_id": 0})
    if not survey:
        raise HTTPException(status_code=404, detail="Survey not found")
    return Survey(**survey)

# Plant catalog endpoints
@api_router.get("/plants", response_model=list[Plant])
async def get_plants(
    search: Optional[str] = None,
    plant_type: Optional[str] = None,
    style: Optional[str] = None,
    limit: int = 100
):
    query = {}
    if search:
        query["$or"] = [
            {"name_ru": {"$regex": search, "$options": "i"}},
            {"name_latin": {"$regex": search, "$options": "i"}}
        ]
    if plant_type:
        query["type"] = plant_type
    if style:
        query["styles"] = style
    
    plants = await db.plants.find(query, {"_id": 0}).limit(limit).to_list(limit)
    return [Plant(**p) for p in plants]

@api_router.get("/plants/{plant_id}", response_model=Plant)
async def get_plant(plant_id: str):
    plant = await db.plants.find_one({"id": plant_id}, {"_id": 0})
    if not plant:
        raise HTTPException(status_code=404, detail="Plant not found")
    return Plant(**plant)

# Recommendation endpoints
@api_router.post("/projects/{project_id}/recommendations/generate", response_model=Recommendation)
async def generate_recommendations(
    project_id: str,
    current_user: User = Depends(get_current_user)
):
    # Get project and survey
    project = await db.projects.find_one(
        {"id": project_id, "user_id": current_user.id},
        {"_id": 0}
    )
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    
    survey = await db.surveys.find_one({"project_id": project_id}, {"_id": 0})
    if not survey:
        raise HTTPException(status_code=404, detail="Survey not found. Please complete the project survey first.")
    
    # Get all plants from catalog
    all_plants = await db.plants.find({}, {"_id": 0}).to_list(1000)
    
    # Generate AI recommendations
    recommendations = await ai_service.generate_recommendations(
        project=project,
        survey=survey,
        plants=all_plants
    )
    
    import uuid
    new_recommendation = Recommendation(
        id=str(uuid.uuid4()),
        project_id=project_id,
        items=recommendations,
        generated_at=datetime.now(timezone.utc)
    )
    
    rec_dict = new_recommendation.model_dump()
    rec_dict['generated_at'] = rec_dict['generated_at'].isoformat()
    
    # Delete existing recommendations for this project
    await db.recommendations.delete_many({"project_id": project_id})
    
    # Insert new recommendations
    await db.recommendations.insert_one(rec_dict)
    
    return new_recommendation

@api_router.get("/projects/{project_id}/recommendations", response_model=Recommendation)
async def get_recommendations(
    project_id: str,
    current_user: User = Depends(get_current_user)
):
    recommendation = await db.recommendations.find_one({"project_id": project_id}, {"_id": 0})
    if not recommendation:
        raise HTTPException(status_code=404, detail="Recommendations not found. Please generate them first.")
    
    if isinstance(recommendation.get('generated_at'), str):
        recommendation['generated_at'] = datetime.fromisoformat(recommendation['generated_at'])
    
    return Recommendation(**recommendation)

# Plan endpoints
@api_router.post("/projects/{project_id}/plan", response_model=Plan)
async def create_plan(
    project_id: str,
    plan: PlanCreate,
    current_user: User = Depends(get_current_user)
):
    project = await db.projects.find_one(
        {"id": project_id, "user_id": current_user.id},
        {"_id": 0}
    )
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    
    import uuid
    new_plan = Plan(
        id=str(uuid.uuid4()),
        project_id=project_id,
        **plan.model_dump()
    )
    
    # Delete existing plan for this project
    await db.plans.delete_many({"project_id": project_id})
    
    plan_dict = new_plan.model_dump()
    await db.plans.insert_one(plan_dict)
    
    return new_plan

@api_router.get("/projects/{project_id}/plan", response_model=Plan)
async def get_plan(
    project_id: str,
    current_user: User = Depends(get_current_user)
):
    plan = await db.plans.find_one({"project_id": project_id}, {"_id": 0})
    if not plan:
        raise HTTPException(status_code=404, detail="Plan not found")
    return Plan(**plan)

# BOM endpoints
@api_router.post("/projects/{project_id}/bom/generate", response_model=BOM)
async def generate_bom(
    project_id: str,
    current_user: User = Depends(get_current_user)
):
    # Get recommendations
    recommendation = await db.recommendations.find_one({"project_id": project_id}, {"_id": 0})
    if not recommendation:
        raise HTTPException(status_code=404, detail="Recommendations not found. Please generate them first.")
    
    # Get plant details
    plant_ids = [item['plant_id'] for item in recommendation['items']]
    plants = await db.plants.find({"id": {"$in": plant_ids}}, {"_id": 0}).to_list(len(plant_ids))
    plant_dict = {p['id']: p for p in plants}
    
    # Generate BOM lines
    lines = []
    total = 0.0
    for item in recommendation['items']:
        plant = plant_dict.get(item['plant_id'])
        if plant:
            unit_price = plant.get('price', 0)
            qty = item.get('qty', 1)
            line_total = unit_price * qty
            total += line_total
            
            lines.append(BOMLine(
                plant_id=plant['id'],
                plant_name=plant['name_ru'],
                qty=qty,
                unit_price=unit_price,
                total=line_total
            ))
    
    import uuid
    new_bom = BOM(
        id=str(uuid.uuid4()),
        project_id=project_id,
        lines=lines,
        total=total,
        currency="KZT"
    )
    
    # Delete existing BOM for this project
    await db.boms.delete_many({"project_id": project_id})
    
    bom_dict = new_bom.model_dump()
    await db.boms.insert_one(bom_dict)
    
    return new_bom

@api_router.get("/projects/{project_id}/bom", response_model=BOM)
async def get_bom(
    project_id: str,
    current_user: User = Depends(get_current_user)
):
    bom = await db.boms.find_one({"project_id": project_id}, {"_id": 0})
    if not bom:
        raise HTTPException(status_code=404, detail="BOM not found. Please generate it first.")
    return BOM(**bom)

# PDF Export endpoint
@api_router.get("/projects/{project_id}/export/pdf")
async def export_pdf(
    project_id: str,
    current_user: User = Depends(get_current_user)
):
    from fastapi.responses import StreamingResponse
    import io
    
    # Get all project data
    project = await db.projects.find_one({"id": project_id, "user_id": current_user.id}, {"_id": 0})
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    
    survey = await db.surveys.find_one({"project_id": project_id}, {"_id": 0})
    recommendation = await db.recommendations.find_one({"project_id": project_id}, {"_id": 0})
    bom = await db.boms.find_one({"project_id": project_id}, {"_id": 0})
    
    # Generate PDF
    pdf_bytes = pdf_service.generate_project_pdf(
        project=project,
        survey=survey,
        recommendation=recommendation,
        bom=bom
    )
    
    return StreamingResponse(
        io.BytesIO(pdf_bytes),
        media_type="application/pdf",
        headers={"Content-Disposition": f"attachment; filename=project_{project_id}.pdf"}
    )

# Root endpoint
@api_router.get("/")
async def root():
    return {"message": "GreenMind API", "version": "1.0.0"}

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
