from typing import List, Dict, Any
from emergentintegrations.llm.chat import LlmChat, UserMessage
import os
from dotenv import load_dotenv
import json

load_dotenv()

class AIRecommendationService:
    def __init__(self):
        self.api_key = os.getenv('EMERGENT_LLM_KEY')
        
    async def generate_recommendations(
        self,
        project: Dict[str, Any],
        survey: Dict[str, Any],
        plants: List[Dict[str, Any]]
    ) -> List[Dict[str, Any]]:
        """
        Generate AI-powered plant recommendations based on project and survey data
        """
        # Create chat instance
        chat = LlmChat(
            api_key=self.api_key,
            session_id=f"project_{project['id']}",
            system_message="""You are a professional landscape designer AI assistant. 
            Your task is to recommend plants based on the project requirements and site conditions.
            Always provide practical, climate-appropriate recommendations with clear reasoning.
            Consider compatibility, maintenance level, aesthetics, and budget."""
        )
        
        # Use Claude Sonnet 4.5
        chat.with_model("anthropic", "claude-sonnet-4-5-20250929")
        
        # Prepare plant catalog summary
        plant_summary = self._prepare_plant_summary(plants)
        
        # Create prompt
        prompt = f"""Based on the following project details, recommend 5-10 plants from the catalog:

**Project Information:**
- Name: {project.get('name', 'Unnamed')}
- Location: {project.get('location', 'Not specified')}
- Area: {project.get('area_m2', 0)} m²
- Style: {project.get('style', 'Not specified')}
- Budget: {project.get('budget', 0)} KZT

**Site Conditions:**
- Soil Type: {survey.get('soil_type', 'Not specified')}
- pH: {survey.get('ph', 'Not specified')}
- Drainage: {survey.get('drainage', 'Not specified')}
- Sun Exposure: {survey.get('sun_exposure', 'Not specified')}
- Wind Exposure: {survey.get('wind_exposure', 'Not specified')}
- Maintenance Level: {survey.get('maintenance_level', 'medium')}

**Available Plants:**
{plant_summary}

Please respond with a JSON array of recommendations. Each recommendation should have:
- plant_id: ID from the catalog
- qty: recommended quantity (1-20)
- reason: brief explanation why this plant is suitable (2-3 sentences in Russian)
- placement_hint: where to place it (e.g., "entrance group", "perimeter", "focal point")

Consider:
1. Compatibility with site conditions
2. Variety (mix of trees, shrubs, perennials)
3. Seasonal interest
4. Maintenance level match
5. Budget constraints
6. Style compatibility

Respond ONLY with valid JSON array, no other text."""
        
        try:
            # Send message and get response
            response = await chat.send_message(UserMessage(text=prompt))
            
            # Parse JSON response
            recommendations = json.loads(response)
            
            # Validate and clean recommendations
            valid_plant_ids = {p['id'] for p in plants}
            filtered_recommendations = [
                rec for rec in recommendations
                if rec.get('plant_id') in valid_plant_ids
            ]
            
            return filtered_recommendations[:10]  # Limit to 10
            
        except Exception as e:
            print(f"AI generation error: {e}")
            # Fallback: return rule-based recommendations
            return self._fallback_recommendations(project, survey, plants)
    
    def _prepare_plant_summary(self, plants: List[Dict[str, Any]]) -> str:
        """Prepare a concise summary of available plants for the prompt"""
        summary_lines = []
        for plant in plants[:50]:  # Limit to first 50 for token efficiency
            summary = f"- {plant['id']}: {plant['name_ru']} ({plant['name_latin']}) - {plant['type']}"
            summary += f" | Sun: {plant.get('sun_requirement', 'any')}"
            summary += f" | Care: {plant.get('care_level', 'medium')}"
            summary += f" | Price: {plant.get('price', 0)} KZT"
            if plant.get('styles'):
                summary += f" | Styles: {', '.join(plant['styles'][:2])}"
            summary_lines.append(summary)
        
        return "\n".join(summary_lines)
    
    def _fallback_recommendations(self, project, survey, plants) -> List[Dict[str, Any]]:
        """Rule-based fallback recommendations if AI fails"""
        recommendations = []
        
        # Simple rule: pick first 5-8 plants that match basic criteria
        style = project.get('style', '').lower()
        sun = survey.get('sun_exposure', '').lower()
        maintenance = survey.get('maintenance_level', 'medium').lower()
        
        count = 0
        for plant in plants:
            if count >= 8:
                break
            
            # Check style match
            if style and plant.get('styles'):
                if not any(style in s.lower() for s in plant['styles']):
                    continue
            
            # Check sun match
            if sun and plant.get('sun_requirement'):
                plant_sun = plant['sun_requirement'].lower()
                if sun == 'full sun' and 'shade' in plant_sun:
                    continue
                if sun == 'shade' and 'full sun' in plant_sun:
                    continue
            
            # Check maintenance
            if maintenance and plant.get('care_level'):
                if maintenance == 'low' and plant['care_level'] == 'high':
                    continue
            
            recommendations.append({
                'plant_id': plant['id'],
                'qty': 3 if plant['type'] == 'tree' else 5,
                'reason': f"Подходит для стиля '{style}', хорошо адаптируется к условиям освещения и требует {maintenance} уровня ухода.",
                'placement_hint': 'По периметру участка' if plant['type'] == 'tree' else 'В центральной зоне'
            })
            count += 1
        
        return recommendations if recommendations else [
            {
                'plant_id': plants[0]['id'] if plants else 'unknown',
                'qty': 5,
                'reason': 'Универсальное растение для любого участка',
                'placement_hint': 'В любой зоне участка'
            }
        ]
